"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { DesignStudy } from "@/data/punkrose";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { SystemMap } from "@/components/system-study/SystemMap";
import type { BoardData } from "@/components/system-study/board/types";
import { Band } from "./Panels";
import "./system.css";

/** What this sheet takes from the system study (data/punkrose-system.ts), so both pages say the same. */
export interface SystemSide {
  /** The page of the system study. */
  href: string;
  /** The seven questions of the door, each with what it does. */
  gates: { n: number; question: string; detail: string }[];
  /** The parts of the system, for the small board. */
  map: BoardData;
  /** The median read on the first and on the second start. */
  median: string;
  hand: string;
  text: string;
  source: string;
  cta: string;
}

// ━━━ 12. Spotify sets the limits. The app still has to feel quick. ━━━
// The other side of the project, as one sheet: the door that every list goes through, with its seven
// questions, and three numbers beside it. A press on a question shows what it does. Under the panel
// stand the small board of the six parts and the way to the system study.
export function SystemPanel({ slug, panel, system }: { slug: string; panel: DesignStudy["panels"]["system"]; system: SystemSide }) {
  const [open, setOpen] = useState(panel.card.first);

  return (
    <Band id="system" slug={slug} album="night" labelledBy="dp-sys-h" className="dp-sys">
      <div className="cs-wrap dp-wrap">
        <div className="dp-hero dp-sys-hero">
          <h2 id="dp-sys-h" className="dp-h">
            <span>{panel.heading.first} </span>
            <span>{panel.heading.second}</span>
          </h2>

          <div className="dp-sys-card">
            <div className="dp-sys-card-top">
              <h3 id="dp-sys-card-h">{panel.card.title}</h3>
              <p className="cs-hand dp-sys-hint">{panel.card.hint}</p>
            </div>

            <ol className="dp-sys-gates" role="list" aria-labelledby="dp-sys-card-h">
              {system.gates.map((gate, at) => {
                const answer = panel.card.answers[at];
                return (
                  <li key={gate.n}>
                    <button
                      type="button"
                      className="dp-sys-gate"
                      aria-pressed={open === gate.n}
                      aria-describedby={`dp-sys-d${gate.n}`}
                      onClick={() => setOpen(gate.n)}
                      onFocus={() => setOpen(gate.n)}
                    >
                      <span className="dp-sys-n">
                        {gate.n}
                        <span className="sr-only">.</span>
                      </span>
                      <span className="dp-sys-q">{gate.question}</span>
                      {answer && (
                        <span className="dp-sys-a" data-stamp={answer.stamp || undefined}>
                          {answer.says}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* All seven lie on each other, so the card keeps its height when another one shows. */}
            <div className="dp-sys-details">
              {system.gates.map((gate) => (
                <p key={gate.n} id={`dp-sys-d${gate.n}`} data-open={open === gate.n || undefined}>
                  {gate.detail}
                </p>
              ))}
            </div>
          </div>

          <ul className="dp-sys-numbers" role="list">
            {panel.numbers.map((number, at) => (
              <li key={number.text}>
                <strong className="dp-sys-value">{at === 1 ? system.median : number.value}</strong>
                <p>{number.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <section className="dp-more dp-sys-more" aria-label="The system study">
          <div className="dp-sys-words">
            <p className="cs-hand dp-sys-hand">{system.hand}</p>
            <p className="cs-text">{system.text}</p>
            <TransitionLink href={system.href} trackLocation="case_study_system" trackLabel={system.cta} className="btn-primary cs-cta">
              <span>{system.cta}</span>
              <ArrowRight aria-hidden="true" />
            </TransitionLink>
            <p className="cs-small dp-sys-source">
              {system.source} {panel.source}
            </p>
          </div>

          <figure className="dp-sys-map">
            <SystemMap map={system.map} mini />
            <figcaption className="cs-hand">{panel.map}</figcaption>
          </figure>
        </section>
      </div>
    </Band>
  );
}
