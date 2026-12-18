// The owner's view of the song picks: everything posted, and a way to take one off the list
// or approve it. Needs the x-admin-key header; anything else gets a 404.
//
//   curl -H "x-admin-key: $ADMIN_KEY" https://<site>/api/admin/recs
//   curl -X PATCH -H "x-admin-key: $ADMIN_KEY" -H "content-type: application/json" \
//        -d '{"id": 12, "status": "hidden"}' https://<site>/api/admin/recs
import { NextRequest, NextResponse } from "next/server";
import arcjet, { shield } from "@arcjet/next";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, recVisitors, songRecs } from "@/lib/db";
import { isValidAdminKey } from "@/lib/request-guard";

export const dynamic = "force-dynamic";

const aj = process.env.ARCJET_KEY
  ? arcjet({ key: process.env.ARCJET_KEY, rules: [shield({ mode: "LIVE" })] })
  : null;

const StatusChange = z.object({
  id: z.number().int().positive(),
  status: z.enum(["visible", "hidden"]),
});

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

async function isOwner(req: NextRequest) {
  if (aj) {
    try {
      if ((await aj.protect(req)).isDenied()) return false;
    } catch (error) {
      console.error("[recs] Arcjet shield failed:", error instanceof Error ? error.message : error);
    }
  }
  return isValidAdminKey(req.headers.get("x-admin-key"));
}

export async function GET(req: NextRequest) {
  if (!(await isOwner(req))) return notFound();
  const db = getDb();
  if (!db) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  try {
    const recs = await db
      .select({
        id: songRecs.id,
        status: songRecs.status,
        name: recVisitors.name,
        tagline: recVisitors.tagline,
        track: songRecs.trackTitle,
        artists: songRecs.trackArtists,
        note: songRecs.note,
        createdAt: songRecs.createdAt,
      })
      .from(songRecs)
      .innerJoin(recVisitors, eq(songRecs.visitorId, recVisitors.id))
      .orderBy(desc(songRecs.id))
      .limit(100);
    return NextResponse.json({ recs }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[recs] admin list failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await isOwner(req))) return notFound();
  const db = getDb();
  if (!db) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  const parsed = StatusChange.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Send { "id": number, "status": "visible" | "hidden" }' }, { status: 400 });
  }

  try {
    const [rec] = await db
      .update(songRecs)
      .set({ status: parsed.data.status })
      .where(eq(songRecs.id, parsed.data.id))
      .returning({ id: songRecs.id, status: songRecs.status });
    if (!rec) return NextResponse.json({ error: "No pick has that id" }, { status: 404 });
    // The public list is cached for up to a minute and a half, so the change shows there shortly after.
    return NextResponse.json({ rec }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[recs] admin update failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
