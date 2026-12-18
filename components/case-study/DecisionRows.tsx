"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { CaseStudyDecision } from "@/data/projects";
import { Fold } from "./CaseStudyBits";

interface DecisionRowsProps {
  decisions: CaseStudyDecision[];
}

export function DecisionRows({ decisions }: DecisionRowsProps) {
  // Never open by default (set to null)
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleRow = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="cs-choices" role="region" aria-label="Architectural decisions">
      {decisions.map((decision, idx) => {
        const isOpen = openIndex === idx;
        const rowId = `decision-row-${idx}`;
        const panelId = `decision-panel-${idx}`;

        return (
          <div key={idx} className="cs-tile cs-choice cs-rise" data-watch>
            <button
              type="button"
              id={rowId}
              onClick={() => toggleRow(idx)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="cs-choice-head"
            >
              <span className="cs-choice-n" aria-hidden="true">
                {idx + 1}
              </span>
              <span className="cs-choice-words">
                <span className="cs-h3">{decision.chosenOver}</span>
                <span className="cs-text">{decision.tradeoffSummary}</span>
              </span>
              <span className="cs-plus">
                <Plus aria-hidden="true" />
              </span>
            </button>

            {/* The reasoning opens on a click only */}
            <Fold id={panelId} open={isOpen} labelledBy={rowId}>
              <div className="cs-choice-more">
                <div className="cs-part-block">
                  <span className="cs-strong">Problem faced</span>
                  <p className="cs-text">{decision.problemFaced}</p>
                </div>

                <div className="cs-part-block">
                  <span className="cs-strong">Options considered</span>
                  <ul className="cs-list">
                    {decision.optionsConsidered.map((opt, oIdx) => (
                      <li key={oIdx}>{opt}</li>
                    ))}
                  </ul>
                </div>

                <div className="cs-part-block">
                  <span className="cs-strong">Full trade-off and reasoning</span>
                  <p className="cs-well cs-text">{decision.fullReasoning}</p>
                </div>
              </div>
            </Fold>
          </div>
        );
      })}
    </div>
  );
}
