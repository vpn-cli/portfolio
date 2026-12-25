// A part of the board: a person.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { arc, ellipse, ellipsePoints, hatch, line, seeded, TAU, type Pt } from "../rough";
import type { BoardNode, Place } from "../types";
import { CAREFUL, HAND, PEN, PI, caption, done, kit, type Art, type Type } from "./kit";

/** A person: a head and shoulders. The middle is 0, 0. */
export function person(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const rand = seeded(`person ${node.id}`);
  const hue = PEN[node.hue ?? "ink"];
  const shoulders: Pt[] = ellipsePoints(0, 30, 25, 26, PI, TAU, 10);
  k.marks.push({ d: hatch(rand, [[-25, 30], ...shoulders, [25, 30]], 6.5, -41, HAND), c: `bh${hue || " n"}` });
  k.marks.push({ d: ellipse(rand, 0, -14, 13, 13, HAND) + arc(rand, 0, 30, 25, 26, PI, TAU, HAND) + line(rand, [-25, 30], [25, 30], CAREFUL), c: `bl${hue}` });
  caption(k, node, place, [-26, -28, 52, 59], "under");
  return done(k, [-26, -28, 52, 59]);
}
