// Server only: rate limits and bot checks for what visitors post: song picks, and scores on the typing board.
import { NextRequest, NextResponse } from "next/server";
import arcjet, { shield, detectBot, tokenBucket } from "@arcjet/next";
import { clientIp, createLocalLimiter, isKnownBotUserAgent } from "./request-guard";

type Kind = "post" | "search" | "score";

const base = process.env.ARCJET_KEY
  ? arcjet({ key: process.env.ARCJET_KEY, rules: [shield({ mode: "LIVE" })] })
  : null;

// Posting: 4 in ten minutes and 12 a day from one address.
const postGuard = base
  ?.withRule(detectBot({ mode: "LIVE", allow: [] }))
  .withRule(tokenBucket({ mode: "LIVE", capacity: 4, refillRate: 4, interval: "10m" }))
  .withRule(tokenBucket({ mode: "LIVE", capacity: 12, refillRate: 12, interval: "1d" }));

// Scores on the typing board: 6 in ten minutes and 20 a day from one address. A test lasts at most
// 30 seconds, so someone beating their own score a few times in a row stays well inside this.
const scoreGuard = base
  ?.withRule(detectBot({ mode: "LIVE", allow: [] }))
  .withRule(tokenBucket({ mode: "LIVE", capacity: 6, refillRate: 6, interval: "10m" }))
  .withRule(tokenBucket({ mode: "LIVE", capacity: 20, refillRate: 20, interval: "1d" }));

// Searching: 40 a minute from one address, which is more than typing can use, since the browser
// waits for a pause and keeps what it has seen. On top of that, one budget shared by every
// visitor: 30 a minute and 1,500 a day for the whole site. Spotify doesn't publish its limits and
// counts every app on the owner's account together, so the site keeps well inside any of them.
const SEARCH_BUDGET = "spotify-search";
const searchGuard = base
  ?.withRule(detectBot({ mode: "LIVE", allow: [] }))
  .withRule(tokenBucket({ mode: "LIVE", capacity: 40, refillRate: 40, interval: "1m" }))
  .withRule(tokenBucket({ mode: "LIVE", characteristics: ["budget"], capacity: 30, refillRate: 30, interval: "1m" }))
  .withRule(tokenBucket({ mode: "LIVE", characteristics: ["budget"], capacity: 1500, refillRate: 1500, interval: "1d" }));

const fallback = {
  post: createLocalLimiter(4, 0.4),
  search: createLocalLimiter(40, 40),
  score: createLocalLimiter(6, 0.6),
  budget: createLocalLimiter(30, 30),
};

const SLOW: Record<Kind, string> = {
  post: "That’s a lot of picks at once. Try again in a few minutes.",
  search: "Too many searches. Give it a few seconds.",
  score: "That’s a lot of scores at once. Try again in a few minutes.",
};

export function refuse(error: string, status: number, retryAfter?: number) {
  return NextResponse.json(
    { error },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}),
      },
    }
  );
}

/** Null when the request may go on; otherwise the reply to send instead. */
export async function guard(req: NextRequest, kind: Kind): Promise<NextResponse | null> {
  if (postGuard && searchGuard && scoreGuard) {
    try {
      const decision =
        kind === "search"
          ? await searchGuard.protect(req, { requested: 1, budget: SEARCH_BUDGET })
          : await (kind === "post" ? postGuard : scoreGuard).protect(req, { requested: 1 });
      if (decision.isDenied()) {
        if (decision.reason.isRateLimit()) {
          return refuse(SLOW[kind], 429, Math.max(1, Math.ceil(decision.reason.reset || 60)));
        }
        return refuse("That request was blocked.", 403);
      }
      // Most spam comes from servers, not homes. This also stops visitors on a VPN, so say so.
      if (kind !== "search" && decision.ip.isHosting()) {
        return refuse("Posting is blocked from VPNs and data centres. Turn the VPN off and try again.", 403);
      }
      return null;
    } catch (error) {
      console.error("[recs] Arcjet check failed:", error instanceof Error ? error.message : error);
    }
  }

  if (isKnownBotUserAgent(req.headers.get("user-agent"))) return refuse("That request was blocked.", 403);
  const result = fallback[kind](clientIp(req));
  if (!result.allowed) return refuse(SLOW[kind], 429, result.retryAfter);
  if (kind === "search") {
    const shared = fallback.budget(SEARCH_BUDGET);
    if (!shared.allowed) return refuse(SLOW.search, 429, shared.retryAfter);
  }
  return null;
}
