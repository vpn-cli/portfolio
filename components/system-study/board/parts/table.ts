// A part of the board: one table of a database, as a card.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { widthOf } from "../measure";
import { box, boxPoints, dash, hatch, line, seeded } from "../rough";
import type { BoardNode, Place } from "../types";
import { HAND, PEN, done, kit, nameLine, rowsAt, type Art, type Type } from "./kit";

/** A table of a database, as a card: its name, then a line for each column. A column of the unique key is marked by hand. */
export function table(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const columns = node.columns ?? [];
  const w = place.w ?? 250;
  const top = type.lead + 14;
  const h = place.h ?? top + columns.length * type.lead + 14;
  const rand = seeded(`table ${node.id} ${w}`);
  const hue = PEN[node.hue ?? "blue"];
  k.marks.push({ d: hatch(rand, boxPoints(0, 0, w, top, 8), 7, -41, HAND), c: `bh${hue}` });
  k.marks.push({ d: box(rand, 0, 0, w, h, 8, HAND) + line(rand, [2, top], [w - 2, top], HAND), c: `bl${hue}` });
  nameLine(k, node, 14, top - 11, undefined, "wb");
  columns.forEach((column, at) => {
    const y = top + (at + 1) * type.lead + 2;
    k.words.push({ x: 14, y, lines: [column.name], c: "wc" });
    if (column.type) k.words.push({ x: w - 14, y, lines: [column.type], c: "ws", a: "end" });
    // The hand mark under a column of the unique key.
    if (column.key) k.marks.push({ d: dash(rand, [12, y + 4.5], [16 + widthOf(column.name, type.text * 0.86, 500) * 1.06, y + 3.5], HAND) + dash(rand, [13, y + 6.5], [15 + widthOf(column.name, type.text * 0.86, 500) * 1.06, y + 6], HAND), c: "bl p" });
  });
  if (node.sub && !place.bare) k.words.push({ x: 2, y: -11, lines: [node.sub], c: "ws" });
  if (node.rows && !place.bare) rowsAt(k, node.rows, 4, h + type.lead + 4, "start", place.chars ?? 40, place.cols ?? 1);
  return done(k, [0, 0, w, h]);
}
