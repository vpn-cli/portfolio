import { NextRequest, NextResponse } from "next/server";
import { guard, refuse } from "@/lib/recs-guard";
import { REC_LIMITS, normalizeQuery } from "@/lib/recs-shared";
import { SpotifyBusyError, isSpotifyConfigured } from "@/lib/spotify";
import { recallSearch, searchTracks } from "@/lib/spotify-tracks";
import type { TrackResult } from "@/lib/recs-shared";

export const dynamic = "force-dynamic";

// Search results change slowly. The CDN keeps each one for a day and the browser for an hour,
// so only the first person to type a search reaches this function. "Nothing found" is kept for
// less time, in case it was a passing fault.
const RESULTS_CACHE = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";
const EMPTY_CACHE = "public, max-age=300, s-maxage=3600";

const answer = (tracks: TrackResult[]) =>
  NextResponse.json({ tracks }, { headers: { "Cache-Control": tracks.length ? RESULTS_CACHE : EMPTY_CACHE } });

export async function GET(req: NextRequest) {
  const query = normalizeQuery(req.nextUrl.searchParams.get("q") ?? "");
  if (query.length < REC_LIMITS.queryMin || query.length > REC_LIMITS.queryMax) {
    return refuse("Type a little more of the song’s name.", 400);
  }
  if (!isSpotifyConfigured()) return refuse("Song search is switched off right now.", 503);
  // Browsers say where a request comes from. Another site has no reason to use this search.
  if (req.headers.get("sec-fetch-site") === "cross-site") return refuse("That request was blocked.", 403);

  // A search this server still has in memory costs nothing, so it skips the rate limit check
  // (a network call of its own). Anything that goes on to the database or Spotify is counted.
  const known = recallSearch(query);
  if (known) return answer(known);

  const denied = await guard(req, "search");
  if (denied) return denied;

  try {
    return answer(await searchTracks(query));
  } catch (error) {
    if (error instanceof SpotifyBusyError) {
      return refuse("Spotify asked for a short break. Try again in a moment.", 503, error.retryAfter);
    }
    console.error("[recs] search failed:", error instanceof Error ? error.message : error);
    return refuse("Spotify isn’t answering right now. Try again in a minute.", 502);
  }
}
