"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CaseStudy } from "@/data/projects";
import { siteConfig } from "@/content/site";
import { TransitionLink, usePageTransition } from "@/components/motion/RouteTransition";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, FileText, Mail } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { trackEvent, getReferrerDomain, getOutboundDestination } from "@/lib/analytics";
import { whenPageRevealed } from "@/lib/page-reveal";
import { hand } from "@/components/surfaces/hand";

import { StarRail } from "./StarRail";
import { Squiggle } from "./CaseStudyBits";
import { CaseStudyHero } from "./CaseStudyHero";
import { ProblemSplitVisual } from "./ProblemSplitVisual";
import { InteractiveArchitecture } from "./InteractiveArchitecture";
import { CaseStudyFigures } from "./CaseStudyFigures";
import { DecisionRows } from "./DecisionRows";
import { BugCards } from "./BugCards";
import { NextStepsSection } from "./NextStepsSection";

import "@/components/surfaces/paper.css";
import "@/components/projects/project-themes.css";
import "./case-study.css";

// A chapter opens like a page of an alphabet book: the letter, and what it is for.
function Chapter({ letter, word, children }: { letter: string; word: string; children: ReactNode }) {
  return (
    <div className="cs-chapter">
      <div className="cs-mark cs-enter" data-watch>
        <p className="cs-mark-inner">
          <span className="cs-letter">{letter}</span>{" "}
          <span className="cs-isfor">
            is for <b>{word}</b>
            <Squiggle />
          </span>
        </p>
      </div>
      <div className="cs-body">{children}</div>
    </div>
  );
}

export function CaseStudyView({ project }: { project: CaseStudy }) {
  const router = useRouter();
  const pageRef = useRef<HTMLElement>(null);

  const verifiedMetrics = (project.metrics || []).filter((m) => !m.isTodo && !m.isConfig).slice(0, 3);
  // One size for all three numbers, set by the longest of them.
  const scoreChars = Math.max(2, ...verifiedMetrics.map((m) => m.value.length));

  const { previousPath, getPreviousPath } = usePageTransition();

  useEffect(() => {
    const fromPath = getPreviousPath() || previousPath || "external";
    const payload: { project: string; from_path: string; referrer_domain?: string } = {
      project: project.slug,
      from_path: fromPath,
    };
    if (fromPath === "external") {
      payload.referrer_domain = getReferrerDomain();
    }
    trackEvent("project_open", payload);
  }, [project.slug, previousPath, getPreviousPath]);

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
        trackEvent("case_study_read", {
          project: project.slug,
          max_scroll_pct: maxScrollPct,
        });
      }
    };

    window.addEventListener("pagehide", fireOnLeave);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pagehide", fireOnLeave);
      fireOnLeave();
    };
  }, [project.slug]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        router.push("/projects");
      }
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
  }, [project.slug]);

  const currentIndex = siteConfig.projects.findIndex((p) => p.slug === project.slug);
  const prevProject =
    siteConfig.projects[(currentIndex - 1 + siteConfig.projects.length) % siteConfig.projects.length];
  const nextProject = siteConfig.projects[(currentIndex + 1) % siteConfig.projects.length];

  const liveUrl = project.links.demo || project.liveUrl;
  const githubUrl = project.links.repo || project.githubUrl;
  const isDemoOnGithub = Boolean(liveUrl && liveUrl.includes("github.com"));

  return (
    <main ref={pageRef} className={`cs-page ${hand.variable}`} data-slug={project.slug}>
      <StarRail />

      {/* ━━━ COVER: the project's own colours ━━━ */}
      <header
        id="hook"
        className="cs-band cs-cover"
        data-project-theme={project.slug}
        aria-label="Project overview"
      >
        <div className="cs-wrap">
          <nav data-reveal data-reveal-order="1" aria-label="Case study navigation" className="cs-top">
            <TransitionLink
              href="/projects"
              trackLocation="case_study_nav"
              trackLabel="All work"
              className="cs-nav-pill"
            >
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
              style={{ "--chars": project.title.length } as CSSProperties}
            >
              {project.title}
            </h1>
          </div>

          <div className="cs-cover-grid">
            <div className="cs-cover-say">
              <p data-reveal data-reveal-order="3" className="cs-tags">
                <span className="pt-pill">
                  <span className="pt-pill-dot" aria-hidden="true" />
                  {project.year}
                </span>
                <span className="pt-pill">{project.category}</span>
              </p>

              <p data-reveal data-reveal-order="4" className="cs-lead">
                {project.hookPitch}
              </p>

              <div data-reveal data-reveal-order="5" className="cs-ctas">
                {isDemoOnGithub ? (
                  githubUrl ? (
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-ph-capture-attribute-location="case_study_hero"
                      onClick={() =>
                        trackEvent("outbound_click", {
                          destination: "project_repo",
                          url: githubUrl,
                          location: "case_study_hero",
                          label: "View on GitHub",
                        })
                      }
                      className="btn-primary cs-cta"
                    >
                      <SiGithub aria-hidden="true" />
                      <span>View on GitHub</span>
                      <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
                    </a>
                  ) : null
                ) : (
                  <>
                    {liveUrl && (
                      <a
                        href={liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-ph-capture-attribute-location="case_study_hero"
                        onClick={() =>
                          trackEvent("outbound_click", {
                            destination: getOutboundDestination(liveUrl, "project_live"),
                            url: liveUrl,
                            location: "case_study_hero",
                            label: "Live demo",
                          })
                        }
                        className="btn-primary cs-cta"
                      >
                        <ExternalLink aria-hidden="true" />
                        <span>Live demo</span>
                        <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
                      </a>
                    )}

                    {githubUrl && (
                      <a
                        href={githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-ph-capture-attribute-location="case_study_hero"
                        onClick={() =>
                          trackEvent("outbound_click", {
                            destination: getOutboundDestination(githubUrl, "project_repo"),
                            url: githubUrl,
                            location: "case_study_hero",
                            label: "GitHub",
                          })
                        }
                        className="btn-secondary cs-cta"
                      >
                        <SiGithub aria-hidden="true" />
                        <span>GitHub</span>
                        <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
                      </a>
                    )}

                    {project.links.readme && (
                      <a
                        href={project.links.readme}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-ph-capture-attribute-location="case_study_hero"
                        onClick={() =>
                          trackEvent("outbound_click", {
                            destination: getOutboundDestination(project.links.readme!, "project_repo"),
                            url: project.links.readme!,
                            location: "case_study_hero",
                            label: "README",
                          })
                        }
                        className="cs-link"
                      >
                        <FileText aria-hidden="true" />
                        <span>README</span>
                      </a>
                    )}
                  </>
                )}
              </div>
            </div>

            <div data-reveal data-reveal-order="6" className="cs-cover-see">
              <CaseStudyHero project={project} />
            </div>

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
          </div>

          {verifiedMetrics.length > 0 && (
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
                {verifiedMetrics.map((metric) => (
                  <li key={metric.label} className="cs-score">
                    <span className="cs-score-value">{metric.value}</span>
                    <span className="cs-score-label">{metric.label}</span>
                    <p className="cs-score-how">{metric.howMeasured}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </header>

      {/* ━━━ THE CASEBOOK: S, T and A on paper ━━━ */}
      <div className="cs-band cs-paper warm-scope">
        <div className="cs-wrap cs-chapters">
          <Chapter letter="S" word="Situation">
            <section id="situation" aria-label="Situation" className="cs-block">
              <div id="problem" className="cs-intro">
                <h2 className="cs-h2">{project.situation.heading}</h2>
                <p className="cs-say">{project.situation.summary}</p>
              </div>

              <div className="cs-rise" data-watch>
                <p className="cs-hand cs-notes-title">before the refactor</p>
                <ul className="cs-notes">
                  {project.situation.constraints.map((constraint, idx) => (
                    <li key={idx} className="cs-note">
                      {constraint}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="cs-rise" data-watch>
                <ProblemSplitVisual
                  before={project.problemComparison.before}
                  after={project.problemComparison.after}
                  slug={project.slug}
                  caption={project.problemVisualCaption}
                />
              </div>
            </section>
          </Chapter>

          <Chapter letter="T" word="Task">
            <section id="task" aria-label="Task" className="cs-block">
              <div className="cs-intro">
                <h2 className="cs-h2">{project.task.heading}</h2>
                <p className="cs-say">{project.task.summary}</p>
              </div>

              <ul className="cs-goals">
                {project.task.objectives.map((obj, idx) => (
                  <li
                    key={obj.title}
                    className="cs-tile cs-goal cs-rise"
                    data-watch
                    style={{ "--i": idx } as CSSProperties}
                  >
                    <span className="cs-hand">goal {idx + 1}</span>
                    <h3 className="cs-h3">{obj.title}</h3>
                    <p className="cs-goal-target">
                      <span className="cs-marker">{obj.target}</span>
                    </p>
                    <p className="cs-text">{obj.detail}</p>
                  </li>
                ))}
              </ul>
            </section>
          </Chapter>

          <Chapter letter="A" word="Action">
            <section id="action" aria-label="Action and architecture" className="cs-block cs-block-wide">
              <div id="architecture" className="cs-block">
                <div className="cs-intro">
                  <p className="cs-hand">the machine</p>
                  <h2 className="cs-h2">{project.architectureClaim}</h2>
                  <p className="cs-say">{project.architectureText}</p>
                </div>

                <div className="cs-rise" data-watch>
                  <InteractiveArchitecture nodes={project.architectureNodes} />
                </div>
              </div>

              <div id="figures" className="cs-block">
                <div className="cs-intro">
                  <p className="cs-hand">the figures</p>
                  <h2 className="cs-h2">
                    {project.figuresClaim ?? "Measured system behavior across benchmarks and fault injections"}
                  </h2>
                </div>

                <CaseStudyFigures figures={project.figures} />
              </div>
            </section>

            <section id="decisions" aria-label="Key engineering decisions" className="cs-block">
              <div className="cs-intro">
                <p className="cs-hand">the trade-offs</p>
                <h2 className="cs-h2">{project.decisionsClaim}</h2>
              </div>

              <DecisionRows decisions={project.decisions} />
            </section>

            <section id="bugs" aria-label="Bugs and fixes" className="cs-block">
              <div className="cs-intro">
                <p className="cs-hand">the bugs</p>
                <h2 className="cs-h2">{project.bugsClaim}</h2>
              </div>

              <BugCards bugs={project.bugs} />
            </section>
          </Chapter>
        </div>
      </div>

      {/* ━━━ R: the ending, back on the project's colour ━━━ */}
      <div className="cs-band" data-project-theme={project.slug}>
        <div className="cs-wrap">
          <Chapter letter="R" word="Result">
            <section id="result" aria-label="Result and verification" className="cs-block">
              <div id="next" className="cs-intro">
                <h2 className="cs-h2">{project.result.heading}</h2>
                <p className="cs-say">{project.result.summary}</p>
              </div>

              <ul className="cs-outcomes">
                {project.result.outcomes.map((outcome, idx) => (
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

              <NextStepsSection
                claim={project.nextStepsClaim}
                nextSteps={[project.nextStepsText]}
                learningStatement={project.learningStatement}
                tryItSteps={project.tryItSteps}
                demoUrl={liveUrl}
                repoUrl={githubUrl}
                coldStartNote={project.links.coldStartNote}
              />
            </section>
          </Chapter>
        </div>
      </div>

      {/* ━━━ Hello ━━━ */}
      <section className="cs-band cs-hello cs-paper warm-scope" aria-label="Contact">
        <div className="cs-wrap cs-hello-row">
          <div className="cs-hello-words">
            <h2 className="cs-h2">Interested in this architecture?</h2>
            <p className="cs-say">
              Available for backend, distributed systems, and real-time engineering roles.
            </p>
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

      {/* ━━━ The next project, in its own colours ━━━ */}
      <footer className="cs-band cs-next-band" data-project-theme={nextProject.slug}>
        <TransitionLink
          href={`/work/${nextProject.slug}`}
          trackLocation="case_study_nav"
          trackLabel={`Next Case Study: ${nextProject.title}`}
          className="cs-next cs-wrap"
        >
          <span className="cs-next-inner">
            <span className="cs-next-hand">next up</span>
            <span className="cs-next-row">
              <span
                className="cs-next-title"
                style={{ "--chars": nextProject.title.length } as CSSProperties}
              >
                {nextProject.title}
              </span>
              <span className="cs-next-go">
                <ArrowRight aria-hidden="true" />
              </span>
            </span>
            <span className="cs-next-line">{nextProject.tagline}</span>
          </span>
        </TransitionLink>
      </footer>
    </main>
  );
}
