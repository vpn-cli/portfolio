// A part of the board: several equal machines side by side.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { seeded } from "../rough";
import type { BoardNode, Place } from "../types";
import { caption, done, kit, machine, wrap, type Art, type Type } from "./kit";

/** Several equal machines side by side, each with its name: instance A, instance B. */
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
    machine(k.marks, rand, x, 0, each, h, 26);
    k.words.push({ x: x + each / 2, y: 26 + (h - 26) / 2 + type.text * 0.34, lines: wrap(name, Math.floor((each - 16) / (type.text * 0.53))), c: "wb", a: "middle" });
  });
  caption(k, node, place, [0, 0, w, h], "above");
  return done(k, [0, 0, w, h]);
}
