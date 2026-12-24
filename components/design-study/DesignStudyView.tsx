"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, ExternalLink, Mail } from "lucide-react";
import { SiGithub } from "react-icons/si";
import type { DesignStudy } from "@/data/punkrose";
import { siteConfig } from "@/content/site";
import { TransitionLink, usePageTransition } from "@/components/motion/RouteTransition";
import { trackEvent, getReferrerDomain, getOutboundDestination } from "@/lib/analytics";
import { whenPageRevealed } from "@/lib/page-reveal";
import { hand } from "@/components/surfaces/hand";
import { ArtViewerProvider } from "@/components/about/ArtViewer";
import { StarRail } from "@/components/case-study/StarRail";
import { Chapter, Fold, HandArrow } from "@/components/case-study/CaseStudyBits";

import { ActionBlocks } from "./ActionBlocks";
import { Compare } from "./Compare";
import { Film } from "./Film";
import { Pic, PicSet } from "./Pic";
import { picture } from "./pictures";

import "@/components/surfaces/paper.css";
import "@/components/projects/project-themes.css";
import "@/components/case-study/case-study.css";
// The large view of a picture (ArtViewer) keeps its styles with the About page's gallery.
import "@/components/about/about.css";
import "./design-study.css";

// The first day beside today: one screen at a time, with what I saw on each side of the line.
function Shift({ compare }: { compare: DesignStudy["situation"]["compare"] }) {
  const [tabId, setTabId] = useState(compare.tabs[0].id);
  const tab = compare.tabs.find((each) => each.id === tabId) ?? compare.tabs[0];

  // Left and right go from tab to tab, as in any tab list.
  const handleKeys = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const at = compare.tabs.findIndex((each) => each.id === tab.id);
    const next = compare.tabs[(at + step + compare.tabs.length) % compare.tabs.length];
    setTabId(next.id);
    document.getElementById(`shift-tab-${next.id}`)?.focus();
  };

  return (
    <div className="ds-shift cs-rise" data-watch>
      <div role="tablist" aria-label="Which screen to compare" className="cs-seg ds-shift-tabs" onKeyDown={handleKeys}>
        {compare.tabs.map((each) => (
          <button
            key={each.id}
            type="button"
            role="tab"
            id={`shift-tab-${each.id}`}
            aria-selected={each.id === tab.id}
            aria-controls="shift-panel"
            tabIndex={each.id === tab.id ? 0 : -1}
            onClick={() => setTabId(each.id)}
            className="cs-seg-btn"
          >
            {each.label}
          </button>
        ))}
      </div>

      <div id="shift-panel" role="tabpanel" aria-labelledby={`shift-tab-${tab.id}`} className="cs-tile ds-shift-stage">
        <div className="ds-shift-side ds-shift-was">
          <p className="cs-hand">{compare.beforeLabel}</p>
          <ul>
            {tab.was.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>

        <Compare
          key={tab.id}
          before={tab.before}
          after={tab.after}
          beforeLabel={compare.beforeLabel}
          afterLabel={compare.afterLabel}
          name={tab.label}
          shape="phone"
          sizes="(min-width: 640px) 330px, 72vw"
        />

        <div className="ds-shift-side ds-shift-now">
          <p className="cs-hand">{compare.afterLabel}</p>
          <ul>
            {tab.now.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </div>

      <p className="cs-small">{compare.footnote}</p>
    </div>
  );
}

// One screen with notes beside it. On a wide page each note stands at the height of the thing it is about.
function Anatomy({ anatomy }: { anatomy: DesignStudy["task"]["anatomy"] }) {
  return (
    <figure className="cs-tile ds-anatomy cs-rise" data-watch>
      <h3 className="cs-h3 ds-anatomy-title">{anatomy.heading}</h3>
      <div className="ds-anatomy-stage">
        <div className="ds-anatomy-phone">
          <Pic shot={anatomy.shot} shape="iphone" sizes="(min-width: 640px) 320px, 70vw" />
          {/* Where there is no room beside the phone, a number on its edge stands for each note. */}
          {anatomy.points.map((point, at) => (
            <span
              key={point.text}
              className="ds-anatomy-dot"
              data-side={point.side}
              style={{ "--at": `${point.at}%` } as CSSProperties}
              aria-hidden="true"
            >
              {at + 1}
            </span>
          ))}
        </div>
        <ol className="ds-anatomy-notes">
          {anatomy.points.map((point, at) => (
            <li key={point.text} data-side={point.side} style={{ "--at": `${point.at}%` } as CSSProperties}>
              <span className="ds-anatomy-n" aria-hidden="true">
                {at + 1}
              </span>
              <HandArrow className="ds-anatomy-arrow" />
              <span>{point.text}</span>
            </li>
          ))}
        </ol>
      </div>
      <figcaption className="cs-small">{anatomy.caption}</figcaption>
    </figure>
  );
}

function Screens({ screens }: { screens: DesignStudy["screens"] }) {
  const computers = [screens.computer.wide, ...screens.computer.more];
  return (
    <section id="screens" aria-label="The screens" className="ds-plate-inner">
      <div className="cs-intro ds-plate-intro">
        <p className="cs-hand">{screens.hand}</p>
        <h2 className="cs-h2">{screens.heading}</h2>
        <p className="cs-say">{screens.say}</p>
      </div>

      <figure className="ds-albums cs-rise" data-watch>
        <PicSet shots={screens.albums.players.map((player) => player.shot)}>
          <ul className="ds-albums-row">
            {screens.albums.players.map(({ label, shot }) => (
              <li key={shot.name}>
                <Pic shot={shot} shape="iphone" sizes="(min-width: 1400px) 200px, (min-width: 900px) 15vw, 46vw" />
                <span className="cs-hand ds-cap">{label}</span>
              </li>
            ))}
          </ul>
        </PicSet>
        <figcaption className="cs-small">{screens.albums.caption}</figcaption>
      </figure>

      <PicSet shots={computers}>
        <div className="ds-computers">
        <figure className="ds-wide cs-rise" data-watch>
          <Pic shot={screens.computer.wide} shape="screen" sizes="(min-width: 1400px) 1320px, 94vw" />
          <figcaption className="ds-wide-cap">
            <p className="cs-text">{screens.computer.text}</p>
            <p className="cs-small">{screens.computer.source}</p>
          </figcaption>
        </figure>

        <div className="ds-trio cs-rise" data-watch>
          {screens.computer.more.map((shot, at) => (
            <figure key={shot.name}>
              <Pic
                shot={shot}
                shape="screen"
                sizes={
                  at < 3
                    ? "(min-width: 1400px) 430px, (min-width: 800px) 31vw, 94vw"
                    : "(min-width: 1400px) 650px, (min-width: 800px) 47vw, 94vw"
                }
              />
              <figcaption className="cs-hand ds-cap">{shot.title.replace(" on a computer", "").toLowerCase()}</figcaption>
            </figure>
          ))}
        </div>
        </div>
      </PicSet>

      <div className="ds-iphone">
        <div className="ds-iphone-words">
          <h3 className="cs-h2 ds-h2-small">{screens.iphone.heading}</h3>
          <p className="cs-text">{screens.iphone.text}</p>
          <p className="cs-small">{screens.iphone.source}</p>
        </div>
        <PicSet shots={screens.iphone.shots}>
          <ul className="ds-phone-wall cs-rise" data-watch>
            {screens.iphone.shots.map((shot) => (
              <li key={shot.name}>
                <Pic shot={shot} shape="iphone" sizes="(min-width: 1100px) 240px, (min-width: 640px) 30vw, 44vw" />
              </li>
            ))}
          </ul>
        </PicSet>
      </div>

      <div className="ds-widget">
        <div className="ds-iphone-words">
          <h3 className="cs-h2 ds-h2-small">{screens.widget.heading}</h3>
          <p className="cs-text">{screens.widget.text}</p>
          <p className="cs-small">{screens.widget.source}</p>
        </div>
        <PicSet shots={screens.widget.shots.map((widget) => widget.shot)}>
          <div className="ds-row ds-widget-row cs-rise" data-watch>
            {screens.widget.shots.map(({ label, shot }) => {
              const pic = picture(shot.name);
              return (
                <figure
                  key={shot.name}
                  className="ds-row-item"
                  style={{ "--ratio": pic ? (pic.width / pic.height).toFixed(4) : 1 } as CSSProperties}
                >
                  <Pic shot={shot} shape="crop" sizes="(min-width: 1100px) 330px, (min-width: 700px) 40vw, 86vw" />
                  <figcaption className="cs-hand ds-cap">{label}</figcaption>
                </figure>
              );
            })}
          </div>
        </PicSet>
      </div>
    </section>
  );
}

function Ending({ study }: { study: DesignStudy }) {
  const [open, setOpen] = useState(false);
  const { result, links } = study;

  const out = (url: string, label: string, kind: "project_live" | "project_repo") => () =>
    trackEvent("outbound_click", {
      destination: getOutboundDestination(url, kind),
      url,
      location: "case_study_result",
      label,
    });

  return (
    <>
      <div className="cs-rise" data-watch>
        <p className="cs-hand cs-notes-title">what I learned as a designer</p>
        <ul className="cs-notes ds-learned">
          {result.learned.map((lesson) => (
            <li key={lesson.title} className="cs-note">
              <b>{lesson.title}.</b> {lesson.text}
            </li>
          ))}
        </ul>
      </div>

      <div className="cs-tile cs-next-steps cs-rise" data-watch>
        <div className="cs-part-block">
          <span className="cs-hand">what is still open</span>
          <p className="cs-takeaway-text">{result.next}</p>
        </div>

        <div className="cs-part-block">
          <div className="cs-ctas">
            <a
              href={links.demo}
              target="_blank"
              rel="noopener noreferrer"
              data-ph-capture-attribute-location="case_study_result"
              onClick={out(links.demo, "Open the live demo", "project_live")}
              className="btn-primary cs-cta"
            >
              <ExternalLink aria-hidden="true" />
              <span>Open the live demo</span>
              <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
            </a>
            <a
              href={links.repo}
              target="_blank"
              rel="noopener noreferrer"
              data-ph-capture-attribute-location="case_study_result"
              onClick={out(links.repo, "Source code", "project_repo")}
              className="btn-secondary cs-cta"
            >
              <SiGithub aria-hidden="true" />
              <span>Source code</span>
              <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
            </a>
          </div>
          <p className="cs-small">{links.demoNote}</p>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="cs-more"
            aria-expanded={open}
            aria-controls="try-it-details"
          >
            <span>{open ? "Hide how to try it" : "How to try it"}</span>
            <ChevronDown aria-hidden="true" />
          </button>

          <Fold id="try-it-details" open={open}>
            <div className="cs-try">
              <ol className="cs-steps">
                {result.tryIt.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </Fold>
        </div>
      </div>
    </>
  );
}

export function DesignStudyView({ study }: { study: DesignStudy }) {
  const router = useRouter();
  const pageRef = useRef<HTMLElement>(null);
  const scoreChars = Math.max(2, ...study.metrics.map((metric) => metric.value.length));
  const { previousPath, getPreviousPath } = usePageTransition();

  // The same events as the four engineering case studies send.
  useEffect(() => {
    const fromPath = getPreviousPath() || previousPath || "external";
    const payload: { project: string; from_path: string; referrer_domain?: string } = {
      project: study.slug,
      from_path: fromPath,
    };
    if (fromPath === "external") payload.referrer_domain = getReferrerDomain();
    trackEvent("project_open", payload);
  }, [study.slug, previousPath, getPreviousPath]);

  useEffect(() => {
    let maxScrollPct = 0;
    const handleScroll = () => {
      const docEl = document.documentElement;
      const scrollTop = window.scrollY || docEl.scrollTop;
      const scrollHeight = docEl.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        const pct = Math.min(100, Math.round((scrollTop / scrollHeight) * 100));
        if (pct > maxScrollPct) maxScrollPct = pct;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    let fired = false;
    const fireOnLeave = () => {
      if (fired) return;
      if (maxScrollPct > 25) {
        fired = true;
        trackEvent("case_study_read", { project: study.slug, max_scroll_pct: maxScrollPct });
      }
    };
    window.addEventListener("pagehide", fireOnLeave);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pagehide", fireOnLeave);
      fireOnLeave();
    };
  }, [study.slug]);

  // Escape goes back to all work, unless a picture is open large: then it closes the picture.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector(".art-viewer")) return;
      router.push("/projects");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  // Chapters and tiles arrive as they scroll in, once the page is uncovered.
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const watched = Array.from(page.querySelectorAll<HTMLElement>("[data-watch]"));
    let observer: IntersectionObserver | undefined;
    const stop = whenPageRevealed(() => {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            (entry.target as HTMLElement).dataset.seen = "true";
            observer?.unobserve(entry.target);
          }
        },
        { rootMargin: "0px 0px -12% 0px" }
      );
      watched.forEach((el) => observer!.observe(el));
    });
    return () => {
      stop();
      observer?.disconnect();
    };
  }, [study.slug]);

  // A fun project stands after the four engineering projects: the last of them comes before it, the first after.
  const projects = siteConfig.projects;
  const prevProject = projects[projects.length - 1];
  const nextProject = projects[0];

  const { situation, task, result, links, cover } = study;

  const out = (url: string, label: string, kind: "project_live" | "project_repo") => () =>
    trackEvent("outbound_click", {
      destination: getOutboundDestination(url, kind),
      url,
      location: "case_study_hero",
      label,
    });

  return (
    <ArtViewerProvider>
      <main ref={pageRef} className={`cs-page ds-page ${hand.variable}`} data-slug={study.slug}>
        <StarRail />

        {/* ━━━ COVER: the project's own colours ━━━ */}
        <header id="hook" className="cs-band cs-cover" data-project-theme={study.slug} aria-label="Project overview">
          <div className="cs-wrap">
            <nav data-reveal data-reveal-order="1" aria-label="Case study navigation" className="cs-top">
              <TransitionLink href="/projects" trackLocation="case_study_nav" trackLabel="All work" className="cs-nav-pill">
                <ArrowLeft className="cs-go-back" aria-hidden="true" />
                <span>All work</span>
              </TransitionLink>

              <div className="cs-top-steps">
                <TransitionLink
                  href={`/work/${prevProject.slug}`}
                  trackLocation="case_study_nav"
                  trackLabel={`Previous: ${prevProject.title}`}
                  className="cs-nav-pill cs-nav-prev"
                  title={`Previous project: ${prevProject.title}`}
                >
                  <ArrowLeft className="cs-go-back" aria-hidden="true" />
                  <span>{prevProject.title}</span>
                </TransitionLink>
                <TransitionLink
                  href={`/work/${nextProject.slug}`}
                  trackLocation="case_study_nav"
                  trackLabel={`Next: ${nextProject.title}`}
                  className="cs-nav-pill"
                  title={`Next project: ${nextProject.title}`}
                >
                  <span>{nextProject.title}</span>
                  <ArrowRight className="cs-go-on" aria-hidden="true" />
                </TransitionLink>
              </div>
            </nav>

            <div className="cs-cover-head">
              <h1
                data-reveal
                data-reveal-order="2"
                className="cs-title"
                style={{ "--chars": study.title.length } as CSSProperties}
              >
                {study.title}
              </h1>
            </div>

            <div className="cs-cover-grid">
              <div className="cs-cover-say">
                <p data-reveal data-reveal-order="3" className="cs-tags">
                  <span className="pt-pill">
                    <span className="pt-pill-dot" aria-hidden="true" />
                    {study.year}
                  </span>
                  <span className="pt-pill">{study.category}</span>
                  <span className="pt-pill">Design case study</span>
                </p>

                <p data-reveal data-reveal-order="4" className="cs-lead">
                  {study.lead}
                </p>

                <div data-reveal data-reveal-order="5" className="ds-cover-go">
                  <div className="cs-ctas">
                    <a
                      href={links.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-ph-capture-attribute-location="case_study_hero"
                      onClick={out(links.demo, "Live demo", "project_live")}
                      className="btn-primary cs-cta"
                    >
                      <ExternalLink aria-hidden="true" />
                      <span>Live demo</span>
                      <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
                    </a>
                    <a
                      href={links.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-ph-capture-attribute-location="case_study_hero"
                      onClick={out(links.repo, "GitHub", "project_repo")}
                      className="btn-secondary cs-cta"
                    >
                      <SiGithub aria-hidden="true" />
                      <span>GitHub</span>
                      <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
                    </a>
                  </div>
                  <p className="ds-demo-note">{links.demoNote}</p>
                </div>
              </div>

              <div data-reveal data-reveal-order="6" className="cs-cover-see">
                <div className="cs-media">
                  <Film clip={cover.film} shape="frame" eager />
                  <p className="cs-caption ds-stage-cap">{cover.caption}</p>
                </div>
              </div>

              <dl className="cs-facts cs-cover-facts">
                <div className="cs-fact">
                  <dt>role</dt>
                  <dd>{study.role}</dd>
                </div>
                <div className="cs-fact">
                  <dt>when</dt>
                  <dd>{study.timeline}</dd>
                </div>
                <div className="cs-fact cs-fact-wide">
                  <dt>built with</dt>
                  <dd>
                    <ul className="cs-stack">
                      {study.stack.map((tool) => (
                        <li key={tool} className="pt-pill">
                          {tool}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="cs-proof" data-watch>
              <p className="cs-proof-note">
                <span>every number says where it came from</span>
                <svg
                  viewBox="0 0 46 34"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path pathLength={1} d="M3 5c13-3 27 2 30 23" />
                  <path pathLength={1} d="M23 20.5 33.5 29 41 17" />
                </svg>
              </p>
              <ul className="cs-scores" style={{ "--chars": scoreChars } as CSSProperties}>
                {study.metrics.map((metric) => (
                  <li key={metric.label} className="cs-score">
                    <span className="cs-score-value">{metric.value}</span>
                    <span className="cs-score-label">{metric.label}</span>
                    <p className="cs-score-how">{metric.how}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </header>

        {/* ━━━ THE CASEBOOK: S, T and A on paper ━━━ */}
        <div className="cs-band cs-paper warm-scope">
          <div className="cs-wrap cs-chapters">
            <Chapter letter="S" word="Situation">
              <section id="situation" aria-label="Situation" className="cs-block">
                <div className="cs-intro">
                  <h2 className="cs-h2">{situation.heading}</h2>
                  <p className="cs-say">{situation.summary}</p>
                </div>

                <Shift compare={situation.compare} />

                <div className="cs-rise" data-watch>
                  <p className="cs-hand cs-notes-title">{situation.notesTitle}</p>
                  <ul className="cs-notes">
                    {situation.notes.map((note) => (
                      <li key={note} className="cs-note">
                        {note}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="ds-computer cs-rise" data-watch>
                  <div className="ds-part-words">
                    <h3 className="cs-h3">{situation.computer.heading}</h3>
                    <p className="cs-text">{situation.computer.text}</p>
                  </div>
                  <Compare
                    before={situation.computer.before}
                    after={situation.computer.after}
                    beforeLabel={situation.compare.beforeLabel}
                    afterLabel={situation.compare.afterLabel}
                    name="Home on a computer"
                    shape="screen"
                    sizes="(min-width: 1100px) 920px, 94vw"
                  />
                  <p className="cs-small">{situation.computer.caption}</p>
                </div>
              </section>
            </Chapter>

            <Chapter letter="T" word="Task">
              <section id="task" aria-label="Task" className="cs-block">
                <div className="cs-intro">
                  <h2 className="cs-h2">{task.heading}</h2>
                  <p className="cs-say">{task.summary}</p>
                </div>

                <ul className="cs-goals">
                  {task.goals.map((goal, idx) => (
                    <li key={goal.title} className="cs-tile cs-goal cs-rise" data-watch style={{ "--i": idx } as CSSProperties}>
                      <span className="cs-hand">goal {idx + 1}</span>
                      <h3 className="cs-h3">{goal.title}</h3>
                      <p className="cs-goal-target">
                        <span className="cs-marker">{goal.target}</span>
                      </p>
                      <p className="cs-text">{goal.detail}</p>
                    </li>
                  ))}
                </ul>

                <Anatomy anatomy={task.anatomy} />
              </section>
            </Chapter>

            <Chapter letter="A" word="Action">
              <div id="action" className="cs-block cs-block-wide">
                <ActionBlocks blocks={study.action} />
              </div>
            </Chapter>
          </div>
        </div>

        {/* ━━━ A plate between the chapters: the same app in four places, on the app's darkest tone ━━━ */}
        <div className="cs-band ds-plate" data-project-theme={study.slug} data-tone="deep">
          <div className="cs-wrap">
            <Screens screens={study.screens} />
          </div>
        </div>

        {/* ━━━ R: the ending, back on the project's colour ━━━ */}
        <div className="cs-band ds-result" data-project-theme={study.slug}>
          <div className="cs-wrap">
            <Chapter letter="R" word="Result">
              <section id="result" aria-label="Result" className="cs-block">
                <div className="cs-intro">
                  <h2 className="cs-h2">{result.heading}</h2>
                  <p className="cs-say">{result.summary}</p>
                </div>

                <ul className="cs-outcomes">
                  {result.outcomes.map((outcome, idx) => (
                    <li
                      key={outcome.metric}
                      className="cs-tile cs-outcome cs-rise"
                      data-watch
                      style={{ "--i": idx } as CSSProperties}
                    >
                      <h3 className="cs-h3">{outcome.metric}</h3>
                      <div className="cs-was">
                        <span className="cs-hand">before</span>
                        <p className="cs-text">{outcome.before}</p>
                      </div>
                      <div className="cs-now">
                        <span className="cs-hand">after</span>
                        <p className="cs-now-text">{outcome.after}</p>
                      </div>
                      <p className="cs-small cs-outcome-source">{outcome.source}</p>
                    </li>
                  ))}
                </ul>
                <p className="cs-text ds-tests">{result.tests}</p>

                <Ending study={study} />
              </section>
            </Chapter>
          </div>

          {/* The app as it is today, from one edge of the window to the other */}
          <figure className="ds-today" aria-label={result.wall.caption}>
            <PicSet shots={result.wall.shots}>
              <ul className="ds-today-strip">
                {result.wall.shots.map((shot) => (
                  <li key={shot.name}>
                    <Pic shot={shot} shape="iphone" sizes="(min-width: 640px) 250px, 56vw" />
                  </li>
                ))}
              </ul>
            </PicSet>
            <figcaption className="cs-hand ds-today-cap">{result.wall.caption}</figcaption>
          </figure>
        </div>

        {/* ━━━ Hello ━━━ */}
        <section className="cs-band cs-hello cs-paper warm-scope" aria-label="Contact">
          <div className="cs-wrap cs-hello-row">
            <div className="cs-hello-words">
              <h2 className="cs-h2">{study.hello.heading}</h2>
              <p className="cs-say">{study.hello.text}</p>
            </div>

            <a
              href={`mailto:${siteConfig.email}`}
              data-ph-capture-attribute-location="case_study_footer"
              onClick={() =>
                trackEvent("outbound_click", {
                  destination: "email",
                  url: `mailto:${siteConfig.email}`,
                  location: "case_study_footer",
                  label: "Send email",
                })
              }
              className="btn-primary cs-cta"
            >
              <Mail aria-hidden="true" />
              <span>Send email</span>
            </a>
          </div>
        </section>

        {/* ━━━ Back to the engineering work, in its own colours ━━━ */}
        <footer className="cs-band cs-next-band ds-next-band" data-project-theme={nextProject.slug}>
          <TransitionLink
            href={`/work/${nextProject.slug}`}
            trackLocation="case_study_nav"
            trackLabel={`Next Case Study: ${nextProject.title}`}
            className="cs-next cs-wrap"
          >
            <span className="cs-next-inner">
              <span className="cs-next-hand">next up</span>
              <span className="cs-next-row">
                <span className="cs-next-title" style={{ "--chars": nextProject.title.length } as CSSProperties}>
                  {nextProject.title}
                </span>
                <span className="cs-next-go">
                  <ArrowRight aria-hidden="true" />
                </span>
              </span>
              <span className="cs-next-line">{nextProject.tagline}</span>
            </span>
          </TransitionLink>

          {/* The very last thing on the page, small and alone in its corner */}
          <p className="cs-wrap ds-fan-line">
            <small>{study.footerLine}</small>
          </p>
        </footer>
      </main>
    </ArtViewerProvider>
  );
}
