import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { classifyCrawler } from "@/lib/crawlers";

// Crawlers and link-preview bots never run the page's JavaScript, so PostHog in the browser
// never sees them. Each one is sent to PostHog from here as a crawler_visit event instead.
// Nothing is stored about the request beyond the bot's name, the path and the country.
export function middleware(req: NextRequest, event: NextFetchEvent) {
  if (req.method !== "GET") return NextResponse.next();

  const crawler = classifyCrawler(req.headers.get("user-agent"));
  if (!crawler) return NextResponse.next();

  const properties = {
    crawler: crawler.name,
    kind: crawler.kind,
    path: req.nextUrl.pathname,
    country: req.headers.get("x-vercel-ip-country")?.trim().toUpperCase() || "XX",
  };

  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (process.env.VERCEL_ENV !== "production" || !key) {
    console.log("[crawler_visit]", properties);
    return NextResponse.next();
  }

  const host = (process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com").replace(/\/+$/, "");
  event.waitUntil(
    fetch(`${host}/i/v0/e/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: key,
        event: "crawler_visit",
        distinct_id: `crawler:${crawler.name}`,
        properties: { ...properties, $process_person_profile: false },
      }),
    }).catch(() => {})
  );

  return NextResponse.next();
}

export const config = {
  // Pages only: no build assets, images, API routes, the PostHog proxy, files such as
  // robots.txt, or link-preview images, which a preview bot fetches right after the page.
  matcher: ["/((?!_next/static|_next/image|ingest|api|.*opengraph-image|.*twitter-image|.*\\..*).*)"],
};
