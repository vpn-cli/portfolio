import { NextResponse } from "next/server";
import { getNowPlaying } from "@/lib/spotify";

export const dynamic = "force-dynamic";

export async function GET() {
  const nowPlaying = await getNowPlaying();
  return NextResponse.json(nowPlaying, {
    // Shared by every visitor at the edge, so traffic never reaches Spotify more than a few times a minute.
    headers: { "Cache-Control": "public, max-age=0, s-maxage=15, stale-while-revalidate=30" },
  });
}
