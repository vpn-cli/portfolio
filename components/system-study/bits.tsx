import { ArrowUpRight, GitCommit } from "lucide-react";
import type { CommitRef, SourceFile, Stamp as StampName } from "@/data/punkrose-system";

const STAMP_KIND: Record<StampName, "yes" | "plain" | "no"> = {
  HIT: "yes",
  SAVED: "yes",
  MISS: "plain",
  "403": "no",
  "429": "no",
  "504": "no",
};

/** A rubber stamp: the answer that decided a request. */
export function Stamp({ name, className }: { name: StampName | string; className?: string }) {
  const kind = STAMP_KIND[name as StampName] ?? "no";
  return (
    <span className={`sy-stamp${className ? ` ${className}` : ""}`} data-kind={kind}>
      {name}
    </span>
  );
}

/** A strip of tape with a name on it. */
export function Tape({ children, className }: { children: string; className?: string }) {
  return <span className={`sy-tape${className ? ` ${className}` : ""}`}>{children}</span>;
}

export function Commit({ commit }: { commit: CommitRef }) {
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
export function Sources({ files }: { files: SourceFile[] }) {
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
