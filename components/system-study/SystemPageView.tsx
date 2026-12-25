"use client";

import { useRef, type CSSProperties } from "react";
import { ArrowLeft } from "lucide-react";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { hand } from "@/components/surfaces/hand";
import { useStudyPage } from "@/components/design-study/useStudyPage";

import { SystemMap } from "./SystemMap";
import type { SystemPage } from "./types";

import "@/components/surfaces/paper.css";
import "@/components/projects/project-themes.css";
import "@/components/case-study/case-study.css";
import "@/components/design-study/design-study.css";
import "./system-study.css";

// The system page of a project, made from its description (types.ts). In this first form it shows
// the cover and the whiteboard. The two halves and their blocks come after the board.
export function SystemPageView({ page }: { page: SystemPage }) {
  const pageRef = useRef<HTMLElement>(null);
  useStudyPage(`${page.slug}-system`, pageRef);

  return (
    <main ref={pageRef} className={`cs-page ds-page sy-page ${hand.variable}`} data-slug={page.slug}>
      <header id="hook" className="cs-band cs-cover sy-cover sy-cover-plain" data-project-theme={page.slug} data-tone="deep" aria-label="Project overview">
        <div className="cs-wrap">
          <nav data-reveal data-reveal-order="1" aria-label="Case study navigation" className="cs-top">
            <TransitionLink href={`/work/${page.slug}`} trackLocation="system_study_nav" trackLabel="The case study" className="cs-nav-pill">
              <ArrowLeft className="cs-go-back" aria-hidden="true" />
              <span>The case study</span>
            </TransitionLink>
          </nav>

          <div className="cs-cover-head sy-cover-head">
            <h1 data-reveal data-reveal-order="2" className="cs-title" style={{ "--chars": page.title.length } as CSSProperties}>
              {page.title}
              <span className="sr-only">: the system</span>
            </h1>
            <p data-reveal data-reveal-order="3" className="cs-hand sy-cover-side" aria-hidden="true">
              the system
            </p>
          </div>

          <p data-reveal data-reveal-order="4" className="cs-lead">
            {page.lead}
          </p>
        </div>
      </header>

      <div className="cs-band cs-paper warm-scope sy-paper">
        <div className="cs-wrap cs-chapters">
          <section aria-label={page.board.title} className="cs-block sy-board-row sy-board-first">
            <SystemMap map={page.board} />
          </section>
        </div>
      </div>
    </main>
  );
}
