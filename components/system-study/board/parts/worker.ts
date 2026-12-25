// A part of the board: a worker, a small machine with a gear.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { ellipse, ellipsePoints, hatch, line, seeded, type Pt } from "../rough";
import type { BoardNode, Place } from "../types";
import { CAREFUL, HAND, PEN, TINY, caption, done, kit, machine, type Art, type Type } from "./kit";

/** A worker: a small machine with a gear. It does work that nobody waits for. */
export function worker(node: BoardNode, place: Place, type: Type): Art {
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
