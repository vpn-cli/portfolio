// The board of visitors who typed faster than Vipin on the home page's typing test.
// It lives under /api/recs so the visitor cookie the song picks set (path /api/recs) reaches it:
// one visitor, one name and face, on both.
import { NextRequest, NextResponse } from "next/server";
import { and, asc, desc, eq, gt, sql } from "drizzle-orm";
import { VIPIN_BEST_WPM } from "@/components/typing/best";
import { getDb, recVisitors, typingScores } from "@/lib/db";
import { isAllowedOrigin } from "@/lib/request-guard";
import { guard, refuse } from "@/lib/recs-guard";
import { UUID, VISITOR_COOKIE, firstIssue, newRecStatus } from "@/lib/recs";
import { ScoreInput, checkRun, toEntry } from "@/lib/typing";
import { BOARD_SIZE, type Duration, type TypingBoard, type TypingEntry } from "@/lib/typing-shared";

export const dynamic = "force-dynamic";

// Like the song list: the same for everyone, so the CDN answers nearly every request.
const BOARD_CACHE = "public, max-age=0, s-maxage=30, stale-while-revalidate=60";
const MAX_BODY_BYTES = 12_288;
const YEAR_SECONDS = 60 * 60 * 24 * 365;

const unavailable = () => refuse("The board is resting. Try again in a minute.", 503, 60);

export async function GET() {
  const db = getDb();
  if (!db) {
    if (process.env.NODE_ENV === "production") {
      console.error("[typing] DATABASE_URL missing");
      return unavailable();
    }
    return NextResponse.json({ 15: [], 30: [] } satisfies TypingBoard);
  }

  // Fastest first; on a tie, whoever got there first. Only scores that still beat Vipin's best.
  const board = (seconds: Duration) =>
    db
      .select({
        id: typingScores.id,
        name: recVisitors.name,
        avatar: recVisitors.avatar,
        seconds: typingScores.seconds,
        wpm: typingScores.wpm,
        createdAt: typingScores.createdAt,
      })
      .from(typingScores)
      .innerJoin(recVisitors, eq(typingScores.visitorId, recVisitors.id))
      .where(
        and(
          eq(typingScores.seconds, seconds),
          eq(typingScores.status, "visible"),
          gt(typingScores.wpm, VIPIN_BEST_WPM)
        )
      )
      .orderBy(desc(typingScores.wpm), asc(typingScores.createdAt))
      .limit(BOARD_SIZE);

  try {
    const [fifteen, thirty] = await db.batch([board(15), board(30)]);
    const result: TypingBoard = { 15: fifteen.map(toEntry), 30: thirty.map(toEntry) };
    return NextResponse.json(result, { headers: { "Cache-Control": BOARD_CACHE } });
  } catch (error) {
    console.error("[typing] board failed:", error instanceof Error ? error.message : error);
    return unavailable();
  }
}

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req)) return refuse("That request was blocked.", 403);

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return refuse("That’s too long.", 413);
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return refuse("That didn’t go through.", 400);
  }
  const parsed = ScoreInput.safeParse(body);
  if (!parsed.success) return refuse(firstIssue(parsed.error), 400);

  const checked = checkRun(parsed.data);
  if ("error" in checked) return refuse(checked.error, checked.status);
  const { wpm } = checked;
  const { profile, seconds } = parsed.data;

  // Checked after the result, so a refused score doesn't use up one of the visitor's turns.
  const denied = await guard(req, "score");
  if (denied) return denied;

  const db = getDb();
  if (!db) {
    if (process.env.NODE_ENV === "production") console.error("[typing] DATABASE_URL missing");
    return unavailable();
  }

  const cookie = req.cookies.get(VISITOR_COOKIE)?.value;
  const visitorId = cookie && UUID.test(cookie) ? cookie : crypto.randomUUID();
  const status = newRecStatus();

  try {
    // One round trip: keep the visitor's profile current, then keep their faster score. The board form
    // has no line about you, so a line set on the song picks is kept rather than cleared.
    const [, saved] = await db.batch([
      db
        .insert(recVisitors)
        .values({ id: visitorId, ...profile })
        .onConflictDoUpdate({
          target: recVisitors.id,
          set: {
            name: profile.name,
            avatar: profile.avatar,
            ...(profile.tagline ? { tagline: profile.tagline } : {}),
            updatedAt: new Date(),
          },
        }),
      db
        .insert(typingScores)
        .values({ visitorId, seconds, wpm, status })
        .onConflictDoUpdate({
          target: [typingScores.visitorId, typingScores.seconds],
          // A score the owner took off the board stays off it.
          set: {
            wpm,
            createdAt: sql`now()`,
            status: sql`case when ${typingScores.status} = 'hidden' then 'hidden' else excluded.status end`,
          },
          setWhere: sql`excluded.wpm > ${typingScores.wpm}`,
        })
        .returning({ id: typingScores.id, status: typingScores.status, createdAt: typingScores.createdAt }),
    ]);

    let res: NextResponse;
    const row = saved[0];
    if (row) {
      const entry: TypingEntry = {
        id: row.id,
        name: profile.name,
        avatar: profile.avatar,
        seconds,
        wpm,
        at: row.createdAt.toISOString(),
        ...(row.status === "pending" ? { pending: true } : {}),
      };
      res = NextResponse.json({ entry }, { status: 201, headers: { "Cache-Control": "no-store" } });
    } else {
      // Not faster than the score this visitor already has for this length of test.
      const [best] = await db
        .select({ wpm: typingScores.wpm })
        .from(typingScores)
        .where(and(eq(typingScores.visitorId, visitorId), eq(typingScores.seconds, seconds)));
      res = NextResponse.json({ entry: null, best: best?.wpm ?? null }, { headers: { "Cache-Control": "no-store" } });
    }

    res.cookies.set(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/api/recs",
      maxAge: YEAR_SECONDS,
    });
    return res;
  } catch (error) {
    console.error("[typing] save failed:", error instanceof Error ? error.message : error);
    return unavailable();
  }
}
