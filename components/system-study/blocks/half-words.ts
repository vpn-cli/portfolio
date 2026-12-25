// The two halves of a system page in words. A plain file, so a server file (the link picture) reads the same
// words as the page.

/** The two halves of a system page: their anchors, their names, and the words they have when a page gives none. */
export const HALVES = {
  high: { id: "high-level", word: "High level", count: "the first half", ask: "What are the parts, and why these?", holds: "the parts, the journeys, the choices" },
  low: { id: "low-level", word: "Low level", count: "the second half", ask: "What exactly is in them?", holds: "tables, keys, routes and code" },
} as const;

export type HalfName = keyof typeof HALVES;
