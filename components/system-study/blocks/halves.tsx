"use client";

import type { MouseEvent } from "react";
import { ArrowDown } from "lucide-react";
import { useLenisInstance, LENIS_EXPO_EASING } from "@/components/motion/SmoothScrollProvider";
import type { Half } from "../types";
import { HalfArt } from "./HalfArt";

/** The two halves of a system page: their anchors, their names, and the words they have when a page gives none. */
export const HALVES = {
  high: { id: "high-level", word: "High level", count: "the first half", ask: "What are the parts, and why these?", holds: "the parts, the journeys, the choices" },
  low: { id: "low-level", word: "Low level", count: "the second half", ask: "What exactly is in them?", holds: "tables, keys, routes and code" },
} as const;

export type HalfName = keyof typeof HALVES;

// The two ways into the page, on the cover: each jumps to its half.
export function WaysIn({ high, low }: { high?: Pick<Half, "holds">; low?: Pick<Half, "holds"> }) {
  const { lenis } = useLenisInstance();

  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    // Without the smooth scroller the link is a plain jump to its anchor.
    if (!target || !lenis) return;
    event.preventDefault();
    lenis.scrollTo(target, { offset: -96, duration: 1.2, easing: LENIS_EXPO_EASING });
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <nav className="sy-ways" aria-label="The two halves of this page">
      {(["high", "low"] as const).map((name) => {
        const half = HALVES[name];
        return (
          <a key={name} href={`#${half.id}`} className="sy-way" onClick={(event) => go(event, half.id)}>
            <span className="sy-way-word">{half.word}</span>
            <span className="sy-way-holds">{(name === "high" ? high?.holds : low?.holds) ?? half.holds}</span>
            <ArrowDown aria-hidden="true" />
          </a>
        );
      })}
    </nav>
  );
}

// Each half opens with its own large heading, and the one question it answers.
export function HalfHead({ name, ask }: { name: HalfName; ask?: string }) {
  const half = HALVES[name];
  return (
    <header id={half.id} className="sy-half" data-half={name}>
      <p className="cs-hand">{half.count}</p>
      <h2 className="sy-half-word">{half.word}</h2>
      <p className="sy-half-ask">{ask ?? half.ask}</p>
      <HalfArt name={name} />
    </header>
  );
}
