import type { Metadata } from "next";
import { siteConfig } from "@/content/site";
import { punkrose } from "@/data/punkrose";
import { DesignStudyView } from "@/components/design-study/DesignStudyView";

// A project made for fun, told from the design side. It is not one of siteConfig.projects (the four
// engineering projects), so it has its own page here and not a place in [slug].
const title = `${punkrose.title} · ${siteConfig.name}`;
const description = `${punkrose.tagline} A design case study: the materials, the colour, the gestures, and the choices behind them.`;

// The preview picture comes from opengraph-image.tsx beside this file.
export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url: `/work/${punkrose.slug}`,
    siteName: siteConfig.name,
    locale: "en_US",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function PunkrosePage() {
  return <DesignStudyView study={punkrose} />;
}
