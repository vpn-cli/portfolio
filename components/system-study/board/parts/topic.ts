// A part of the board: a topic, a long tube with numbered boxes. With `names` it is several thin
// tubes under each other: each topic is a log of its own, with its own numbers.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { arc, box, boxPoints, ellipse, hatch, head, line, path, seeded, type Pt, type Rand } from "../rough";
import type { BoardNode, Place } from "../types";
import { CAREFUL, HAND, PEN, PI, TINY, caption, done, kit, type Art, type Kit, type Type } from "./kit";

// One tube: an open end on the left, a round end on the right, and a row of numbered boxes in it.
// The first `read` boxes are filled: a reader has had them. Returns the x of the line between what is read and what is not.
function tube(k: Kit, rand: Rand, x: number, y: number, w: number, h: number, count: number, read: number, hue: string, cap: number, air: number): number {
  k.marks.push({
    d: ellipse(rand, x + cap, y + h / 2, cap, h / 2, CAREFUL) + line(rand, [x + cap, y], [x + w - cap, y], HAND) + line(rand, [x + cap, y + h], [x + w - cap, y + h], HAND) + arc(rand, x + w - cap, y + h / 2, cap, h / 2, -PI / 2, PI / 2, HAND),
    c: "bl",
  });
  const left = x + cap * 2 + 6;
  const each = (w - cap * 2 - 16) / count;
  const side = Math.min(each - 6, h - air);
  for (let at = 0; at < count; at++) {
    const bx = left + at * each + (each - side) / 2;
    const by = y + (h - side) / 2;
    const had = at < read;
    if (had) k.marks.push({ d: hatch(rand, boxPoints(bx, by, side, side, 3), side < 26 ? 5 : 6, -41, HAND), c: `bh${hue}` });
    k.marks.push({ d: box(rand, bx, by, side, side, 3, CAREFUL), c: had ? `bl${hue}` : "bl n" });
    k.words.push({ x: bx + side / 2, y: y + h / 2 + k.type.text * 0.3, lines: [String(at)], c: "wnum", a: "middle" });
  }
  return left + read * each;
}

// A small bin beside a tube, with a crumpled letter that looks out of it: the messages that nobody could use.
function binAt(k: Kit, rand: Rand, cx: number, top: number, bottom: number, name: string) {
  const rim = 13;
  const foot = 9;
  const body: Pt[] = [
    [cx - rim, top],
    [cx + rim, top],
    [cx + foot, bottom],
    [cx - foot, bottom],
  ];
  k.marks.push({ d: hatch(rand, body, 5, -41, HAND), c: "bh r" });
  k.marks.push({ d: path(rand, body, CAREFUL, true) + line(rand, [cx - rim - 3, top], [cx + rim + 3, top], CAREFUL), c: "bl" });
  const letter: Pt[] = [
    [cx - 8, top - 2],
    [cx - 9, top - 8],
    [cx - 3, top - 12],
    [cx + 4, top - 8],
    [cx + 8, top - 11],
    [cx + 9, top - 2],
  ];
  k.marks.push({ d: path(rand, letter, TINY) + line(rand, [cx - 3, top - 12], [cx + 1, top - 3], TINY), c: "bl r" });
  if (name) k.words.push({ x: cx + rim + 9, y: (top + bottom) / 2 + 6, lines: [name], c: "ww" });
}

// Several topics: thin tubes under each other, each with its name in front of it. The mark stands over the first one.
// On a narrow board (a `w` that has no room for the names in front) each name stands over its tube, and the mark and
// the bin's name are left out. With `bare` only the tubes and the bin are drawn.
function tubes(node: BoardNode, place: Place, type: Type, names: string[]): Art {
  const k = kit(type);
  const spec = node.topic ?? { boxes: 5, offset: 3, mark: "offset" };
  const hue = PEN[node.hue ?? "violet"];
  const cap = 8;
  const thick = 30;
  const tubeW = cap * 2 + 16 + spec.boxes * 28;
  const binW = spec.bin ? 46 : 0;
  const bare = place.bare === true;
  // The names are written in the letters of code, about 9 wide each.
  const nameW = bare ? 0 : Math.max(...names.map((name) => name.length)) * 9 + 6;
  const over = !bare && place.w !== undefined && place.w < nameW + tubeW + binW;
  const nameH = over ? type.text + 6 : 0;
  const w = place.w ?? nameW + tubeW + binW;
  const h = place.h ?? names.length * (thick + nameH) + (names.length - 1) * 12;
  const rand = seeded(`topics ${node.id} ${w} ${h}`);
  const tx = over || bare ? 0 : w - binW - tubeW;
  const step = names.length > 1 ? (h - thick - nameH) / (names.length - 1) : 0;
  names.forEach((name, at) => {
    const y = at * step + nameH;
    if (over) k.words.push({ x: tx + 2, y: y - 7, lines: [name], c: "wc" });
    else if (!bare) k.words.push({ x: tx - 8, y: y + thick / 2 + 5, lines: [name], c: "wc", a: "end" });
    // A later topic is read a little later: its reader waits for the one before.
    const mx = tube(k, rand, tx, y, tubeW, thick, spec.boxes, Math.max(1, spec.offset - at), hue, cap, 10);
    if (at === 0 && !over && !bare) {
      k.marks.push({ d: line(rand, [mx, y - 24], [mx, y - 6], CAREFUL) + head(rand, [mx, y - 5], [0, 1], 8, CAREFUL), c: `bl${hue}` });
      k.words.push({ x: mx + 9, y: y - 11, lines: [spec.mark], c: `wo${hue} small` });
    }
    if (spec.bin && spec.bin.after === at) binAt(k, rand, tx + tubeW + 8 + 13, y + 9, y + thick, over || bare ? "" : spec.bin.name);
  });
  caption(k, node, place, [0, 0, w, h], "above");
  return done(k, [0, 0, w, h]);
}

/** A topic: a long tube with numbered boxes, and a mark at the box that the reader has reached. */
export function topic(node: BoardNode, place: Place, type: Type): Art {
  const spec = node.topic ?? { boxes: 6, offset: 3, mark: "offset" };
  if (spec.names?.length) return tubes(node, place, type, spec.names);
  const k = kit(type);
  const w = place.w ?? 300;
  const h = place.h ?? 54;
  const rand = seeded(`topic ${node.id} ${w} ${h}`);
  const hue = PEN[node.hue ?? "violet"];
  const mx = tube(k, rand, 0, 0, w, h, spec.boxes, spec.offset, hue, 11, 16);
  // The mark: a small arrow from below, at the line between what is read and what is not.
  k.marks.push({ d: line(rand, [mx, h + 24], [mx, h + 5], CAREFUL) + head(rand, [mx, h + 4], [0, -1], 8, CAREFUL), c: `bl${hue}` });
  k.words.push({ x: mx + 9, y: h + 24, lines: [spec.mark], c: `wo${hue} small` });
  caption(k, node, place, [0, 0, w, h], "above");
  return done(k, [0, 0, w, h]);
}
