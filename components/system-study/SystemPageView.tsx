"use client";

import { useMemo, useRef, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { siteConfig } from "@/content/site";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { trackEvent, getOutboundDestination } from "@/lib/analytics";
import { hand } from "@/components/surfaces/hand";
import { Chapter } from "@/components/case-study/CaseStudyBits";
import { useStudyPage } from "@/components/design-study/useStudyPage";

import { boardHand } from "./board/font";
import { Blocks, BlockSection, starStops } from "./blocks/Blocks";
import { HALVES, HalfHead, WaysIn } from "./blocks/halves";
import { SystemMap } from "./SystemMap";
import { SystemRail, type RailGroup } from "./SystemRail";
import { SystemSwitch } from "./SystemSwitch";
import type { SystemPage } from "./types";

import "@/components/surfaces/paper.css";
import "@/components/projects/project-themes.css";
import "@/components/case-study/case-study.css";
import "@/components/design-study/design-study.css";
import "./system-study.css";
import "./blocks/blocks.css";

// The system page of a project, made from its description (types.ts): the cover with the two ways in, the half
// "High level", the half "Low level", and the result. A page without `high` shows only the cover and the whiteboard.
export function SystemPageView({ page }: { page: SystemPage }) {
  const pageRef = useRef<HTMLElement>(null);
  useStudyPage(`${page.slug}-system`, pageRef);

  const projects = siteConfig.projects;
  const at = projects.findIndex((each) => each.slug === page.slug);
  const project = at >= 0 ? projects[at] : undefined;
  const prev = projects[(Math.max(at, 0) - 1 + projects.length) % projects.length];
  const next = projects[(Math.max(at, 0) + 1) % projects.length];
  const repo = project?.links.repo;
  const { high, low, result } = page;

  const groups = useMemo<RailGroup[]>(
    () => [
      ...(high ? [{ id: HALVES.high.id, word: HALVES.high.word, stops: starStops("high", high.blocks) }] : []),
      ...(low ? [{ id: HALVES.low.id, word: HALVES.low.word, stops: starStops("low", low.blocks) }] : []),
      ...(result ? [{ stops: [{ id: "result", word: "Result" }] }] : []),
    ],
    [high, low, result]
  );

  // The accent of a study page hangs on `data-slug` (case-study.css), so a page with a borrowed theme names that project there.
  return (
    <main ref={pageRef} className={`cs-page ds-page sy-page ${hand.variable} ${boardHand.variable}`} data-slug={page.theme ?? page.slug}>
      {high && <SystemRail groups={groups} />}

      {/* ━━━ COVER ━━━ */}
      <header id="hook" className={`cs-band cs-cover sy-cover${high ? " sy-cover-ways" : " sy-cover-plain"}`} data-project-theme={page.theme ?? page.slug} data-tone="deep" aria-label="Project overview">
        <div className="cs-wrap">
          <nav data-reveal data-reveal-order="1" aria-label="Case study navigation" className="cs-top">
            <TransitionLink href="/projects" trackLocation="case_study_nav" trackLabel="All work" className="cs-nav-pill">
              <ArrowLeft className="cs-go-back" aria-hidden="true" />
              <span>All work</span>
            </TransitionLink>

            <SystemSwitch slug={page.slug} side="system" />

            <div className="cs-top-steps">
              <TransitionLink href={`/work/${prev.slug}`} trackLocation="case_study_nav" trackLabel={`Previous: ${prev.title}`} className="cs-nav-pill cs-nav-prev" title={`Previous project: ${prev.title}`}>
                <ArrowLeft className="cs-go-back" aria-hidden="true" />
                <span>{prev.title}</span>
              </TransitionLink>
              <TransitionLink href={`/work/${next.slug}`} trackLocation="case_study_nav" trackLabel={`Next: ${next.title}`} className="cs-nav-pill" title={`Next project: ${next.title}`}>
                <span>{next.title}</span>
                <ArrowRight className="cs-go-on" aria-hidden="true" />
              </TransitionLink>
            </div>
          </nav>

          <div className="cs-cover-head sy-cover-head">
            <h1 data-reveal data-reveal-order="2" className="cs-title" style={{ "--chars": page.title.length } as CSSProperties}>
              {page.title}
              <span className="sr-only">: {page.side ?? "the system"}</span>
            </h1>
            <p data-reveal data-reveal-order="3" className="cs-hand sy-cover-side" aria-hidden="true">
              {page.side ?? "the system"}
            </p>
          </div>

          {high ? (
            <div className="cs-cover-grid">
              <div className="cs-cover-say">
                <p data-reveal data-reveal-order="3" className="cs-tags">
                  {project && (
                    <span className="pt-pill">
                      <span className="pt-pill-dot" aria-hidden="true" />
                      {project.year}
                    </span>
                  )}
                  <span className="pt-pill">System design</span>
                </p>
                <p data-reveal data-reveal-order="4" className="cs-lead">
                  {page.lead}
                </p>
                {page.say && (
                  <p data-reveal data-reveal-order="4" className="cs-text sy-cover-text">
                    {page.say}
                  </p>
                )}
                <div data-reveal data-reveal-order="5" className="cs-ctas">
                  <TransitionLink href={`/work/${page.slug}`} trackLocation="case_study_hero" trackLabel="Read the case study" className="btn-primary cs-cta">
                    <span>Read the case study</span>
                    <ArrowRight aria-hidden="true" />
                  </TransitionLink>
                  {repo && (
                    <a
                      href={repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-ph-capture-attribute-location="case_study_hero"
                      onClick={() => trackEvent("outbound_click", { destination: getOutboundDestination(repo, "project_repo"), url: repo, location: "case_study_hero", label: "GitHub" })}
                      className="btn-secondary cs-cta"
                    >
                      <SiGithub aria-hidden="true" />
                      <span>GitHub</span>
                      <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              <div data-reveal data-reveal-order="6" className="cs-cover-see sy-cover-see">
                <WaysIn high={high} low={low} />
              </div>

              {project && (
                <dl className="cs-facts cs-cover-facts">
                  <div className="cs-fact">
                    <dt>role</dt>
                    <dd>{project.role}</dd>
                  </div>
                  <div className="cs-fact">
                    <dt>when</dt>
                    <dd>{project.timeline}</dd>
                  </div>
                  <div className="cs-fact cs-fact-wide">
                    <dt>built with</dt>
                    <dd>
                      <ul className="cs-stack">
                        {project.stack.map((tool) => (
                          <li key={tool} className="pt-pill">
                            {tool}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                </dl>
              )}
            </div>
          ) : (
            <p data-reveal data-reveal-order="4" className="cs-lead">
              {page.lead}
            </p>
          )}

          {page.metrics && page.metrics.length > 0 && (
            <div className="cs-proof" data-watch>
              <p className="cs-proof-note">
                <span>every number says where it came from</span>
                <svg viewBox="0 0 46 34" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path pathLength={1} d="M3 5c13-3 27 2 30 23" />
                  <path pathLength={1} d="M23 20.5 33.5 29 41 17" />
                </svg>
              </p>
              <ul className="cs-scores" style={{ "--chars": Math.max(2, ...page.metrics.map((metric) => metric.value.length)) } as CSSProperties}>
                {page.metrics.map((metric) => (
                  <li key={metric.label} className="cs-score">
                    <span className="cs-score-value">{metric.value}</span>
                    <span className="cs-score-label">{metric.label}</span>
                    <p className="cs-score-how">{metric.how}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </header>

      {/* ━━━ THE TWO HALVES, on squared paper ━━━ */}
      <div className="cs-band cs-paper warm-scope sy-paper">
        <div className="cs-wrap cs-chapters">
          {high ? (
            <>
              <HalfHead name="high" ask={high.ask} />
              {/* A page that names no place for its board gets it first. */}
              {!high.blocks.some((block) => block.kind === "board") && (
                <section aria-label={page.board.title} className="cs-block sy-board-row sy-board-first">
                  <SystemMap map={page.board} />
                </section>
              )}
              <Blocks blocks={high.blocks} board={page.board} half="high" />
              {low && (
                <>
                  <HalfHead name="low" ask={low.ask} />
                  <Blocks blocks={low.blocks} board={page.board} half="low" />
                </>
              )}
            </>
          ) : (
            <section aria-label={page.board.title} className="cs-block sy-board-row sy-board-first">
              <SystemMap map={page.board} />
            </section>
          )}
        </div>
      </div>

      {/* ━━━ R: what it gave, with the sources ━━━ */}
      {result && (
        <div className="cs-band ds-result" data-project-theme={page.theme ?? page.slug}>
          <div className="cs-wrap">
            <Chapter letter="R" word="Result">
              <div id="result" className="cs-block cs-block-wide">
                <section aria-label="Result" className="cs-block">
                  <div className="cs-intro">
                    <h2 className="cs-h2">{result.heading}</h2>
                    {result.summary && <p className="cs-say">{result.summary}</p>}
                  </div>
                </section>
                {result.blocks.map((block, n) => (
                  <BlockSection key={n} block={block} board={page.board} />
                ))}
              </div>
            </Chapter>
          </div>
        </div>
      )}

      {/* ━━━ The next project, in its own colours ━━━ */}
      {high && (
        <footer className="cs-band cs-next-band ds-next-band" data-project-theme={next.slug}>
          <TransitionLink href={`/work/${next.slug}`} trackLocation="case_study_nav" trackLabel={`Next Case Study: ${next.title}`} className="cs-next cs-wrap">
            <span className="cs-next-inner">
              <span className="cs-next-hand">next up</span>
              <span className="cs-next-row">
                <span className="cs-next-title" style={{ "--chars": next.title.length } as CSSProperties}>
                  {next.title}
                </span>
                <span className="cs-next-go">
                  <ArrowRight aria-hidden="true" />
                </span>
              </span>
              <span className="cs-next-line">{next.tagline}</span>
            </span>
          </TransitionLink>
        </footer>
      )}
    </main>
  );
}
