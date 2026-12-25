// What every part is made with: the marks, the words and the small pictures of a part, the hands
// of the pen, and the writing that stands beside a part (its name with its logos, its second line,
// its rows). A file in this folder draws one part and uses nothing but this file and ../rough.

import { widest, widthOf } from "../measure";
import { box, boxPoints, dash, ellipse, ellipsePoints, hatch, line, type Hand, type Pt, type Rand, TAU } from "../rough";
import type { BoardNode, BoardRow, Hue, Place } from "../types";

/** One or more strokes of the pen. `c` says which pen: "bl" a line, "bh" a fill, "bg" the ground under a thing, then the colour. */
export interface Mark {
  d: string;
  c: string;
}

/** Words on the board. `c` says how they are written: wt a name, ws what it is made of, ww a small note, wb a bold word, wa an address, wo my own voice, wc code. */
export interface Words {
  x: number;
  y: number;
  lines: string[];
  c: string;
  a?: "middle" | "end";
  /** The lines after the first one start this much further right. */
  indent?: number;
}

/** A small picture: a drawn icon or a logo. x and y are its top left corner. */
export interface Pic {
  kind: "icon" | "logo";
  name: string;
  x: number;
  y: number;
  size: number;
}

export interface Art {
  marks: Mark[];
  words: Words[];
  pics: Pic[];
  /** The body: where arrows start and end, and where the mouse takes the part. x, y, width, height. */
  box: [number, number, number, number];
  /** The body is round: an arrow ends on the ellipse in the box. */
  round?: boolean;
}

/** The sizes of the writing, in the board's own units. A narrow board writes a little smaller. */
export interface Type {
  title: number;
  text: number;
  /** From one line of text to the next. */
  lead: number;
}

export const TYPE_WIDE: Type = { title: 27, text: 18, lead: 23 };
export const TYPE_TALL: Type = { title: 22, text: 16, lead: 20 };
export const TYPE_MINI: Type = { title: 21, text: 16, lead: 20 };

export const PI = TAU / 2;
export const HAND: Hand = { rough: 0.9 };
export const CAREFUL: Hand = { rough: 0.55, bow: 0.5 };
export const TINY: Hand = { rough: 0.3, bow: 0.3 };
// Lamps, dots and knobs: the pen goes around them once.
export const DOT: Hand = { rough: 0.5, once: true };

export const PEN: Record<Hue, string> = { ink: "", red: " r", blue: " b", green: " g", yellow: " y", violet: " v", rose: " p" };

/**
 * Break a sentence into lines of at most `chars` letters: as few lines as possible, then rather after
 * a question mark or a full stop than in the middle of a thought, then lines of about the same length.
 */
export function wrap(text: string, chars: number): string[] {
  const words = text.split(" ");
  let count = 1;
  let length = 0;
  for (const word of words) {
    if (length && length + 1 + word.length > chars) {
      count += 1;
      length = word.length;
    } else {
      length += (length ? 1 : 0) + word.length;
    }
  }
  if (count === 1) return [text];

  let best: string[] = [];
  let bestScore = Infinity;
  const tryFrom = (start: number, lines: string[], score: number) => {
    const left = count - lines.length;
    if (left === 1) {
      const last = words.slice(start).join(" ");
      if (last.length > chars) return;
      const all = [...lines, last];
      const total = score + Math.max(...all.map((each) => each.length));
      if (total < bestScore) {
        bestScore = total;
        best = all;
      }
      return;
    }
    for (let end = start + 1; end <= words.length - left + 1; end++) {
      const one = words.slice(start, end).join(" ");
      if (one.length > chars) break;
      const stop = /[?.!]$/.test(one) ? -6 : /[,:]$/.test(one) ? -3 : 0;
      tryFrom(end, [...lines, one], score + stop);
    }
  };
  tryFrom(0, [], 0);
  return best.length ? best : [text];
}

// ━━━ The writing beside a part ━━━

export interface Kit {
  marks: Mark[];
  words: Words[];
  pics: Pic[];
  type: Type;
}

export const kit = (type: Type): Kit => ({ marks: [], words: [], pics: [], type });

// The name of a part, with its logos beside it. Returns nothing: it writes into the kit.
export function nameLine(k: Kit, node: BoardNode, x: number, y: number, a?: "middle" | "end", c = "wt") {
  const size = c === "wt" ? k.type.title : k.type.text;
  const weight = 700;
  const pics: { kind: Pic["kind"]; name: string }[] = [...(node.logos ?? []).map((name) => ({ kind: "logo" as const, name })), ...(node.icon ? [{ kind: "icon" as const, name: node.icon }] : [])];
  const mark = Math.round(size * 0.93);
  const step = mark + 6;
  const wide = widthOf(node.name, size, weight);
  const top = y - mark * 0.84;
  if (a === "middle") {
    const all = pics.length * step + wide;
    pics.forEach((pic, at) => k.pics.push({ ...pic, x: x - all / 2 + at * step, y: top, size: mark }));
    k.words.push({ x: x - all / 2 + pics.length * step + wide / 2, y, lines: [node.name], c, a });
    return;
  }
  k.words.push({ x, y, lines: [node.name], c, a });
  const first = a === "end" ? x - wide - 10 - pics.length * step + 6 : x + wide + 11;
  pics.forEach((pic, at) => k.pics.push({ ...pic, x: first + at * step, y: top, size: mark }));
}

/**
 * A list of what a part holds: each line a small picture and a few words, in one column or in two.
 * `x` is the left edge of the list, its right edge or its middle. Returns how high the list is.
 */
export function rowsAt(k: Kit, rows: BoardRow[], x: number, y: number, a: "start" | "end" | "middle" = "start", chars = 40, cols: 1 | 2 = 1): number {
  if (!rows.length) return 0;
  const { type } = k;
  const pic = Math.round(type.text * 1.08);
  const inset = rows.some((row) => row.icon) ? pic + 7 : 0;
  const cells = rows.map((row) => {
    const lines = wrap(row.text, chars);
    return { row, lines, wide: inset + widest(lines, type.text, 500) };
  });
  // The lines of the list: a wide row alone, the others two by two if there are two columns.
  const lineUp: (typeof cells)[] = [];
  for (const cell of cells) {
    const last = lineUp[lineUp.length - 1];
    if (cols === 2 && !cell.row.wide && last && last.length === 1 && !last[0].row.wide) last.push(cell);
    else lineUp.push([cell]);
  }
  const firstWide = Math.max(0, ...lineUp.filter((each) => each.length === 2 || !each[0].row.wide || cols === 1).map((each) => each[0].wide));
  const second = firstWide + 20;
  const all = Math.max(...lineUp.map((each) => (each.length === 2 ? second + each[1].wide : each[0].wide)));
  const left = a === "end" ? x - all : a === "middle" ? x - all / 2 : x;
  let top = y;
  for (const each of lineUp) {
    let tall = 1;
    each.forEach((cell, at) => {
      const cx = left + (at === 1 ? second : 0);
      if (cell.row.icon) k.pics.push({ kind: "icon", name: cell.row.icon, x: cx, y: top - pic * 0.83, size: pic });
      k.words.push({ x: cx + inset, y: top, lines: cell.lines, c: "ww" });
      tall = Math.max(tall, cell.lines.length);
    });
    top += tall * type.lead;
  }
  return top - y;
}

// How many lines a list takes.
export function rowLines(rows: BoardRow[], chars: number, cols: 1 | 2): number {
  let lines = 0;
  let open = false;
  for (const row of rows) {
    const tall = wrap(row.text, chars).length;
    if (cols === 2 && !row.wide && open) {
      open = false;
      continue;
    }
    lines += tall;
    open = cols === 2 && !row.wide;
  }
  return lines;
}

/**
 * The name, the second line and the rows of a part, beside its body. `body` is x, y, width, height.
 * "inside" is written by the part itself.
 */
export function caption(k: Kit, node: BoardNode, place: Place, body: [number, number, number, number], fallback: NonNullable<Place["words"]>, withRows = true) {
  const { type } = k;
  const where = place.words ?? fallback;
  const [bx, by, bw, bh] = body;
  const sub = place.bare ? undefined : node.sub;
  const rows = place.bare || !withRows ? [] : (node.rows ?? []);
  const chars = place.chars ?? 40;
  const cols = place.cols ?? 1;

  if (where === "above") {
    nameLine(k, node, bx, by - (sub ? type.lead + 13 : 13));
    if (sub) k.words.push({ x: bx, y: by - 11, lines: [sub], c: "ws" });
    if (rows.length) rowsAt(k, rows, bx + 4, by + bh + type.lead + 4, "start", chars, cols);
    return;
  }
  if (where === "under") {
    const cx = bx + bw / 2;
    let top = by + bh + type.lead + 8;
    nameLine(k, node, cx, top, "middle");
    if (sub) {
      top += type.lead;
      k.words.push({ x: cx, y: top, lines: wrap(sub, chars), c: "ws", a: "middle" });
      top += (wrap(sub, chars).length - 1) * type.lead;
    }
    if (rows.length) rowsAt(k, rows, cx, top + type.lead + 2, "middle", chars, cols);
    return;
  }
  if (where === "inside") return;
  // Beside the body, and as high as its middle.
  const subLines = sub ? wrap(sub, chars) : [];
  const lines = 1 + subLines.length + rowLines(rows, chars, cols);
  const a = where === "left" ? "end" : undefined;
  const x = where === "left" ? bx - 14 : bx + bw + 14;
  const top = by + Math.max(type.lead, (bh - lines * type.lead) / 2 + type.lead);
  nameLine(k, node, x, top, a);
  if (subLines.length) k.words.push({ x, y: top + type.lead + 1, lines: subLines, c: "ws", a });
  if (rows.length) rowsAt(k, rows, x, top + type.lead * (1 + subLines.length) + 3, where === "left" ? "end" : "start", chars, cols);
}

export const done = (k: Kit, body: Art["box"], round?: boolean): Art => ({ marks: k.marks, words: k.words, pics: k.pics, box: body, round });

// ━━━ What a screen shows ━━━

// A record player: a turning record, an arm and two knobs.
function record(marks: Mark[], rand: Rand, x: number, y: number, w: number, h: number) {
  const r = Math.min(h * 0.4, w * 0.27);
  const cx = x + r + h * 0.1 + 4;
  const cy = y + h / 2;
  marks.push({ d: box(rand, x, y, w, h, 12, HAND), c: "bl" });
  marks.push({ d: hatch(rand, ellipsePoints(cx, cy, r - 1, r - 1), 6.5, -41, HAND), c: "bh p" });
  marks.push({ d: ellipse(rand, cx, cy, r, r, HAND), c: "bl" });
  marks.push({ d: ellipse(rand, cx, cy, r * 0.34, r * 0.34, CAREFUL) + ellipse(rand, cx, cy, 2, 2, DOT), c: "bl p" });
  const px = x + w - h * 0.2 - 6;
  const py = y + h * 0.22 + 2;
  marks.push({
    d:
      ellipse(rand, px, py, 7, 7, CAREFUL) +
      line(rand, [px - 2, py + 5], [cx + r * 0.72, cy + r * 0.3], CAREFUL) +
      line(rand, [cx + r * 0.72, cy + r * 0.3], [cx + r * 0.52, cy + r * 0.44], CAREFUL),
    c: "bl",
  });
  marks.push({ d: ellipse(rand, px - 12, y + h - 16, 5, 5, DOT) + ellipse(rand, px + 4, y + h - 16, 5, 5, DOT), c: "bl n" });
}

// A page: a heading and lines of text.
function pageSketch(marks: Mark[], rand: Rand, x: number, y: number, w: number, h: number, hue: string) {
  marks.push({ d: hatch(rand, boxPoints(x, y, w * 0.56, 14, 3), 6, -41, HAND), c: `bh${hue}` });
  marks.push({ d: box(rand, x, y, w * 0.56, 14, 3, CAREFUL), c: `bl${hue}` });
  let d = "";
  for (let top = y + 30, at = 0; top < y + h - 2; top += 15, at++) d += dash(rand, [x, top], [x + w * [1, 0.86, 0.94, 0.6][at % 4], top], CAREFUL);
  marks.push({ d, c: "bl n" });
}

// A chart: three bars on a line.
function barsSketch(marks: Mark[], rand: Rand, x: number, y: number, w: number, h: number, hue: string) {
  const each = w / 5;
  const tall = [0.5, 0.92, 0.7];
  tall.forEach((share, at) => {
    const bx = x + each * (0.5 + at * 1.5);
    const top = y + h * (1 - share);
    marks.push({ d: hatch(rand, boxPoints(bx, top, each, h * share, 2), 6, -41, HAND), c: `bh${hue}` });
    marks.push({ d: box(rand, bx, top, each, h * share, 2, CAREFUL), c: `bl${hue}` });
  });
  marks.push({ d: line(rand, [x, y + h], [x + w, y + h], CAREFUL), c: "bl" });
}

// Cards: two rows of two small cards.
function cardsSketch(marks: Mark[], rand: Rand, x: number, y: number, w: number, h: number, hue: string) {
  const cw = (w - 10) / 2;
  const ch = (h - 10) / 2;
  for (let at = 0; at < 4; at++) {
    const cx = x + (at % 2) * (cw + 10);
    const cy = y + Math.floor(at / 2) * (ch + 10);
    if (at === 0) marks.push({ d: hatch(rand, boxPoints(cx, cy, cw, ch, 5), 7, -41, HAND), c: `bh${hue}` });
    marks.push({ d: box(rand, cx, cy, cw, ch, 5, CAREFUL), c: at === 0 ? `bl${hue}` : "bl n" });
  }
}

export function screen(marks: Mark[], rand: Rand, kind: BoardNode["screen"], x: number, y: number, w: number, h: number, hue: string) {
  if (kind === "record") record(marks, rand, x, y, w, h);
  else if (kind === "bars") barsSketch(marks, rand, x + 6, y + 4, w - 12, h - 8, hue);
  else if (kind === "cards") cardsSketch(marks, rand, x, y, w, h, hue);
  else pageSketch(marks, rand, x + 4, y + 4, w - 8, h - 8, hue);
}

// The notes in a window: a name in bold, with its logo, and one or two lines under it. Returns the y after the last note.
export function notesAt(k: Kit, rand: Rand, node: BoardNode, x: number, y: number, w: number, chars: number, hue: string): number {
  const { type } = k;
  let top = y;
  for (const note of node.notes ?? []) {
    const what = wrap(note.what, chars);
    const tall = (1 + what.length) * type.lead + 14;
    k.marks.push({ d: hatch(rand, boxPoints(x, top, w, tall, 4), 9, -41, HAND), c: `bh${hue}` });
    k.marks.push({ d: box(rand, x, top, w, tall, 4, CAREFUL), c: `bl${hue}` });
    const mark = Math.round(type.text * 1.12);
    const pic: Pic | undefined = note.logo ? { kind: "logo", name: note.logo, x: x + 10, y: top + type.lead + 1 - mark * 0.84, size: mark } : note.icon ? { kind: "icon", name: note.icon, x: x + 10, y: top + type.lead + 1 - mark * 0.84, size: mark } : undefined;
    if (pic) k.pics.push(pic);
    k.words.push({ x: x + 12 + (pic ? mark + 5 : 0), y: top + type.lead + 1, lines: [note.name], c: "wb" }, { x: x + 12, y: top + type.lead * 2 + 1, lines: what, c: "ww" });
    top += tall + 9;
  }
  return top;
}

// The box of a machine: a strip on top with two green lamps, a yellow one and three slots.
export function machine(marks: Mark[], rand: Rand, x: number, y: number, w: number, h: number, strip: number, vent = true) {
  marks.push({ d: box(rand, x, y, w, h, 12, HAND) + line(rand, [x + 2, y + strip], [x + w - 2, y + strip], HAND), c: "bl" });
  const mid = y + strip / 2;
  marks.push({ d: ellipse(rand, x + 18, mid, 4.6, 4.6, DOT) + ellipse(rand, x + 34, mid, 4.6, 4.6, DOT), c: "bl g" });
  marks.push({ d: ellipse(rand, x + 50, mid, 4.6, 4.6, DOT), c: "bl y" });
  if (vent && w > 150) marks.push({ d: [-5, 1, 7].map((dy) => dash(rand, [x + w - Math.min(88, w * 0.3), mid + dy], [x + w - 18, mid + dy], CAREFUL)).join(""), c: "bl n" });
}

/** Every part is made by a function of this shape. */
export type PartMaker = (node: BoardNode, place: Place, type: Type) => Art;
