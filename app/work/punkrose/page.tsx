import type { Metadata } from "next";
import { siteConfig } from "@/content/site";
import { punkrose } from "@/data/punkrose";
import { punkroseSystem } from "@/data/punkrose-system";
import { DesignStudyView } from "@/components/design-study/DesignStudyView";
import type { SystemSide } from "@/components/design-study/SystemPanel";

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

// What the design page shows of the system study: its own words and numbers, so the two pages agree.
const system: SystemSide = {
  href: `/work/${punkrose.slug}/system`,
  gates: punkroseSystem.request.gates,
  map: punkroseSystem.situation.map,
  median: punkroseSystem.metrics[1].value,
  hand: punkroseSystem.teaser.hand,
  text: punkroseSystem.teaser.text,
  source: punkroseSystem.teaser.source,
  cta: punkroseSystem.teaser.cta,
};

export default function PunkrosePage() {
  return <DesignStudyView study={punkrose} system={system} />;
}
