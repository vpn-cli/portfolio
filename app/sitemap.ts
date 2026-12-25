import type { MetadataRoute } from "next";
import { siteConfig } from "@/content/site";
import { FUN_PROJECTS } from "@/content/fun";
import { readySystemSlugs } from "@/data/systems";

// Every page meant to be found. /work is the same page as /projects, so only /projects is listed.
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: new URL(path, siteConfig.url).toString(),
    priority,
  });

  return [
    page("/", 1),
    page("/projects", 0.9),
    ...siteConfig.projects.map((project) => page(`/work/${project.slug}`, 0.8)),
    ...FUN_PROJECTS.map((project) => page(`/work/${project.slug}`, 0.8)),
    // punkrose has a second page: the system behind the screens.
    page("/work/punkrose/system", 0.7),
    // So have the projects whose system page is finished (data/systems/index.ts).
    ...readySystemSlugs().map((slug) => page(`/work/${slug}/system`, 0.7)),
    page("/about", 0.7),
  ];
}
