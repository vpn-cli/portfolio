import type { CSSProperties } from "react";
import { ICONS, type IconName } from "../board/icons";
import { LOGOS, type LogoName } from "../board/logos";
import { ellipse, line, seeded } from "../board/rough";

// Small things that the blocks draw with the board's pen. All of them are decoration: the words beside them say the same.

/** One of the board's small pictures (board/icons.ts). */
export function Ico({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`bk-ico${className ? ` ${className}` : ""}`} aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

/** One of the board's logos (board/logos.ts), in its brand's colour. */
export function Logo({ name }: { name: LogoName }) {
  const logo = LOGOS[name];
  return (
    <svg viewBox="-1 -1 26 26" className="bk-logo" aria-hidden="true" style={logo.c ? ({ "--c": logo.c } as CSSProperties) : undefined}>
      <path d={logo.d} />
    </svg>
  );
}

/** A line under words, drawn by hand. It is as wide as the words. The parent needs `position: relative`. */
export function Underline({ seed, twice = false }: { seed: string; twice?: boolean }) {
  const rand = seeded(`underline ${seed}`);
  const d = line(rand, [2, 4], [98, 3.4], { rough: 0.5, bow: 0.8 }) + (twice ? line(rand, [6, 8.6], [93, 7.9], { rough: 0.5, bow: 0.8, once: true }) : "");
  return (
    <svg viewBox="0 0 100 11" preserveAspectRatio="none" className="bk-under" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** A number in a ring, as the board writes the steps of a journey. The list beside it carries the number for a screen reader. */
export function Num({ n }: { n: number }) {
  return (
    <svg viewBox="-15 -15 30 30" className="bk bk-num" aria-hidden="true">
      <path d={ellipse(seeded(`number ${n}`), 0, 0, 12, 12, { rough: 0.5 })} />
      <text textAnchor="middle" y="5.4">
        {n}
      </text>
    </svg>
  );
}

/** A name out of the code. The parts in braces change from one entry to the next, and are written in another colour. */
export function CodeName({ name }: { name: string }) {
  return (
    <code>
      {name.split(/(\{[^}]*\})/).map((part, at) =>
        part.startsWith("{") ? (
          <var key={at} className="bk-var">
            {part}
          </var>
        ) : (
          part
        )
      )}
    </code>
  );
}
