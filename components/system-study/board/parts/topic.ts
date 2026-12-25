// A part of the board: a topic, a long tube with numbered boxes.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { arc, box, boxPoints, ellipse, hatch, head, line, seeded } from "../rough";
import type { BoardNode, Place } from "../types";
import { CAREFUL, HAND, PEN, PI, caption, done, kit, type Art, type Type } from "./kit";

/** A topic: a long tube with numbered boxes, and a mark at the box that the reader has reached. */
export function topic(node: BoardNode, place: Place, type: Type): Art {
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
