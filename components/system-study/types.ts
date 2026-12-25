// How the system page of a project is described. A project writes one object of the type SystemPage
// in data/systems/<slug>.ts and adds it to data/systems/index.ts. The page is then /work/<slug>/system.
// README.md beside this file shows how, with one example for each block.
//
// A page has two halves and an end:
//   High level: what are the parts, and why these?   (page.high)
//   Low level:  what exactly is in them?             (page.low)
//   Result:     what it gave, with the sources.      (page.result)
// Each of the three is a list of blocks, in the order the project needs.

import type { BoardData } from "./board/types";
import type { IconName } from "./board/icons";
import type { LogoName } from "./board/logos";

export interface SystemPage {
  /** The project's slug, as in data/projects.ts: the page is /work/<slug>/system. */
  slug: string;
  /** False keeps the page out of the build, out of the sitemap and out of every link. The dev server shows it. */
  ready: boolean;
  /** The project's name, as on its case study. */
  title: string;
  /** One sentence under the name: what this page shows. */
  lead: string;
  /** For search engines and link previews, in plain English. It names "high level" and "low level" once. */
  description: string;
  /** The whiteboard: the parts of the system, and the journeys through them. */
  board: BoardData;

  /** The handwritten words beside the name. Without it: "the system". */
  side?: string;
  /** The project whose colours the page takes (project-themes.css). Without it: its own slug. */
  theme?: string;
  /** A second paragraph on the cover, under the lead. */
  say?: string;
  /** Numbers on the cover. Each one says how it was measured. */
  metrics?: Metric[];
  /** The first half. Without it the page shows only the cover and the board. */
  high?: Half;
  /** The second half. */
  low?: Half;
  /** The last chapter. It stays last, and it names the sources. */
  result?: { heading: string; summary?: string; blocks: Block[] };
  /** What the narrator says on this page: one or two short lines for each stop. Without it she is quiet here. */
  story?: { cover?: string[]; high?: string[]; low?: string[]; result?: string[] };
}

export interface Half {
  /** The one sentence under the half's heading. Without it: "What are the parts, and why these?" and "What exactly is in them?". */
  ask?: string;
  /** What the way in on the cover says is in this half. Without it: "the parts, the journeys, the choices" and "tables, keys, routes and code". */
  holds?: string;
  blocks: Block[];
}

/** A file of the project's repository, linked at the commit the page describes. */
export interface Source {
  path: string;
  href: string;
}

export interface CommitLink {
  hash: string;
  href: string;
}

/** Lines copied from one file. `filename` names the file and the lines, `href` links them at the commit. */
export interface CodeExcerpt {
  filename: string;
  language: string;
  code: string;
  /** One or two sentences: what to see in these lines. */
  note: string;
  href: string;
}

export interface Metric {
  value: string;
  label: string;
  /** How it was measured, or where it was read. A number without this is not on the page. */
  how: string;
}

export type Star = "S" | "T" | "A" | "R";

/** What every block may have. */
export interface BlockHead {
  /** The block's anchor: /work/<slug>/system#<id>. */
  id?: string;
  /** Opens a chapter before this block: the big letter is drawn, and the section bar gets a stop. */
  star?: Star;
  /** The chapter's word, if it is not Situation, Task, Action or Result. */
  starWord?: string;
  /** A few handwritten words over the heading. */
  hand?: string;
  heading?: string;
  /** One or two sentences under the heading. */
  say?: string;
  /** A last small line: what this block does not prove, or what it costs. */
  honest?: string;
  /** The files the block was read from. A block that states a fact about the code names them. */
  sources?: Source[];
}

/** Paragraphs, or small cards with a title. Two cards stand side by side. */
export interface WordsBlock extends BlockHead {
  kind: "words";
  items: { title?: string; text: string; list?: string[]; commit?: CommitLink }[];
}

/** What the system must do, what it must be, and what it leaves out. */
export interface MustBlock extends BlockHead {
  kind: "must";
  does: string[];
  is: string[];
  not: string[];
}

/** A small sum in handwriting. It is a calculation, not a measurement: `honest` says so. */
export interface EstimateBlock extends BlockHead {
  kind: "estimate";
  /** What the sum starts from: "My budget: 50 requests to Spotify in 30 seconds". */
  given: string[];
  /** One line each: "50 ÷ 12", "4", "fresh starts fit into the same 30 seconds, at most". */
  sums: { sum: string; is: string; what: string; /** Between the sum and its result. Without it: "=". For a rounded result: "≈". */ sign?: string }[];
  /** What follows from the sums. */
  so?: string;
  /** A small last line: why the sums say "at most". */
  note?: string;
}

/** The whiteboard. Without `board` it draws the page's own board. */
export interface BoardBlock extends BlockHead {
  kind: "board";
  board?: BoardData;
}

/** The rules the system was built to, each with its target. */
export interface GoalsBlock extends BlockHead {
  kind: "goals";
  /** The handwritten word before the number. Without it: "rule". */
  word?: string;
  goals: { title: string; target: string; detail: string }[];
}

/** Messages between lanes, in order. With from === to a step is a note in that lane. */
export interface SequenceBlock extends BlockHead {
  kind: "sequence";
  lanes: string[];
  steps: { from: number; to: number; text: string }[];
}

export interface TableCard {
  name: string;
  /** One line: what one row is. */
  what: string;
  logo?: LogoName;
  columns: {
    name: string;
    type: string;
    rule?: string;
    /** "primary": the row's own key. "unique": part of the pair that may exist only once, marked by hand. */
    key?: "primary" | "unique";
  }[];
  /** The handwritten words beside the unique pair: why a repeated request makes no second row. */
  unique?: string;
  /** Short rules under the columns. */
  rules?: string[];
}

/** Tables as cards. No line is drawn between them: `apart` says in a few words that they are not connected. */
export interface TablesBlock extends BlockHead {
  kind: "tables";
  tables: TableCard[];
  apart?: string;
}

export interface Drawer {
  /** The name on the drawer, in code font. A part in braces changes: "share:song:{id}". */
  name: string;
  /** What lies in it. */
  holds: string;
  /** What the eye finds first: a lifetime ("60 s", "1 year"), or for a topic its partitions. */
  label: string;
  /** A few words under the label: "renewed with each song". */
  labelNote?: string;
  /** More names on the same drawer: "spotify_rl:app". */
  also?: string[];
}

/** One cabinet: the keys of a store as labels on drawers, in groups. Also for topics and sorted sets. */
export interface DrawersBlock extends BlockHead {
  kind: "drawers";
  logo?: LogoName;
  /** The handwritten word over the labels. Without it: "lives". */
  labelWord?: string;
  groups: { name: string; drawers: Drawer[] }[];
  /** Short lines under the cabinet. */
  notes?: string[];
  /** What all the drawers are called, for the button on a phone. Without it: "keys". */
  noun?: string;
}

export interface RouteMark {
  id: string;
  /** "everyone", "a login", "own page only". */
  label: string;
  icon: IconName;
}

export interface Route {
  /** "GET", "POST", or for a socket "emit", "on". */
  methods: string[];
  path: string;
  /** Who may call it: ids of the block's marks. */
  marks: string[];
  /** If the marks need a word more: "writes: own page". */
  who?: string;
  does: string;
  /** More lines in the same row: a second route that belongs to the first. */
  also?: { methods: string[]; path: string }[];
}

/** Routes as a compact list: the method as a stamp, one mark for who may call it, and a filter by that mark. */
export interface RoutesBlock extends BlockHead {
  kind: "routes";
  marks: RouteMark[];
  routes: Route[];
  /** How a route says no: the status codes it uses, each with a short meaning. Only codes that the code sends. */
  no?: { title: string; codes: { code: string; means: string }[] };
  /** What the rows are called, for the filter and the button on a phone. Without it: "routes". */
  noun?: string;
}

export interface CodeBlock extends BlockHead {
  kind: "code";
  code: CodeExcerpt;
}

/** When something breaks: one card for each failure. `stamp` shows the mark as a rubber stamp (a status code). */
export interface FailuresBlock extends BlockHead {
  kind: "failures";
  rows: { mark: string; stamp?: boolean; what: string; does: string }[];
  /** The heading over the answers. Without it: "What the app does". A package or a workflow is not an app: "What the release does". */
  doesWord?: string;
}

/** What each store may be wrong about: one choice for each kind of data. */
export interface TradeoffsBlock extends BlockHead {
  kind: "tradeoffs";
  rows: {
    data: string;
    store: string;
    /** What happens when its store is gone. */
    gone: string;
    choice: "available" | "consistent" | "neither" | "one source";
    why: string;
  }[];
}

/** Numbers, each with how it was measured. */
export interface NumbersBlock extends BlockHead {
  kind: "numbers";
  numbers: Metric[];
}

/** Before and after, each with its source. */
export interface OutcomesBlock extends BlockHead {
  kind: "outcomes";
  outcomes: { title: string; first: { label: string; text: string }; then: { label: string; text: string }; source: string }[];
}

/** What I would change next, in the order I would do it. */
export interface NextBlock extends BlockHead {
  kind: "next";
  title: string;
  text?: string;
  items: string[];
}

/** The tests, or other files, that stand behind the page. */
export interface ProofBlock extends BlockHead {
  kind: "proof";
  title: string;
  text: string;
  files: Source[];
}

/**
 * The free slot: one live drawing of the project's own, inside the frame every live drawing has.
 * `live` is the drawing's name in components/system-study/live/index.ts.
 */
export interface LiveBlock extends BlockHead {
  kind: "live";
  live: string;
  title: string;
  /** One line: what to press. */
  hint: string;
  /** The result line before anything was pressed, and what stands there with reduced motion. */
  result: string;
  /** The file the behaviour was read from. */
  source: Source;
}

export type Block =
  | WordsBlock
  | MustBlock
  | EstimateBlock
  | BoardBlock
  | GoalsBlock
  | SequenceBlock
  | TablesBlock
  | DrawersBlock
  | RoutesBlock
  | CodeBlock
  | FailuresBlock
  | TradeoffsBlock
  | NumbersBlock
  | OutcomesBlock
  | NextBlock
  | ProofBlock
  | LiveBlock;

/** What a live drawing gets from its frame. */
export interface LiveProps {
  /** True with reduced motion, and until the page's code runs: draw the end state at once, and animate nothing. */
  still: boolean;
  /** Writes the result line under the drawing. It is read aloud. */
  say: (result: string) => void;
}
