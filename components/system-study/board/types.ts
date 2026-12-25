// How a board is described. A project writes one object of the type BoardData: its parts, its
// journeys, and where the parts stand. The engine (plan.ts, parts.ts, Board.tsx) knows no project.
// README.md in components/system-study/ shows an example of each thing in this file.

import type { IconName } from "./icons";
import type { LogoName } from "./logos";

export type Pair = readonly [number, number];
export type Hue = "ink" | "red" | "blue" | "green" | "yellow" | "violet" | "rose";
export type Side = "left" | "right" | "top" | "bottom";
export type Mood = "good" | "plain" | "bad";

/** Which drawing a part is. */
export type PartKind =
  | "browser" // a window with three dots and an address line
  | "phone" // a phone, upright
  | "server" // a machine, with one door if it has a sentence for it
  | "servers" // several equal machines side by side: instance A, instance B
  | "worker" // a small machine with a gear: it does work that nobody waits for
  | "stack" // flat discs on each other: Redis, a cache
  | "drum" // a cylinder: a database
  | "topic" // a long tube with numbered boxes and a mark at one of them: a Kafka topic, a queue
  | "table" // one table of a database, as a card with its columns
  | "cloud" // somebody else's service
  | "sandbox" // a box with a fence around it: code that is not trusted runs here
  | "person" // a person
  | "card" // a sheet of paper with a folded corner: code that lives in a page
  | "bars" // a short row of wooden bars with a mallet: an instrument
  | "speaker"; // a loudspeaker: where the sound leaves

/** One line of what a part holds: a small picture and a few words. */
export interface BoardRow {
  icon?: IconName;
  text: string;
  /** In a list of two columns this line takes the whole width. */
  wide?: boolean;
}

/** A note that hangs in a browser window or on a phone: a library, and what it holds. */
export interface BoardNote {
  name: string;
  what: string;
  logo?: LogoName;
  icon?: IconName;
}

export interface BoardNode {
  id: string;
  part: PartKind;
  name: string;
  /** What it is made of, or whose it is: "Upstash, over HTTP", "not mine". */
  sub?: string;
  /** The logos beside the name. They are decoration: the name says the same. */
  logos?: LogoName[];
  /** A small drawn picture beside the name, for a thing that has no logo here. */
  icon?: IconName;
  rows?: BoardRow[];
  /** The colour of its pen. Each part has its own colour if this is left out. */
  hue?: Hue;

  /** browser: what stands in the address line. */
  address?: string;
  /** browser, phone: what its screen shows. "record" is a record player, "page" lines of a page, "bars" a chart, "cards" a list of cards. */
  screen?: "record" | "page" | "bars" | "cards";
  /** browser, phone: the notes in it. */
  notes?: BoardNote[];
  /** server: the sentence beside its door. A server without this sentence has no door. */
  door?: string;
  /** servers: the name of each machine. */
  instances?: string[];
  /** topic: how many boxes it shows, which box the reader has reached, and the word at that mark. `names` and `bin` are read by parts/topic.ts: see there. */
  topic?: { boxes: number; offset: number; mark: string; names?: string[]; bin?: { name: string; after: number } };
  /** table: its columns. `key` marks a column of the unique key. */
  columns?: { name: string; type?: string; key?: boolean }[];
}

export interface BoardHop {
  from: string;
  to: string;
  /** The step as a whole sentence, for the written list under the board. */
  text: string;
  /** The same step in a few words, as it stands on the arrow. */
  says: string;
  /** What travels along the arrow, in one or two words: the name on the pointer, and the words on a narrow board. */
  carries: string;
  /** A stamp on this hop: the answer that decides the journey. */
  stamp?: string;
  /** The hop uses the lane with this name between its two parts, not the usual one. */
  via?: string;
}

export interface BoardJourney {
  id: string;
  label: string;
  /** The picture on its button. */
  icon: IconName;
  hops: BoardHop[];
  /** What the journey shows, in one sentence. */
  end: string;
  /**
   * A part that does not work during this journey. "gone": it is drawn pale, with a cross in the red pen over it.
   * "frozen": pale, with a small ice mark in the blue pen at its corner. `until` is the number of the hop, counted
   * from 1, with which the part is back. Without `until` it stays out for the whole journey. A still drawing shows
   * the part out, and the written list under the board says it in words.
   */
  out?: { id: string; is: "gone" | "frozen"; until?: number };
}

/** Where a part stands in one arrangement, and how large it is drawn. Every part has sensible sizes of its own. */
export interface Place {
  id: string;
  /** The top left corner of its body. For a cloud and a person: the middle. */
  x: number;
  y: number;
  /** browser, phone, server, servers, worker, topic, table, sandbox: the size of the body. */
  w?: number;
  h?: number;
  /** stack, drum, cloud: half the width. cloud: `ry` is half the height. drum: `tall` is the height of its wall. */
  rx?: number;
  ry?: number;
  tall?: number;
  /** Where the name and the rows stand: over the body, beside it, under it or in it. */
  words?: "above" | "left" | "right" | "under" | "inside";
  /** A row is broken into lines of at most this many letters. */
  chars?: number;
  /** The rows stand in this many columns: 1 or 2. */
  cols?: 1 | 2;
  /** Only the name and the logos: no second line, no rows. */
  bare?: boolean;
  /** False: the name stands alone here, without its logos and its small picture. For a small drawing where they would lie on a neighbour. */
  logos?: false;
  /** browser: the window lies on its side, the picture left and the notes right. */
  flat?: boolean;
  /** server: where the door stands in the front wall, and how large it is. `top: true` puts it on the roof. */
  door?: { x: number; w: number; h: number; top?: boolean; chars?: number; /** The sentence about the door is left out here: an aside of the arrangement says it. */ quiet?: boolean };
}

/** Where a lane touches a part: a side and how far along it (0 is its left or upper end, 1 the other), or an exact point counted from the part's place. */
export type Port = { side: Side; at: number } | { x: number; y: number };

/** The two paths between two parts. The first hop of a journey between them takes the first path, the next one the second. */
export interface LaneSpec {
  ends: [string, string];
  /** A second lane between the same two parts. A hop asks for it with its own `via`. */
  via?: string;
  /** Where the lane leaves the first part and where it reaches the second. Left out: the two sides that face each other, in their middle. */
  from?: Port;
  to?: Port;
  /** How far the two paths are apart, at each end. */
  gap?: number | [number, number];
  /** How far the paths bend away from each other. A negative number swaps the two paths. */
  bow?: number;
  /** How many letters fit in one line of the words, on each path. */
  chars?: number | [number, number];
  /** The words of each path stand this far from where they would stand by themselves. */
  nudge?: [Pair | null, Pair | null];
  /** A stamp of each path stands here, counted from the path's number, and not under its words: on the part where the answer arrives, for example. The point is the middle of the stamp's upper edge. */
  stamp?: [Pair | null, Pair | null];
  /** False: no thin dotted line between the two parts while the lane is not in use. */
  link?: boolean;
}

/** A dashed line that is always on the board and goes past the other parts: the sound, a stream of events. A hop between its two ends is drawn on it. */
export interface Thread {
  ends: [string, string];
  /** Its two ends, counted from the places of the two parts. */
  from: Pair;
  to: Pair;
  /** How it leaves and how it arrives: added to its two ends. */
  pull: [Pair, Pair];
  hue?: Hue;
  /** The words beside it, and where they stand, counted from its middle. */
  says?: string;
  chars?: number;
  note?: Pair;
  /** Small notes of music along the line. */
  music?: boolean;
}

/** A sentence in the owner's voice, written on the ground of the board. `to` draws a small arrow from it. */
export interface Aside {
  x: number;
  y: number;
  text: string;
  chars?: number;
  hue?: Hue;
  /** A small arrow from the words to this point, measured from the aside's place. */
  to?: Pair;
  /** A short fence (posts and two rails) to this point, measured from the aside's place. It starts under the words, or over them if the point lies higher. It is drawn in place of the arrow. */
  fence?: Pair;
}

/** A thin dashed rectangle behind some parts, with a few words that break its upper edge at the left end: "inside the page's own code". It lies under everything and stays where it is when a part is dragged. */
export interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  /** The pen of the line and of the words. Left out: grey. */
  hue?: Hue;
}

export interface Arrangement {
  w: number;
  h: number;
  places: Place[];
  lanes: LaneSpec[];
  threads?: Thread[];
  asides?: Aside[];
  frames?: Frame[];
  /** What stands on an arrow: the short sentence, only what travels, or nothing but its number. */
  words?: "says" | "carries" | "none";
}

export interface BoardSource {
  path: string;
  href: string;
}

export interface BoardData {
  title: string;
  /** One line over the board: what the reader can do. */
  hint: string;
  /** What the drawing shows, for somebody who can't see it. */
  describes: string;
  nodes: BoardNode[];
  journeys: BoardJourney[];
  /** For a computer: about 1320 wide and 780 high, written at 18. */
  wide: Arrangement;
  /** For a phone: about 400 wide, higher than wide, written at 16. Without it the wide one is made smaller. */
  tall?: Arrangement;
  /** The small calm drawing for another page: names and one journey. */
  mini?: Arrangement;
  /** Said once, on a computer: the parts can be moved. */
  drag?: string;
  /** How a stamp looks. Without an entry: a number from 400 on is bad, everything else is good. */
  moods?: Record<string, Mood>;
  sources?: BoardSource[];
}
