// Server only: finds tracks on Spotify for the song picker, with the owner's token.
//
// Spotify is asked as rarely as possible. A search is answered, in this order, by: this
// server's memory, the song_searches table (shared by every server, kept a day), and only then
// Spotify. The list of picks never asks at all: a pick stores its own copy of the track.
import { and, eq, gt, lt } from "drizzle-orm";
import { getDb, songSearches } from "./db";
import { spotifyFetch, toTrack, type SpotifyTrack } from "./spotify";
import { normalizeQuery, type TrackPick, type TrackResult } from "./recs-shared";

// Spotify allows at most 10 results a search for apps on its Personal tier.
const SEARCH_LIMIT = 8;
const DAY_MS = 24 * 60 * 60 * 1000;
const SEARCH_TTL_MS = DAY_MS;
const SWEEP_AFTER_MS = 7 * DAY_MS;
const MAX_SEARCHES = 300;
const MAX_TRACKS = 1500;

const searches = new Map<string, { tracks: TrackResult[]; at: number }>();
const inFlight = new Map<string, Promise<TrackResult[]>>();
// Every track a search returned, so posting one doesn't ask Spotify for it again.
const tracks = new Map<string, TrackPick>();

// Maps keep insertion order, so the first key is the one used longest ago.
function remember<K, V>(map: Map<K, V>, key: K, value: V, max: number) {
  map.delete(key);
  map.set(key, value);
  if (map.size > max) map.delete(map.keys().next().value as K);
}

async function spotifyJson<T>(path: string): Promise<T | null> {
  const res = await spotifyFetch(path);
  // An id Spotify doesn't have, or a search it can't parse.
  if (res.status === 400 || res.status === 404) return null;
  if (!res.ok) throw new Error(`Spotify ${path.split("?")[0]} failed: ${res.status}`);
  return (await res.json()) as T;
}

function toResult(item: SpotifyTrack & { id: string }): TrackResult {
  const track = toTrack(item);
  // Covers come largest first; the last one is the 64px size.
  const covers = item.album?.images ?? [];
  return {
    id: item.id,
    title: track.title,
    artists: track.artists,
    album: track.album,
    artwork: track.artwork,
    url: item.external_urls?.spotify ?? `https://open.spotify.com/track/${item.id}`,
    thumb: covers[covers.length - 1]?.url ?? track.artwork,
  };
}

const isTrack = (item: SpotifyTrack | null | undefined): item is SpotifyTrack & { id: string } =>
  Boolean(item?.id && item.name);

function keep(track: TrackResult) {
  const { thumb: _thumb, ...pick } = track;
  remember(tracks, track.id, pick, MAX_TRACKS);
}

function keepSearch(key: string, found: TrackResult[], at: number) {
  remember(searches, key, { tracks: found, at }, MAX_SEARCHES);
  found.forEach(keep);
}

// The table is a cache: if it can't be read or written, the search still works without it.
async function readStored(key: string): Promise<{ tracks: TrackResult[]; at: number } | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const [row] = await db
      .select({ tracks: songSearches.tracks, fetchedAt: songSearches.fetchedAt })
      .from(songSearches)
      .where(and(eq(songSearches.query, key), gt(songSearches.fetchedAt, new Date(Date.now() - SEARCH_TTL_MS))))
      .limit(1);
    return row ? { tracks: row.tracks, at: row.fetchedAt.getTime() } : null;
  } catch (error) {
    console.error("[recs] search cache read failed:", error instanceof Error ? error.message : error);
    return null;
  }
}

async function store(key: string, found: TrackResult[]) {
  const db = getDb();
  if (!db) return;
  try {
    const now = new Date();
    await db.batch([
      db
        .insert(songSearches)
        .values({ query: key, tracks: found, fetchedAt: now })
        .onConflictDoUpdate({ target: songSearches.query, set: { tracks: found, fetchedAt: now } }),
      db.delete(songSearches).where(lt(songSearches.fetchedAt, new Date(now.getTime() - SWEEP_AFTER_MS))),
    ]);
  } catch (error) {
    console.error("[recs] search cache write failed:", error instanceof Error ? error.message : error);
  }
}

/** What this server already has in memory for a search. Null when it has to look further. */
export function recallSearch(query: string): TrackResult[] | null {
  const cached = searches.get(normalizeQuery(query));
  return cached && Date.now() - cached.at < SEARCH_TTL_MS ? cached.tracks : null;
}

export function searchTracks(query: string): Promise<TrackResult[]> {
  const key = normalizeQuery(query);

  const cached = recallSearch(key);
  if (cached) return Promise.resolve(cached);

  // Two visitors typing the same thing at once share one lookup.
  const running = inFlight.get(key);
  if (running) return running;

  const lookup = (async () => {
    const stored = await readStored(key);
    if (stored) {
      keepSearch(key, stored.tracks, stored.at);
      return stored.tracks;
    }

    const params = new URLSearchParams({ q: key, type: "track", limit: String(SEARCH_LIMIT) });
    const data = await spotifyJson<{ tracks?: { items?: (SpotifyTrack | null)[] } }>(`/search?${params}`);
    const found = (data?.tracks?.items ?? []).filter(isTrack).map(toResult);
    keepSearch(key, found, Date.now());
    // "Nothing found" stays in memory only, in case it was a passing fault on Spotify's side.
    if (found.length) await store(key, found);
    return found;
  })().finally(() => inFlight.delete(key));

  inFlight.set(key, lookup);
  return lookup;
}

/** The track behind an id a visitor sent, or null when Spotify has no such track. */
export async function getTrack(id: string): Promise<TrackPick | null> {
  const known = tracks.get(id);
  if (known) return known;

  const item = await spotifyJson<SpotifyTrack>(`/tracks/${id}`);
  if (!isTrack(item)) return null;
  keep(toResult(item));
  return tracks.get(id) ?? null;
}
