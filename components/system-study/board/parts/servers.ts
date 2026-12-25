// A part of the board: several equal machines side by side.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { dash, seeded } from "../rough";
import type { BoardNode, Place } from "../types";
import { CAREFUL, caption, done, kit, machine, nameLine, wrap, type Art, type Type } from "./kit";

const STRIP = 26;

/**
 * Several equal machines side by side, each with its name: instance A, instance B.
 * With one name it is one small machine, for a part that only passes things on (a proxy).
 */
export function servers(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const names = node.instances ?? ["A", "B"];
  const w = place.w ?? names.length * 150 + (names.length - 1) * 14;
  const h = place.h ?? 96;
  const rand = seeded(`servers ${node.id} ${w} ${h}`);
  const gap = 14;
  const each = (w - gap * (names.length - 1)) / names.length;
  names.forEach((name, at) => {
    const x = at * (each + gap);
    machine(k.marks, rand, x, 0, each, h, STRIP);
    // A machine of this size gets its three slots here: the shared box draws them only on a wide one.
    if (each >= 110 && each <= 150) {
      const from = x + each - Math.min(46, each * 0.3);
      k.marks.push({ d: [-5, 1, 7].map((dy) => dash(rand, [from, STRIP / 2 + dy], [x + each - 16, STRIP / 2 + dy], CAREFUL)).join(""), c: "bl n" });
    }
    // The name stands in the middle of the room under the strip, also when it needs two lines.
    const lines = wrap(name, Math.max(4, Math.floor((each - 16) / (type.text * 0.53))));
    const middle = STRIP + (h - STRIP) / 2;
    const y = middle - ((lines.length - 1) * type.lead) / 2 + type.text * 0.34;
    // One machine that carries the part's own name inside: its logos stand before the name, if the room is wide enough.
    const logos = names.length === 1 && lines.length === 1 && name === node.name && place.words === "inside" ? (node.logos ?? []).length : 0;
    const needs = name.length * type.text * 0.6 + logos * (Math.round(type.text * 0.93) + 6);
    if (logos > 0 && needs <= each - 12) nameLine(k, node, x + each / 2, y, "middle", "wb");
    else k.words.push({ x: x + each / 2, y, lines, c: "wb", a: "middle" });
  });
  caption(k, node, place, [0, 0, w, h], "above");
  return done(k, [0, 0, w, h]);
}
