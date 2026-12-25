// A part of the board: a sandbox, a box with a fence around it.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { widest } from "../measure";
import { box, boxPoints, dash, hatch, seeded } from "../rough";
import type { BoardNode, Place } from "../types";
import { CAREFUL, HAND, PEN, caption, done, kit, rowLines, rowsAt, wrap, type Art, type Type } from "./kit";

/** A sandbox: a box with a fence around it. Code that is not trusted runs in it. */
export function sandbox(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const w = place.w ?? 220;
  const rows = place.bare ? [] : (node.rows ?? []);
  const cols = place.cols ?? 1;
  // The rows stand in the box. Without a number from the place, a line is as long as the box has room for.
  const room = w - 44 - (rows.some((row) => row.icon) ? Math.round(type.text * 1.08) + 7 : 0);
  let chars = place.chars ?? 40;
  if (!place.chars && cols === 1) while (chars > 8 && rows.some((row) => widest(wrap(row.text, chars), type.text, 500) > room)) chars -= 1;
  // And the box is as high as its rows need.
  const h = place.h ?? Math.max(130, rowLines(rows, chars, cols) * type.lead + 44);
  const rand = seeded(`sandbox ${node.id} ${w} ${h}`);
  const hue = PEN[node.hue ?? "yellow"];
  k.marks.push({ d: hatch(rand, boxPoints(8, 8, w - 16, h - 16, 6), 10, -41, HAND), c: `bh${hue}` });
  k.marks.push({ d: box(rand, 8, 8, w - 16, h - 16, 6, HAND), c: "bl" });
  // The fence: two rails all around, and a post every few steps.
  let posts = "";
  for (let x = 0; x <= w + 0.1; x += w / Math.max(4, Math.round(w / 26))) posts += dash(rand, [x, -7], [x, 6], CAREFUL) + dash(rand, [x, h - 6], [x, h + 7], CAREFUL);
  for (let y = h / Math.max(3, Math.round(h / 26)); y < h - 1; y += h / Math.max(3, Math.round(h / 26))) posts += dash(rand, [-7, y], [6, y], CAREFUL) + dash(rand, [w - 6, y], [w + 7, y], CAREFUL);
  k.marks.push({ d: box(rand, 0, 0, w, h, 3, CAREFUL) + posts, c: `bl${hue}` });
  if (rows.length) rowsAt(k, rows, 22, 22 + type.lead, "start", chars, cols);
  caption(k, node, place, [0, 0, w, h], "above", false);
  return done(k, [-6, -6, w + 12, h + 12]);
}
