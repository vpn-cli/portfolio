// Server only: finds tracks on Spotify for the song picker, with the owner's token.
// Spotify is called at most once per distinct search an hour on a warm server, and never to
// draw the list of picks: a pick stores its own copy of the track.
import { getAccessToken, toTrack, type SpotifyTrack } from "./spotify";
import { normalizeQuery, type TrackPick, type TrackResult } from "./recs-shared";

// Spotify allows at most 10 results a search for apps on its Personal tier.
const SEARCH_LIMIT = 8;
const SEARCH_TTL_MS = 60 * 60 * 1000;
const MAX_SEARCHES = 300;
const MAX_TRACKS = 1500;
const TIMEOUT_MS = 6000;

const searches = new Map<string, { tracks: TrackResult[]; at: number }>();
const inFlight = new Map<string, Promise<TrackResult[]>>();
// Every track a search returned, so posting one doesn't ask Spotify for it again.
const tracks = new Map<string, TrackPick>();
let pausedUntil = 0;

/** Spotify asked us to slow down. retryAfter is in seconds. */
export class SpotifyBusyError extends Error {
  constructor(public retryAfter: number) {
    super("Spotify rate limit");
  }
}

// Maps keep insertion order, so the first key is the one used longest ago.
function remember<K, V>(map: Map<K, V>, key: K, value: V, max: number) {
  map.delete(key);
  map.set(key, value);
  if (map.size > max) map.delete(map.keys().next().value as K);
}

async function spotifyGet<T>(path: string): Promise<T | null> {
  const wait = Math.ceil((pausedUntil - Date.now()) / 1000);
  if (wait > 0) throw new SpotifyBusyError(wait);

  const request = async (fresh: boolean) =>
    fetch(`https://api.spotify.com/v1${path}`, {
      headers: { Authorization: `Bearer ${await getAccessToken(fresh)}` },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

  let res = await request(false);
  if (res.status === 401) res = await request(true);

  if (res.status === 429) {
    const seconds = Math.min(Number(res.headers.get("retry-after")) || 5, 3600);
    pausedUntil = Date.now() + seconds * 1000;
    throw new SpotifyBusyError(seconds);
  }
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

/** What this server already knows for a search, without asking Spotify. Null when it has to ask. */
export function recallSearch(query: string): TrackResult[] | null {
  const cached = searches.get(normalizeQuery(query));
  return cached && Date.now() - cached.at < SEARCH_TTL_MS ? cached.tracks : null;
}

export function searchTracks(query: string): Promise<TrackResult[]> {
  const key = normalizeQuery(query);

  const cached = searches.get(key);
  if (cached && Date.now() - cached.at < SEARCH_TTL_MS) return Promise.resolve(cached.tracks);

  // Two visitors typing the same thing at once share one request.
  const running = inFlight.get(key);
  if (running) return running;

  const params = new URLSearchParams({ q: key, type: "track", limit: String(SEARCH_LIMIT) });
  const request = spotifyGet<{ tracks?: { items?: (SpotifyTrack | null)[] } }>(`/search?${params}`)
    .then((data) => {
      const found = (data?.tracks?.items ?? []).filter(isTrack).map(toResult);
      remember(searches, key, { tracks: found, at: Date.now() }, MAX_SEARCHES);
      found.forEach(keep);
      return found;
    })
    .finally(() => inFlight.delete(key));

  inFlight.set(key, request);
  return request;
}

/** The track behind an id a visitor sent, or null when Spotify has no such track. */
export async function getTrack(id: string): Promise<TrackPick | null> {
  const known = tracks.get(id);
  if (known) return known;

  const item = await spotifyGet<SpotifyTrack>(`/tracks/${id}`);
  if (!isTrack(item)) return null;
  const track = toResult(item);
  keep(track);
  return tracks.get(id) ?? null;
}
