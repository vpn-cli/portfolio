import type { ReactNode } from "react";

// A panel that opens to its own height. While it is shut its contents cannot be reached.
export function Fold({
  id,
  open,
  labelledBy,
  children,
}: {
  id: string;
  open: boolean;
  labelledBy?: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      className="cs-fold"
      data-open={open}
      role={labelledBy ? "region" : undefined}
      aria-labelledby={labelledBy}
      inert={!open}
    >
      <div className="cs-fold-inner">{children}</div>
    </div>
  );
}

// Drawn by hand: the squiggle under a word, and the arrows that point from one thing to the next.
export function Squiggle() {
  return (
    <svg className="cs-squiggle" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength={1} d="M2 7C16 1 28 11 44 6S74 1 90 6s30 5 46 0 32-5 62 1" />
    </svg>
  );
}

// A chapter opens like a page of an alphabet book: the letter, and what it is for.
export function Chapter({ letter, word, children }: { letter: string; word: string; children: ReactNode }) {
  return (
    <div className="cs-chapter">
      <div className="cs-mark cs-enter" data-watch>
        <p className="cs-mark-inner">
          <span className="cs-letter">{letter}</span>{" "}
          <span className="cs-isfor">
            is for <b>{word}</b>
            <Squiggle />
          </span>
        </p>
      </div>
      <div className="cs-body">{children}</div>
    </div>
  );
}

export function HandArrow({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 30 30"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 15.5c6-2 13 1.2 21-.6" />
      <path d="M18.5 8.5 26 15l-8.2 6.8" />
    </svg>
  );
}
