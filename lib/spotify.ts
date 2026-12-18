// Server only: talks to Spotify as the owner of this site. Reads what they are playing here;
// lib/spotify-tracks.ts searches tracks with the same token.
// Needs SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN (npm run spotify:connect).

export interface Track {
  title: string;
  artists: string;
  album: string;
  artwork: string | null;
  url: string;
  durationMs: number;
}

export type NowPlaying =
  | { status: "unconfigured" }
  | { status: "unavailable" }
  | { status: "playing"; track: Track; progressMs: number; fetchedAt: number }
  | { status: "recent"; track: Track; playedAt: string };

export interface SpotifyTrack {
  id?: string;
  name: string;
  duration_ms: number;
  external_urls?: { spotify?: string };
  artists?: { name: string }[];
  album?: { name: string; images?: { url: string; width: number | null }[] };
}

const CACHE_MS = 15_000;
// The last played track changes only when something new finishes, so it is asked for less often.
const RECENT_CACHE_MS = 5 * 60_000;
const TIMEOUT_MS = 6000;

let accessToken: { value: string; expiresAt: number } | null = null;
let cached: { value: NowPlaying; at: number } | null = null;
let lastPlayed: { value: NowPlaying; at: number } | null = null;
let pausedUntil = 0;

/** Spotify asked this site to stop for a while. retryAfter is in seconds. */
export class SpotifyBusyError extends Error {
  constructor(public retryAfter: number) {
    super("Spotify asked for a pause");
  }
}

export const isSpotifyConfigured = () =>
  Boolean(
    process.env.SPOTIFY_CLIENT_ID &&
      process.env.SPOTIFY_CLIENT_SECRET &&
      process.env.SPOTIFY_REFRESH_TOKEN
  );

/** Pass fresh after a 401: Spotify can end a token before the time it gave. */
export async function getAccessToken(fresh = false): Promise<string> {
  if (!fresh && accessToken && Date.now() < accessToken.expiresAt) return accessToken.value;

  const basic = Buffer.from(
    `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
  ).toString("base64");
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: process.env.SPOTIFY_REFRESH_TOKEN ?? "",
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Spotify token request failed: ${res.status}`);

  const data = (await res.json()) as { access_token: string; expires_in: number };
  accessToken = {
    value: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };
  return accessToken.value;
}

/**
 * One request to the Web API. Every call this site makes goes through here, so when Spotify
 * answers 429 everything stops asking until the time it gave has passed. There is no automatic
 * retry: Spotify's guidance is to wait out Retry-After, which for a used-up quota can be hours.
 */
export async function spotifyFetch(path: string): Promise<Response> {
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
    const seconds = Math.max(1, Number(res.headers.get("retry-after")) || 5);
    pausedUntil = Date.now() + seconds * 1000;
    const quota = (await res.text().catch(() => "")).includes("QUOTA_EXCEEDED");
    console.warn(`[spotify] 429${quota ? " (quota used up)" : ""}: no requests for ${seconds}s`);
    throw new SpotifyBusyError(seconds);
  }
  return res;
}

export function toTrack(item: SpotifyTrack): Track {
  // Images come largest first; about 300px is enough for the card.
  const images = item.album?.images ?? [];
  const artwork = images.find((image) => (image.width ?? 0) <= 320) ?? images[0];
  return {
    title: item.name,
    artists: (item.artists ?? []).map((artist) => artist.name).join(", "),
    album: item.album?.name ?? "",
    artwork: artwork?.url ?? null,
    url: item.external_urls?.spotify ?? "https://open.spotify.com",
    durationMs: item.duration_ms,
  };
}

async function read(): Promise<NowPlaying> {
  const current = await spotifyFetch("/me/player/currently-playing");
  // 204 means nothing is open; podcasts and ads come back without a track item.
  if (current.status === 200) {
    const data = (await current.json()) as {
      is_playing: boolean;
      progress_ms: number | null;
      currently_playing_type: string;
      item: SpotifyTrack | null;
    };
    if (data.is_playing && data.item && data.currently_playing_type === "track") {
      return {
        status: "playing",
        track: toTrack(data.item),
        progressMs: data.progress_ms ?? 0,
        fetchedAt: Date.now(),
      };
    }
  }

  // Nothing is playing. What played last is reused for a few minutes before asking again.
  if (lastPlayed && Date.now() - lastPlayed.at < RECENT_CACHE_MS) return lastPlayed.value;

  const recent = await spotifyFetch("/me/player/recently-played?limit=1");
  if (!recent.ok) throw new Error(`Spotify recent request failed: ${recent.status}`);
  const history = (await recent.json()) as {
    items: { track: SpotifyTrack; played_at: string }[];
  };
  const last = history.items[0];
  const value: NowPlaying = last
    ? { status: "recent", track: toTrack(last.track), playedAt: last.played_at }
    : { status: "unavailable" };
  lastPlayed = { value, at: Date.now() };
  return value;
}

export async function getNowPlaying(): Promise<NowPlaying> {
  if (!isSpotifyConfigured()) return { status: "unconfigured" };
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;

  let value: NowPlaying;
  try {
    value = await read();
  } catch (error) {
    // During a pause Spotify is not asked at all; show the last thing known, if anything.
    if (!(error instanceof SpotifyBusyError)) {
      console.error("[now-playing]", error instanceof Error ? error.message : error);
    }
    value = lastPlayed?.value ?? { status: "unavailable" };
  }
  cached = { value, at: Date.now() };
  return value;
}
