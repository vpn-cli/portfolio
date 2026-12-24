import type { Metadata } from "next";
import { siteConfig } from "@/content/site";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { PageFooter, PageHeader, pageContainer } from "@/components/surfaces/PageFrame";
import { ProjectShowcase, type ShowcaseItem } from "@/components/projects/ProjectShowcase";
import { ArrowDown } from "lucide-react";
import { PROJECT_WORK_META } from "@/data/project-work-meta";
import { FunRoom } from "@/components/fun/FunRoom";
import { FUN_PROJECTS } from "@/content/fun";
import "@/components/surfaces/paper.css";

export const metadata: Metadata = {
  title: `Selected Work | ${siteConfig.name}`,
  description: "Featured engineering projects and technical case studies.",
};


function toShowcaseItem(project: (typeof siteConfig.projects)[number]): ShowcaseItem {
  const meta = PROJECT_WORK_META[project.slug];
  const demoUrl = project.links?.demo || project.liveUrl;
  const repoUrl = project.links?.repo || project.githubUrl;
  const clip = project.heroClip ?? {
    mp4: project.videoUrl ?? "",
    poster: project.videoPoster ?? project.image,
    caption: project.tagline,
  };

  return {
    slug: project.slug,
    title: project.title,
    lead: meta?.lead ?? project.tagline,
    description: meta?.description ?? project.tagline,
    builtWith: meta?.builtWith ?? project.stack.slice(0, 3).join(" · "),
    role: project.role,
    timeline: project.timeline,
    metrics: (project.metrics || [])
      .filter((m) => !m.isTodo && !m.isConfig)
      .slice(0, 3)
      .map((m) => ({ value: m.value, label: m.label })),
    repoUrl,
    // A "demo" that only points back at GitHub is not a live app; Source already covers it.
    liveUrl: demoUrl && !demoUrl.includes("github.com") ? demoUrl : undefined,
    clip,
    diagram: meta?.diagramCaption ? { caption: meta.diagramCaption } : undefined,
  };
}

export default function ProjectsPage() {
  const items = siteConfig.projects.map(toShowcaseItem);

  return (
    <main className="warm-scope min-h-screen">
      <div className={pageContainer}>
        <PageHeader current="/projects" trackLocation="projects_header" />

        <section aria-labelledby="work-title" className="pt-14 pb-20 sm:pt-20 sm:pb-28 lg:pb-32">
          <h1
            id="work-title"
            data-reveal
            data-reveal-order="2"
            className="font-display font-medium text-[clamp(3rem,7.5vw,6.5rem)] leading-[0.95] tracking-[-0.045em]"
          >
            Selected work
          </h1>
          <p
            data-reveal
            data-reveal-order="2.5"
            className="mt-8 max-w-[52ch] text-[18px] sm:text-[20px] leading-[1.5] text-[var(--text-primary)]"
          >
            Four projects: an AI app builder, a live sports engine, an event-driven store, and the sounds this site
            makes, as an npm package. Each one links to a case study that shows where every number came from.
          </p>
          {/* Down this page to each project, not to its case study: every button wears its project's colours. */}
          <nav data-reveal data-reveal-order="3" aria-label="Jump to a project" className="project-jumps mt-10 flex flex-wrap gap-2.5 sm:gap-3">
            {items.map((item) => (
              <a key={item.slug} href={`#${item.slug}`} data-project-theme={item.slug} className="project-jump">
                {item.title}
                <ArrowDown className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
              </a>
            ))}
            {/* The room after the four projects: one made for fun, told from the design side. */}
            <a href="#made-for-fun" data-project-theme={FUN_PROJECTS[0].slug} className="project-jump">
              Made for fun
              <ArrowDown className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
            </a>
          </nav>
        </section>
      </div>

      {/* Each project sits on a field in its own colours, like prints on a gallery wall */}
      <ProjectShowcase items={items} containerClassName={`${pageContainer} pt-24 pb-20 sm:pb-24 lg:py-[6vh]`} />

      <div className={pageContainer}>
        <FunRoom place="projects" />

        <section
          aria-labelledby="work-contact"
          className="mt-20 mb-6 rounded-[28px] bg-[var(--bg-canvas-subtle)] px-6 py-14 sm:px-12 sm:py-20 lg:mt-32"
        >
          <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-24">
            <div>
              <h2
                id="work-contact"
                data-sr
                className="font-display font-medium text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.98] tracking-[-0.04em]"
              >
                Let&apos;s talk.
              </h2>
              <p data-sr className="mt-6 max-w-[40ch] text-[18px] leading-[1.5] text-[var(--text-primary)]">
                Roles, collaborations, or a chat about backend systems or drawing.
              </p>
            </div>
            <div data-sr className="flex flex-wrap items-center gap-3 lg:justify-end">
              <TransitionLink
                href={`mailto:${siteConfig.email}`}
                trackLocation="projects_footer"
                trackLabel="Send email"
                className="btn-primary rounded-full px-6 text-[15px]"
              >
                Email me
              </TransitionLink>
              <TransitionLink
                href="/about"
                trackLocation="projects_footer"
                trackLabel="About"
                className="btn-secondary rounded-full px-6 text-[15px]"
              >
                About me
              </TransitionLink>
            </div>
          </div>
        </section>

        <PageFooter />
      </div>
    </main>
  );
}
