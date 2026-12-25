import { ArrowUpRight, GitCommit } from "lucide-react";
import type { CommitLink, Source } from "./types";

// A word that is no fault and no success: it is stamped in the plain pen.
const PLAIN = new Set(["MISS"]);

/**
 * A rubber stamp: the answer that decided a request. A status code from 400 on is stamped as a "no", MISS as plain,
 * every other word as a "yes". `kind` overrides that. The word on the stamp carries the meaning, never its colour alone.
 */
export function Stamp({ name, kind, className }: { name: string; kind?: "yes" | "plain" | "no"; className?: string }) {
  const shown = kind ?? (/^[45]\d\d$/.test(name) ? "no" : PLAIN.has(name) ? "plain" : "yes");
  return (
    <span className={`sy-stamp${className ? ` ${className}` : ""}`} data-kind={shown}>
      {name}
    </span>
  );
}

/**
 * The kind of a stamp in a list of refusals (the failures, and how a route says no). A status code keeps its own rule,
 * so a failure that answers 200 is stamped as 200 is. Any other sign there, such as "exit 1", is a "no".
 */
export const refusal = (name: string): "no" | undefined => (/^\d{3}$/.test(name) ? undefined : "no");

/** A strip of tape with a name on it. */
export function Tape({ children, className }: { children: string; className?: string }) {
  return <span className={`sy-tape${className ? ` ${className}` : ""}`}>{children}</span>;
}

export function Commit({ commit }: { commit: CommitLink }) {
  return (
    <a
      href={commit.href}
      target="_blank"
      rel="noopener noreferrer"
      className="cs-commit"
      title={`View GitHub commit ${commit.hash}`}
    >
      <GitCommit aria-hidden="true" />
      <span>{commit.hash}</span>
      <ArrowUpRight aria-hidden="true" />
    </a>
  );
}

/** The files a part was read from, each linked at the commit the page describes. */
export function Sources({ files }: { files: Source[] }) {
  return (
    <p className="cs-small sy-sources">
      <span>Read in</span>
      {files.map((each) => (
        <a key={each.path} href={each.href} target="_blank" rel="noopener noreferrer">
          {each.path.replace(/^src\//, "")}
        </a>
      ))}
    </p>
  );
}

export function PartIntro({ hand, heading, say }: { hand: string; heading: string; say?: string }) {
  return (
    <div className="cs-intro">
      <p className="cs-hand">{hand}</p>
      <h2 className="cs-h2">{heading}</h2>
      {say && <p className="cs-say">{say}</p>}
    </div>
  );
}
