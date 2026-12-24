import type { Metadata } from "next";
import { siteConfig } from "@/content/site";
import { punkroseSystem } from "@/data/punkrose-system";
import { SystemStudyView } from "@/components/system-study/SystemStudyView";

// The second page of punkrose: the system behind the screens. The design study is the page above this one.
const title = `${punkroseSystem.title}: the system · ${siteConfig.name}`;
const description = `${punkroseSystem.tagline} The login, the one door for every request, the cache, the limits, and what happens when a part is gone.`;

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
