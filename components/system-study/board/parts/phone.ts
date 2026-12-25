// A part of the board: a phone.
// Its drawing may be improved by the page that uses it. Keep the shape of the function and the box
// that it returns: the lanes of every board end at that box.

import { box, dash, seeded } from "../rough";
import type { BoardNode, Place } from "../types";
import { CAREFUL, HAND, PEN, caption, done, kit, notesAt, screen, wrap, type Art, type Type } from "./kit";

/** A phone, upright: a picture of the app on its screen, and notes under it. */
export function phone(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const w = place.w ?? 150;
  const rand = seeded(`phone ${node.id} ${w}`);
  const hue = PEN[node.hue ?? "violet"];
  const pad = 12;
  const chars = place.chars ?? Math.floor((w - 2 * pad - 24) / (type.text * 0.53));
  const notes = place.bare ? 0 : (node.notes ?? []).reduce((sum, note) => sum + (1 + wrap(note.what, chars).length) * type.lead + 23, 0);
  const deckH = Math.min(120, w * 0.7);
  const h = place.h ?? 30 + deckH + 12 + notes + 22;
  k.marks.push({ d: box(rand, 0, 0, w, h, 22, HAND), c: "bl" });
  k.marks.push({ d: dash(rand, [w / 2 - 16, 13], [w / 2 + 16, 13], CAREFUL) + dash(rand, [w / 2 - 22, h - 11], [w / 2 + 22, h - 11], CAREFUL), c: "bl n" });
  screen(k.marks, rand, node.screen ?? "page", pad, 28, w - 2 * pad, deckH, hue);
  if (!place.bare) notesAt(k, rand, node, pad, 28 + deckH + 12, w - 2 * pad, chars, hue);
  caption(k, node, place, [0, 0, w, h], "above", false);
  return done(k, [0, 0, w, h]);
}
