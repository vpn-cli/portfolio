"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CaseStudy } from "@/data/projects";
import { siteConfig } from "@/content/site";
import { TransitionLink, usePageTransition } from "@/components/motion/RouteTransition";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  FileText,
  Mail,
  HelpCircle,
  Target,
  CheckCircle2,
} from "lucide-react";
import { SiGithub } from "react-icons/si";
import { trackEvent, getReferrerDomain, getOutboundDestination } from "@/lib/analytics";

import { TableOfContents } from "./TableOfContents";
import { CaseStudyHero } from "./CaseStudyHero";
import { ProblemSplitVisual } from "./ProblemSplitVisual";
import { InteractiveArchitecture } from "./InteractiveArchitecture";
import { CaseStudyFigures } from "./CaseStudyFigures";
import { DecisionRows } from "./DecisionRows";
import { BugCards } from "./BugCards";
import { NextStepsSection } from "./NextStepsSection";

function StarBadge({ letter, label }: { letter: "S" | "T" | "A" | "R"; label: string }) {
  return (
    <div className="inline-flex items-center gap-2">
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[var(--accent-color)] text-[var(--accent-contrast)] text-[13px] font-medium">
        {letter}
      </span>
      <span className="text-[13px] font-medium text-[var(--text-secondary)]">
        {label}
      </span>
    </div>
  );
}

export function CaseStudyView({ project }: { project: CaseStudy }) {
  const router = useRouter();
  const [activeTooltip, setActiveTooltip] = useState<number | null>(null);

  const verifiedMetrics = (project.metrics || []).filter(
    (m) => !m.isTodo && !m.isConfig
  );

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

  const currentIndex = siteConfig.projects.findIndex((p) => p.slug === project.slug);
  const prevProject =
    siteConfig.projects[(currentIndex - 1 + siteConfig.projects.length) % siteConfig.projects.length];
  const nextProject = siteConfig.projects[(currentIndex + 1) % siteConfig.projects.length];

  const liveUrl = project.links.demo || project.liveUrl;
  const githubUrl = project.links.repo || project.githubUrl;
  const isDemoOnGithub = Boolean(liveUrl && liveUrl.includes("github.com"));

  return (
    <main className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex flex-col items-center">
      <div className="w-full max-w-[var(--layout-max-width)] space-y-10 sm:space-y-12">
        {/* Top bar navigation */}
        <nav
          data-reveal
          aria-label="Case study navigation"
          className="w-full flex items-center justify-between py-3 border-b border-[var(--border-subtle)]"
        >
          <div className="flex items-center gap-3">
            <TransitionLink
              href="/projects"
              trackLocation="case_study_nav"
              trackLabel="All work"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)] focus-visible:ring-offset-2"
            >
              <ArrowLeft
                className="w-4 h-4 transition-transform motion-reduce:transform-none group-hover:-translate-x-1"
                aria-hidden="true"
              />
              <span>All work</span>
            </TransitionLink>

            <span className="text-[var(--border-subtle)] hidden sm:inline" aria-hidden="true">
              |
            </span>

            <span className="hidden sm:inline-flex text-xs text-[var(--text-secondary)]">
              {project.category}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5 text-sm">
            <TransitionLink
              href={`/work/${prevProject.slug}`}
              trackLocation="case_study_nav"
              trackLabel={`Previous: ${prevProject.title}`}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors hidden sm:inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)] focus-visible:ring-offset-2"
              title={`Previous project: ${prevProject.title}`}
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{prevProject.title}</span>
            </TransitionLink>

            <span className="text-[var(--border-subtle)] hidden sm:inline" aria-hidden="true">
              |
            </span>

            <TransitionLink
              href={`/work/${nextProject.slug}`}
              trackLocation="case_study_nav"
              trackLabel={`Next: ${nextProject.title}`}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors inline-flex items-center gap-1.5 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)] focus-visible:ring-offset-2"
              title={`Next project: ${nextProject.title}`}
            >
              <span>{nextProject.title}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </TransitionLink>
          </div>
        </nav>

        {/* Main grid: Sticky TOC + STAR Story */}
        <div className="w-full flex flex-col lg:flex-row gap-10 lg:gap-14 items-start">
          <TableOfContents />

          <div className="flex-1 min-w-0 w-full space-y-20 sm:space-y-24">
            {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                OVERVIEW
                ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
            <section id="hook" aria-label="Project overview" className="space-y-8">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>{project.year}</span>
                  <span className="text-[var(--border-subtle)]" aria-hidden="true">
                    ·
                  </span>
                  <span>{project.category}</span>
                  <span className="text-[var(--border-subtle)]" aria-hidden="true">
                    ·
                  </span>
                  <span>STAR Case Study</span>
                </div>

                <h1
                  data-reveal
                  className="type-h1 font-display font-medium text-[var(--text-primary)] tracking-tight"
                >
                  {project.title}
                </h1>

                <p
                  data-reveal
                  className="type-body2 text-[var(--text-primary)] font-medium leading-relaxed max-w-[65ch]"
                >
                  {project.hookPitch}
                </p>
              </div>

              <div data-reveal className="w-full">
                <CaseStudyHero project={project} />
              </div>

              {verifiedMetrics.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {verifiedMetrics.slice(0, 3).map((metric, idx) => (
                    <div
                      key={idx}
                      className="relative rounded-xl p-4 bg-[var(--surface-tile)] border border-[var(--border-subtle)] flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] tabular-nums">
                          {metric.value}
                        </span>

                        <button
                          type="button"
                          onClick={() => setActiveTooltip(activeTooltip === idx ? null : idx)}
                          onMouseEnter={() => setActiveTooltip(idx)}
                          onMouseLeave={() => setActiveTooltip(null)}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] p-1 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)] focus-visible:ring-offset-2"
                          aria-label={`How ${metric.label} was measured`}
                        >
                          <HelpCircle className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="text-xs text-[var(--text-secondary)] mt-1 block">
                        {metric.label}
                      </span>

                      {activeTooltip === idx && (
                        <div className="absolute left-2 right-2 bottom-full mb-2 p-3 rounded-lg bg-[var(--surface-tile-elevated)] border border-[var(--border-hover)] text-[13px] text-[var(--text-secondary)] shadow-lg z-30 animate-in fade-in duration-150">
                          <span className="font-medium text-[var(--text-primary)] block mb-0.5">
                            How measured:
                          </span>
                          {metric.howMeasured}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-[var(--border-subtle)] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-y-1 gap-x-4">
                <div className="flex items-center gap-2 text-[var(--text-secondary)] shrink-0">
                  <span className="font-medium text-[var(--text-primary)]">{project.role}</span>
                  <span className="text-[var(--border-subtle)]" aria-hidden="true">
                    ·
                  </span>
                  <span>{project.timeline}</span>
                </div>

                <p className="text-xs text-[var(--text-secondary)]">{project.stack.join(", ")}</p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                <div className="flex flex-wrap items-center gap-3">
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
                        className="btn-primary min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm transition-opacity shadow-sm motion-safe:active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)] focus-visible:ring-offset-2"
                      >
                        <SiGithub className="w-4 h-4" aria-hidden="true" />
                        <span>View on GitHub</span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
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
                          className="btn-primary min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm transition-opacity shadow-sm motion-safe:active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)] focus-visible:ring-offset-2"
                        >
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          <span>Live demo</span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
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
                          className="btn-secondary min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm motion-safe:active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)] focus-visible:ring-offset-2"
                        >
                          <SiGithub className="w-4 h-4" aria-hidden="true" />
                          <span>GitHub</span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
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
                          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors underline decoration-[var(--border-subtle)] underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)] focus-visible:ring-offset-2"
                        >
                          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>README</span>
                        </a>
                      )}
                    </>
                  )}
                </div>
              </div>
            </section>

            {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                S — SITUATION
                ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
            <section id="situation" aria-label="Situation" className="space-y-6">
              <div id="problem" className="space-y-3">
                <StarBadge letter="S" label="Situation" />
                <h2 className="type-h2 font-display font-medium text-[var(--text-primary)] tracking-tight max-w-[65ch]">
                  {project.situation.heading}
                </h2>
                <p className="type-body4 text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
                  {project.situation.summary}
                </p>
              </div>

              <div className="rounded-[var(--card-radius)] bg-[var(--surface-tile)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-3">
                <span className="text-[13px] font-medium text-[var(--text-primary)] block">
                  Baseline constraints before the refactor
                </span>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {project.situation.constraints.map((constraint, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl bg-[var(--surface-tile-elevated)] border border-[var(--border-subtle)] p-3.5 text-[13px] text-[var(--text-secondary)] leading-relaxed"
                    >
                      {constraint}
                    </li>
                  ))}
                </ul>
              </div>

              <ProblemSplitVisual
                before={project.problemComparison.before}
                after={project.problemComparison.after}
                slug={project.slug}
                caption={project.problemVisualCaption}
              />
            </section>

            {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                T — TASK
                ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
            <section id="task" aria-label="Task" className="space-y-6">
              <div className="space-y-3">
                <StarBadge letter="T" label="Task" />
                <h2 className="type-h2 font-display font-medium text-[var(--text-primary)] tracking-tight max-w-[65ch]">
                  {project.task.heading}
                </h2>
                <p className="type-body4 text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
                  {project.task.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {project.task.objectives.map((obj) => (
                  <div
                    key={obj.title}
                    className="rounded-[var(--card-radius)] bg-[var(--surface-tile)] border border-[var(--border-subtle)] p-5 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[var(--accent-text)]">
                        <Target className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="text-[13px] font-medium">{obj.target}</span>
                      </div>
                      <h3 className="text-base font-medium text-[var(--text-primary)]">
                        {obj.title}
                      </h3>
                      <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                        {obj.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                A — ACTION (ARCHITECTURE + FIGURES + DECISIONS + BUGS)
                ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
            <section id="action" aria-label="Action and architecture" className="space-y-12">
              <div id="architecture" className="space-y-6">
                <div className="space-y-3">
                  <StarBadge letter="A" label="Action · Architecture & Implementation" />
                  <h2 className="type-h2 font-display font-medium text-[var(--text-primary)] tracking-tight max-w-[65ch]">
                    {project.architectureClaim}
                  </h2>
                  <p className="type-body4 text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
                    {project.architectureText}
                  </p>
                </div>

                <InteractiveArchitecture nodes={project.architectureNodes} />
              </div>

              {/* Explanatory Figures */}
              <div id="figures" className="space-y-5">
                <div className="space-y-2">
                  <span className="text-[13px] font-medium text-[var(--text-tertiary)] block">
                    Explanatory figures & telemetry
                  </span>
                  <h3 className="type-h3 font-display font-medium text-[var(--text-primary)] tracking-tight max-w-[65ch]">
                    Measured system behavior across benchmarks and fault injections
                  </h3>
                </div>

                <CaseStudyFigures figures={project.figures} />
              </div>
            </section>

            {/* Decisions */}
            <section id="decisions" aria-label="Key engineering decisions" className="space-y-6">
              <div className="space-y-2">
                <span className="text-xs text-[var(--text-tertiary)] block">
                  Action · Trade-offs
                </span>
                <h2 className="type-h2 font-display font-medium text-[var(--text-primary)] tracking-tight max-w-[65ch]">
                  {project.decisionsClaim}
                </h2>
              </div>

              <DecisionRows decisions={project.decisions} />
            </section>

            {/* Bugs Fixed */}
            <section id="bugs" aria-label="Bugs and fixes" className="space-y-6">
              <div className="space-y-2">
                <span className="text-xs text-[var(--text-tertiary)] block">
                  Action · Bugs fixed
                </span>
                <h2 className="type-h2 font-display font-medium text-[var(--text-primary)] tracking-tight max-w-[65ch]">
                  {project.bugsClaim}
                </h2>
              </div>

              <BugCards bugs={project.bugs} />
            </section>

            {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                R — RESULT
                ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
            <section id="result" aria-label="Result and verification" className="space-y-6">
              <div id="next" className="space-y-3">
                <StarBadge letter="R" label="Result" />
                <h2 className="type-h2 font-display font-medium text-[var(--text-primary)] tracking-tight max-w-[65ch]">
                  {project.result.heading}
                </h2>
                <p className="type-body4 text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
                  {project.result.summary}
                </p>
              </div>

              {/* Verified Before vs After Outcomes */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {project.result.outcomes.map((outcome) => (
                  <div
                    key={outcome.metric}
                    className="rounded-[var(--card-radius)] bg-[var(--surface-tile)] border border-[var(--border-subtle)] p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-[var(--text-primary)] font-medium text-sm">
                        <CheckCircle2
                          className="w-4 h-4 text-[var(--accent-text)] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{outcome.metric}</span>
                      </div>

                      <div className="space-y-1.5 text-[13px]">
                        <div className="rounded-lg bg-[var(--bg-canvas-subtle)] border border-[var(--border-subtle)] p-2.5 text-[var(--text-tertiary)]">
                          <span className="font-medium text-[var(--text-secondary)] block">
                            Before:
                          </span>
                          {outcome.before}
                        </div>
                        <div className="rounded-lg bg-[var(--surface-tile-elevated)] border border-[var(--border-hover)] p-2.5 text-[var(--text-primary)] font-medium">
                          <span className="text-[var(--accent-text)] block">After:</span>
                          {outcome.after}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[var(--border-subtle)] text-[13px] font-mono text-[var(--text-tertiary)]">
                      {outcome.source}
                    </div>
                  </div>
                ))}
              </div>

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

            {/* Footer: Next Project + Contact */}
            <footer className="space-y-8 pt-10 border-t border-[var(--border-subtle)]">
              <TransitionLink
                href={`/work/${nextProject.slug}`}
                trackLocation="case_study_nav"
                trackLabel={`Next Case Study: ${nextProject.title}`}
                className="group block w-full rounded-[var(--card-radius)] bg-[var(--surface-tile)] border border-[var(--border-subtle)] p-6 sm:p-8 hover:border-[var(--border-hover)] transition-colors shadow-sm"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="space-y-1.5">
                    <span className="text-xs text-[var(--text-tertiary)] block">
                      Next Case Study
                    </span>
                    <h3 className="type-h2 font-display font-medium text-[var(--text-primary)] group-hover:underline">
                      {nextProject.title}
                    </h3>
                    <p className="type-body4 text-[var(--text-secondary)] max-w-xl">
                      {nextProject.tagline}
                    </p>
                  </div>

                  <div className="w-12 h-12 rounded-full bg-[var(--surface-tile-elevated)] border border-[var(--border-subtle)] group-hover:border-[var(--border-hover)] flex items-center justify-center shrink-0 transition-transform motion-reduce:transform-none group-hover:translate-x-1 shadow-sm">
                    <ArrowRight className="w-5 h-5 text-[var(--text-primary)]" aria-hidden="true" />
                  </div>
                </div>
              </TransitionLink>

              <div className="w-full rounded-[var(--card-radius)] bg-[var(--surface-tile-elevated)] border border-[var(--border-subtle)] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="space-y-1.5">
                  <h3 className="type-h3 font-display font-medium text-[var(--text-primary)]">
                    Interested in this architecture?
                  </h3>
                  <p className="type-body4 text-[var(--text-secondary)]">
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
                  className="btn-primary min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-sm transition-opacity shadow-sm motion-safe:active:scale-95 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)] focus-visible:ring-offset-2"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Send email</span>
                </a>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
