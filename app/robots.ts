import type { MetadataRoute } from "next";
import { siteConfig } from "@/content/site";

// Crawlers may read every page. The API answers visitors' browsers, not search results.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: new URL("/sitemap.xml", siteConfig.url).toString(),
  };
}
