"use client";

import { useState } from "react";
import Image from "next/image";
import { Code2, Camera, ChevronDown } from "lucide-react";
import { CodeHighlight } from "./CodeHighlight";
import type { ArchitectureNode } from "@/data/projects";

interface InteractiveArchitectureProps {
  nodes: ArchitectureNode[];
}

export function InteractiveArchitecture({ nodes }: InteractiveArchitectureProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const initialHasScreenshot = Boolean(nodes[0]?.screenshotUrl);
  const [viewMode, setViewMode] = useState<"screenshot" | "code">(
    initialHasScreenshot ? "screenshot" : "code"
  );
  const [showCode, setShowCode] = useState(!initialHasScreenshot);

  const activeNode = nodes[selectedIdx] || nodes[0];

  const handleSelectNode = (idx: number) => {
    setSelectedIdx(idx);
    const nodeHasScreenshot = Boolean(nodes[idx]?.screenshotUrl);
    if (nodeHasScreenshot) {
      setViewMode("screenshot");
      setShowCode(false);
    } else {
      setViewMode("code");
      setShowCode(true);
    }
  };

  const hasScreenshot = Boolean(activeNode.screenshotUrl);

  return (
    <div className="cs-arch">
      <div className="cs-arch-head">
        <h3 className="cs-h3">Architecture components</h3>
        <span className="cs-hand">pick a part to look inside</span>
      </div>

      <div className="cs-parts">
        {nodes.map((node, idx) => {
          const isSelected = idx === selectedIdx;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => handleSelectNode(idx)}
              className={isSelected ? "cs-part cs-ink" : "cs-part"}
              aria-pressed={isSelected}
            >
              <span className="cs-part-n" aria-hidden="true">
                part {idx + 1}
              </span>
              <span className="cs-part-title">{node.title}</span>
              <span className="cs-part-sub">{node.subtitle}</span>
              <span className="cs-part-tech">{node.tech}</span>
            </button>
          );
        })}
      </div>

      {/* The chosen part: its real capture, or its code */}
      {activeNode && (
        <div className="cs-inspect">
          <div className="cs-inspect-head">
            <div className="cs-inspect-name">
              <span className="cs-h3">{activeNode.title}</span>
              <span className="cs-text">{activeNode.role}</span>
            </div>

            {hasScreenshot && activeNode.codeSnippet && (
              <div role="tablist" aria-label="Node inspector view" className="cs-seg">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "screenshot"}
                  onClick={() => setViewMode("screenshot")}
                  className="cs-seg-btn"
                >
                  <Camera aria-hidden="true" />
                  <span>Live capture</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "code"}
                  onClick={() => {
                    setViewMode("code");
                    setShowCode(true);
                  }}
                  className="cs-seg-btn"
                >
                  <Code2 aria-hidden="true" />
                  <span>Code snippet</span>
                </button>
              </div>
            )}
          </div>

          {viewMode === "screenshot" && activeNode.screenshotUrl ? (
            <div className="cs-media">
              <div className="cs-shot">
                <Image
                  src={activeNode.screenshotUrl}
                  alt={activeNode.screenshotCaption || activeNode.title}
                  fill
                  sizes="(max-width: 1100px) 100vw, 900px"
                />
              </div>
              <p className="cs-caption">
                {activeNode.screenshotCaption || `${activeNode.title} live runtime capture.`}
              </p>
            </div>
          ) : activeNode.codeSnippet ? (
            <div className="cs-code">
              <button
                type="button"
                onClick={() => setShowCode(!showCode)}
                className="cs-more cs-code-toggle"
                aria-expanded={showCode}
              >
                <span>
                  {showCode
                    ? "Hide implementation code"
                    : `Inspect implementation code (${activeNode.codeSnippet.filename})`}
                </span>
                <ChevronDown aria-hidden="true" />
              </button>

              {showCode && (
                <CodeHighlight
                  filename={activeNode.codeSnippet.filename}
                  language={activeNode.codeSnippet.language}
                  code={activeNode.codeSnippet.code}
                  explanation={activeNode.codeSnippet.explanation}
                />
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
