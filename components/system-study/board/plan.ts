// From the description of a board (types.ts) to what is drawn: where every part stands, and how an
// arrow gets from one part to another. Nothing in this file knows a project.

import { widest, widthOf } from "./measure";
import { asideArt, PARTS, TYPE_MINI, TYPE_TALL, TYPE_WIDE, wrap, type Art, type Type } from "./parts";
import { CAREFUL } from "./parts/kit";
import { dash, pointOn, seeded, wayOn, type Cubic, type Pt } from "./rough";
import type { Arrangement, BoardData, BoardHop, BoardJourney, Hue, LaneSpec, Port, Side } from "./types";

export type Kind = "wide" | "tall" | "mini";

export interface Thing {
  id: string;
  x: number;
  y: number;
  art: Art;
}

/** One of the two paths between two parts. `from` is counted from the first part's place, `to` from the second's. */
export interface Track {
  from: Pt;
  to: Pt;
  /** How far the path bends away from the straight line, to its left when it is positive. */
  bow: number;
  /** How many letters fit in one line of its words. */
  chars: number;
  /** The words stand this much away from where they would stand by themselves. */
  nudge?: Pt;
  /** A stamp stands here, counted from the path's number, and not under the words. */
  stamp?: Pt;
}

export interface Lane {
  ends: [string, string];
  /** The first hop of a journey takes the first track, the second one the other. */
  tracks: [Track, Track];
}

export interface PlanThread {
  ends: [string, string];
  from: Pt;
  to: Pt;
  pull: [Pt, Pt];
  /** The pen: " g" for green. */
  pen: string;
  lines: string[];
  note: Pt;
  music: boolean;
}

/** A frame behind some parts: its dashed line, and its words where they break the upper edge. */
export interface PlanFrame {
  d: string;
  pen: string;
  x: number;
  y: number;
  text: string;
}

export interface Plan {
  kind: Kind;
  w: number;
  h: number;
  type: Type;
  things: Thing[];
  asides: Thing[];
  frames: PlanFrame[];
  lanes: Record<string, Lane>;
  /** The lanes that are always drawn thin: who talks to whom at all. */
  links: string[];
  threads: PlanThread[];
  words: NonNullable<Arrangement["words"]>;
}

export type Places = Record<string, Pt>;

const PEN: Record<Hue, string> = { ink: "", red: " r", blue: " b", green: " g", yellow: " y", violet: " v", rose: " p" };
const pairOf = (a: string, b: string) => [a, b].sort().join("+");
const EDGE = 8;

// Where a lane touches a part, counted from the part's place. `shift` moves the point along the side.
function portAt(art: Art, port: Port, shift: number, normal: Pt): Pt {
  if (!("side" in port)) return [port.x + normal[0] * shift, port.y + normal[1] * shift];
  const [x, y, w, h] = art.box;
  const upright = port.side === "left" || port.side === "right";
  const along = shift * ((upright ? normal[1] : normal[0]) >= 0 ? 1 : -1);
  if (!art.round) {
    if (port.side === "left") return [x - EDGE, y + h * port.at + along];
    if (port.side === "right") return [x + w + EDGE, y + h * port.at + along];
    if (port.side === "top") return [x + w * port.at + along, y - EDGE];
    return [x + w * port.at + along, y + h + EDGE];
  }
  // A round body: the point lies on the ellipse.
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (upright) {
    const py = y + h * port.at + along;
    const t = Math.min(0.94, Math.max(-0.94, (py - cy) / (h / 2)));
    const reach = (w / 2) * Math.sqrt(1 - t * t) + EDGE;
    return [port.side === "left" ? cx - reach : cx + reach, py];
  }
  const px = x + w * port.at + along;
  const t = Math.min(0.94, Math.max(-0.94, (px - cx) / (w / 2)));
  const reach = (h / 2) * Math.sqrt(1 - t * t) + EDGE;
  return [px, port.side === "top" ? cy - reach : cy + reach];
}

const OPPOSITE: Record<Side, Side> = { left: "right", right: "left", top: "bottom", bottom: "top" };

// The two tracks of a lane, from its description. Without ports the lane takes the two sides that face each other.
function laneOf(spec: LaneSpec, a: Thing, b: Thing): Lane {
  const middle = (thing: Thing): Pt => [thing.x + thing.art.box[0] + thing.art.box[2] / 2, thing.y + thing.art.box[1] + thing.art.box[3] / 2];
  const [ax, ay] = middle(a);
  const [bx, by] = middle(b);
  const flat = Math.abs(bx - ax) * a.art.box[3] >= Math.abs(by - ay) * a.art.box[2];
  const facing: Side = flat ? (bx >= ax ? "right" : "left") : by >= ay ? "bottom" : "top";
  const from: Port = spec.from ?? { side: facing, at: 0.5 };
  const to: Port = spec.to ?? { side: "side" in from ? OPPOSITE[from.side] : OPPOSITE[facing], at: 0.5 };

  const pa = portAt(a.art, from, 0, [0, 0]);
  const pb = portAt(b.art, to, 0, [0, 0]);
  const dx = b.x + pb[0] - (a.x + pa[0]);
  const dy = b.y + pb[1] - (a.y + pa[1]);
  const length = Math.sqrt(dx * dx + dy * dy) || 1;
  const normal: Pt = [dy / length, -dx / length];
  const bow = spec.bow ?? 20;
  const turn = bow < 0 ? -1 : 1;
  const [gapA, gapB] = typeof spec.gap === "number" ? [spec.gap, spec.gap] : (spec.gap ?? [44, 44]);
  const [charsA, charsB] = typeof spec.chars === "number" ? [spec.chars, spec.chars] : (spec.chars ?? [16, 16]);
  const track = (side: 1 | -1, chars: number, nudge: readonly [number, number] | null | undefined, stamp: readonly [number, number] | null | undefined): Track => ({
    from: portAt(a.art, from, (side * turn * gapA) / 2, normal),
    to: portAt(b.art, to, (side * turn * gapB) / 2, normal),
    bow: side * turn * Math.abs(bow),
    chars,
    nudge: nudge ?? undefined,
    stamp: stamp ? [stamp[0], stamp[1]] : undefined,
  });
  return { ends: [spec.ends[0], spec.ends[1]], tracks: [track(1, charsA, spec.nudge?.[0], spec.stamp?.[0]), track(-1, charsB, spec.nudge?.[1], spec.stamp?.[1])] };
}

/** One arrangement of a board, ready to draw. A board without a tall arrangement gets its wide one. */
export function arrange(board: BoardData, kind: Kind): Plan {
  const spec: Arrangement = (kind === "mini" ? board.mini : kind === "tall" ? board.tall : undefined) ?? board.wide;
  const real: Kind = spec === board.wide ? "wide" : kind;
  const type = real === "wide" ? TYPE_WIDE : real === "tall" ? TYPE_TALL : TYPE_MINI;

  const things: Thing[] = [];
  for (const place of spec.places) {
    const node = board.nodes.find((each) => each.id === place.id);
    if (!node) continue;
    const shown = place.logos === false ? { ...node, logos: undefined, icon: undefined } : node;
    things.push({ id: place.id, x: place.x, y: place.y, art: PARTS[node.part](shown, real === "mini" ? { bare: true, ...place } : place, type) });
  }
  const thing = (id: string) => things.find((each) => each.id === id);

  const lanes: Record<string, Lane> = {};
  const links: string[] = [];
  for (const lane of spec.lanes) {
    const a = thing(lane.ends[0]);
    const b = thing(lane.ends[1]);
    if (!a || !b) continue;
    const key = pairOf(lane.ends[0], lane.ends[1]) + (lane.via ? `:${lane.via}` : "");
    lanes[key] = laneOf(lane, a, b);
    if (!lane.via && lane.link !== false) links.push(key);
  }

  const threads: PlanThread[] = (spec.threads ?? [])
    .filter((each) => thing(each.ends[0]) && thing(each.ends[1]))
    .map((each) => ({
      ends: [each.ends[0], each.ends[1]],
      from: each.from,
      to: each.to,
      pull: each.pull,
      pen: PEN[each.hue ?? "green"],
      lines: each.says && real !== "mini" ? wrap(each.says, each.chars ?? 60) : [],
      note: each.note ?? [0, 30],
      music: each.music ?? false,
    }));

  // A journey may use two parts that have no lane of their own: it gets the straight one.
  for (const journey of board.journeys) {
    for (const hop of journey.hops) {
      const pair = pairOf(hop.from, hop.to);
      if (lanes[pair] || threads.some((each) => pairOf(each.ends[0], each.ends[1]) === pair)) continue;
      const a = thing(hop.from);
      const b = thing(hop.to);
      if (a && b) lanes[pair] = laneOf({ ends: [hop.from, hop.to] }, a, b);
    }
  }

  const asides: Thing[] = (spec.asides ?? []).map((each, at) => ({ id: `aside-${at}`, x: each.x, y: each.y, art: asideArt(each.text, each.chars ?? 24, each.hue ?? "rose", type, each.to, each.fence) }));

  const frames: PlanFrame[] = (spec.frames ?? []).map((each) => {
    const rand = seeded(`frame ${each.text} ${each.w} ${each.h}`);
    const { x, y, w, h } = each;
    // The words stand on the upper edge at its left end, and the line stops for them.
    const from = Math.min(30, w * 0.08);
    const words = real === "mini" ? "" : each.text;
    const until = words ? Math.min(w - 8, from + widthOf(words, type.text, 600) + 18) : from - 10;
    const d =
      dash(rand, [x, y], [x + from - 10, y], CAREFUL) +
      dash(rand, [x + until, y], [x + w, y], CAREFUL) +
      dash(rand, [x + w, y], [x + w, y + h], CAREFUL) +
      dash(rand, [x + w, y + h], [x, y + h], CAREFUL) +
      dash(rand, [x, y + h], [x, y], CAREFUL);
    return { d, pen: PEN[each.hue ?? "ink"], x: x + from, y: y + type.text * 0.34, text: words };
  });

  return { kind: real, w: spec.w, h: spec.h, type, things, asides, frames, lanes, links, threads, words: spec.words ?? (real === "mini" ? "none" : "says") };
}

/** Where each thing stands, after the reader has moved some of them. */
export function placesOf(plan: Plan, moved: Partial<Record<string, Pt>>): Places {
  const out: Places = {};
  for (const thing of plan.things) {
    const by = moved[thing.id];
    out[thing.id] = [thing.x + (by?.[0] ?? 0), thing.y + (by?.[1] ?? 0)];
  }
  return out;
}

/** The lane a hop travels in. */
export function laneKey(plan: Plan, hop: BoardHop): string {
  const pair = pairOf(hop.from, hop.to);
  return hop.via && plan.lanes[`${pair}:${hop.via}`] ? `${pair}:${hop.via}` : pair;
}

// The curve of one track, from the lane's first part to its second.
function trackCurve(lane: Lane, track: Track, places: Places): { cubic: Cubic; out: Pt } {
  const a = places[lane.ends[0]];
  const b = places[lane.ends[1]];
  const p0: Pt = [a[0] + track.from[0], a[1] + track.from[1]];
  const p3: Pt = [b[0] + track.to[0], b[1] + track.to[1]];
  const dx = p3[0] - p0[0];
  const dy = p3[1] - p0[1];
  const length = Math.sqrt(dx * dx + dy * dy) || 1;
  const nx = dy / length;
  const ny = -dx / length;
  const c1: Pt = [p0[0] + dx * 0.3 + nx * track.bow * 1.34, p0[1] + dy * 0.3 + ny * track.bow * 1.34];
  const c2: Pt = [p0[0] + dx * 0.7 + nx * track.bow * 1.34, p0[1] + dy * 0.7 + ny * track.bow * 1.34];
  const side = track.bow < 0 ? -1 : 1;
  return { cubic: { p0, c1, c2, p3 }, out: [nx * side, ny * side] };
}

/** The thin line between two parts that talk to each other: straight, between the two tracks. */
export function linkCurve(plan: Plan, key: string, places: Places): Cubic {
  const lane = plan.lanes[key];
  const [one, two] = lane.tracks;
  const middle: Track = {
    from: [(one.from[0] + two.from[0]) / 2, (one.from[1] + two.from[1]) / 2],
    to: [(one.to[0] + two.to[0]) / 2, (one.to[1] + two.to[1]) / 2],
    bow: 0,
    chars: 0,
  };
  return trackCurve(lane, middle, places).cubic;
}

/** The dashed line of a thread: from its first part to its second, past the others. */
export function threadCurve(thread: PlanThread, places: Places): Cubic {
  const a = places[thread.ends[0]];
  const b = places[thread.ends[1]];
  const p0: Pt = [a[0] + thread.from[0], a[1] + thread.from[1]];
  const p3: Pt = [b[0] + thread.to[0], b[1] + thread.to[1]];
  return { p0, c1: [p0[0] + thread.pull[0][0], p0[1] + thread.pull[0][1]], c2: [p3[0] + thread.pull[1][0], p3[1] + thread.pull[1][1]], p3 };
}

export interface HopShape {
  cubic: Cubic;
  /** The hop runs on this thread: it is drawn as the dashed line. */
  thread?: number;
  /** Where the hop's number stands. */
  badge: Pt;
  label: { x: number; y: number; lines: string[]; a?: "middle" | "end"; stamp?: Pt; /** The stamp has a place of its own, away from the words. */ free?: boolean };
}

/** Everything that is needed to draw one hop of a journey: its curve, its number and its words. */
export function hopShape(plan: Plan, places: Places, journey: BoardJourney, index: number): HopShape {
  const hop = journey.hops[index];
  const lead = plan.type.lead + 1;
  const pair = pairOf(hop.from, hop.to);

  const thread = plan.threads.findIndex((each) => pairOf(each.ends[0], each.ends[1]) === pair);
  const key = laneKey(plan, hop);
  const lane = plan.lanes[key];
  if (thread >= 0 || !lane) {
    const none: Pt = [0, 0];
    const cubic = thread >= 0 ? threadCurve(plan.threads[thread], places) : { p0: none, c1: none, c2: none, p3: none };
    const badge = pointOn(cubic, 0.26);
    return { cubic, thread: thread >= 0 ? thread : undefined, badge, label: { x: badge[0], y: badge[1], lines: [] } };
  }

  const before = journey.hops.slice(0, index).filter((each) => laneKey(plan, each) === key).length;
  const track = lane.tracks[before % 2];
  const forward = trackCurve(lane, track, places);
  const back = hop.from !== lane.ends[0];
  const cubic: Cubic = back ? { p0: forward.cubic.p3, c1: forward.cubic.c2, c2: forward.cubic.c1, p3: forward.cubic.p0 } : forward.cubic;
  const apex = pointOn(cubic, 0.5);
  const [ox, oy] = forward.out;
  const said = plan.words === "says" ? hop.says : plan.words === "carries" ? hop.carries : "";
  if (!said) return { cubic, badge: apex, label: { x: apex[0], y: apex[1], lines: [] } };
  const lines = wrap(said, track.chars);
  // A stamp stands under the words, or at a place of its own: then the words need no room for it.
  const free: Pt | undefined = hop.stamp && track.stamp ? [apex[0] + track.stamp[0], apex[1] + track.stamp[1]] : undefined;
  const under = hop.stamp && !free;
  const count = lines.length + (under ? 1 : 0);
  const [mx, my] = track.nudge ?? [0, 0];
  const first = (middle: number) => middle - ((count - 1) * lead) / 2 + plan.type.text * 0.34;

  if (Math.abs(oy) > 0.94) {
    // The line lies flat: the words stand over it, or under it.
    const top = (oy < 0 ? apex[1] - 21 - (count - 1) * lead : apex[1] + 22 + plan.type.text * 0.72) + my;
    const x = apex[0] + mx;
    return { cubic, badge: apex, label: { x, y: top, lines, a: "middle", stamp: free ?? (under ? [x, top + lines.length * lead - 5] : undefined), free: !!free } };
  }
  if (Math.abs(ox) > 0.94) {
    // The line stands upright: the words stand beside it.
    const x = apex[0] + ox * 22 + mx;
    const top = first(apex[1]) - (under ? 7 : 0) + my;
    return { cubic, badge: apex, label: { x, y: top, lines, a: ox < 0 ? "end" : undefined, stamp: free ?? (under ? [x, top + lines.length * lead - 5] : undefined), free: !!free } };
  }
  // The line climbs or falls: the words are a block that keeps its nearest corner away from the line.
  const wide = widest(lines, plan.type.text + 1, 600);
  const tall = count * lead;
  const away = 13 + (Math.abs(ox) * wide) / 2 + (Math.abs(oy) * tall) / 2;
  const x = apex[0] + ox * away + mx;
  const top = first(apex[1] + oy * away) + my;
  return { cubic, badge: apex, label: { x, y: top, lines, a: "middle", stamp: free ?? (under ? [x, top + lines.length * lead - 5] : undefined), free: !!free } };
}

/** Which way a hop arrives at its end. */
export const arrives = (cubic: Cubic): Pt => wayOn(cubic, 1);
