"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, XCircle, CheckCircle2 } from "lucide-react";
import { Fold, HandArrow } from "./CaseStudyBits";

interface ProblemSplitVisualProps {
  before: {
    title: string;
    points: string[];
  };
  after: {
    title: string;
    points: string[];
  };
  slug: string;
  caption?: string;
}

interface SplitSide {
  stat: string;
  heading: string;
  rowLeft: string;
  rowRight: string;
  line: string;
  foot: string;
}

// What the two cards say for each project. `step` counts 0, 1, 2 while the card is on screen;
// Sportz uses it to walk through what went wrong before.
const SPLIT: Record<string, { before: (step: number) => SplitSide; after: SplitSide }> = {
  appforge: {
    before: () => ({
      stat: "Syntax & SQL Risk",
      heading: "Unchecked JSX eval() & Legacy DDL",
      rowLeft: "Copilot & Schema",
      rowRight: "Unchecked AST",
      line: "Unvalidated JSX + raw SQL strings",
      foot: "Fragile generation & DDL",
    }),
    after: {
      stat: "81.4% Eval Pass",
      heading: "Strict Zod AST & Parameterized DDL",
      rowLeft: "Pre-Chunk Failover",
      rowRight: "92.8% valid nodes",
      line: "format('%I') DDL + locked tables (192 tests)",
      foot: "Zero eval() · mobile Lighthouse 46 → 86",
    },
  },
  sockets: {
    before: (step) => ({
      stat: step === 1 ? "N DB Queries" : "Isolated State",
      heading: "Single-Node Map & Uncoalesced Replay",
      rowLeft: "Reconnect & Outage",
      rowRight: step === 2 ? "Duplicate Echo" : "Stampede",
      line: "1,000 clients = 1,000 Postgres queries",
      foot: "Single-instance bottleneck",
    }),
    after: {
      stat: "0 / 625k Lost",
      heading: "Redis 7 Cluster & Coalesced Replay",
      rowLeft: "500-Seq Dedupe + Coalescing",
      rowRight: "98.649% ≤ 400ms",
      line: "1,000 gap requests = 1 Postgres query",
      foot: "5,000 test clients on two servers",
    },
  },
  "stream-mart": {
    before: () => ({
      stat: "48.42 /s Cap",
      heading: "Per-Message eachMessage Commits",
      rowLeft: "Consumer Pipeline",
      rowRight: "7,420 Lag @ 30s",
      line: "24.22ms/msg (99.7% Postgres I/O)",
      foot: "154.33s lag catch-up",
    }),
    after: {
      stat: "320 /s (+6.6×)",
      heading: "SKIP LOCKED & eachBatch + DLQ",
      rowLeft: "1 SQL Tx / Batch",
      rowRight: "0 msgs lag @ 30s",
      line: "Poison pills isolated to payment-successful.DLQ",
      foot: "0 lag in all 3 services · 4/4 CI tests",
    },
  },
  woodnote: {
    before: () => ({
      stat: "1 website",
      heading: "Sounds inside the portfolio",
      rowLeft: "Where they lived",
      rowRight: "2 source files",
      line: "An engine file + 77 lines of press rules",
      foot: "Only this site could use them",
    }),
    after: {
      stat: "39 sounds",
      heading: "woodnote on npm",
      rowLeft: "npm i woodnote",
      rowRight: "12.5 kB",
      line: "attachSounds() reads roles and ARIA states",
      foot: "0 dependencies · 124 tests in CI",
    },
  },
};

export function ProblemSplitVisual({ before, after, slug, caption }: ProblemSplitVisualProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [step, setStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);
    const handleMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    motionQuery.addEventListener("change", handleMotion);

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.2 }
    );

    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      motionQuery.removeEventListener("change", handleMotion);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || !isVisible) return;

    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % 3);
    }, 2200);

    return () => clearInterval(interval);
  }, [reducedMotion, isVisible]);

  const copy = SPLIT[slug] ?? SPLIT.appforge;
  const was = copy.before(step);
  const now = copy.after;

  return (
    <div ref={containerRef} className="cs-split">
      <div className="cs-split-pair">
        {/* Before: the problem as it stood */}
        <div className="cs-tile cs-side">
          <div className="cs-side-top">
            <span className="cs-hand">before</span>
            <span className="cs-side-stat">{was.stat}</span>
          </div>

          <h3 className="cs-h3">{was.heading}</h3>

          <div className="cs-well cs-readout">
            <div className="cs-readout-row">
              <span>{was.rowLeft}</span>
              <span>{was.rowRight}</span>
            </div>
            <p className="cs-readout-line">{was.line}</p>
          </div>

          <p className="cs-side-foot">
            <XCircle aria-hidden="true" />
            <span>{was.foot}</span>
          </p>
        </div>

        <span className="cs-split-arrow" aria-hidden="true">
          <HandArrow />
        </span>

        {/* After: what was engineered */}
        <div className="cs-tile cs-ink cs-side">
          <div className="cs-side-top">
            <span className="cs-hand">after</span>
            <span className="cs-side-stat">{now.stat}</span>
          </div>

          <h3 className="cs-h3">{now.heading}</h3>

          <div className="cs-well cs-readout">
            <div className="cs-readout-row">
              <span>{now.rowLeft}</span>
              <span>{now.rowRight}</span>
            </div>
            <p className="cs-readout-line">{now.line}</p>
          </div>

          <p className="cs-side-foot">
            <CheckCircle2 aria-hidden="true" />
            <span>{now.foot}</span>
          </p>
        </div>
      </div>

      <p className="cs-caption">
        {caption || "Architectural comparison: traditional approach versus targeted event delivery."}
      </p>

      <button
        type="button"
        onClick={() => setShowDetails(!showDetails)}
        className="cs-more"
        aria-expanded={showDetails}
        aria-controls="problem-details-panel"
      >
        <span>{showDetails ? "Hide comparison" : "View comparison"}</span>
        <ChevronDown aria-hidden="true" />
      </button>

      <Fold id="problem-details-panel" open={showDetails}>
        <div className="cs-lists">
          <div>
            <h3 className="cs-h3">{before.title}</h3>
            <ul className="cs-list">
              {before.points.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="cs-h3">{after.title}</h3>
            <ul className="cs-list">
              {after.points.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
          </div>
        </div>
      </Fold>
    </div>
  );
}
