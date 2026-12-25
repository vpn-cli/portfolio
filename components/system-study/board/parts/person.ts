// A part of the board: a person.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { arc, dash, ellipse, ellipsePoints, hatch, line, path, seeded, TAU, type Pt } from "../rough";
import type { BoardNode, Place } from "../types";
import { CAREFUL, HAND, PEN, PI, TINY, caption, done, kit, type Art, type Type } from "./kit";

const closed = (points: Pt[]) => `M${points.map(([x, y]) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`).join("L")}Z`;

/**
 * A person: a head and shoulders, with a scarf around the neck. The scarf has the colour of the part
 * (`hue`; red if nothing is said): the colour of a fan, of a team, of a customer. The middle is 0, 0.
 */
export function person(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const rand = seeded(`person ${node.id}`);
  const hue = PEN[node.hue && node.hue !== "ink" ? node.hue : "red"];

  // Shoulders and head, in the ink of the board.
  const shoulders: Pt[] = ellipsePoints(0, 30, 25, 26, PI, TAU, 10);
  k.marks.push({ d: hatch(rand, [[-25, 30], ...shoulders, [25, 30]], 6.5, -41, HAND), c: "bh n" });
  k.marks.push({ d: ellipse(rand, 0, -14, 13, 13, HAND) + arc(rand, 0, 30, 25, 26, PI, TAU, HAND) + line(rand, [-25, 30], [25, 30], CAREFUL), c: "bl" });

  // The scarf: one end hangs down in front, then the band goes around the neck and over it.
  const band: Pt[] = [[-14, -0.5], [-7, 2.2], [0, 3.2], [7, 2.2], [14, -0.5], [15.5, 6.5], [7.5, 9.8], [0, 10.8], [-7.5, 9.8], [-15.5, 6.5]];
  const end: Pt[] = [[3.5, 9.6], [12, 8.2], [14.6, 21.6], [6.8, 23.2]];
  for (const shape of [end, band]) {
    k.marks.push({ d: closed(shape), c: "bg" });
    k.marks.push({ d: hatch(rand, shape, 4.2, -41, CAREFUL), c: `bh${hue}` });
    k.marks.push({ d: path(rand, shape, CAREFUL, true), c: `bl${hue}` });
  }
  // A stripe across the end, and its fringe.
  k.marks.push({
    d: dash(rand, [5.2, 16.7], [13.2, 15.1], TINY) + dash(rand, [7.7, 23.4], [8.1, 26.6], TINY) + dash(rand, [10.6, 22.8], [11.2, 26], TINY) + dash(rand, [13.5, 22.2], [14.3, 25.4], TINY),
    c: `bl${hue}`,
  });

  caption(k, node, place, [-26, -28, 52, 59], "under");
  return done(k, [-26, -28, 52, 59]);
}
