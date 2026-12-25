// A part of the board: a short row of wooden bars with a mallet. An instrument.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { boxPoints, box, ellipse, ellipsePoints, hatch, line, seeded } from "../rough";
import type { BoardNode, Place } from "../types";
import { CAREFUL, DOT, HAND, PEN, caption, done, kit, type Art, type Type } from "./kit";

/**
 * Five wooden bars, the long one on the left, and a mallet over the short ones: an instrument that is played,
 * not a file that is played back. Each bar hangs on two pins. The name stands over it and the rows under it.
 */
export function bars(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const w = place.w ?? 150;
  const h = place.h ?? 84;
  const rand = seeded(`bars ${node.id} ${w} ${h}`);
  const hue = PEN[node.hue ?? "yellow"];
  const count = 5;
  const gap = Math.max(4, w * 0.034);
  // The bars take three quarters of the width: the mallet needs the rest.
  const field = w * 0.76;
  const wide = (field - (count - 1) * gap) / count;
  let wood = "";
  let edges = "";
  let pins = "";
  for (let at = 0; at < count; at++) {
    const tall = h * (1 - 0.095 * at);
    const x = at * (wide + gap);
    const y = (h - tall) / 2;
    wood += hatch(rand, boxPoints(x, y, wide, tall, 3), 5.5, -41, HAND);
    edges += box(rand, x, y, wide, tall, 3, CAREFUL);
    pins += ellipse(rand, x + wide / 2, y + tall * 0.2, 1.5, 1.5, DOT) + ellipse(rand, x + wide / 2, y + tall * 0.8, 1.5, 1.5, DOT);
  }
  k.marks.push({ d: wood, c: `bh${hue}` }, { d: edges, c: `bl${hue}` }, { d: pins, c: "bl" });

  // The mallet: a round head over the last bar, and its stick down to the corner.
  const r = Math.min(8.5, h * 0.11);
  const cx = field + (w - field) * 0.42;
  const cy = r + 3;
  k.marks.push({ d: hatch(rand, ellipsePoints(cx, cy, r - 1, r - 1), 3.6, -41, HAND), c: "bh p" });
  k.marks.push({ d: ellipse(rand, cx, cy, r, r, CAREFUL) + line(rand, [cx + r * 0.42, cy + r * 0.92], [w - 3, h - 4], CAREFUL), c: "bl" });

  caption(k, node, place, [0, 0, w, h], "above");
  return done(k, [0, 0, w, h]);
}
