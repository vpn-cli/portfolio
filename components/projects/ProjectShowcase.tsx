"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { trackEvent, getOutboundDestination } from "@/lib/analytics";
import { StreamMartDiagram } from "./StreamMartDiagram";
import "./project-themes.css";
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
  /** One plain sentence on what the project does, read before the technical detail. */
  lead: string;
  description: string;
  builtWith: string;
  role: string;
  timeline: string;
  metrics: { value: string; label: string }[];
  repoUrl?: string;
  liveUrl?: string;
  clip: ShowcaseClip;
  /** Set for a project with no UI: the stage plays its drawn film first and offers the step-by-step diagram. */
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
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold },
    );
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
    <ClipMedia
      clip={item.clip}
      title={item.title}
      playing={playing}
      mountVideo={mountVideo}
      eager={eager}
    />
  );
}

function captionFor(item: ShowcaseItem, view: DiagramView) {
  return item.diagram && view === "diagram"
    ? item.diagram.caption
    : item.clip.caption;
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
    { id: "clip", label: "Outage drill" },
    { id: "diagram", label: "Step by step" },
  ];
  return (
    <div
      role="group"
      aria-label={`${title} preview`}
      className="inline-flex shrink-0 rounded-full bg-[var(--pt-chip)] p-1"
    >
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          aria-pressed={view === opt.id}
          onClick={() => onChange(opt.id)}
          className={`min-h-[36px] rounded-full px-3.5 text-[14px] font-medium transition-[background-color,color,transform] duration-[var(--m-t-hover)] active:scale-[0.97] ${
            view === opt.id
              ? "bg-[var(--pt-ink)] text-[var(--pt-field)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/** The projects by name, each a jump to its chapter, with the one on screen marked. */
function ProjectTabs({
  items,
  active,
  className,
  hidden = false,
}: {
  items: ShowcaseItem[];
  active: number;
  className: string;
  hidden?: boolean;
}) {
  const row = useRef<HTMLElement>(null);

  // Where the names don't all fit across, the row follows the project on screen.
  useEffect(() => {
    const tab = row.current?.children[active] as HTMLElement | undefined;
    if (!row.current || !tab) return;
    row.current.scrollTo({
      left: tab.offsetLeft - (row.current.clientWidth - tab.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [active]);

  return (
    <nav ref={row} aria-label="Projects on this page" className={className} data-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <a
          key={item.slug}
          href={`#${item.slug}`}
          aria-current={i === active ? "true" : undefined}
          className="showcase-tab"
        >
          {item.title}
        </a>
      ))}
    </nav>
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
        className={`showcase-screen relative overflow-hidden rounded-[16px] ${isDiagram ? "min-h-[360px]" : "aspect-[16/10]"}`}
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
        {item.diagram && (
          <ViewToggle title={item.title} view={view} onChange={onViewChange} />
        )}
      </figcaption>
    </figure>
  );
}

export function ProjectShowcase({
  items,
  containerClassName,
}: {
  items: ShowcaseItem[];
  /** Width and padding of the content inside the full-width field */
  containerClassName: string;
}) {
  const [active, setActive] = useState(0);
  const [views, setViews] = useState<Record<string, DiagramView>>({});
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [stageRef, stageInView] = useInView<HTMLElement>(0.2);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const fieldTop = useRef<HTMLDivElement>(null);
  const [pastIntro, setPastIntro] = useState(false);

  // The bar comes in once the field reaches the top of the screen: until then the page's own buttons
  // to the same places are still in view, or just above.
  useEffect(() => {
    if (!fieldTop.current) return;
    const io = new IntersectionObserver(
      ([entry]) => setPastIntro(!entry.isIntersecting && entry.boundingClientRect.top < 9),
      { rootMargin: "-8px 0px 0px 0px" },
    );
    io.observe(fieldTop.current);
    return () => io.disconnect();
  }, []);

  // The chapter crossing the middle of the screen owns the stage.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const idx = Number((entry.target as HTMLElement).dataset.index);
          if (!entry.isIntersecting) {
            // Scrolled back above the first chapter: the stage returns to the first project.
            if (idx === 0 && entry.boundingClientRect.top > 0) setActive(0);
            continue;
          }
          if (!Number.isNaN(idx)) setActive(idx);
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    chapterRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [items.length]);

  const viewOf = (slug: string): DiagramView => views[slug] ?? "clip";
  const setViewOf = (slug: string, view: DiagramView) => {
    setViews((prev) => ({ ...prev, [slug]: view }));
    trackEvent("project_preview", { project: slug });
  };

  const activeItem = items[active] ?? items[0];
  const activeView = viewOf(activeItem.slug);

  return (
    // The field takes the palette of the project in view and fades to the next one.
    <div className="showcase-field" data-project-theme={activeItem.slug}>
      {/* Phone and tablet: the names stay at the top of the screen while the projects scroll past.
          On a wide screen they stay under the pinned picture instead. */}
      <div ref={fieldTop} aria-hidden="true" className="absolute inset-x-0 top-0 h-px" />
      <ProjectTabs items={items} active={active} className="showcase-bar lg:hidden" hidden={!pastIntro} />
      <div className={containerClassName}>
        <section
          aria-label="Projects"
          className="lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-14 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] xl:gap-20"
        >
          {/* Desktop stage: pinned while the chapters scroll past */}
          <div className="hidden lg:block">
            <figure
              ref={stageRef}
              data-reveal
              data-reveal-order="3"
              className="showcase-sticky"
            >
              <div className="showcase-screen relative aspect-[16/10] overflow-hidden rounded-[22px]">
                {items.map((item, i) => {
                  const state =
                    i === active ? "active" : i < active ? "before" : "after";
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

              <figcaption className="mt-6 space-y-2 pr-[150px]">
                {/* Kept to the left, clear of the narrator's bubble */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <ProjectTabs items={items} active={active} className="flex flex-wrap gap-1" />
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
                  className={`showcase-chapter lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:py-16 ${
                    i === 0 ? "pb-24" : "py-24"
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
                    data-sr="rise"
                    className="font-display font-normal text-[clamp(3rem,4.6vw,5.5rem)] leading-[0.9] tracking-[-0.055em] text-[var(--pt-title)]"
                  >
                    <span>{item.title}</span>
                  </h2>

                  <p
                    data-sr
                    className="mt-8 max-w-[26ch] text-[clamp(1.375rem,1.7vw,1.75rem)] leading-[1.26] tracking-[-0.018em] text-[var(--text-primary)]"
                  >
                    {item.lead}
                  </p>
                  <ul
                    data-sr
                    aria-label="Role and dates"
                    className="mt-7 flex flex-wrap gap-2"
                  >
                    <li className="pt-pill">
                      <span className="pt-pill-dot" aria-hidden="true" />
                      {item.role}
                    </li>
                    <li className="pt-pill">{item.timeline}</li>
                  </ul>

                  <p
                    data-sr
                    className="mt-7 max-w-[46ch] text-[16px] leading-[1.6] text-[var(--text-primary)] opacity-85"
                  >
                    {item.description}
                  </p>

                  {item.metrics.length > 0 && (
                    // One filled panel; rows share a value column sized to the widest figure.
                    <dl
                      data-sr
                      className="showcase-metrics mt-10 grid grid-cols-[max-content_minmax(0,1fr)] items-baseline gap-x-6 gap-y-4 p-6 sm:gap-x-9 sm:gap-y-5 sm:p-7"
                    >
                      {item.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="col-span-full grid grid-cols-subgrid items-baseline"
                        >
                          <dt className="order-2 text-[15px] leading-snug text-[var(--text-secondary)]">
                            {m.label}
                          </dt>
                          <dd className="order-1 font-display text-[clamp(1.875rem,2.6vw,2.625rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[var(--text-primary)]">
                            {m.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div
                    data-sr
                    className="mt-8 flex flex-wrap items-center gap-2"
                  >
                    <span className="mr-2 text-[14px] text-[var(--text-secondary)]">
                      Built with
                    </span>
                    <ul aria-label="Built with" className="contents">
                      {item.builtWith.split(" · ").map((tool) => (
                        <li key={tool} className="pt-pill">
                          {tool}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    data-sr
                    className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3"
                  >
                    <TransitionLink
                      href={`/work/${item.slug}`}
                      trackLocation="all_projects"
                      trackLabel={`Read case study: ${item.title}`}
                      className="btn-primary showcase-cta group/cta"
                    >
                      <span>Read the case study</span>
                      <ArrowRight
                        className="h-[18px] w-[18px] transition-transform duration-[var(--m-t-ui)] ease-[var(--m-ease-out)] motion-safe:group-hover/cta:translate-x-1"
                        aria-hidden="true"
                      />
                    </TransitionLink>

                    {item.liveUrl && (
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-ph-capture-attribute-location="all_projects"
                        onClick={() =>
                          trackEvent("outbound_click", {
                            destination: getOutboundDestination(
                              item.liveUrl!,
                              "project_live",
                            ),
                            url: item.liveUrl!,
                            location: "all_projects",
                            label: `${item.title} Live demo`,
                          })
                        }
                        className="showcase-link group/live"
                      >
                        <span>Live demo</span>
                        <ArrowUpRight
                          className="h-4 w-4 transition-transform duration-[var(--m-t-ui)] ease-[var(--m-ease-out)] motion-safe:group-hover/live:-translate-y-0.5 motion-safe:group-hover/live:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    )}

                    {item.repoUrl && (
                      <a
                        href={item.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-ph-capture-attribute-location="all_projects"
                        onClick={() =>
                          trackEvent("outbound_click", {
                            destination: getOutboundDestination(
                              item.repoUrl!,
                              "project_repo",
                            ),
                            url: item.repoUrl!,
                            location: "all_projects",
                            label: `${item.title} Source`,
                          })
                        }
                        className="showcase-link"
                      >
                        <SiGithub className="h-4 w-4" aria-hidden="true" />
                        <span>Source</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
