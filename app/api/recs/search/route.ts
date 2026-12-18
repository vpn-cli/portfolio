import { NextRequest, NextResponse } from "next/server";
import { guard, refuse } from "@/lib/recs-guard";
import { REC_LIMITS, normalizeQuery } from "@/lib/recs-shared";
import { isSpotifyConfigured } from "@/lib/spotify";
import { SpotifyBusyError, recallSearch, searchTracks } from "@/lib/spotify-tracks";

export const dynamic = "force-dynamic";

// Search results change slowly. The CDN keeps each one for an hour and the browser for five
// minutes, so only the first person to type a search reaches this function, and Spotify.
const RESULTS_CACHE = "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400";

export async function GET(req: NextRequest) {
  const query = normalizeQuery(req.nextUrl.searchParams.get("q") ?? "");
  if (query.length < REC_LIMITS.queryMin || query.length > REC_LIMITS.queryMax) {
    return refuse("Type a little more of the song’s name.", 400);
  }
  if (!isSpotifyConfigured()) return refuse("Song search is switched off right now.", 503);
  // Browsers say where a request comes from. Another site has no reason to use this search.
  if (req.headers.get("sec-fetch-site") === "cross-site") return refuse("That request was blocked.", 403);

  // A search this server has already answered costs nothing, so it skips the rate limit check
  // (a network call of its own). Only a search that reaches Spotify is counted.
  const known = recallSearch(query);
  if (known) return NextResponse.json({ tracks: known }, { headers: { "Cache-Control": RESULTS_CACHE } });

  const denied = await guard(req, "search");
  if (denied) return denied;

  try {
    const tracks = await searchTracks(query);
    return NextResponse.json({ tracks }, { headers: { "Cache-Control": RESULTS_CACHE } });
  } catch (error) {
    if (error instanceof SpotifyBusyError) {
      return refuse("Spotify asked for a short break. Try again in a moment.", 503, error.retryAfter);
    }
    console.error("[recs] search failed:", error instanceof Error ? error.message : error);
    return refuse("Spotify isn’t answering right now. Try again in a minute.", 502);
  }
}
