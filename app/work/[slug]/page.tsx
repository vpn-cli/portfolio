import { notFound } from "next/navigation";
import { siteConfig } from "@/content/site";
import { CaseStudyView } from "@/components/case-study/CaseStudyView";
import { readySystemSlugs } from "@/data/systems";
import type { Metadata } from "next";

export function generateStaticParams() {
  return siteConfig.projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = siteConfig.projects.find((p) => p.slug === slug);
  if (!project) return { title: "Project Not Found" };

  const title = `${project.title} · ${siteConfig.name}`;
  // The preview picture comes from opengraph-image.tsx beside this file.
  return {
    title,
    description: project.tagline,
    openGraph: {
      title,
      description: project.tagline,
      url: `/work/${project.slug}`,
      siteName: siteConfig.name,
      locale: "en_US",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.tagline,
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = siteConfig.projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  // Filter out all TODO (unsourced) metrics so they are never rendered or serialized into HTML
  const sanitizedProject = {
    ...project,
    metrics: project.metrics.filter((m) => !m.isTodo),
  };

  // The switch to the system page stands on the case study only when that page is finished.
  return <CaseStudyView project={sanitizedProject} system={readySystemSlugs().includes(slug)} />;
}

