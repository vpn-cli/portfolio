export type CrawlerKind = "search" | "ai_crawler" | "ai_answer" | "link_preview";

export interface Crawler {
  name: string;
  kind: CrawlerKind;
}

// The first entry found in the user agent wins, so order matters: Telegram's agent says
// "like TwitterBot", so TelegramBot is listed before Twitterbot.
const CRAWLERS: ReadonlyArray<Crawler> = [
  // An AI assistant reading the page to answer someone, or indexing it for AI answers.
  { name: "ChatGPT-User", kind: "ai_answer" },
  { name: "OAI-SearchBot", kind: "ai_answer" },
  { name: "Claude-User", kind: "ai_answer" },
  { name: "Claude-SearchBot", kind: "ai_answer" },
  { name: "Perplexity-User", kind: "ai_answer" },
  { name: "PerplexityBot", kind: "ai_answer" },
  // Collecting pages to train models.
  { name: "GPTBot", kind: "ai_crawler" },
  { name: "ClaudeBot", kind: "ai_crawler" },
  { name: "CCBot", kind: "ai_crawler" },
  { name: "Bytespider", kind: "ai_crawler" },
  { name: "Amazonbot", kind: "ai_crawler" },
  { name: "meta-externalagent", kind: "ai_crawler" },
  // Someone pasted the link into one of these apps, which fetched it to draw a preview.
  { name: "LinkedInBot", kind: "link_preview" },
  { name: "Slackbot", kind: "link_preview" },
  { name: "Discordbot", kind: "link_preview" },
  { name: "WhatsApp", kind: "link_preview" },
  { name: "TelegramBot", kind: "link_preview" },
  { name: "Twitterbot", kind: "link_preview" },
  { name: "facebookexternalhit", kind: "link_preview" },
  // Search engines.
  { name: "Googlebot", kind: "search" },
  { name: "Bingbot", kind: "search" },
  { name: "DuckDuckBot", kind: "search" },
  { name: "Applebot", kind: "search" },
  { name: "YandexBot", kind: "search" },
];

const LOWERED = CRAWLERS.map((crawler) => ({ ...crawler, needle: crawler.name.toLowerCase() }));

export function classifyCrawler(ua: string | null): Crawler | null {
  if (!ua) return null;
  const lower = ua.toLowerCase();
  const match = LOWERED.find((crawler) => lower.includes(crawler.needle));
  return match ? { name: match.name, kind: match.kind } : null;
}
