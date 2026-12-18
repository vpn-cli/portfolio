// The owner's view of the typing board: every score posted, and a way to take one off the board
// or approve it. Needs the x-admin-key header; anything else gets a 404.
//
//   curl -H "x-admin-key: $ADMIN_KEY" https://<site>/api/admin/typing
//   curl -X PATCH -H "x-admin-key: $ADMIN_KEY" -H "content-type: application/json" \
//        -d '{"id": 3, "status": "hidden"}' https://<site>/api/admin/typing
import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { isOwner, notFound } from "@/lib/admin";
import { getDb, recVisitors, typingScores } from "@/lib/db";

export const dynamic = "force-dynamic";

const StatusChange = z.object({
  id: z.number().int().positive(),
  status: z.enum(["visible", "hidden"]),
});

export async function GET(req: NextRequest) {
  if (!(await isOwner(req))) return notFound();
  const db = getDb();
  if (!db) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  try {
    const scores = await db
      .select({
        id: typingScores.id,
        status: typingScores.status,
        name: recVisitors.name,
        seconds: typingScores.seconds,
        wpm: typingScores.wpm,
        createdAt: typingScores.createdAt,
      })
      .from(typingScores)
      .innerJoin(recVisitors, eq(typingScores.visitorId, recVisitors.id))
      .orderBy(desc(typingScores.createdAt))
      .limit(100);
    return NextResponse.json({ scores }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[typing] admin list failed:", error instanceof Error ? error.message : error);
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
    const [score] = await db
      .update(typingScores)
      .set({ status: parsed.data.status })
      .where(eq(typingScores.id, parsed.data.id))
      .returning({ id: typingScores.id, status: typingScores.status });
    if (!score) return NextResponse.json({ error: "No score has that id" }, { status: 404 });
    // The public board is cached for up to a minute and a half, so the change shows there shortly after.
    return NextResponse.json({ score }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[typing] admin update failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
