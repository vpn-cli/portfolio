"use client";

import { useRef } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/content/site";
import { PROJECT_WORK_META } from "@/data/project-work-meta";
import { TransitionLink } from "@/components/motion/RouteTransition";
import "@/components/projects/project-themes.css";

type Card = {
  slug: string;
  title: string;
  lead: string;
  role: string;
  media:
    | { kind: "video"; mp4: string; webm?: string; poster: string }
    | { kind: "diagram"; image: string };
};

// StreamMart is a backend with no UI: its card shows the architecture diagram from the repo.
const DIAGRAMS: Record<string, string> = {
  "stream-mart": "/projects/teaser-stream-mart.webp",
};

function toCard(project: (typeof siteConfig.projects)[number]): Card {
  const diagram = DIAGRAMS[project.slug];
  const clip = project.heroClip;
  return {
    slug: project.slug,
    title: project.title,
    lead: PROJECT_WORK_META[project.slug]?.lead ?? project.tagline,
    role: project.role,
    media: diagram
      ? { kind: "diagram", image: diagram }
      : {
          kind: "video",
          mp4: clip?.mp4 ?? project.videoUrl ?? "",
          webm: clip?.webm,
          poster: clip?.poster ?? project.videoPoster ?? project.image,
        },
  };
}

function WorkCard({ card }: { card: Card }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // The recording plays only while a mouse rests on the card; touch shows the still.
  const play = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    void videoRef.current?.play().catch(() => {});
  };
  const pause = () => videoRef.current?.pause();

  return (
    <li data-project-theme={card.slug} className="work-card" data-sr>
      <TransitionLink
        href={`/work/${card.slug}`}
        trackLocation="home_work"
        trackLabel={card.title}
        data-cursor-label="Open case study"
        className="work-card-link"
        onPointerEnter={play}
        onPointerLeave={pause}
      >
        <span className="work-card-media">
          {card.media.kind === "video" ? (
            <video
              ref={videoRef}
              muted
              loop
              playsInline
              preload="none"
              poster={card.media.poster}
              aria-hidden="true"
              tabIndex={-1}
            >
              {card.media.webm && <source src={card.media.webm} type="video/webm" />}
              <source src={card.media.mp4} type="video/mp4" />
            </video>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={card.media.image} alt="" loading="lazy" decoding="async" />
          )}
        </span>

        <span className="work-card-body">
          <span className="flex flex-wrap gap-2">
            <span className="pt-pill">
              <span className="pt-pill-dot" aria-hidden="true" />
              {card.role}
            </span>
            {card.media.kind === "diagram" && <span className="pt-pill">Diagram</span>}
          </span>
          <span className="work-card-title">{card.title}</span>
          <span className="work-card-lead">{card.lead}</span>
          <span className="work-card-go" aria-hidden="true">
            <ArrowUpRight className="h-5 w-5" strokeWidth={2.2} />
          </span>
        </span>
      </TransitionLink>
    </li>
  );
}

export function WorkStrip() {
  const cards = siteConfig.projects.map(toCard);

  return (
    <section id="work" aria-labelledby="work-title" data-story="home-work" className="home-section">
      <div className="home-section-head">
        <h2 id="work-title" data-sr="rise" className="home-h2">
          <span>Selected work</span>
        </h2>
        <TransitionLink href="/projects" trackLocation="home_work" className="home-link">
          <span className="home-link-text">All projects</span>
          <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
        </TransitionLink>
      </div>
      <ul className="work-grid">
        {cards.map((card) => (
          <WorkCard key={card.slug} card={card} />
        ))}
      </ul>
    </section>
  );
}
