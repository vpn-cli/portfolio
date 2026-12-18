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

  return (
    <div ref={containerRef} className="cs-split">
      <div className="cs-split-pair">
        {/* Before: the problem as it stood */}
        <div className="cs-tile cs-side">
          <div className="cs-side-top">
            <span className="cs-hand">before</span>
            <span className="cs-side-stat">
              {slug === "sockets"
                ? step === 1
                  ? "N DB Queries"
                  : "Isolated State"
                : slug === "stream-mart"
                ? "48.42 /s Cap"
                : "Syntax & SQL Risk"}
            </span>
          </div>

          <h3 className="cs-h3">
            {slug === "sockets"
              ? "Single-Node Map & Uncoalesced Replay"
              : slug === "stream-mart"
              ? "Per-Message eachMessage Commits"
              : "Unchecked JSX eval() & Legacy DDL"}
          </h3>

          <div className="cs-well cs-readout">
            <div className="cs-readout-row">
              <span>
                {slug === "sockets"
                  ? "Reconnect & Outage"
                  : slug === "stream-mart"
                  ? "Consumer Pipeline"
                  : "Copilot & Schema"}
              </span>
              <span>
                {slug === "sockets"
                  ? step === 2
                    ? "Duplicate Echo"
                    : "Stampede"
                  : slug === "stream-mart"
                  ? "7,420 Lag @ 30s"
                  : "Unchecked AST"}
              </span>
            </div>
            <p className="cs-readout-line">
              {slug === "sockets"
                ? "1,000 clients = 1,000 Postgres queries"
                : slug === "stream-mart"
                ? "24.22ms/msg (99.7% Postgres I/O)"
                : "Unvalidated JSX + raw SQL strings"}
            </p>
          </div>

          <p className="cs-side-foot">
            <XCircle aria-hidden="true" />
            <span>
              {slug === "sockets"
                ? "Single-instance bottleneck"
                : slug === "stream-mart"
                ? "154.33s lag catch-up"
                : "Fragile generation & DDL"}
            </span>
          </p>
        </div>

        <span className="cs-split-arrow" aria-hidden="true">
          <HandArrow />
        </span>

        {/* After: what was engineered */}
        <div className="cs-tile cs-ink cs-side">
          <div className="cs-side-top">
            <span className="cs-hand">after</span>
            <span className="cs-side-stat">
              {slug === "sockets"
                ? "0 / 625k Lost"
                : slug === "stream-mart"
                ? "320 /s (+6.6×)"
                : "81.4% Eval Pass"}
            </span>
          </div>

          <h3 className="cs-h3">
            {slug === "sockets"
              ? "Redis 7 Cluster & Coalesced Replay"
              : slug === "stream-mart"
              ? "SKIP LOCKED & eachBatch + DLQ"
              : "Strict Zod AST & Parameterized DDL"}
          </h3>

          <div className="cs-well cs-readout">
            <div className="cs-readout-row">
              <span>
                {slug === "sockets"
                  ? "500-Seq Dedupe + Coalescing"
                  : slug === "stream-mart"
                  ? "1 SQL Tx / Batch"
                  : "Pre-Chunk Failover"}
              </span>
              <span>
                {slug === "sockets"
                  ? "98.649% ≤ 400ms"
                  : slug === "stream-mart"
                  ? "0 msgs lag @ 30s"
                  : "92.8% valid nodes"}
              </span>
            </div>
            <p className="cs-readout-line">
              {slug === "sockets"
                ? "1,000 gap requests = 1 Postgres query"
                : slug === "stream-mart"
                ? "Poison pills isolated to payment-successful.DLQ"
                : "format('%I') DDL + Clerk RLS (192 tests)"}
            </p>
          </div>

          <p className="cs-side-foot">
            <CheckCircle2 aria-hidden="true" />
            <span>
              {slug === "sockets"
                ? "0.0ms server event-loop lag"
                : slug === "stream-mart"
                ? "0 lag in all 3 services · 4/4 CI tests"
                : "Zero eval() · mobile Lighthouse 46 → 86"}
            </span>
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
