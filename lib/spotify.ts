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

let accessToken: { value: string; expiresAt: number } | null = null;
let cached: { value: NowPlaying; at: number } | null = null;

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
  const headers = { Authorization: `Bearer ${await getAccessToken()}` };

  const current = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
    headers,
    cache: "no-store",
  });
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

  const recent = await fetch("https://api.spotify.com/v1/me/player/recently-played?limit=1", {
    headers,
    cache: "no-store",
  });
  if (!recent.ok) throw new Error(`Spotify recent request failed: ${recent.status}`);
  const history = (await recent.json()) as {
    items: { track: SpotifyTrack; played_at: string }[];
  };
  const last = history.items[0];
  return last
    ? { status: "recent", track: toTrack(last.track), playedAt: last.played_at }
    : { status: "unavailable" };
}

export async function getNowPlaying(): Promise<NowPlaying> {
  if (!isSpotifyConfigured()) return { status: "unconfigured" };
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;

  let value: NowPlaying;
  try {
    value = await read();
  } catch (error) {
    console.error("[now-playing]", error instanceof Error ? error.message : error);
    value = { status: "unavailable" };
  }
  cached = { value, at: Date.now() };
  return value;
}
