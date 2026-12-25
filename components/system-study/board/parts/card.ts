// A part of the board: a sheet of paper with a folded corner. Code that lives in a page.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { dash, hatch, line, path, seeded, type Pt } from "../rough";
import type { BoardNode, Place } from "../types";
import { CAREFUL, HAND, PEN, caption, done, kit, nameLine, rowsAt, wrap, type Art, type Type } from "./kit";

/**
 * A sheet of paper with a folded corner: a piece of code that runs inside a page, not on a machine of its own.
 * With `words: "inside"` its name and its rows are written on the sheet. Without it the sheet is small, a few
 * lines of code stand on it, and the words stand beside it.
 */
export function card(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const inside = place.words === "inside";
  const w = place.w ?? (inside ? 236 : 88);
  const h = place.h ?? (inside ? 150 : 108);
  const rand = seeded(`card ${node.id} ${w} ${h}`);
  const hue = PEN[node.hue ?? "rose"];
  const fold = Math.min(26, w * 0.26, h * 0.3);
  const sheet: Pt[] = [
    [0, 0],
    [w - fold, 0],
    [w, fold],
    [w, h],
    [0, h],
  ];
  // The corner that is folded over: a small triangle, filled, with the two edges of the fold.
  const flap: Pt[] = [
    [w - fold, 0],
    [w - fold, fold],
    [w, fold],
  ];
  k.marks.push({ d: hatch(rand, flap, 4.5, -41, HAND), c: `bh${hue}` });
  k.marks.push({ d: path(rand, sheet, HAND, true), c: "bl" });
  k.marks.push({ d: line(rand, flap[0], flap[1], CAREFUL) + line(rand, flap[1], flap[2], CAREFUL), c: `bl${hue}` });

  if (inside) {
    const first = type.title + 10;
    nameLine(k, node, 16, first);
    let top = first + type.lead;
    if (node.sub && !place.bare) {
      const sub = wrap(node.sub, place.chars ?? 40);
      k.words.push({ x: 16, y: top, lines: sub, c: "ws" });
      top += sub.length * type.lead;
    }
    if (node.rows && !place.bare) rowsAt(k, node.rows, 17, top + 4, "start", place.chars ?? 40, place.cols ?? 1);
  } else {
    // A few lines of code: the second and the third stand further in.
    const left = Math.max(9, w * 0.14);
    const step = Math.max(11, (h - fold - 22) / 4);
    let d = "";
    [0.5, 0.62, 0.44, 0.3].forEach((share, at) => {
      const x = left + (at === 1 || at === 2 ? 10 : 0);
      const y = fold + 12 + at * step;
      if (y < h - 8) d += dash(rand, [x, y], [x + (w - 2 * left) * share + 8, y], CAREFUL);
    });
    k.marks.push({ d, c: "bl n" });
    caption(k, node, place, [0, 0, w, h], "above");
  }
  return done(k, [0, 0, w, h]);
}
