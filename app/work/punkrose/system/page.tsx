import type { Metadata } from "next";
import { siteConfig } from "@/content/site";
import { punkroseSystem } from "@/data/punkrose-system";
import { SystemStudyView } from "@/components/system-study/SystemStudyView";

// The second page of punkrose: the system behind the screens. The design study is the page above this one.
const title = `${punkroseSystem.title}: the system · ${siteConfig.name}`;
// The description names the two halves of the page once, in plain words.
const description = `${punkroseSystem.tagline} High level: the parts, the journeys through them and the choices. Low level: the tables, the keys in Redis, the routes and the code.`;

// The preview picture comes from opengraph-image.tsx beside this file.
export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url: `/work/${punkroseSystem.slug}/system`,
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

export default function PunkroseSystemPage() {
  return <SystemStudyView study={punkroseSystem} />;
}
