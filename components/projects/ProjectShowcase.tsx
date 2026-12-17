"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { trackEvent, getOutboundDestination } from "@/lib/analytics";
import { StreamMartDiagram } from "./StreamMartDiagram";
import "./showcase.css";

export interface ShowcaseClip {
  mp4: string;
  webm?: string;
  poster: string;
  caption: string;
}

export interface ShowcaseItem {
  slug: string;
  title: string;
  description: string;
  builtWith: string;
  role: string;
  timeline: string;
  metrics: { value: string; label: string }[];
  repoUrl?: string;
  liveUrl?: string;
  clip: ShowcaseClip;
  /** Set for a project with no UI: the stage shows the diagram first and the recording on request. */
  diagram?: { caption: string };
}

type DiagramView = "diagram" | "clip";

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [query]);
  return matches;
}

function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

function ClipMedia({
  clip,
  title,
  playing,
  mountVideo,
  eager,
}: {
  clip: ShowcaseClip;
  title: string;
  playing: boolean;
  mountVideo: boolean;
  eager: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      video.play().catch(() => {
        // Muted autoplay can still be refused (power saving); the poster stays visible.
      });
    } else {
      video.pause();
    }
  }, [playing, mountVideo]);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={clip.poster}
        alt={`${title} recording`}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
      {mountVideo && (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload={eager ? "auto" : "metadata"}
          poster={clip.poster}
          aria-label={`${title} recording`}
          className="absolute inset-0 h-full w-full object-cover object-top"
        >
          {clip.webm && <source src={clip.webm} type="video/webm" />}
          <source src={clip.mp4} type="video/mp4" />
        </video>
      )}
    </>
  );
}

function ProjectMedia({
  item,
  view,
  playing,
  mountVideo,
  eager,
}: {
  item: ShowcaseItem;
  view: DiagramView;
  playing: boolean;
  mountVideo: boolean;
  eager: boolean;
}) {
  if (item.diagram && view === "diagram") {
    return <StreamMartDiagram active={playing} />;
  }
  return (
    <ClipMedia clip={item.clip} title={item.title} playing={playing} mountVideo={mountVideo} eager={eager} />
  );
}

function captionFor(item: ShowcaseItem, view: DiagramView) {
  return item.diagram && view === "diagram" ? item.diagram.caption : item.clip.caption;
}

function ViewToggle({
  title,
  view,
  onChange,
}: {
  title: string;
  view: DiagramView;
  onChange: (view: DiagramView) => void;
}) {
  const options: { id: DiagramView; label: string }[] = [
    { id: "diagram", label: "Diagram" },
    { id: "clip", label: "Outage drill" },
  ];
  return (
    <div
      role="group"
      aria-label={`${title} preview`}
      className="inline-flex shrink-0 rounded-full bg-[var(--surface-tile-elevated)] p-1"
    >
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          aria-pressed={view === opt.id}
          onClick={() => onChange(opt.id)}
          className={`min-h-[36px] rounded-full px-3.5 text-[14px] font-medium transition-[background-color,color,transform] duration-[var(--m-t-hover)] active:scale-[0.97] ${
            view === opt.id
              ? "bg-[var(--surface-tile)] text-[var(--text-primary)] shadow-[0_1px_2px_oklch(0.2_0.02_var(--tint-hue)/0.08)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/** Phone and tablet: each chapter carries its own picture, playing while on screen. */
function InlineFigure({
  item,
  index,
  view,
  onViewChange,
  enabled,
  reducedMotion,
}: {
  item: ShowcaseItem;
  index: number;
  view: DiagramView;
  onViewChange: (view: DiagramView) => void;
  enabled: boolean;
  reducedMotion: boolean;
}) {
  const [ref, inView] = useInView<HTMLDivElement>(0.35);
  const isDiagram = Boolean(item.diagram && view === "diagram");

  return (
    <figure data-sr="media" className="lg:hidden mb-10">
      <div
        ref={ref}
        className={`relative overflow-hidden rounded-[18px] bg-[var(--bg-canvas-subtle)] ${
          isDiagram ? "min-h-[360px]" : "aspect-[16/10]"
        }`}
      >
        <ProjectMedia
          item={item}
          view={view}
          playing={enabled && inView}
          mountVideo={enabled && !reducedMotion}
          eager={index === 0}
        />
      </div>
      <figcaption className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <span className="text-[14px] leading-relaxed text-[var(--text-secondary)] max-w-[60ch]">
          {captionFor(item, view)}
        </span>
        {item.diagram && <ViewToggle title={item.title} view={view} onChange={onViewChange} />}
      </figcaption>
    </figure>
  );
}

export function ProjectShowcase({ items }: { items: ShowcaseItem[] }) {
  const [active, setActive] = useState(0);
  const [views, setViews] = useState<Record<string, DiagramView>>({});
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [stageRef, stageInView] = useInView<HTMLElement>(0.2);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  // The chapter crossing the middle of the screen owns the stage.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const idx = Number((entry.target as HTMLElement).dataset.index);
          if (!Number.isNaN(idx)) setActive(idx);
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    chapterRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [items.length]);

  const viewOf = (slug: string): DiagramView => views[slug] ?? "diagram";
  const setViewOf = (slug: string, view: DiagramView) => {
    setViews((prev) => ({ ...prev, [slug]: view }));
    trackEvent("project_preview", { project: slug });
  };

  const activeItem = items[active] ?? items[0];
  const activeView = viewOf(activeItem.slug);

  return (
    <section aria-label="Projects" className="lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 xl:gap-24">
      {/* Desktop stage: pinned while the chapters scroll past */}
      <div className="hidden lg:block">
        <figure ref={stageRef} data-reveal data-reveal-order="3" className="showcase-sticky">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-[var(--bg-canvas-subtle)]">
            {items.map((item, i) => {
              const state = i === active ? "active" : i < active ? "before" : "after";
              return (
                <div
                  key={item.slug}
                  data-state={state}
                  inert={i !== active}
                  className="showcase-layer absolute inset-0"
                >
                  <div className="showcase-layer-inner absolute inset-0">
                    <ProjectMedia
                      item={item}
                      view={viewOf(item.slug)}
                      playing={isDesktop && stageInView && i === active}
                      mountVideo={isDesktop && !reducedMotion}
                      eager={i === 0}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <figcaption className="mt-4 space-y-2">
            <div className="flex items-center justify-between gap-4">
              <nav aria-label="Jump to project" className="flex items-center gap-5">
                {items.map((item, i) => (
                  <a
                    key={item.slug}
                    href={`#${item.slug}`}
                    aria-current={i === active ? "true" : undefined}
                    className={`showcase-tab inline-flex min-h-[44px] items-center text-[15px] font-medium transition-colors duration-[var(--m-t-hover)] ${
                      i === active
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {item.title}
                  </a>
                ))}
              </nav>
              {activeItem.diagram && (
                <ViewToggle
                  title={activeItem.title}
                  view={activeView}
                  onChange={(v) => setViewOf(activeItem.slug, v)}
                />
              )}
            </div>
            <p
              key={`${activeItem.slug}-${activeView}`}
              className="showcase-caption min-h-[3.2em] text-[14px] leading-relaxed text-[var(--text-secondary)] max-w-[62ch]"
            >
              {captionFor(activeItem, activeView)}
            </p>
          </figcaption>
        </figure>
      </div>

      {/* Chapters */}
      <div>
        {items.map((item, i) => {
          const view = viewOf(item.slug);
          return (
            <article
              key={item.slug}
              id={item.slug}
              ref={(el) => {
                chapterRefs.current[i] = el;
              }}
              data-index={i}
              aria-labelledby={`${item.slug}-title`}
              className={`scroll-mt-24 lg:min-h-[86vh] lg:flex lg:flex-col lg:justify-center ${
                i === 0 ? "pb-24 lg:pb-0" : "py-24 lg:py-0"
              }`}
            >
              <InlineFigure
                item={item}
                index={i}
                view={view}
                onViewChange={(v) => setViewOf(item.slug, v)}
                enabled={!isDesktop}
                reducedMotion={reducedMotion}
              />

              <h2
                id={`${item.slug}-title`}
                data-sr
                className="font-display font-medium text-[clamp(2.5rem,4.2vw,3.5rem)] leading-[1.02] tracking-[-0.035em] text-[var(--text-primary)]"
              >
                {item.title}
              </h2>

              <p data-sr className="mt-5 text-[17px] sm:text-[18px] leading-[1.55] text-[var(--text-primary)] max-w-[44ch]">
                {item.description}
              </p>

              {item.metrics.length > 0 && (
                <dl data-sr className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
                  {item.metrics.map((m) => (
                    <div key={m.label} className="flex items-baseline gap-3 sm:flex-col sm:gap-1.5">
                      <dt className="order-2 text-[14px] leading-snug text-[var(--text-secondary)]">{m.label}</dt>
                      <dd className="order-1 shrink-0 text-[26px] sm:text-[28px] font-medium leading-none tracking-[-0.02em] tabular-nums text-[var(--text-primary)]">
                        {m.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              <dl data-sr className="mt-9 grid grid-cols-2 gap-x-6 gap-y-4 text-[15px] leading-snug">
                <div>
                  <dt className="text-[14px] text-[var(--text-secondary)]">Role</dt>
                  <dd className="mt-1 text-[var(--text-primary)]">{item.role}</dd>
                </div>
                <div>
                  <dt className="text-[14px] text-[var(--text-secondary)]">When</dt>
                  <dd className="mt-1 text-[var(--text-primary)]">{item.timeline}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[14px] text-[var(--text-secondary)]">Built with</dt>
                  <dd className="mt-1 text-[var(--text-primary)]">{item.builtWith}</dd>
                </div>
              </dl>

              <div data-sr className="mt-10 flex flex-wrap items-center gap-3">
                <TransitionLink
                  href={`/work/${item.slug}`}
                  trackLocation="all_projects"
                  trackLabel={`Read case study: ${item.title}`}
                  className="btn-primary group/cta rounded-full px-5 text-[15px]"
                >
                  <span>Read the case study</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-[var(--m-t-ui)] ease-[var(--m-ease-out)] motion-safe:group-hover/cta:translate-x-1"
                    aria-hidden="true"
                  />
                </TransitionLink>

                {item.repoUrl && (
                  <a
                    href={item.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-ph-capture-attribute-location="all_projects"
                    onClick={() =>
                      trackEvent("outbound_click", {
                        destination: getOutboundDestination(item.repoUrl!, "project_repo"),
                        url: item.repoUrl!,
                        location: "all_projects",
                        label: `${item.title} Source`,
                      })
                    }
                    className="btn-secondary rounded-full px-5 text-[15px]"
                  >
                    <SiGithub className="h-4 w-4" aria-hidden="true" />
                    <span>Source</span>
                  </a>
                )}

                {item.liveUrl && (
                  <a
                    href={item.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-ph-capture-attribute-location="all_projects"
                    onClick={() =>
                      trackEvent("outbound_click", {
                        destination: getOutboundDestination(item.liveUrl!, "project_live"),
                        url: item.liveUrl!,
                        location: "all_projects",
                        label: `${item.title} Live demo`,
                      })
                    }
                    className="group/live inline-flex min-h-[44px] items-center gap-1.5 px-2 text-[15px] font-medium text-[var(--text-primary)] transition-colors duration-[var(--m-t-hover)] hover:text-[var(--accent-text)]"
                  >
                    <span>Live demo</span>
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-[var(--m-t-ui)] ease-[var(--m-ease-out)] motion-safe:group-hover/live:-translate-y-0.5 motion-safe:group-hover/live:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
