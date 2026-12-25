// The parts that can stand on a board, each drawn as the thing it is. A part is a list of pen marks,
// a list of words and a list of small pictures. Its own place is 0, 0: the top left corner of its
// body, or the middle of a cloud and of a person.
//
// Every part is made by one function of the same shape: (node, place, type) => Art. PARTS at the end
// of the file lists them by name. Seven parts have a file of their own in parts/. To add a part:
// write its file there, add it to PARTS and to PartKind in types.ts.

import { widest, widthOf } from "./measure";
import { arc, box, cloud, ellipse, ellipsePoints, hatch, head, line, seeded, shaft, TAU, type Pt } from "./rough";
import type { BoardNode, Hue, PartKind, Place } from "./types";
import { CAREFUL, DOT, HAND, PEN, PI, caption, done, kit, machine, nameLine, notesAt, rowsAt, screen, wrap, type Art, type PartMaker, type Type } from "./parts/kit";
import { bars } from "./parts/bars";
import { card } from "./parts/card";
import { person } from "./parts/person";
import { phone } from "./parts/phone";
import { sandbox } from "./parts/sandbox";
import { servers } from "./parts/servers";
import { speaker } from "./parts/speaker";
import { table } from "./parts/table";
import { topic } from "./parts/topic";
import { worker } from "./parts/worker";

export { TYPE_MINI, TYPE_TALL, TYPE_WIDE, wrap } from "./parts/kit";
export type { Art, Mark, Pic, Type, Words } from "./parts/kit";

/** A browser: a window with its three dots and its address line. In it a picture of the app, and notes. */
function browser(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const w = place.w ?? 292;
  const rand = seeded(`browser ${node.id} ${w}`);
  const hue = PEN[node.hue ?? "violet"];
  const bar = 40;
  const pad = 14;
  const noteChars = place.chars ?? Math.floor((w - 2 * pad - 24) / (type.text * 0.53));
  const noteCount = (node.notes ?? []).reduce((sum, note) => sum + (1 + wrap(note.what, place.flat ? Math.floor(noteChars * 0.6) : noteChars).length) * type.lead + 23, 0);
  let h = place.h ?? 0;

  if (place.flat) {
    // The window on its side: the picture on the left, the notes in a column on the right.
    const deckW = Math.min(132, w * 0.36);
    const deckH = 96;
    const left = pad + deckW + 12;
    h = h || bar + 12 + Math.max(deckH + 6, noteCount - 9) + pad;
    screen(k.marks, rand, node.screen ?? "page", pad, bar + 14, deckW, deckH, hue);
    notesAt(k, rand, node, left, bar + 12, w - left - pad, Math.floor((w - left - pad - 24) / (type.text * 0.53)), hue);
  } else {
    const deckH = place.bare ? Math.max(60, (h || 200) - bar - 32) : 128;
    const deckW = Math.min(204, w - 2 * pad - 40);
    h = h || bar + 16 + deckH + 16 + noteCount - 9 + pad;
    screen(k.marks, rand, node.screen ?? "page", (w - deckW) / 2, bar + 16, deckW, deckH, hue);
    if (!place.bare) notesAt(k, rand, node, pad, bar + 16 + deckH + 16, w - 2 * pad, noteChars, hue);
  }

  k.marks.unshift(
    { d: box(rand, 0, 0, w, h, 14, HAND) + line(rand, [2, bar], [w - 2, bar], HAND), c: "bl" },
    { d: ellipse(rand, 20, 20, 5.5, 5.5, DOT), c: "bl r" },
    { d: ellipse(rand, 38, 20, 5.5, 5.5, DOT), c: "bl y" },
    { d: ellipse(rand, 56, 20, 5.5, 5.5, DOT), c: "bl g" },
    { d: box(rand, 74, 8.5, w - 88, 24, 12, CAREFUL), c: "bl n" }
  );
  // The address is written only where its line is long enough for it.
  if (node.address && widthOf(node.address, type.text) <= w - 88 - 24) k.words.push({ x: 87, y: 26, lines: [node.address], c: "wa" });
  caption(k, node, place, [0, 0, w, h], "above", false);
  return done(k, [0, 0, w, h]);
}

/** A server: the box of a machine. With a sentence for it, it has one door, and the sentence stands beside the door. */
function server(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const w = place.w ?? 380;
  const h = place.h ?? 252;
  const rand = seeded(`server ${node.id} ${w} ${h}`);
  const hue = PEN[node.hue ?? "rose"];
  const strip = 32;
  // In a narrow box the name leaves no room for the logos beside it: they stand in the strip, where the lamps are.
  const pics = [...(node.logos ?? []).map((name) => ({ kind: "logo" as const, name })), ...(node.icon ? [{ kind: "icon" as const, name: node.icon }] : [])];
  const mark = Math.round(type.title * 0.93);
  const high = place.words === "inside" && pics.length > 0 && 18 + widthOf(node.name, type.title, 700) + 11 + pics.length * (mark + 6) > w - 6;
  machine(k.marks, rand, 0, 0, w, h, strip, !high);

  let top = strip + type.lead + 5;
  if (place.words === "inside") {
    if (high) {
      nameLine(k, { ...node, logos: undefined, icon: undefined }, 18, strip + type.title + 6);
      pics.forEach((pic, at) => k.pics.push({ ...pic, x: w - 12 - (pics.length - at) * (mark + 6) + 6, y: (strip - mark) / 2, size: mark }));
    } else nameLine(k, node, 18, strip + type.title + 6);
    top = strip + type.title + 6 + type.lead;
    if (node.sub && !place.bare) {
      const sub = wrap(node.sub, place.chars ?? 40);
      k.words.push({ x: 18, y: top, lines: sub, c: "ws" });
      top += sub.length * type.lead;
    }
    top += 4;
  } else {
    caption(k, node, place, [0, 0, w, h], "above", false);
  }
  // What the server holds is written across its top.
  if (node.rows && !place.bare) rowsAt(k, node.rows, 20, top, "start", place.chars ?? 40, place.cols ?? 1);

  if (node.door) {
    const door = place.door ?? { x: 16, w: 76, h: 130 };
    const half = door.w / 2;
    const left = door.x;
    const right = door.x + door.w;
    // The door stands on the floor of the box, or as a porch on its roof.
    const floor = door.top ? 0 : h;
    const spring = floor - door.h + half;
    const arch = ellipsePoints(left + half, spring, half, half, PI, TAU, 10);
    if (door.top) k.marks.push({ d: `M${left} ${floor}L${arch.map(([x, y]) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`).join("L")}L${right} ${floor}Z`, c: "bg" });
    k.marks.push({ d: hatch(rand, [[left, floor - 2], ...arch, [right, floor - 2]], 6.5, -41, HAND), c: `bh${hue}` });
    k.marks.push({
      d: line(rand, [left, floor - 1], [left, spring], HAND) + arc(rand, left + half, spring, half, half, PI, TAU, HAND) + line(rand, [right, spring], [right, floor - 1], HAND),
      c: `bl${hue}`,
    });
    k.marks.push({ d: ellipse(rand, right - 13, floor - door.h * 0.42, 4, 4, DOT), c: `bl${hue}` });
    if (!place.bare && !door.quiet) {
      // The sentence about the door, and a small arrow from it to the door.
      const lines = wrap(node.door, door.chars ?? 22);
      const textX = right + 20;
      const noteTop = floor - door.h / 2 - ((lines.length - 1) * (type.lead + 1)) / 2 + 2;
      k.words.push({ x: textX + 20, y: noteTop, lines, c: `wo${hue}` });
      const from: Pt = [textX + 13, noteTop + type.lead * 0.9];
      const to: Pt = [right + 5, noteTop + type.lead * 1.25];
      const bend = { p0: from, c1: [from[0] - 6, from[1] + 9] as Pt, c2: [to[0] + 8, to[1] + 3] as Pt, p3: to };
      k.marks.push({ d: shaft(rand, bend, CAREFUL) + head(rand, to, [-0.96, -0.1], 8, CAREFUL), c: `bl${hue}` });
    }
  }
  return done(k, [0, 0, w, h]);
}

/** A stack of flat discs: Redis, or any memory that forgets. */
function stack(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const rx = place.rx ?? 70;
  const rand = seeded(`stack ${node.id} ${rx}`);
  const hue = PEN[node.hue ?? "red"];
  const ry = Math.round(rx * 0.2);
  const thick = Math.round(Math.min(16, rx * 0.24));
  const step = thick + ry + 4;
  const w = rx * 2 + 10;
  const h = ry * 2 + thick + step * 2 + 2;
  const shifts = [3, -4, 2];
  for (let at = 2; at >= 0; at--) {
    const cx = w / 2 + shifts[at];
    const cy = ry + 1 + at * step;
    const body: Pt[] = [...ellipsePoints(cx, cy, rx, ry, PI, TAU, 12), ...ellipsePoints(cx, cy + thick, rx, ry, 0, PI, 12)];
    const side: Pt[] = [...ellipsePoints(cx, cy, rx, ry, 0, PI, 12), ...ellipsePoints(cx, cy + thick, rx, ry, 0, PI, 12).reverse()];
    k.marks.push({ d: `M${body.map(([x, y]) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`).join("L")}Z`, c: "bg" });
    k.marks.push({ d: hatch(rand, side, 5.5, -41, HAND), c: `bh${hue}` });
    k.marks.push({ d: hatch(rand, ellipsePoints(cx, cy, rx - 1, ry - 1), 9, -41, HAND), c: `bh${hue}` });
    k.marks.push({
      d: ellipse(rand, cx, cy, rx, ry, HAND) + line(rand, [cx - rx, cy], [cx - rx, cy + thick], CAREFUL) + line(rand, [cx + rx, cy], [cx + rx, cy + thick], CAREFUL) + arc(rand, cx, cy + thick, rx, ry, 0, PI, HAND),
      c: `bl${hue}`,
    });
  }
  caption(k, node, place, [0, 0, w, h], "left");
  return done(k, [0, 0, w, h]);
}

/** A drum: a database. */
function drum(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const rx = place.rx ?? 60;
  const tall = place.tall ?? 78;
  const rand = seeded(`drum ${node.id} ${rx}`);
  const hue = PEN[node.hue ?? "blue"];
  const ry = Math.round(rx * 0.3);
  const w = rx * 2;
  const h = tall + ry * 2;
  const cx = rx;
  const top = ry;
  const bottom = ry + tall;
  const body: Pt[] = [...ellipsePoints(cx, top, rx, ry, 0, PI, 14).reverse(), ...ellipsePoints(cx, bottom, rx, ry, PI, 0, 14).reverse()];
  k.marks.push({ d: hatch(rand, body, 6.5, -41, HAND), c: `bh${hue}` });
  k.marks.push({
    d: ellipse(rand, cx, top, rx, ry, HAND) + line(rand, [0, top], [0, bottom], HAND) + line(rand, [w, top], [w, bottom], HAND) + arc(rand, cx, bottom, rx, ry, 0, PI, HAND),
    c: `bl${hue}`,
  });
  k.marks.push({ d: arc(rand, cx, top + tall / 3, rx, ry, 0.12, PI - 0.12, CAREFUL) + arc(rand, cx, top + (tall * 2) / 3, rx, ry, 0.12, PI - 0.12, CAREFUL), c: `bl${hue} thin` });
  caption(k, node, place, [0, 0, w, h], "right");
  return done(k, [0, 0, w, h]);
}

/** Somebody else's service: a cloud. Its middle is 0, 0. */
function cloudPart(node: BoardNode, place: Place, type: Type): Art {
  const k = kit(type);
  const rx = place.rx ?? 110;
  const ry = place.ry ?? 74;
  const rand = seeded(`cloud ${node.id} ${rx}`);
  const hue = PEN[node.hue ?? "green"];
  const outline = cloud(rand, 0, 0, rx, ry, rx > 100 ? 10 : 9, HAND);
  k.marks.push({ d: hatch(rand, outline.points, 8, -41, HAND), c: `bh${hue}` });
  k.marks.push({ d: outline.d, c: `bl${hue}` });
  const inside = place.words === "inside" && !place.bare ? (node.rows ?? []) : [];
  const sub = place.bare || !node.sub ? [] : [node.sub];
  const lines = 1 + sub.length + inside.length;
  const top = -(lines * type.lead) / 2 + type.lead * 0.82 + 2;
  nameLine(k, node, 0, top, "middle");
  if (sub.length) k.words.push({ x: 0, y: top + type.lead + 2, lines: sub, c: "ws", a: "middle" });
  if (inside.length) rowsAt(k, inside, 0, top + type.lead * (1 + sub.length) + 3, "middle", place.chars ?? 30, 1);
  else if (node.rows && !place.bare) rowsAt(k, node.rows, -rx + 26, ry + type.lead + 6, "start", place.chars ?? 22, 1);
  return done(k, [-rx, -ry, rx * 2, ry * 2], true);
}

export const PARTS: Record<PartKind, PartMaker> = {
  browser,
  phone,
  server,
  servers,
  worker,
  stack,
  drum,
  topic,
  table,
  cloud: cloudPart,
  sandbox,
  person,
  card,
  bars,
  speaker,
};

/** A sentence on the ground of the board, in the owner's voice, with a small arrow if it points at something. */
export function asideArt(text: string, chars: number, hue: Hue, type: Type, to?: readonly [number, number], fence?: readonly [number, number]): Art {
  const k = kit(type);
  const rand = seeded(`aside ${text}`);
  const lines = wrap(text, chars);
  k.words.push({ x: 0, y: 0, lines, c: `wo${PEN[hue]}` });
  if (fence) {
    // Two rails, and a post across them every few steps. A post stands 11 over the middle of the rails,
    // so the fence starts far enough from the words to leave paper between them.
    const from: Pt = [0, fence[1] < 0 ? -type.lead - 18 : (lines.length - 1) * (type.lead + 1) + 24];
    const dx = fence[0] - from[0];
    const dy = fence[1] - from[1];
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const [ux, uy] = [dx / len, dy / len];
    const at = (along: number, side: number): Pt => [from[0] + ux * along - uy * side, from[1] + uy * along + ux * side];
    const posts = Math.max(2, Math.round(len / 26) + 1);
    let d = line(rand, at(-4, -4.5), at(len + 4, -4.5), CAREFUL) + line(rand, at(-4, 4.5), at(len + 4, 4.5), CAREFUL);
    for (let post = 0; post < posts; post++) d += line(rand, at((len * post) / (posts - 1), -11), at((len * post) / (posts - 1), 10), CAREFUL);
    k.marks.push({ d, c: `bl${PEN[hue]}` });
  } else if (to) {
    const from: Pt = to[0] < 0 ? [-8, -6] : [widest(lines, type.text + 2, 600) + 8, -6];
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const bend = { p0: from, c1: [from[0] + dx * 0.4 + (dy / len) * 10, from[1] + dy * 0.2] as Pt, c2: [from[0] + dx * 0.8, from[1] + dy * 0.8 - (dx / len) * 6] as Pt, p3: [to[0], to[1]] as Pt };
    k.marks.push({ d: shaft(rand, bend, CAREFUL) + head(rand, [to[0], to[1]], [dx / len, dy / len], 9, CAREFUL), c: `bl${PEN[hue]}` });
  }
  return done(k, [0, -type.lead, widest(lines, type.text + 2, 600), lines.length * (type.lead + 1)]);
}
