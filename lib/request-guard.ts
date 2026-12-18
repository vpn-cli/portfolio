// Server only: the checks every public write endpoint runs before it trusts a request.
import crypto from "crypto";
import type { NextRequest } from "next/server";

export function isKnownBotUserAgent(ua: string | null): boolean {
  if (!ua) return false;
  const lower = ua.toLowerCase();
  return (
    lower.includes("curl") ||
    lower.includes("wget") ||
    lower.includes("python-requests") ||
    lower.includes("bot") ||
    lower.includes("spider") ||
    lower.includes("crawler")
  );
}

export function isAllowedOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) {
    // Browsers send Origin on POST/keepalive fetch; reject missing or non-origin requests
    return false;
  }

  try {
    const parsed = new URL(origin);
    const hostname = parsed.hostname.toLowerCase();

    // localhost / 127.0.0.1 / .local only when NODE_ENV !== "production" (or when ALLOW_LOCAL_ORIGIN is explicitly set)
    const isLocal =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.endsWith(".local");

    if (isLocal) {
      if (process.env.ALLOW_LOCAL_ORIGIN === "true") {
        return true;
      }
      return process.env.NODE_ENV !== "production";
    }

    // Allow production domains: vipin-kaushik.vercel.app, vipinkaushik.dev, www.vipinkaushik.dev
    if (
      hostname === "vipin-kaushik.vercel.app" ||
      hostname === "vipinkaushik.dev" ||
      hostname === "www.vipinkaushik.dev"
    ) {
      return true;
    }

    // Same-host match: allow requests where origin hostname matches request Host header
    // Checked before .vercel.app so the site works when visited on its own production .vercel.app alias
    const host = req.headers.get("host")?.toLowerCase();
    if (host) {
      const cleanHost = host.split(":")[0];
      if (hostname === cleanHost) {
        return true;
      }
    }

    // For Vercel deployments, allow only this project's own deployments:
    // the hostname must equal process.env.VERCEL_PROJECT_PRODUCTION_URL,
    // process.env.VERCEL_URL, or process.env.VERCEL_BRANCH_URL (when set).
    // Remove the blanket *.vercel.app rule.
    const cleanEnvUrl = (val?: string) => {
      if (!val) return null;
      try {
        return val.replace(/^https?:\/\//, "").split("/")[0].split(":")[0].toLowerCase();
      } catch {
        return null;
      }
    };

    const vercelProductionUrl = cleanEnvUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL);
    if (vercelProductionUrl && hostname === vercelProductionUrl) {
      return true;
    }

    const vercelUrl = cleanEnvUrl(process.env.VERCEL_URL);
    if (vercelUrl && hostname === vercelUrl) {
      return true;
    }

    const vercelBranchUrl = cleanEnvUrl(process.env.VERCEL_BRANCH_URL);
    if (vercelBranchUrl && hostname === vercelBranchUrl) {
      return true;
    }

    if (hostname.endsWith(".vercel.app")) {
      return Boolean(
        (vercelProductionUrl && hostname === vercelProductionUrl) ||
        (vercelUrl && hostname === vercelUrl) ||
        (vercelBranchUrl && hostname === vercelBranchUrl)
      );
    }
  } catch {
    return false;
  }

  return false;
}

/** The visitor's address as the platform reports it. Only a key for the fallback rate limit. */
export function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded ? forwarded.split(",")[0].trim() : req.headers.get("x-real-ip") || "127.0.0.1";
}

/**
 * A token bucket kept in memory, for when Arcjet is not configured or can't be reached.
 * It only sees the requests one server instance handles, so it is a floor, not the real limit.
 */
export function createLocalLimiter(capacity: number, refillPerMinute: number) {
  const buckets = new Map<string, { tokens: number; at: number }>();

  return (key: string, cost = 1): { allowed: boolean; retryAfter: number } => {
    const now = Date.now();
    if (buckets.size > 5000) {
      for (const [stale, bucket] of buckets) {
        if (now - bucket.at > 3_600_000) buckets.delete(stale);
      }
    }

    const bucket = buckets.get(key) ?? { tokens: capacity, at: now };
    bucket.tokens = Math.min(capacity, bucket.tokens + ((now - bucket.at) / 60_000) * refillPerMinute);
    bucket.at = now;
    buckets.set(key, bucket);

    if (bucket.tokens < cost) {
      return { allowed: false, retryAfter: Math.max(1, Math.ceil(((cost - bucket.tokens) / refillPerMinute) * 60)) };
    }
    bucket.tokens -= cost;
    return { allowed: true, retryAfter: 0 };
  };
}

/**
 * Validates the x-admin-key header in constant time using crypto.timingSafeEqual.
 */
export function isValidAdminKey(providedKey: string | null): boolean {
  const adminKey = process.env.ADMIN_KEY;
  if (!adminKey || !providedKey) {
    return false;
  }

  const providedBuffer = Buffer.from(providedKey);
  const adminBuffer = Buffer.from(adminKey);

  if (providedBuffer.length !== adminBuffer.length) {
    // Constant-time dummy comparison to prevent timing leak on length
    crypto.timingSafeEqual(adminBuffer, adminBuffer);
    return false;
  }

  return crypto.timingSafeEqual(providedBuffer, adminBuffer);
}
