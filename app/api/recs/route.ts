import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, lt } from "drizzle-orm";
import { getDb, recVisitors, songRecs } from "@/lib/db";
import { isAllowedOrigin } from "@/lib/request-guard";
import { guard, refuse } from "@/lib/recs-guard";
import { RecInput, UUID, VISITOR_COOKIE, firstIssue, newRecStatus, toRec } from "@/lib/recs";
import { REC_LIMITS, type Rec, type RecFeed, type TrackPick } from "@/lib/recs-shared";
import { SpotifyBusyError, isSpotifyConfigured } from "@/lib/spotify";
import { getTrack } from "@/lib/spotify-tracks";

export const dynamic = "force-dynamic";

// The list is the same for everyone, so the CDN answers nearly every request: the database
// is read about twice a minute however many people are on the page. A copy is fresh for 30
// seconds and may be served for a minute more while the next one is fetched.
const FEED_CACHE = "public, max-age=0, s-maxage=30, stale-while-revalidate=60";
const MAX_BODY_BYTES = 4096;
const YEAR_SECONDS = 60 * 60 * 24 * 365;

const unavailable = () => refuse("The list is resting. Try again in a minute.", 503, 60);

export async function GET(req: NextRequest) {
  const param = req.nextUrl.searchParams.get("before");
  const before = param === null ? null : Number(param);
  if (before !== null && (!Number.isSafeInteger(before) || before < 1)) {
    return refuse("Bad page.", 400);
  }

  const search = isSpotifyConfigured();
  const db = getDb();
  if (!db) {
    if (process.env.NODE_ENV === "production") {
      console.error("[recs] DATABASE_URL missing");
      return unavailable();
    }
    return NextResponse.json({ items: [], next: null, search } satisfies RecFeed);
  }

  try {
    // Newest first along the primary key. One more row than a page says whether there is a next one.
    const rows = await db
      .select({
        id: songRecs.id,
        name: recVisitors.name,
        avatar: recVisitors.avatar,
        tagline: recVisitors.tagline,
        trackId: songRecs.trackId,
        trackTitle: songRecs.trackTitle,
        trackArtists: songRecs.trackArtists,
        trackAlbum: songRecs.trackAlbum,
        trackArtwork: songRecs.trackArtwork,
        trackUrl: songRecs.trackUrl,
        note: songRecs.note,
        createdAt: songRecs.createdAt,
      })
      .from(songRecs)
      .innerJoin(recVisitors, eq(songRecs.visitorId, recVisitors.id))
      .where(and(eq(songRecs.status, "visible"), before === null ? undefined : lt(songRecs.id, before)))
      .orderBy(desc(songRecs.id))
      .limit(REC_LIMITS.page + 1);

    const items = rows.slice(0, REC_LIMITS.page).map(toRec);
    const feed: RecFeed = {
      items,
      next: rows.length > REC_LIMITS.page ? items[items.length - 1].id : null,
      search,
    };
    return NextResponse.json(feed, { headers: { "Cache-Control": FEED_CACHE } });
  } catch (error) {
    console.error("[recs] list failed:", error instanceof Error ? error.message : error);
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
  const parsed = RecInput.safeParse(body);
  if (!parsed.success) return refuse(firstIssue(parsed.error), 400);
  const { profile, trackId, note } = parsed.data;

  // Checked after the input, so a typo doesn't use up one of the visitor's turns.
  const denied = await guard(req, "post");
  if (denied) return denied;

  const db = getDb();
  if (!db) {
    if (process.env.NODE_ENV === "production") console.error("[recs] DATABASE_URL missing");
    return unavailable();
  }

  // The browser sends only the id. The title, cover and link come from Spotify, so nobody
  // can post a link of their own under a song's name.
  let track: TrackPick | null = null;
  if (trackId) {
    if (!isSpotifyConfigured()) {
      return refuse("Song picks are switched off right now. You can still leave a note.", 503);
    }
    try {
      track = await getTrack(trackId);
    } catch (error) {
      if (!(error instanceof SpotifyBusyError)) {
        console.error("[recs] track lookup failed:", error instanceof Error ? error.message : error);
      }
      return refuse("Spotify isn’t answering right now. Try again in a minute.", 503, 60);
    }
    if (!track) return refuse("That song isn’t one Spotify knows.", 400);
  }

  const cookie = req.cookies.get(VISITOR_COOKIE)?.value;
  const visitorId = cookie && UUID.test(cookie) ? cookie : crypto.randomUUID();
  const status = newRecStatus();

  try {
    // One round trip: keep the visitor's profile current, then add the pick.
    const [, inserted] = await db.batch([
      db
        .insert(recVisitors)
        .values({ id: visitorId, ...profile })
        .onConflictDoUpdate({ target: recVisitors.id, set: { ...profile, updatedAt: new Date() } }),
      db
        .insert(songRecs)
        .values({
          visitorId,
          trackId: track?.id ?? null,
          trackTitle: track?.title ?? null,
          trackArtists: track?.artists ?? null,
          trackAlbum: track?.album ?? null,
          trackArtwork: track?.artwork ?? null,
          trackUrl: track?.url ?? null,
          note,
          status,
        })
        // The only thing that can conflict is the same visitor picking the same song again.
        .onConflictDoNothing()
        .returning({ id: songRecs.id, createdAt: songRecs.createdAt }),
    ]);

    const row = inserted[0];
    if (!row) return refuse("You’ve already added that song.", 409);

    const rec: Rec = {
      id: row.id,
      ...profile,
      track,
      note,
      at: row.createdAt.toISOString(),
      ...(status === "pending" ? { pending: true } : {}),
    };
    const res = NextResponse.json({ rec }, { status: 201, headers: { "Cache-Control": "no-store" } });
    // Who the visitor is on later visits. Only this API ever receives it.
    res.cookies.set(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/api/recs",
      maxAge: YEAR_SECONDS,
    });
    return res;
  } catch (error) {
    console.error("[recs] save failed:", error instanceof Error ? error.message : error);
    return unavailable();
  }
}
