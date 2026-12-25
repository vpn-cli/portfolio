// A part of the board: a worker, a small machine with a gear.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { cos, ellipse, ellipsePoints, hatch, path, seeded, sin, TAU, type Pt, type Rand } from "../rough";
import type { BoardNode, Place } from "../types";
import { CAREFUL, HAND, PEN, caption, done, kit, machine, nameLine, rowsAt, wrap, type Art, type Kit, type Type } from "./kit";

// A gear: a wheel with eight flat teeth and a hole in its middle.
function gear(k: Kit, rand: Rand, cx: number, cy: number, r: number, hue: string) {
  const teeth = 8;
  const tip = r * 1.34;
  const half = TAU / teeth / 2;
  const at = (angle: number, far: number): Pt => [cx + cos(angle) * far, cy + sin(angle) * far];
  const rim: Pt[] = [];
  for (let tooth = 0; tooth < teeth; tooth++) {
    const a = (tooth / teeth) * TAU;
    rim.push(at(a - half * 0.56, r), at(a - half * 0.36, tip), at(a + half * 0.36, tip), at(a + half * 0.56, r));
  }
  k.marks.push({ d: hatch(rand, ellipsePoints(cx, cy, r, r), 5.5, -41, HAND), c: `bh${hue}` });
  k.marks.push({ d: path(rand, rim, { rough: 0.35, bow: 0.3 }, true) + ellipse(rand, cx, cy, r * 0.36, r * 0.36, CAREFUL), c: `bl${hue}` });
}

/**
 * A worker: a small machine with a gear. It does work that nobody waits for.
 * With `words: "inside"` it is a larger machine: its name and its rows stand in it, and the gear turns in its corner.
 */
export function worker(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const inside = place.words === "inside";
  const w = place.w ?? (inside ? 230 : 132);
  const h = place.h ?? (inside ? 150 : 96);
  const rand = seeded(`worker ${node.id} ${w} ${h}`);
  const hue = PEN[node.hue ?? "yellow"];
  const strip = 24;
  machine(k.marks, rand, 0, 0, w, h, strip);
  if (inside) {
    // A narrow machine has room for its name only.
    if (w >= 170) gear(k, rand, w - 31, strip + 27, 12.5, hue);
    const first = strip + type.title + 5;
    nameLine(k, node, 16, first);
    let top = first + type.lead;
    if (node.sub && !place.bare) {
      const sub = wrap(node.sub, place.chars ?? 40);
      k.words.push({ x: 16, y: top, lines: sub, c: "ws" });
      top += sub.length * type.lead;
    }
    if (node.rows && !place.bare) rowsAt(k, node.rows, 18, top + 4, "start", place.chars ?? 40, place.cols ?? 1);
  } else {
    gear(k, rand, w / 2, strip + (h - strip) / 2, Math.min(w, h - strip) * 0.25, hue);
    caption(k, node, place, [0, 0, w, h], "above");
  }
  return done(k, [0, 0, w, h]);
}
