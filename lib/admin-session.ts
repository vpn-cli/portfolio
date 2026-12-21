// Server only: who may use /admin. Signing in with ADMIN_KEY leaves a cookie holding an expiry and
// a signature made with that key. Nothing is stored on the server, and changing ADMIN_KEY signs
// every browser out at once.
import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE = "admin_session";
const SESSION_DAYS = 30;

const sign = (key: string, expires: number) =>
  crypto.createHmac("sha256", key).update(`admin-session:${expires}`).digest("base64url");

/** True when the request carries a session signed with the current ADMIN_KEY that hasn't run out. */
export async function isAdmin(): Promise<boolean> {
  const key = process.env.ADMIN_KEY;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!key || !value) return false;

  const [expiresText, signature] = value.split(".");
  const expires = Number(expiresText);
  if (!signature || !Number.isSafeInteger(expires) || expires <= Date.now()) return false;

  const expected = Buffer.from(sign(key, expires));
  const given = Buffer.from(signature);
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}

export async function startAdminSession() {
  const key = process.env.ADMIN_KEY;
  if (!key) throw new Error("ADMIN_KEY is not set");
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;

  (await cookies()).set(COOKIE, `${expires}.${sign(key, expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    // Only the admin page and its actions ever receive it.
    path: "/admin",
    expires: new Date(expires),
  });
}

export async function endAdminSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}
