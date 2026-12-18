// Server only: the owner's endpoints under /api/admin. They need the x-admin-key header; to anyone
// else they don't exist.
import { NextRequest, NextResponse } from "next/server";
import arcjet, { shield } from "@arcjet/next";
import { isValidAdminKey } from "./request-guard";

const aj = process.env.ARCJET_KEY
  ? arcjet({ key: process.env.ARCJET_KEY, rules: [shield({ mode: "LIVE" })] })
  : null;

export const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

export async function isOwner(req: NextRequest) {
  if (aj) {
    try {
      if ((await aj.protect(req)).isDenied()) return false;
    } catch (error) {
      console.error("[admin] Arcjet shield failed:", error instanceof Error ? error.message : error);
    }
  }
  return isValidAdminKey(req.headers.get("x-admin-key"));
}
