"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/content/site";
import { PROJECT_WORK_META } from "@/data/project-work-meta";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { whenPageRevealed } from "@/lib/page-reveal";
import "@/components/projects/project-themes.css";

type Card = {
  slug: string;
  title: string;
  lead: string;
  role: string;
  media: { mp4: string; webm?: string; poster: string };
  /** The clip is a drawn diagram, not a recording of a screen, and the card says so. */
  diagram: boolean;
};

// StreamMart is a backend with no UI: its clip is the drawn film of the outage drill.
const DIAGRAMS = new Set(["stream-mart"]);

function toCard(project: (typeof siteConfig.projects)[number]): Card {
  const clip = project.heroClip;
  return {
    slug: project.slug,
    title: project.title,
    lead: PROJECT_WORK_META[project.slug]?.lead ?? project.tagline,
    role: project.role,
    media: {
      mp4: clip?.mp4 ?? project.videoUrl ?? "",
      webm: clip?.webm,
      poster: clip?.poster ?? project.videoPoster ?? project.image,
    },
    diagram: DIAGRAMS.has(project.slug),
  };
}

function WorkCard({ card }: { card: Card }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // A browser fetches a video's poster straight away, even below the fold, where it would compete with
  // the hero for the first paint. Nobody can scroll while the intro or the curtain covers the page, so
  // the poster is set once the page is on show, or sooner if the card is already in view (a link to
  // #work, or a scroll position the browser put back).
  const [poster, setPoster] = useState<string>();
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const show = () => setPoster(card.media.poster);
    const near = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && show());
    near.observe(video);
    const stopWaiting = whenPageRevealed(show);
    return () => {
      near.disconnect();
      stopWaiting();
    };
  }, [card.media.poster]);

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
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="none"
            poster={poster}
            aria-hidden="true"
            tabIndex={-1}
          >
            {card.media.webm && <source src={card.media.webm} type="video/webm" />}
            <source src={card.media.mp4} type="video/mp4" />
          </video>
        </span>

        <span className="work-card-body">
          <span className="flex flex-wrap gap-2">
            <span className="pt-pill">
              <span className="pt-pill-dot" aria-hidden="true" />
              {card.role}
            </span>
            {card.diagram && <span className="pt-pill">Diagram</span>}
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
