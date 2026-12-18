"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronDown, GitCommit } from "lucide-react";
import type { CaseStudyBug } from "@/data/projects";
import { Fold } from "./CaseStudyBits";

interface BugCardsProps {
  bugs: CaseStudyBug[];
}

export function BugCards({ bugs }: BugCardsProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleExpand = (idx: number) => {
    setExpandedIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="cs-bugs" role="region" aria-label="Bugs and fixes">
      {bugs.map((bug, idx) => {
        const isExpanded = expandedIndex === idx;
        const panelId = `bug-panel-${idx}`;

        return (
          <article key={idx} className="cs-tile cs-bug cs-rise" data-watch data-open={isExpanded}>
            {/* The bug, and the real commit that fixed it */}
            <div className="cs-bug-head">
              <div className="cs-bug-name">
                <span className="cs-hand" aria-hidden="true">
                  bug {idx + 1}
                </span>
                <h3 className="cs-h3">{bug.title}</h3>
              </div>

              {bug.commitUrl && (
                <a
                  href={bug.commitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cs-commit"
                  title={`View GitHub commit ${bug.commitHash}`}
                >
                  <GitCommit aria-hidden="true" />
                  <span>{bug.commitHash}</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              )}
            </div>

            {/* Symptom, cause, fix: a few lines each until the card is opened */}
            <div className="cs-bug-cols">
              <div className="cs-bug-col">
                <span className="cs-strong">Symptom</span>
                <p className="cs-text">{bug.symptom}</p>
              </div>

              <div className="cs-bug-col">
                <span className="cs-strong">Cause</span>
                <p className="cs-text">{bug.cause}</p>
              </div>

              <div className="cs-bug-col">
                <span className="cs-strong">Fix</span>
                <p className="cs-text">{bug.fix}</p>
              </div>
            </div>

            <div className="cs-bug-foot">
              <button
                type="button"
                onClick={() => toggleExpand(idx)}
                className="cs-more"
                aria-expanded={isExpanded}
                aria-controls={panelId}
              >
                <span>{isExpanded ? "Hide details" : "View details"}</span>
                <ChevronDown aria-hidden="true" />
              </button>

              <Fold id={panelId} open={isExpanded && Boolean(bug.context)}>
                {bug.context && <p className="cs-small pt-3">{bug.context}</p>}
              </Fold>
            </div>
          </article>
        );
      })}
    </div>
  );
}
