"use client";

import { useState } from "react";
import { ExternalLink, ArrowUpRight, ChevronDown } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { Fold } from "./CaseStudyBits";

interface NextStepsSectionProps {
  claim: string;
  nextSteps: string[];
  learningStatement: string;
  tryItSteps: string[];
  demoUrl?: string;
  repoUrl?: string;
  coldStartNote?: string;
}

export function NextStepsSection({
  nextSteps,
  learningStatement,
  tryItSteps,
  demoUrl,
  repoUrl,
  coldStartNote,
}: NextStepsSectionProps) {
  const [showDetails, setShowDetails] = useState(false);

  const isDemoOnGithub = Boolean(demoUrl && demoUrl.includes("github.com"));

  return (
    <div className="cs-tile cs-next-steps cs-rise" data-watch>
      <div className="cs-part-block">
        <span className="cs-hand">what I would build next</span>
        <p className="cs-takeaway-text">{nextSteps[0]}</p>
      </div>

      {/* The demo first, the source second */}
      <div className="cs-part-block">
        <div className="cs-ctas">
          {isDemoOnGithub ? (
            <a
              href={repoUrl || demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary cs-cta"
            >
              <SiGithub aria-hidden="true" />
              <span>View on GitHub</span>
              <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
            </a>
          ) : (
            <>
              {demoUrl && (
                <a href={demoUrl} target="_blank" rel="noopener noreferrer" className="btn-primary cs-cta">
                  <ExternalLink aria-hidden="true" />
                  <span>Launch live demo</span>
                  <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
                </a>
              )}

              {repoUrl && (
                <a href={repoUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary cs-cta">
                  <SiGithub aria-hidden="true" />
                  <span>Source code</span>
                  <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
                </a>
              )}
            </>
          )}
        </div>

        {coldStartNote && <p className="cs-small">{coldStartNote}</p>}
      </div>

      {/* Test steps and the takeaway open on a click */}
      <div>
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="cs-more"
          aria-expanded={showDetails}
          aria-controls="try-it-details"
        >
          <span>{showDetails ? "Hide test steps" : "View test steps & takeaway"}</span>
          <ChevronDown aria-hidden="true" />
        </button>

        <Fold id="try-it-details" open={showDetails}>
          <div className="cs-try">
            <div>
              <span className="cs-strong">Browser test steps</span>
              <ol className="cs-steps">
                {tryItSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="cs-well cs-takeaway">
              <span className="cs-hand">key takeaway</span>
              <p className="cs-takeaway-text">{learningStatement}</p>
            </div>
          </div>
        </Fold>
      </div>
    </div>
  );
}
