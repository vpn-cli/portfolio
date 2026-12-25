// The parts that can stand on a board, each drawn as the thing it is. A part is a list of pen marks,
// a list of words and a list of small pictures. Its own place is 0, 0: the top left corner of its
// body, or the middle of a cloud and of a person.
//
// Every part is made by one function of the same shape: (node, place, type) => Art. PARTS at the end
// of the file lists them by name. To add a part: write its function, add it to PARTS and to PartKind
// in types.ts.

import { widest, widthOf } from "./measure";
import { arc, box, boxPoints, cloud, dash, ellipse, ellipsePoints, hatch, head, line, seeded, shaft, TAU, type Hand, type Pt, type Rand } from "./rough";
import type { BoardNode, BoardRow, Hue, PartKind, Place } from "./types";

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

const PI = TAU / 2;
const HAND: Hand = { rough: 0.9 };
const CAREFUL: Hand = { rough: 0.55, bow: 0.5 };
const TINY: Hand = { rough: 0.3, bow: 0.3 };
// Lamps, dots and knobs: the pen goes around them once.
const DOT: Hand = { rough: 0.5, once: true };

const PEN: Record<Hue, string> = { ink: "", red: " r", blue: " b", green: " g", yellow: " y", violet: " v", rose: " p" };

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

interface Kit {
  marks: Mark[];
  words: Words[];
  pics: Pic[];
  type: Type;
}

const kit = (type: Type): Kit => ({ marks: [], words: [], pics: [], type });

// The name of a part, with its logos beside it. Returns nothing: it writes into the kit.
function nameLine(k: Kit, node: BoardNode, x: number, y: number, a?: "middle" | "end", c = "wt") {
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
function rowsAt(k: Kit, rows: BoardRow[], x: number, y: number, a: "start" | "end" | "middle" = "start", chars = 40, cols: 1 | 2 = 1): number {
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
function rowLines(rows: BoardRow[], chars: number, cols: 1 | 2): number {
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
function caption(k: Kit, node: BoardNode, place: Place, body: [number, number, number, number], fallback: NonNullable<Place["words"]>, withRows = true) {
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

const done = (k: Kit, body: Art["box"], round?: boolean): Art => ({ marks: k.marks, words: k.words, pics: k.pics, box: body, round });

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

function screen(marks: Mark[], rand: Rand, kind: BoardNode["screen"], x: number, y: number, w: number, h: number, hue: string) {
  if (kind === "record") record(marks, rand, x, y, w, h);
  else if (kind === "bars") barsSketch(marks, rand, x + 6, y + 4, w - 12, h - 8, hue);
  else if (kind === "cards") cardsSketch(marks, rand, x, y, w, h, hue);
  else pageSketch(marks, rand, x + 4, y + 4, w - 8, h - 8, hue);
}

// The notes in a window: a name in bold, with its logo, and one or two lines under it. Returns the y after the last note.
function notesAt(k: Kit, rand: Rand, node: BoardNode, x: number, y: number, w: number, chars: number, hue: string): number {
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

// ━━━ The parts ━━━

/** A browser: a window with its three dots and its address line. In it a picture of the app, and notes. */
function browser(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const w = place.w ?? 292;
  const rand = seeded(`browser ${node.id} ${w}`);
  const hue = PEN[node.hue ?? "violet"];
  const bar = 40;
  const pad = 14;
  const noteChars = place.chars ?? Math.floor((w - 2 * pad - 24) / (type.text * 0.53));
  const noteCount = (node.notes ?? []).reduce((sum, note) => sum + (1 + wrap(note.what, place.flat ? Math.floor(noteChars * 0.6) : noteChars).length) * type.lead + 23, 0);
  let h = place.h ?? 0;

  if (place.flat) {
    // The window on its side: the picture on the left, the notes in a column on the right.
    const deckW = Math.min(132, w * 0.36);
    const deckH = 96;
    const left = pad + deckW + 12;
    h = h || bar + 12 + Math.max(deckH + 6, noteCount - 9) + pad;
    screen(k.marks, rand, node.screen ?? "page", pad, bar + 14, deckW, deckH, hue);
    notesAt(k, rand, node, left, bar + 12, w - left - pad, Math.floor((w - left - pad - 24) / (type.text * 0.53)), hue);
  } else {
    const deckH = place.bare ? Math.max(60, (h || 200) - bar - 32) : 128;
    const deckW = Math.min(204, w - 2 * pad - 40);
    h = h || bar + 16 + deckH + 16 + noteCount - 9 + pad;
    screen(k.marks, rand, node.screen ?? "page", (w - deckW) / 2, bar + 16, deckW, deckH, hue);
    if (!place.bare) notesAt(k, rand, node, pad, bar + 16 + deckH + 16, w - 2 * pad, noteChars, hue);
  }

  k.marks.unshift(
    { d: box(rand, 0, 0, w, h, 14, HAND) + line(rand, [2, bar], [w - 2, bar], HAND), c: "bl" },
    { d: ellipse(rand, 20, 20, 5.5, 5.5, DOT), c: "bl r" },
    { d: ellipse(rand, 38, 20, 5.5, 5.5, DOT), c: "bl y" },
    { d: ellipse(rand, 56, 20, 5.5, 5.5, DOT), c: "bl g" },
    { d: box(rand, 74, 8.5, w - 88, 24, 12, CAREFUL), c: "bl n" }
  );
  if (node.address) k.words.push({ x: 87, y: 26, lines: [node.address], c: "wa" });
  caption(k, node, place, [0, 0, w, h], "above", false);
  return done(k, [0, 0, w, h]);
}

/** A phone, upright: a picture of the app on its screen, and notes under it. */
function phone(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const w = place.w ?? 150;
  const rand = seeded(`phone ${node.id} ${w}`);
  const hue = PEN[node.hue ?? "violet"];
  const pad = 12;
  const chars = place.chars ?? Math.floor((w - 2 * pad - 24) / (type.text * 0.53));
  const notes = place.bare ? 0 : (node.notes ?? []).reduce((sum, note) => sum + (1 + wrap(note.what, chars).length) * type.lead + 23, 0);
  const deckH = Math.min(120, w * 0.7);
  const h = place.h ?? 30 + deckH + 12 + notes + 22;
  k.marks.push({ d: box(rand, 0, 0, w, h, 22, HAND), c: "bl" });
  k.marks.push({ d: dash(rand, [w / 2 - 16, 13], [w / 2 + 16, 13], CAREFUL) + dash(rand, [w / 2 - 22, h - 11], [w / 2 + 22, h - 11], CAREFUL), c: "bl n" });
  screen(k.marks, rand, node.screen ?? "page", pad, 28, w - 2 * pad, deckH, hue);
  if (!place.bare) notesAt(k, rand, node, pad, 28 + deckH + 12, w - 2 * pad, chars, hue);
  caption(k, node, place, [0, 0, w, h], "above", false);
  return done(k, [0, 0, w, h]);
}

// The box of a machine: a strip on top with two green lamps, a yellow one and three slots.
function machine(marks: Mark[], rand: Rand, x: number, y: number, w: number, h: number, strip: number) {
  marks.push({ d: box(rand, x, y, w, h, 12, HAND) + line(rand, [x + 2, y + strip], [x + w - 2, y + strip], HAND), c: "bl" });
  const mid = y + strip / 2;
  marks.push({ d: ellipse(rand, x + 18, mid, 4.6, 4.6, DOT) + ellipse(rand, x + 34, mid, 4.6, 4.6, DOT), c: "bl g" });
  marks.push({ d: ellipse(rand, x + 50, mid, 4.6, 4.6, DOT), c: "bl y" });
  if (w > 150) marks.push({ d: [-5, 1, 7].map((dy) => dash(rand, [x + w - Math.min(88, w * 0.3), mid + dy], [x + w - 18, mid + dy], CAREFUL)).join(""), c: "bl n" });
}

/** A server: the box of a machine. With a sentence for it, it has one door, and the sentence stands beside the door. */
function server(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const w = place.w ?? 380;
  const h = place.h ?? 252;
  const rand = seeded(`server ${node.id} ${w} ${h}`);
  const hue = PEN[node.hue ?? "rose"];
  const strip = 32;
  machine(k.marks, rand, 0, 0, w, h, strip);

  let top = strip + type.lead + 5;
  if (place.words === "inside") {
    nameLine(k, node, 18, strip + type.title + 6);
    top = strip + type.title + 6 + type.lead;
    if (node.sub && !place.bare) {
      const sub = wrap(node.sub, place.chars ?? 40);
      k.words.push({ x: 18, y: top, lines: sub, c: "ws" });
      top += sub.length * type.lead;
    }
    top += 4;
  } else {
    caption(k, node, place, [0, 0, w, h], "above", false);
  }
  // What the server holds is written across its top.
  if (node.rows && !place.bare) rowsAt(k, node.rows, 20, top, "start", place.chars ?? 40, place.cols ?? 1);

  if (node.door) {
    const door = place.door ?? { x: 16, w: 76, h: 130 };
    const half = door.w / 2;
    const left = door.x;
    const right = door.x + door.w;
    // The door stands on the floor of the box, or as a porch on its roof.
    const floor = door.top ? 0 : h;
    const spring = floor - door.h + half;
    const arch = ellipsePoints(left + half, spring, half, half, PI, TAU, 10);
    if (door.top) k.marks.push({ d: `M${left} ${floor}L${arch.map(([x, y]) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`).join("L")}L${right} ${floor}Z`, c: "bg" });
    k.marks.push({ d: hatch(rand, [[left, floor - 2], ...arch, [right, floor - 2]], 6.5, -41, HAND), c: `bh${hue}` });
    k.marks.push({
      d: line(rand, [left, floor - 1], [left, spring], HAND) + arc(rand, left + half, spring, half, half, PI, TAU, HAND) + line(rand, [right, spring], [right, floor - 1], HAND),
      c: `bl${hue}`,
    });
    k.marks.push({ d: ellipse(rand, right - 13, floor - door.h * 0.42, 4, 4, DOT), c: `bl${hue}` });
    if (!place.bare) {
      // The sentence about the door, and a small arrow from it to the door.
      const lines = wrap(node.door, door.chars ?? 22);
      const textX = right + 20;
      const noteTop = floor - door.h / 2 - ((lines.length - 1) * (type.lead + 1)) / 2 + 2;
      k.words.push({ x: textX + 20, y: noteTop, lines, c: `wo${hue}` });
      const from: Pt = [textX + 13, noteTop + type.lead * 0.9];
      const to: Pt = [right + 5, noteTop + type.lead * 1.25];
      const bend = { p0: from, c1: [from[0] - 6, from[1] + 9] as Pt, c2: [to[0] + 8, to[1] + 3] as Pt, p3: to };
      k.marks.push({ d: shaft(rand, bend, CAREFUL) + head(rand, to, [-0.96, -0.1], 8, CAREFUL), c: `bl${hue}` });
    }
  }
  return done(k, [0, 0, w, h]);
}

/** Several equal machines side by side, each with its name: instance A, instance B. */
function servers(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const names = node.instances ?? ["A", "B"];
  const w = place.w ?? names.length * 150 + (names.length - 1) * 14;
  const h = place.h ?? 96;
  const rand = seeded(`servers ${node.id} ${w} ${h}`);
  const gap = 14;
  const each = (w - gap * (names.length - 1)) / names.length;
  names.forEach((name, at) => {
    const x = at * (each + gap);
    machine(k.marks, rand, x, 0, each, h, 26);
    k.words.push({ x: x + each / 2, y: 26 + (h - 26) / 2 + type.text * 0.34, lines: wrap(name, Math.floor((each - 16) / (type.text * 0.53))), c: "wb", a: "middle" });
  });
  caption(k, node, place, [0, 0, w, h], "above");
  return done(k, [0, 0, w, h]);
}

/** A worker: a small machine with a gear. It does work that nobody waits for. */
function worker(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const w = place.w ?? 132;
  const h = place.h ?? 96;
  const rand = seeded(`worker ${node.id} ${w} ${h}`);
  const hue = PEN[node.hue ?? "yellow"];
  machine(k.marks, rand, 0, 0, w, h, 24);
  // The gear: a wheel with eight teeth and a hole.
  const cx = w / 2;
  const cy = 24 + (h - 24) / 2;
  const r = Math.min(w, h - 24) * 0.27;
  const way: Pt[] = [[1, 0], [0.71, 0.71], [0, 1], [-0.71, 0.71], [-1, 0], [-0.71, -0.71], [0, -1], [0.71, -0.71]];
  k.marks.push({ d: hatch(rand, ellipsePoints(cx, cy, r, r), 5.5, -41, HAND), c: `bh${hue}` });
  k.marks.push({
    d: ellipse(rand, cx, cy, r, r, CAREFUL) + ellipse(rand, cx, cy, r * 0.36, r * 0.36, CAREFUL) + way.map(([x, y]) => line(rand, [cx + x * (r + 1), cy + y * (r + 1)], [cx + x * (r + 7), cy + y * (r + 7)], TINY)).join(""),
    c: `bl${hue}`,
  });
  caption(k, node, place, [0, 0, w, h], "above");
  return done(k, [0, 0, w, h]);
}

/** A stack of flat discs: Redis, or any memory that forgets. */
function stack(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const rx = place.rx ?? 70;
  const rand = seeded(`stack ${node.id} ${rx}`);
  const hue = PEN[node.hue ?? "red"];
  const ry = Math.round(rx * 0.2);
  const thick = Math.round(Math.min(16, rx * 0.24));
  const step = thick + ry + 4;
  const w = rx * 2 + 10;
  const h = ry * 2 + thick + step * 2 + 2;
  const shifts = [3, -4, 2];
  for (let at = 2; at >= 0; at--) {
    const cx = w / 2 + shifts[at];
    const cy = ry + 1 + at * step;
    const body: Pt[] = [...ellipsePoints(cx, cy, rx, ry, PI, TAU, 12), ...ellipsePoints(cx, cy + thick, rx, ry, 0, PI, 12)];
    const side: Pt[] = [...ellipsePoints(cx, cy, rx, ry, 0, PI, 12), ...ellipsePoints(cx, cy + thick, rx, ry, 0, PI, 12).reverse()];
    k.marks.push({ d: `M${body.map(([x, y]) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`).join("L")}Z`, c: "bg" });
    k.marks.push({ d: hatch(rand, side, 5.5, -41, HAND), c: `bh${hue}` });
    k.marks.push({ d: hatch(rand, ellipsePoints(cx, cy, rx - 1, ry - 1), 9, -41, HAND), c: `bh${hue}` });
    k.marks.push({
      d: ellipse(rand, cx, cy, rx, ry, HAND) + line(rand, [cx - rx, cy], [cx - rx, cy + thick], CAREFUL) + line(rand, [cx + rx, cy], [cx + rx, cy + thick], CAREFUL) + arc(rand, cx, cy + thick, rx, ry, 0, PI, HAND),
      c: `bl${hue}`,
    });
  }
  caption(k, node, place, [0, 0, w, h], "left");
  return done(k, [0, 0, w, h]);
}

/** A drum: a database. */
function drum(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const rx = place.rx ?? 60;
  const tall = place.tall ?? 78;
  const rand = seeded(`drum ${node.id} ${rx}`);
  const hue = PEN[node.hue ?? "blue"];
  const ry = Math.round(rx * 0.3);
  const w = rx * 2;
  const h = tall + ry * 2;
  const cx = rx;
  const top = ry;
  const bottom = ry + tall;
  const body: Pt[] = [...ellipsePoints(cx, top, rx, ry, 0, PI, 14).reverse(), ...ellipsePoints(cx, bottom, rx, ry, PI, 0, 14).reverse()];
  k.marks.push({ d: hatch(rand, body, 6.5, -41, HAND), c: `bh${hue}` });
  k.marks.push({
    d: ellipse(rand, cx, top, rx, ry, HAND) + line(rand, [0, top], [0, bottom], HAND) + line(rand, [w, top], [w, bottom], HAND) + arc(rand, cx, bottom, rx, ry, 0, PI, HAND),
    c: `bl${hue}`,
  });
  k.marks.push({ d: arc(rand, cx, top + tall / 3, rx, ry, 0.12, PI - 0.12, CAREFUL) + arc(rand, cx, top + (tall * 2) / 3, rx, ry, 0.12, PI - 0.12, CAREFUL), c: `bl${hue} thin` });
  caption(k, node, place, [0, 0, w, h], "right");
  return done(k, [0, 0, w, h]);
}

/** A topic: a long tube with numbered boxes, and a mark at the box that the reader has reached. */
function topic(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const spec = node.topic ?? { boxes: 6, offset: 3, mark: "offset" };
  const w = place.w ?? 300;
  const h = place.h ?? 54;
  const rand = seeded(`topic ${node.id} ${w} ${h}`);
  const hue = PEN[node.hue ?? "violet"];
  const cap = 11;
  // The tube: an open end on the left, a round end on the right.
  k.marks.push({ d: ellipse(rand, cap, h / 2, cap, h / 2, CAREFUL) + line(rand, [cap, 0], [w - cap, 0], HAND) + line(rand, [cap, h], [w - cap, h], HAND) + arc(rand, w - cap, h / 2, cap, h / 2, -PI / 2, PI / 2, HAND), c: "bl" });
  const room = w - cap * 2 - 16;
  const each = room / spec.boxes;
  const side = Math.min(each - 6, h - 16);
  for (let at = 0; at < spec.boxes; at++) {
    const x = cap * 2 + 6 + at * each + (each - side) / 2;
    const y = (h - side) / 2;
    const read = at < spec.offset;
    if (read) k.marks.push({ d: hatch(rand, boxPoints(x, y, side, side, 3), 6, -41, HAND), c: `bh${hue}` });
    k.marks.push({ d: box(rand, x, y, side, side, 3, CAREFUL), c: read ? `bl${hue}` : "bl n" });
    k.words.push({ x: x + side / 2, y: h / 2 + type.text * 0.3, lines: [String(at)], c: "wnum", a: "middle" });
  }
  // The mark: a small arrow from below, at the line between what is read and what is not.
  const mx = cap * 2 + 6 + spec.offset * each;
  k.marks.push({ d: line(rand, [mx, h + 24], [mx, h + 5], CAREFUL) + head(rand, [mx, h + 4], [0, -1], 8, CAREFUL), c: `bl${hue}` });
  k.words.push({ x: mx + 9, y: h + 24, lines: [spec.mark], c: `wo${hue} small` });
  caption(k, node, place, [0, 0, w, h], "above");
  return done(k, [0, 0, w, h]);
}

/** A table of a database, as a card: its name, then a line for each column. A column of the unique key is marked by hand. */
function table(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const columns = node.columns ?? [];
  const w = place.w ?? 250;
  const top = type.lead + 14;
  const h = place.h ?? top + columns.length * type.lead + 14;
  const rand = seeded(`table ${node.id} ${w}`);
  const hue = PEN[node.hue ?? "blue"];
  k.marks.push({ d: hatch(rand, boxPoints(0, 0, w, top, 8), 7, -41, HAND), c: `bh${hue}` });
  k.marks.push({ d: box(rand, 0, 0, w, h, 8, HAND) + line(rand, [2, top], [w - 2, top], HAND), c: `bl${hue}` });
  nameLine(k, node, 14, top - 11, undefined, "wb");
  columns.forEach((column, at) => {
    const y = top + (at + 1) * type.lead + 2;
    k.words.push({ x: 14, y, lines: [column.name], c: "wc" });
    if (column.type) k.words.push({ x: w - 14, y, lines: [column.type], c: "ws", a: "end" });
    // The hand mark under a column of the unique key.
    if (column.key) k.marks.push({ d: dash(rand, [12, y + 4.5], [16 + widthOf(column.name, type.text * 0.86, 500) * 1.06, y + 3.5], HAND) + dash(rand, [13, y + 6.5], [15 + widthOf(column.name, type.text * 0.86, 500) * 1.06, y + 6], HAND), c: "bl p" });
  });
  if (node.sub && !place.bare) k.words.push({ x: 2, y: -11, lines: [node.sub], c: "ws" });
  if (node.rows && !place.bare) rowsAt(k, node.rows, 4, h + type.lead + 4, "start", place.chars ?? 40, place.cols ?? 1);
  return done(k, [0, 0, w, h]);
}

/** Somebody else's service: a cloud. Its middle is 0, 0. */
function cloudPart(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const rx = place.rx ?? 110;
  const ry = place.ry ?? 74;
  const rand = seeded(`cloud ${node.id} ${rx}`);
  const hue = PEN[node.hue ?? "green"];
  const outline = cloud(rand, 0, 0, rx, ry, rx > 100 ? 10 : 9, HAND);
  k.marks.push({ d: hatch(rand, outline.points, 8, -41, HAND), c: `bh${hue}` });
  k.marks.push({ d: outline.d, c: `bl${hue}` });
  const inside = place.words === "inside" && !place.bare ? (node.rows ?? []) : [];
  const sub = place.bare || !node.sub ? [] : [node.sub];
  const lines = 1 + sub.length + inside.length;
  const top = -(lines * type.lead) / 2 + type.lead * 0.82 + 2;
  nameLine(k, node, 0, top, "middle");
  if (sub.length) k.words.push({ x: 0, y: top + type.lead + 2, lines: sub, c: "ws", a: "middle" });
  if (inside.length) rowsAt(k, inside, 0, top + type.lead * (1 + sub.length) + 3, "middle", place.chars ?? 30, 1);
  else if (node.rows && !place.bare) rowsAt(k, node.rows, -rx + 26, ry + type.lead + 6, "start", place.chars ?? 22, 1);
  return done(k, [-rx, -ry, rx * 2, ry * 2], true);
}

/** A sandbox: a box with a fence around it. Code that is not trusted runs in it. */
function sandbox(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const w = place.w ?? 220;
  const h = place.h ?? 130;
  const rand = seeded(`sandbox ${node.id} ${w} ${h}`);
  const hue = PEN[node.hue ?? "yellow"];
  k.marks.push({ d: hatch(rand, boxPoints(8, 8, w - 16, h - 16, 6), 10, -41, HAND), c: `bh${hue}` });
  k.marks.push({ d: box(rand, 8, 8, w - 16, h - 16, 6, HAND), c: "bl" });
  // The fence: two rails all around, and a post every few steps.
  let posts = "";
  for (let x = 0; x <= w + 0.1; x += w / Math.max(4, Math.round(w / 26))) posts += dash(rand, [x, -7], [x, 6], CAREFUL) + dash(rand, [x, h - 6], [x, h + 7], CAREFUL);
  for (let y = h / Math.max(3, Math.round(h / 26)); y < h - 1; y += h / Math.max(3, Math.round(h / 26))) posts += dash(rand, [-7, y], [6, y], CAREFUL) + dash(rand, [w - 6, y], [w + 7, y], CAREFUL);
  k.marks.push({ d: box(rand, 0, 0, w, h, 3, CAREFUL) + posts, c: `bl${hue}` });
  if (node.rows && !place.bare) rowsAt(k, node.rows, 22, 22 + type.lead, "start", place.chars ?? 40, place.cols ?? 1);
  caption(k, node, place, [0, 0, w, h], "above", false);
  return done(k, [-6, -6, w + 12, h + 12]);
}

/** A person: a head and shoulders. The middle is 0, 0. */
function person(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const rand = seeded(`person ${node.id}`);
  const hue = PEN[node.hue ?? "ink"];
  const shoulders: Pt[] = ellipsePoints(0, 30, 25, 26, PI, TAU, 10);
  k.marks.push({ d: hatch(rand, [[-25, 30], ...shoulders, [25, 30]], 6.5, -41, HAND), c: `bh${hue || " n"}` });
  k.marks.push({ d: ellipse(rand, 0, -14, 13, 13, HAND) + arc(rand, 0, 30, 25, 26, PI, TAU, HAND) + line(rand, [-25, 30], [25, 30], CAREFUL), c: `bl${hue}` });
  caption(k, node, place, [-26, -28, 52, 59], "under");
  return done(k, [-26, -28, 52, 59]);
}

export const PARTS: Record<PartKind, (node: BoardNode, place: Place, type: Type) => Art> = {
  browser,
  phone,
  server,
  servers,
  worker,
  stack,
  drum,
  topic,
  table,
  cloud: cloudPart,
  sandbox,
  person,
};

/** A sentence on the ground of the board, in the owner's voice, with a small arrow if it points at something. */
export function asideArt(text: string, chars: number, hue: Hue, type: Type, to?: readonly [number, number]): Art {
  const k = kit(type);
  const rand = seeded(`aside ${text}`);
  const lines = wrap(text, chars);
  k.words.push({ x: 0, y: 0, lines, c: `wo${PEN[hue]}` });
  if (to) {
    const from: Pt = to[0] < 0 ? [-8, -6] : [widest(lines, type.text + 2, 600) + 8, -6];
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const bend = { p0: from, c1: [from[0] + dx * 0.4 + (dy / len) * 10, from[1] + dy * 0.2] as Pt, c2: [from[0] + dx * 0.8, from[1] + dy * 0.8 - (dx / len) * 6] as Pt, p3: [to[0], to[1]] as Pt };
    k.marks.push({ d: shaft(rand, bend, CAREFUL) + head(rand, [to[0], to[1]], [dx / len, dy / len], 9, CAREFUL), c: `bl${PEN[hue]}` });
  }
  return done(k, [0, -type.lead, widest(lines, type.text + 2, 600), lines.length * (type.lead + 1)]);
}
