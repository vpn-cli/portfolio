"use server";

// What the admin page can change. Each action checks the session itself: an action can be called
// without the page, so a page that shows as signed in proves nothing on its own.
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import arcjet, { request, shield, tokenBucket } from "@arcjet/next";
import { z } from "zod";
import { PickEdit, deletePick, savePickEdit, setPickStatus } from "@/lib/admin-picks";
import { endAdminSession, isAdmin, startAdminSession } from "@/lib/admin-session";
import { PICK_STATUSES, type ActionResult, type PickEditInput, type SignInState } from "@/lib/admin-shared";
import { firstIssue } from "@/lib/recs";
import { createLocalLimiter, isValidAdminKey } from "@/lib/request-guard";

// Five tries in fifteen minutes from one address. The key is long and random, so this is only there
// to stop a script hammering the form.
const signInGuard = process.env.ARCJET_KEY
  ? arcjet({
      key: process.env.ARCJET_KEY,
      rules: [shield({ mode: "LIVE" }), tokenBucket({ mode: "LIVE", capacity: 5, refillRate: 5, interval: "15m" })],
    })
  : null;
const localTries = createLocalLimiter(5, 5 / 15);

async function mayTry(): Promise<boolean> {
  if (signInGuard) {
    try {
      return !(await signInGuard.protect(await request(), { requested: 1 })).isDenied();
    } catch (error) {
      console.error("[admin] Arcjet check failed:", error instanceof Error ? error.message : error);
    }
  }
  const forwarded = (await headers()).get("x-forwarded-for");
  return localTries(forwarded?.split(",")[0].trim() || "local").allowed;
}

export async function signIn(_state: SignInState, form: FormData): Promise<SignInState> {
  if (!process.env.ADMIN_KEY) return { error: "Sign-in is off: ADMIN_KEY isn’t set on this server." };
  if (!(await mayTry())) return { error: "Too many tries. Wait fifteen minutes, then try again." };

  const key = form.get("key");
  if (typeof key !== "string" || !isValidAdminKey(key.trim())) return { error: "That key doesn’t match." };

  await startAdminSession();
  redirect("/admin");
}

export async function signOut() {
  await endAdminSession();
  redirect("/admin");
}

const SIGNED_OUT: ActionResult = { error: "You’re signed out. Reload the page to sign in again." };
const Id = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);

export async function changeStatus(id: number, status: string): Promise<ActionResult> {
  if (!(await isAdmin())) return SIGNED_OUT;
  const parsed = z.object({ id: Id, status: z.enum(PICK_STATUSES) }).safeParse({ id, status });
  if (!parsed.success) return { error: "That change isn’t one the list knows." };

  const result = await setPickStatus(parsed.data.id, parsed.data.status);
  if ("ok" in result) revalidatePath("/admin");
  return result;
}

export async function removePick(id: number): Promise<ActionResult> {
  if (!(await isAdmin())) return SIGNED_OUT;
  const parsed = Id.safeParse(id);
  if (!parsed.success) return { error: "That pick isn’t one the list knows." };

  const result = await deletePick(parsed.data);
  if ("ok" in result) revalidatePath("/admin");
  return result;
}

export async function editPick(input: PickEditInput): Promise<ActionResult> {
  if (!(await isAdmin())) return SIGNED_OUT;
  const parsed = PickEdit.safeParse(input);
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const result = await savePickEdit(parsed.data);
  if ("ok" in result) revalidatePath("/admin");
  return result;
}
