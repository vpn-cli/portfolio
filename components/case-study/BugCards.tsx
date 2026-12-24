"use client";

import { Fragment, useState } from "react";
import { ArrowUpRight, ChevronDown, GitCommit } from "lucide-react";
import type { CaseStudyBug } from "@/data/projects";
import { BUG_COMMITS, type BugCommit } from "@/data/bug-commits";
import { Fold } from "./CaseStudyBits";

interface BugCardsProps {
  bugs: CaseStudyBug[];
}

const BLOCKS = 5;

/** GitHub's five squares: how much of a file's change was added and how much removed. */
function ChangeBar({ add, del }: { add: number; del: number }) {
  const total = add + del;
  const added = total === 0 ? 0 : Math.round((add / total) * BLOCKS);
  return (
    <span className="cs-diffbar" aria-hidden="true">
      {Array.from({ length: BLOCKS }, (_, i) => (
        <span key={i} data-kind={i < added ? "add" : "del"} />
      ))}
    </span>
  );
}

/** Drops the indent every line shares, after the +, - or space each line starts with. */
function dedent(hunks: string[][]) {
  const indents = hunks
    .flat()
    .filter((line) => line.slice(1).trim())
    .map((line) => line.slice(1).length - line.slice(1).trimStart().length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return hunks.map((hunk) => hunk.map((line) => (line ? line[0] + line.slice(1 + cut) : line)));
}

function day(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// The commit that fixed the bug, as git tells it: its message, what it touched, and the lines that did it.
export function CommitReceipt({ commit, url }: { commit: BugCommit; url: string }) {
  const { totals } = commit;
  return (
    <div className="cs-receipt">
      <div className="cs-receipt-head">
        <span className="cs-hand cs-receipt-hand">the commit</span>
        <p className="cs-receipt-subject">{commit.subject}</p>
        <p className="cs-receipt-meta">
          <time dateTime={commit.date}>{day(commit.date)}</time>
          <span aria-hidden="true">·</span>
          <span>
            {totals.count} {totals.count === 1 ? "file" : "files"}
          </span>
          <span aria-hidden="true">·</span>
          <span className="cs-receipt-add">+{totals.add}</span>
          <span className="cs-receipt-del">−{totals.del}</span>
        </p>
      </div>

      <ul className="cs-receipt-files" aria-label="Files changed">
        {commit.files.map((file) => (
          <li key={file.path}>
            <code>{file.path}</code>
            <span className="cs-receipt-count">
              <span className="cs-receipt-add">+{file.add}</span> <span className="cs-receipt-del">−{file.del}</span>
            </span>
            <ChangeBar add={file.add} del={file.del} />
          </li>
        ))}
        {commit.moreFiles > 0 && (
          <li className="cs-receipt-more">
            and {commit.moreFiles} more {commit.moreFiles === 1 ? "file" : "files"}
          </li>
        )}
      </ul>

      <figure className="cs-diff">
        <figcaption className="cs-code-name">{commit.excerpt.file}</figcaption>
        <pre className="cs-code-sheet" tabIndex={0} aria-label={`Part of the change to ${commit.excerpt.file}`}>
          {dedent(commit.excerpt.hunks).map((hunk, h) => (
            <Fragment key={h}>
              {h > 0 && (
                <span className="cs-diff-gap" aria-label="lines left out">
                  ⋯
                </span>
              )}
              {hunk.map((line, i) => (
                <span key={i} className="cs-diff-line" data-kind={line[0] === "+" ? "add" : line[0] === "-" ? "del" : undefined}>
                  <span className="cs-diff-mark">{line[0] === "-" ? "−" : line[0] === "+" ? "+" : " "}</span>
                  {line.slice(1) || " "}
                </span>
              ))}
            </Fragment>
          ))}
        </pre>
      </figure>

      <a href={url} target="_blank" rel="noopener noreferrer" className="cs-receipt-link">
        <span>Open the full commit on GitHub</span>
        <ArrowUpRight aria-hidden="true" />
      </a>
    </div>
  );
}

export function BugCards({ bugs }: BugCardsProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleExpand = (idx: number) => {
    setExpandedIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="cs-bugs" role="region" aria-label="Bugs and fixes">
      {bugs.map((bug, idx) => {
        const commit = BUG_COMMITS[bug.commitHash];
        const isExpanded = expandedIndex === idx && Boolean(commit);
        const panelId = `bug-panel-${idx}`;

        return (
          <article key={idx} className="cs-tile cs-bug cs-rise" data-watch data-open={isExpanded}>
            <div className="cs-bug-name">
              <span className="cs-hand" aria-hidden="true">
                bug {idx + 1}
              </span>
              <h3 className="cs-h3">{bug.title}</h3>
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
              <div className="cs-bug-actions">
                {/* Only a bug with its commit on file can open: the panel is never empty. */}
                {commit && (
                  <button
                    type="button"
                    onClick={() => toggleExpand(idx)}
                    className="cs-more"
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                  >
                    <span>{isExpanded ? "Hide the fix" : "View the fix"}</span>
                    <ChevronDown aria-hidden="true" />
                  </button>
                )}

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

              {commit && (
                <Fold id={panelId} open={isExpanded}>
                  <CommitReceipt commit={commit} url={bug.commitUrl} />
                </Fold>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
