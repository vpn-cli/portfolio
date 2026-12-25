// A part of the board: a loudspeaker. Where the sound leaves the code.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { box, ellipse, ellipsePoints, hatch, seeded } from "../rough";
import type { BoardNode, Place } from "../types";
import { CAREFUL, DOT, HAND, PEN, caption, done, kit, type Art, type Type } from "./kit";

/**
 * A loudspeaker: an upright box with a small cone over a large one. The audio of a browser, or of a device.
 * The words stand under it.
 */
export function speaker(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const w = place.w ?? 84;
  const h = place.h ?? 112;
  const rand = seeded(`speaker ${node.id} ${w} ${h}`);
  const hue = PEN[node.hue ?? "blue"];
  const cx = w / 2;
  const small = Math.min(w * 0.12, h * 0.085);
  const large = Math.min(w * 0.31, h * 0.25);
  const high = h * 0.2;
  const low = h * 0.62;
  k.marks.push({ d: box(rand, 0, 0, w, h, 10, HAND), c: "bl" });
  // The large cone: a filled ring, its middle and one dot.
  k.marks.push({ d: hatch(rand, ellipsePoints(cx, low, large - 1, large - 1), 5.5, -41, HAND), c: `bh${hue}` });
  k.marks.push({ d: ellipse(rand, cx, low, large, large, HAND) + ellipse(rand, cx, low, large * 0.4, large * 0.4, CAREFUL), c: `bl${hue}` });
  k.marks.push({ d: ellipse(rand, cx, low, 1.8, 1.8, DOT), c: "bl" });
  // The small cone.
  k.marks.push({ d: ellipse(rand, cx, high, small, small, CAREFUL) + ellipse(rand, cx, high, 1.6, 1.6, DOT), c: "bl" });

  caption(k, node, place, [0, 0, w, h], "under");
  return done(k, [0, 0, w, h]);
}
