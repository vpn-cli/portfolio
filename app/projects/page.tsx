import type { Metadata } from "next";
import { siteConfig } from "@/content/site";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { ProjectShowcase, type ShowcaseItem } from "@/components/projects/ProjectShowcase";

export const metadata: Metadata = {
  title: `Selected Work | ${siteConfig.name}`,
  description: "Featured engineering projects and technical case studies.",
};

// lead: one plain sentence per project, restating what the repo, README and metrics already show.
const PROJECT_WORK_META: Record<
  string,
  { lead: string; builtWith: string; description: string; diagramCaption?: string }
> = {
  appforge: {
    lead: "Describe an app in a sentence. AppForge builds the interface and the Postgres tables behind it.",
    builtWith: "Next.js 16 · Zod AST · Groq / Gemini",
    description:
      "AI app builder with pre-first-chunk failover, strict Zod AST validation (81.4% eval pass rate, 92.8% valid nodes), and parameterized Postgres DDL.",
  },
  sockets: {
    lead: "Live scores pushed to every fan across multiple Node.js servers, with nothing lost on the way.",
    builtWith: "Node.js · WebSockets · Redis 7",
    description:
      "Horizontally scaled WebSocket sports cluster verified across 625,000 deliveries (0 lost, 98.649% ≤ 400ms) with 500-seq pause dedupe and coalesced replay.",
  },
  "stream-mart": {
    lead: "A store backend that keeps taking orders while Kafka is down, and fulfils them all once it is back.",
    builtWith: "Kafka KRaft · PostgreSQL · SKIP LOCKED",
    description:
      "Event-driven backend with SKIP LOCKED outbox relays and idempotent eachBatch consumers delivering 375.75 checkouts/s (+7.76×) at zero lag.",
    diagramCaption:
      "Diagram of the transactional outbox in payment-service, drawn from the repo. StreamMart is a backend with no UI of its own.",
  },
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

const containerClass = "mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-10 2xl:px-14";

const navLinkClass =
  "inline-flex min-h-[44px] items-center text-[15px] font-medium transition-colors duration-[var(--m-t-hover)]";

export default function ProjectsPage() {
  const items = siteConfig.projects.map(toShowcaseItem);

  return (
    <main className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className={containerClass}>
        <header data-reveal data-reveal-order="1" className="flex items-center justify-between gap-6 py-5">
          <TransitionLink
            href="/"
            trackLocation="projects_header"
            trackLabel="Home"
            className="inline-flex min-h-[44px] items-center text-[16px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
          >
            {siteConfig.name}
          </TransitionLink>
          <nav aria-label="Site" className="flex items-center gap-5 sm:gap-7">
            <span aria-current="page" className={`${navLinkClass} text-[var(--text-primary)]`}>
              Work
            </span>
            <TransitionLink
              href="/about"
              trackLocation="projects_header"
              trackLabel="About"
              className={`${navLinkClass} text-[var(--text-secondary)] hover:text-[var(--text-primary)]`}
            >
              About
            </TransitionLink>
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              data-ph-capture-attribute-location="projects_header"
              className={`${navLinkClass} text-[var(--text-secondary)] hover:text-[var(--text-primary)]`}
            >
              Résumé
            </a>
          </nav>
        </header>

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
            Three projects: an AI app builder, a live sports engine, and an event-driven store. Each one links to a
            case study that shows how every number was measured.
          </p>
        </section>
      </div>

      {/* The work sits on one dark field, like prints on a gallery wall */}
      <div className="showcase-field">
        <div className={`${containerClass} py-20 sm:py-24 lg:py-[6vh]`}>
          <ProjectShowcase items={items} />
        </div>
      </div>

      <div className={containerClass}>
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

        <footer className="flex flex-col gap-2 py-8 text-[14px] text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {siteConfig.name}</span>
          <div className="flex items-center gap-6">
            {siteConfig.socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center transition-colors duration-[var(--m-t-hover)] hover:text-[var(--text-primary)]"
              >
                {s.label}
              </a>
            ))}
          </div>
        </footer>
      </div>
    </main>
  );
}
