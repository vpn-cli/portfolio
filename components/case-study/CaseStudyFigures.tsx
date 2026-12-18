"use client";

import { useState } from "react";
import type { CaseStudyFigure } from "@/data/projects";
import { GitBranch } from "lucide-react";
import { HandArrow } from "./CaseStudyBits";

interface CaseStudyFiguresProps {
  figures: CaseStudyFigure[];
}

function BarComparisonFigure({
  figure,
}: {
  figure: Extract<CaseStudyFigure, { kind: "bar-comparison" }>;
}) {
  const firstGroup = figure.groups[0];
  const hasTiers = Boolean(firstGroup?.tiers && firstGroup.tiers.length > 0);
  const [selectedTierIdx, setSelectedTierIdx] = useState(0);

  const activeBars = hasTiers
    ? firstGroup.tiers![selectedTierIdx]?.bars || []
    : firstGroup?.bars || [];

  const maxValue = Math.max(...activeBars.map((b) => b.value), 1);

  return (
    <figure className="cs-tile cs-figure cs-rise" data-watch>
      <div className="cs-fig-head">
        <div className="cs-fig-title">
          <span className="cs-fig-n">{figure.figureNumber}</span>
          <h3 className="cs-h3">{figure.title}</h3>
        </div>

        {hasTiers && firstGroup.tiers && (
          <div role="tablist" aria-label={`${figure.title} workload tier`} className="cs-seg">
            {firstGroup.tiers.map((tier, idx) => (
              <button
                key={tier.tierLabel}
                type="button"
                role="tab"
                aria-selected={idx === selectedTierIdx}
                onClick={() => setSelectedTierIdx(idx)}
                className="cs-seg-btn"
              >
                {tier.tierLabel}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Horizontal proportional bars */}
      <div className="cs-bars">
        {activeBars.map((bar) => {
          const widthPct =
            figure.unit === "%"
              ? Math.min(100, Math.max(2, bar.value))
              : Math.min(100, Math.max(4, (bar.value / maxValue) * 100));

          return (
            <div key={bar.label} className="cs-bar">
              <div className="cs-bar-top" data-strong={Boolean(bar.highlight)}>
                <span>{bar.label}</span>
                <span className="cs-bar-value">{bar.displayValue}</span>
              </div>

              <div className="cs-bar-track" role="img" aria-label={`${bar.label}: ${bar.displayValue}`}>
                <div
                  className="cs-bar-fill"
                  data-strong={Boolean(bar.highlight)}
                  style={{ width: `${widthPct}%` }}
                />
              </div>

              {bar.note && <p className="cs-small">{bar.note}</p>}
            </div>
          );
        })}
      </div>

      <figcaption className="cs-figcap">
        <span className="cs-text">{figure.caption}</span>
        <span className="cs-small">{figure.source}</span>
      </figcaption>
    </figure>
  );
}

function LatencyAnatomyFigure({
  figure,
}: {
  figure: Extract<CaseStudyFigure, { kind: "latency-anatomy" }>;
}) {
  return (
    <figure className="cs-tile cs-figure cs-rise" data-watch>
      <div className="cs-fig-head">
        <div className="cs-fig-title">
          <span className="cs-fig-n">{figure.figureNumber}</span>
          <h3 className="cs-h3">{figure.title}</h3>
        </div>
        <div className="cs-fig-total">
          <span className="cs-small">{figure.totalLabel}</span>
          <span className="cs-fig-total-value">{figure.totalValue}</span>
        </div>
      </div>

      {/* Stacked proportion bar */}
      <div
        className="cs-stack-bar"
        role="img"
        aria-label={`${figure.title} breakdown totaling ${figure.totalValue}`}
      >
        {figure.segments.map((seg) => (
          <div
            key={seg.label}
            className="cs-stack-seg"
            data-tone={seg.tone}
            style={{ width: `${Math.max(seg.sharePct, 2)}%` }}
            title={`${seg.label}: ${seg.valueDisplay} (${seg.sharePct}%)`}
          />
        ))}
      </div>

      <div className="cs-legend">
        {figure.segments.map((seg) => (
          <div key={seg.label} className="cs-well cs-legend-row">
            <div className="cs-legend-name">
              <span className="cs-dot" data-tone={seg.tone} aria-hidden="true" />
              <div>
                <div className="cs-strong">{seg.label}</div>
                <p className="cs-small">{seg.detail}</p>
              </div>
            </div>
            <div className="cs-legend-num">
              <span className="cs-bar-value">{seg.valueDisplay}</span>
              <span className="cs-small">({seg.sharePct}%)</span>
            </div>
          </div>
        ))}
      </div>

      {/* Supporting callout measurements */}
      <div className="cs-callouts">
        {figure.callouts.map((callout) => (
          <div key={callout.label} className="cs-well cs-callout">
            <span className="cs-small">{callout.label}</span>
            <span className="cs-callout-value">{callout.value}</span>
            <p className="cs-small">{callout.detail}</p>
          </div>
        ))}
      </div>

      <figcaption className="cs-figcap">
        <span className="cs-text">{figure.caption}</span>
        <span className="cs-small">{figure.source}</span>
      </figcaption>
    </figure>
  );
}

function FlowDiagramFigure({
  figure,
}: {
  figure: Extract<CaseStudyFigure, { kind: "flow-diagram" }>;
}) {
  return (
    <figure className="cs-tile cs-figure cs-rise" data-watch>
      <div className="cs-fig-title">
        <span className="cs-fig-n">{figure.figureNumber}</span>
        <h3 className="cs-h3">{figure.title}</h3>
      </div>

      {/* Stages left to right on a wide screen, top to bottom on a phone */}
      <div className="cs-lanes">
        {figure.lanes.map((lane, idx) => (
          <div key={lane.stage} className={lane.highlight ? "cs-well cs-ink cs-lane" : "cs-well cs-lane"}>
            <span className="cs-fig-n">{lane.stage}</span>
            <div className="cs-strong">{lane.component}</div>
            <p className="cs-small">{lane.mechanism}</p>
            <p className="cs-lane-guarantee">{lane.guarantee}</p>
            {idx < figure.lanes.length - 1 && <HandArrow className="cs-lane-hop" />}
          </div>
        ))}
      </div>

      {figure.branchNote && (
        <div className="cs-well cs-branch">
          <span className="cs-strong inline-flex items-center gap-2">
            <GitBranch className="w-4 h-4" aria-hidden="true" />
            Fault path:
          </span>
          <p className="cs-text">
            <span className="cs-strong">{figure.branchNote.trigger}</span> → {figure.branchNote.fallback} →{" "}
            <span className="cs-strong">{figure.branchNote.outcome}</span>
          </p>
        </div>
      )}

      <figcaption className="cs-figcap">
        <span className="cs-text">{figure.caption}</span>
        <span className="cs-small">{figure.source}</span>
      </figcaption>
    </figure>
  );
}

export function CaseStudyFigures({ figures }: CaseStudyFiguresProps) {
  if (!figures || figures.length === 0) return null;

  return (
    <div className="cs-figures">
      {figures.map((figure) => {
        if (figure.kind === "bar-comparison") {
          return <BarComparisonFigure key={figure.id} figure={figure} />;
        }
        if (figure.kind === "latency-anatomy") {
          return <LatencyAnatomyFigure key={figure.id} figure={figure} />;
        }
        return <FlowDiagramFigure key={figure.id} figure={figure} />;
      })}
    </div>
  );
}
