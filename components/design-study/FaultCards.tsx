"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronDown, GitCommit } from "lucide-react";
import type { Fault } from "@/data/punkrose";
import { BUG_COMMITS } from "@/data/bug-commits";
import { CommitReceipt } from "@/components/case-study/BugCards";
import { Fold, HandArrow } from "@/components/case-study/CaseStudyBits";
import { Pic, PicSet } from "./Pic";

// The casebook's bug cards, for faults of design: what was wrong on the screen, why, and what changed.
// Where a fault can be seen, its card shows it before and after. Every card opens the commit that fixed it.
export function FaultCards({ faults }: { faults: Fault[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="cs-bugs" role="region" aria-label="Design faults and their fixes">
      {faults.map((fault, idx) => {
        const receipt = BUG_COMMITS[fault.commitHash];
        const isOpen = openIndex === idx && Boolean(receipt);
        const panelId = `fault-panel-${idx}`;
        const pair = fault.before && fault.after ? [fault.before, fault.after] : null;

        return (
          <article key={fault.commitHash} className="cs-tile cs-bug ds-fault cs-rise" data-watch data-pair={Boolean(pair)}>
            <div className="cs-bug-name">
              <span className="cs-hand" aria-hidden="true">
                mistake {idx + 1}
              </span>
              <h3 className="cs-h3">{fault.title}</h3>
            </div>

            <div className="ds-fault-body">
              {pair && (
                <PicSet shots={pair}>
                  <div className="ds-fault-pair" data-shape={pair[0].name.startsWith("glow") ? "crop" : "phone"}>
                    <figure>
                      <Pic
                        shot={pair[0]}
                        shape={pair[0].name.startsWith("glow") ? "crop" : "phone"}
                        sizes="(min-width: 1100px) 190px, (min-width: 640px) 26vw, 40vw"
                      />
                      <figcaption className="cs-hand">before</figcaption>
                    </figure>
                    <HandArrow className="ds-fault-arrow" />
                    <figure>
                      <Pic
                        shot={pair[1]}
                        shape={pair[1].name.startsWith("glow") ? "crop" : "phone"}
                        sizes="(min-width: 1100px) 190px, (min-width: 640px) 26vw, 40vw"
                      />
                      <figcaption className="cs-hand">after</figcaption>
                    </figure>
                  </div>
                </PicSet>
              )}

              <div className="ds-fault-words">
                <div className="cs-bug-col ds-fault-col">
                  <span className="cs-strong">What was wrong</span>
                  <p className="cs-text">{fault.wrong}</p>
                </div>
                <div className="cs-bug-col ds-fault-col">
                  <span className="cs-strong">Why</span>
                  <p className="cs-text">{fault.why}</p>
                </div>
                <div className="cs-bug-col ds-fault-col">
                  <span className="cs-strong">What I changed</span>
                  <p className="cs-text">{fault.changed}</p>
                </div>
              </div>
            </div>

            <div className="cs-bug-foot">
              <div className="cs-bug-actions">
                {receipt && (
                  <button
                    type="button"
                    onClick={() => setOpenIndex((now) => (now === idx ? null : idx))}
                    className="cs-more"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                  >
                    <span>{isOpen ? "Hide the fix" : "View the fix"}</span>
                    <ChevronDown aria-hidden="true" />
                  </button>
                )}

                <a
                  href={fault.commitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cs-commit"
                  title={`View GitHub commit ${fault.commitHash}`}
                >
                  <GitCommit aria-hidden="true" />
                  <span>{fault.commitHash}</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </div>

              {receipt && (
                <Fold id={panelId} open={isOpen}>
                  <CommitReceipt commit={receipt} url={fault.commitUrl} />
                </Fold>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
