// Server only: what the owner's page at /admin reads from the song picks and changes in them.
// An edit goes through the same checks as a visitor's post, so it can't make a pick the public
// list wouldn't take, and a new song is looked up on Spotify by the server, never sent in by hand.
import { and, desc, eq, lt, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb, recVisitors, songRecs, typingScores } from "./db";
import { SPOTIFY_ID, line, toRec } from "./recs";
import { AVATAR_IDS, REC_LIMITS, type TrackPick } from "./recs-shared";
import { isPickStatus, type ActionResult, type AdminPick, type PickStatus } from "./admin-shared";
import { SpotifyBusyError, isSpotifyConfigured } from "./spotify";
import { getTrack } from "./spotify-tracks";

/** Picks on one page of the admin list. */
export const ADMIN_PAGE_SIZE = 40;

const NO_DATABASE: ActionResult = { error: "The database isn’t connected. Set DATABASE_URL." };
const GONE: ActionResult = { error: "That pick isn’t there any more. Reload the page." };
const NOT_SAVED: ActionResult = { error: "That didn’t save. Try again in a minute." };

const reason = (error: unknown) => (error instanceof Error ? error.message : error);

/** How many picks have each status. */
export async function readCounts(): Promise<Record<PickStatus, number>> {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL missing");
  const rows = await db
    .select({ status: songRecs.status, count: sql<number>`count(*)::int` })
    .from(songRecs)
    .groupBy(songRecs.status);

  const counts: Record<PickStatus, number> = { visible: 0, pending: 0, hidden: 0 };
  for (const row of rows) if (isPickStatus(row.status)) counts[row.status] = row.count;
  return counts;
}

/** One page of picks, newest first, optionally only those with one status. */
export async function readPicks(
  status: PickStatus | null,
  before: number | null
): Promise<{ picks: AdminPick[]; next: number | null }> {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL missing");
  const rows = await db
    .select({
      id: songRecs.id,
      status: songRecs.status,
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
      // A visitor's name and face show on everything they posted, so the editor says where else an edit lands.
      picks: sql<number>`(select count(*)::int from ${songRecs} as theirs where theirs.visitor_id = ${songRecs.visitorId})`,
      scores: sql<number>`(select count(*)::int from ${typingScores} where ${typingScores.visitorId} = ${songRecs.visitorId})`,
    })
    .from(songRecs)
    .innerJoin(recVisitors, eq(songRecs.visitorId, recVisitors.id))
    .where(
      and(status ? eq(songRecs.status, status) : undefined, before === null ? undefined : lt(songRecs.id, before))
    )
    .orderBy(desc(songRecs.id))
    .limit(ADMIN_PAGE_SIZE + 1);

  const page = rows.slice(0, ADMIN_PAGE_SIZE);
  return {
    picks: page.map((row) => ({
      ...toRec(row),
      status: isPickStatus(row.status) ? row.status : "hidden",
      otherPicks: Math.max(0, row.picks - 1),
      scores: row.scores,
    })),
    next: rows.length > ADMIN_PAGE_SIZE ? page[page.length - 1].id : null,
  };
}

export async function setPickStatus(id: number, status: PickStatus): Promise<ActionResult> {
  const db = getDb();
  if (!db) return NO_DATABASE;
  try {
    const [row] = await db
      .update(songRecs)
      .set({ status })
      .where(eq(songRecs.id, id))
      .returning({ id: songRecs.id });
    return row ? { ok: true } : GONE;
  } catch (error) {
    console.error("[admin] status change failed:", reason(error));
    return NOT_SAVED;
  }
}

export async function deletePick(id: number): Promise<ActionResult> {
  const db = getDb();
  if (!db) return NO_DATABASE;
  try {
    const [row] = await db.delete(songRecs).where(eq(songRecs.id, id)).returning({ id: songRecs.id });
    return row ? { ok: true } : GONE;
  } catch (error) {
    console.error("[admin] delete failed:", reason(error));
    return { error: "That didn’t delete. Try again in a minute." };
  }
}

/** An edit from the admin page, in the owner's words where it can go wrong. */
export const PickEdit = z.object({
  id: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  name: line(REC_LIMITS.name, "The name").refine((value) => value.length > 0, "Add a name."),
  avatar: z.enum(AVATAR_IDS, { message: "Pick one of the faces." }),
  tagline: line(REC_LIMITS.tagline, "The line about them").transform((value) => value || null),
  note: line(REC_LIMITS.note, "The note").transform((value) => value || null),
  song: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("keep") }),
    z.object({ kind: z.literal("remove") }),
    z.object({ kind: z.literal("new"), id: z.string().regex(SPOTIFY_ID, "That song isn’t one Spotify knows.") }),
  ]),
});

export type PickEdit = z.infer<typeof PickEdit>;

const trackColumns = (track: TrackPick | null) => ({
  trackId: track?.id ?? null,
  trackTitle: track?.title ?? null,
  trackArtists: track?.artists ?? null,
  trackAlbum: track?.album ?? null,
  trackArtwork: track?.artwork ?? null,
  trackUrl: track?.url ?? null,
});

// Postgres reports a broken unique index as 23505; the driver's error may wrap it.
function isDuplicate(error: unknown) {
  const codeOf = (value: unknown) => (value as { code?: unknown } | null)?.code;
  return codeOf(error) === "23505" || codeOf((error as { cause?: unknown } | null)?.cause) === "23505";
}

export async function savePickEdit(edit: PickEdit): Promise<ActionResult> {
  const db = getDb();
  if (!db) return NO_DATABASE;

  let current: { visitorId: string; trackId: string | null; name: string; avatar: string; tagline: string | null };
  try {
    const [row] = await db
      .select({
        visitorId: songRecs.visitorId,
        trackId: songRecs.trackId,
        name: recVisitors.name,
        avatar: recVisitors.avatar,
        tagline: recVisitors.tagline,
      })
      .from(songRecs)
      .innerJoin(recVisitors, eq(songRecs.visitorId, recVisitors.id))
      .where(eq(songRecs.id, edit.id))
      .limit(1);
    if (!row) return GONE;
    current = row;
  } catch (error) {
    console.error("[admin] edit read failed:", reason(error));
    return NOT_SAVED;
  }

  // undefined leaves the song as it is.
  let track: TrackPick | null | undefined;
  if (edit.song.kind === "remove") {
    track = null;
  } else if (edit.song.kind === "new" && edit.song.id !== current.trackId) {
    if (!isSpotifyConfigured()) return { error: "Song search is off: the Spotify keys aren’t set." };
    try {
      track = await getTrack(edit.song.id);
    } catch (error) {
      if (error instanceof SpotifyBusyError) return { error: "Spotify asked for a short break. Try again in a moment." };
      console.error("[admin] track lookup failed:", reason(error));
      return { error: "Spotify isn’t answering right now. Try again in a minute." };
    }
    if (!track) return { error: "That song isn’t one Spotify knows." };
  }

  const hasSong = track === undefined ? current.trackId !== null : track !== null;
  if (!hasSong && !edit.note) return { error: "A pick needs a song or a note. Add one, then save." };

  const profileChanged =
    edit.name !== current.name || edit.avatar !== current.avatar || edit.tagline !== current.tagline;
  const pickUpdate = db
    .update(songRecs)
    .set({ note: edit.note, ...(track === undefined ? {} : trackColumns(track)) })
    .where(eq(songRecs.id, edit.id))
    .returning({ id: songRecs.id });

  try {
    let updated: { id: number }[];
    if (profileChanged) {
      // The profile is the visitor's own row, shared by all their picks and scores.
      const [, rows] = await db.batch([
        db
          .update(recVisitors)
          .set({ name: edit.name, avatar: edit.avatar, tagline: edit.tagline, updatedAt: new Date() })
          .where(eq(recVisitors.id, current.visitorId)),
        pickUpdate,
      ]);
      updated = rows;
    } else {
      updated = await pickUpdate;
    }
    return updated.length ? { ok: true } : GONE;
  } catch (error) {
    if (isDuplicate(error)) return { error: "They’ve already picked that song on another pick." };
    console.error("[admin] edit failed:", reason(error));
    return NOT_SAVED;
  }
}
