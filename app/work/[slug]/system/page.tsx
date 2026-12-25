import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@/content/site";
import { shownSystemPages, systemPage } from "@/data/systems";
import { SystemPageView } from "@/components/system-study/SystemPageView";

// The second page of a project: the system behind it. Which projects have one, and whether it is
// finished, stands in data/systems/index.ts. A page that is not finished is "not found" in the build.
// punkrose has its own folder beside this one.

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return shownSystemPages().map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = systemPage(slug);
  if (!page) return { title: "Page not found" };

  const title = `${page.title}: the system · ${siteConfig.name}`;
  return {
    title,
    description: page.description,
    // A page that is still being written is for the dev server only.
    robots: page.ready ? undefined : { index: false, follow: false },
    openGraph: {
      title,
      description: page.description,
      url: `/work/${page.slug}/system`,
      siteName: siteConfig.name,
      locale: "en_US",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: page.description,
    },
  };
}

export default async function SystemRoute({ params }: Props) {
  const { slug } = await params;
  const page = systemPage(slug);
  if (!page) notFound();
  return <SystemPageView page={page} />;
}
