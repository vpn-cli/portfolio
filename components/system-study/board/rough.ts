// The hand that draws the board. Every shape comes back as the `d` of an SVG path: a line that
// wobbles a little, drawn twice, as a pen goes over a line again.
//
// It is seeded: the same seed gives the same drawing on the server and in the browser, so the page
// hydrates without a difference. For that reason there is no Math.random here, no Math.sin and no
// Math.cos (their last digit may differ between engines), and every number is written with one decimal.

export type Pt = readonly [number, number];
export type Rand = () => number;

const PI = 3.141592653589793;
const HALF_PI = PI / 2;
export const TAU = PI * 2;

/** Numbers between 0 and 1 that follow from the seed alone. */
export function seeded(seed: string): Rand {
  let hash = 2166136261;
  for (let at = 0; at < seed.length; at++) {
    hash ^= seed.charCodeAt(at);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A sine made of plus and times only, so every engine gives the same digits. */
export function sin(angle: number): number {
  let x = angle - TAU * Math.floor((angle + PI) / TAU);
  if (x > HALF_PI) x = PI - x;
  else if (x < -HALF_PI) x = -PI - x;
  const q = x * x;
  return x * (1 - (q / 6) * (1 - (q / 20) * (1 - (q / 42) * (1 - (q / 72) * (1 - (q / 110) * (1 - q / 156))))));
}

export const cos = (angle: number) => sin(angle + HALF_PI);

const num = (value: number) => String(Math.round(value * 10) / 10);
const at = (x: number, y: number) => `${num(x)} ${num(y)}`;
const wob = (rand: Rand, amount: number) => (rand() * 2 - 1) * amount;

export interface Hand {
  /** How unsure the pen is. 1 is a relaxed hand, 0.5 a careful one. */
  rough?: number;
  /** How much a long line may bend. */
  bow?: number;
  /** The pen goes over every stroke once, not twice: for very small pictures. */
  once?: boolean;
}

// One pass of the pen from a to b. The second pass (`again`) misses its ends by half as much.
function pass(rand: Rand, x1: number, y1: number, x2: number, y2: number, hand: Hand, again: boolean, lift = true): string {
  const rough = hand.rough ?? 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const calm = length < 200 ? 1 : length > 500 ? 0.4 : -0.0016668 * length + 1.233334;
  let miss = 1.5;
  if (miss * 10 > length) miss = length / 10;
  if (again) miss /= 2;
  const o = miss * rough * calm;
  const split = 0.2 + rand() * 0.2;
  const bend = (hand.bow ?? 1) * 2 * rough * calm;
  const mx = wob(rand, (bend * dy) / 200);
  const my = wob(rand, (bend * -dx) / 200);
  const start = lift ? `M${at(x1 + wob(rand, o), y1 + wob(rand, o))}` : "";
  return (
    start +
    `C${at(mx + x1 + dx * split + wob(rand, o), my + y1 + dy * split + wob(rand, o))} ` +
    `${at(mx + x1 + 2 * dx * split + wob(rand, o), my + y1 + 2 * dy * split + wob(rand, o))} ` +
    at(x2 + wob(rand, o), y2 + wob(rand, o))
  );
}

/** A straight line, drawn twice. */
export function line(rand: Rand, a: Pt, b: Pt, hand: Hand = {}): string {
  if (hand.once) return pass(rand, a[0], a[1], b[0], b[1], hand, true);
  return pass(rand, a[0], a[1], b[0], b[1], hand, false) + pass(rand, a[0], a[1], b[0], b[1], hand, true);
}

/** A straight line, drawn once: for small things and for fills. */
export function dash(rand: Rand, a: Pt, b: Pt, hand: Hand = {}): string {
  return pass(rand, a[0], a[1], b[0], b[1], hand, true);
}

/** Lines from point to point, each drawn twice. */
export function path(rand: Rand, points: Pt[], hand: Hand = {}, closed = false): string {
  let d = "";
  const last = closed ? points.length : points.length - 1;
  for (let i = 0; i < last; i++) d += line(rand, points[i], points[(i + 1) % points.length], hand);
  return d;
}

// A smooth curve through the points, as it is: no wobble.
function through(points: Pt[], lift = true): string {
  const n = points.length;
  if (n < 2) return "";
  const get = (i: number) => points[Math.min(n - 1, Math.max(0, i))];
  let d = lift ? `M${at(points[0][0], points[0][1])}` : "";
  for (let i = 0; i < n - 1; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    d +=
      `C${at(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)} ` +
      `${at(p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)} ` +
      at(p2[0], p2[1]);
  }
  return d;
}

/** A smooth curve through the points, drawn twice. */
export function curve(rand: Rand, points: Pt[], hand: Hand = {}): string {
  const rough = hand.rough ?? 1;
  const shake = (amount: number) => points.map(([x, y]): Pt => [x + wob(rand, amount), y + wob(rand, amount)]);
  if (hand.once) return through(shake(0.9 * rough));
  return through(shake(1.3 * rough)) + through(shake(0.7 * rough));
}

// The points of one turn of the pen around an ellipse, or of a part of it.
function turn(rand: Rand, cx: number, cy: number, rx: number, ry: number, rough: number, from: number, sweep: number, over: number): Pt[] {
  const steps = Math.max(5, Math.ceil((Math.abs(sweep) / TAU) * 11));
  const out: Pt[] = [];
  const give = Math.min(1.4, Math.max(0.5, (rx + ry) / 60)) * rough;
  const total = sweep + over * (sweep < 0 ? -1 : 1);
  const count = Math.ceil((steps * Math.abs(total)) / Math.abs(sweep));
  for (let i = 0; i <= count; i++) {
    const angle = from + (total * i) / count;
    out.push([cx + (rx + wob(rand, give)) * cos(angle), cy + (ry + wob(rand, give)) * sin(angle)]);
  }
  return out;
}

/** An ellipse, drawn twice. The pen starts somewhere and goes a little past its start. */
export function ellipse(rand: Rand, cx: number, cy: number, rx: number, ry: number, hand: Hand = {}): string {
  const rough = hand.rough ?? 1;
  const start = rand() * TAU;
  if (hand.once) return through(turn(rand, cx, cy, rx, ry, rough * 0.8, start, TAU, 0.28));
  return through(turn(rand, cx, cy, rx, ry, rough, start, TAU, 0.32)) + through(turn(rand, cx, cy, rx, ry, rough * 0.7, start + 0.2, TAU, 0.2));
}

/** A part of an ellipse from one angle to another, drawn twice. Angles run clockwise from the right. */
export function arc(rand: Rand, cx: number, cy: number, rx: number, ry: number, from: number, to: number, hand: Hand = {}): string {
  const rough = hand.rough ?? 1;
  if (hand.once) return through(turn(rand, cx, cy, rx, ry, rough * 0.8, from, to - from, 0));
  return through(turn(rand, cx, cy, rx, ry, rough, from, to - from, 0)) + through(turn(rand, cx, cy, rx, ry, rough * 0.6, from, to - from, 0));
}

// One pass around a box with round corners.
function around(rand: Rand, x: number, y: number, w: number, h: number, r: number, hand: Hand, again: boolean): string {
  const rough = (hand.rough ?? 1) * (again ? 0.6 : 1);
  const k = (amount: number) => wob(rand, amount * rough);
  const corners: [Pt, Pt, Pt][] = [
    [[x + w - r, y], [x + w, y], [x + w, y + r]],
    [[x + w, y + h - r], [x + w, y + h], [x + w - r, y + h]],
    [[x + r, y + h], [x, y + h], [x, y + h - r]],
    [[x, y + r], [x, y], [x + r, y]],
  ];
  const sx = x + r + k(1.2);
  const sy = y + k(1.2);
  let d = `M${at(sx, sy)}`;
  let px = sx;
  let py = sy;
  for (const [enter, corner, leave] of corners) {
    const ex = enter[0] + k(1);
    const ey = enter[1] + k(1);
    d += pass(rand, px, py, ex, ey, { rough, bow: hand.bow }, true, false);
    px = leave[0] + k(1);
    py = leave[1] + k(1);
    d += `Q${at(corner[0] + k(1.2), corner[1] + k(1.2))} ${at(px, py)}`;
  }
  // The pen does not land exactly where it started.
  return d + `L${at(sx + 3 + k(1.5), sy + k(1))}`;
}

/** A box with round corners, drawn twice. */
export function box(rand: Rand, x: number, y: number, w: number, h: number, radius = 10, hand: Hand = {}): string {
  const r = Math.min(radius, w / 2, h / 2);
  if (r < 1) {
    const corners: Pt[] = [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ];
    return path(rand, corners, hand, true);
  }
  if (hand.once) return around(rand, x, y, w, h, r, hand, true);
  return around(rand, x, y, w, h, r, hand, false) + around(rand, x, y, w, h, r, hand, true);
}

/** The outline of a box with round corners as points: for a fill. */
export function boxPoints(x: number, y: number, w: number, h: number, radius = 10): Pt[] {
  const r = Math.min(radius, w / 2, h / 2);
  const c = r * 0.29;
  return [
    [x + r, y],
    [x + w - r, y],
    [x + w - c, y + c],
    [x + w, y + r],
    [x + w, y + h - r],
    [x + w - c, y + h - c],
    [x + w - r, y + h],
    [x + r, y + h],
    [x + c, y + h - c],
    [x, y + h - r],
    [x, y + r],
    [x + c, y + c],
  ];
}

/** An ellipse as points: for a fill. */
export function ellipsePoints(cx: number, cy: number, rx: number, ry: number, from = 0, to = TAU, steps = 20): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const angle = from + ((to - from) * i) / steps;
    out.push([cx + rx * cos(angle), cy + ry * sin(angle)]);
  }
  return out;
}

export interface Cubic {
  p0: Pt;
  c1: Pt;
  c2: Pt;
  p3: Pt;
}

/** The point `t` of the way along a curve. */
export function pointOn({ p0, c1, c2, p3 }: Cubic, t: number): Pt {
  const u = 1 - t;
  const f = (k: 0 | 1) => u * u * u * p0[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * p3[k];
  return [f(0), f(1)];
}

/** Which way a curve goes at `t`: a vector of length 1. */
export function wayOn({ p0, c1, c2, p3 }: Cubic, t: number): Pt {
  const u = 1 - t;
  const f = (k: 0 | 1) => 3 * u * u * (c1[k] - p0[k]) + 6 * u * t * (c2[k] - c1[k]) + 3 * t * t * (p3[k] - c2[k]);
  const dx = f(0);
  const dy = f(1);
  const length = Math.sqrt(dx * dx + dy * dy) || 1;
  return [dx / length, dy / length];
}

/** A cloud: round bumps around an ellipse. Its outline drawn twice, and the same outline as points. */
export function cloud(rand: Rand, cx: number, cy: number, rx: number, ry: number, bumps = 9, hand: Hand = {}): { d: string; points: Pt[] } {
  const rough = hand.rough ?? 1;
  const first = rand() * TAU;
  const angles: number[] = [];
  for (let i = 0; i < bumps; i++) angles.push(first + (TAU * (i + wob(rand, 0.16))) / bumps);
  const lift = 0.56 + rand() * 0.06;

  const lobes = (shake: number): Cubic[] => {
    const base = angles.map((angle): { p: Pt; out: Pt } => {
      const ox = cos(angle);
      const oy = sin(angle);
      return { p: [cx + rx * 0.84 * ox + wob(rand, shake), cy + ry * 0.8 * oy + wob(rand, shake)], out: [ox, oy] };
    });
    return base.map((a, i) => {
      const b = base[(i + 1) % bumps];
      const dx = b.p[0] - a.p[0];
      const dy = b.p[1] - a.p[1];
      const reach = Math.sqrt(dx * dx + dy * dy) * lift;
      return {
        p0: a.p,
        c1: [a.p[0] + a.out[0] * reach + wob(rand, shake), a.p[1] + a.out[1] * reach + wob(rand, shake)],
        c2: [b.p[0] + b.out[0] * reach + wob(rand, shake), b.p[1] + b.out[1] * reach + wob(rand, shake)],
        p3: b.p,
      };
    });
  };

  const write = (parts: Cubic[]) =>
    parts.map((part, i) => `${i === 0 ? `M${at(part.p0[0], part.p0[1])}` : ""}C${at(part.c1[0], part.c1[1])} ${at(part.c2[0], part.c2[1])} ${at(part.p3[0], part.p3[1])}`).join("");

  const one = lobes(1.1 * rough);
  const two = lobes(0.7 * rough);
  const points: Pt[] = [];
  for (const part of one) for (const t of [0, 0.25, 0.5, 0.75]) points.push(pointOn(part, t));
  return { d: write(one) + write(two), points };
}

/**
 * A fill as Excalidraw draws it: lines at an angle, one beside the other, each drawn once.
 * `gap` is the space between two lines, `angle` their slope in degrees (negative climbs to the right).
 */
export function hatch(rand: Rand, points: Pt[], gap = 7, angle = -41, hand: Hand = {}): string {
  const rough = hand.rough ?? 1;
  const turnBy = (angle * PI) / 180;
  const c = cos(turnBy);
  const s = sin(turnBy);
  const turned = points.map(([x, y]): Pt => [x * c + y * s, -x * s + y * c]);
  let low = Infinity;
  let high = -Infinity;
  for (const [, y] of turned) {
    if (y < low) low = y;
    if (y > high) high = y;
  }
  let d = "";
  for (let y = low + gap * (0.35 + rand() * 0.3); y < high; y += gap) {
    const cuts: number[] = [];
    for (let i = 0; i < turned.length; i++) {
      const a = turned[i];
      const b = turned[(i + 1) % turned.length];
      if ((a[1] <= y) === (b[1] <= y)) continue;
      cuts.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
    }
    cuts.sort((m, n) => m - n);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const x1 = cuts[i] + wob(rand, 0.9 * rough);
      const x2 = cuts[i + 1] + wob(rand, 0.9 * rough);
      if (x2 - x1 < 2) continue;
      const y1 = y + wob(rand, 0.7 * rough);
      const y2 = y + wob(rand, 0.7 * rough);
      const xm = (x1 + x2) / 2;
      const ym = (y1 + y2) / 2 + wob(rand, Math.min(1.6, (x2 - x1) / 40) * rough);
      d += `M${at(x1 * c - y1 * s, x1 * s + y1 * c)}Q${at(xm * c - ym * s, xm * s + ym * c)} ${at(x2 * c - y2 * s, x2 * s + y2 * c)}`;
    }
  }
  return d;
}

/** A curved line, drawn twice: the shaft of an arrow. */
export function shaft(rand: Rand, { p0, c1, c2, p3 }: Cubic, hand: Hand = {}): string {
  const rough = hand.rough ?? 1;
  const one = (give: number, ends: number) =>
    `M${at(p0[0] + wob(rand, ends), p0[1] + wob(rand, ends))}` +
    `C${at(c1[0] + wob(rand, give), c1[1] + wob(rand, give))} ${at(c2[0] + wob(rand, give), c2[1] + wob(rand, give))} ${at(p3[0] + wob(rand, ends * 0.5), p3[1] + wob(rand, ends * 0.5))}`;
  return one(3.2 * rough, 1.2 * rough) + one(1.8 * rough, 0.7 * rough);
}

const HEAD_COS = 0.9063;
const HEAD_SIN = 0.4226;

/** The open head of an arrow at `tip`, for a line that arrives in the direction `way`. */
export function head(rand: Rand, tip: Pt, way: Pt, size = 13, hand: Hand = {}): string {
  const bx = -way[0] * size;
  const by = -way[1] * size;
  const left: Pt = [tip[0] + bx * HEAD_COS - by * HEAD_SIN, tip[1] + bx * HEAD_SIN + by * HEAD_COS];
  const right: Pt = [tip[0] + bx * HEAD_COS + by * HEAD_SIN, tip[1] - bx * HEAD_SIN + by * HEAD_COS];
  const careful = { rough: (hand.rough ?? 1) * 0.7, bow: 0.4 };
  return line(rand, left, tip, careful) + line(rand, right, tip, careful);
}

/** A curve as a row of short strokes: a dashed line, each dash drawn once. Returned in `groups` parts, in order. */
export function dashes(rand: Rand, cubic: Cubic, on = 11, off = 9, groups = 1, hand: Hand = {}): string[] {
  const rough = hand.rough ?? 1;
  const steps = 90;
  const samples: Pt[] = [];
  const lengths: number[] = [0];
  for (let i = 0; i <= steps; i++) {
    samples.push(pointOn(cubic, i / steps));
    if (i > 0) {
      const dx = samples[i][0] - samples[i - 1][0];
      const dy = samples[i][1] - samples[i - 1][1];
      lengths.push(lengths[i - 1] + Math.sqrt(dx * dx + dy * dy));
    }
  }
  const total = lengths[steps];
  const where = (distance: number): Pt => {
    let i = 1;
    while (i < steps && lengths[i] < distance) i++;
    const span = lengths[i] - lengths[i - 1] || 1;
    const t = (distance - lengths[i - 1]) / span;
    return [samples[i - 1][0] + (samples[i][0] - samples[i - 1][0]) * t, samples[i - 1][1] + (samples[i][1] - samples[i - 1][1]) * t];
  };
  const out: string[] = Array.from({ length: groups }, () => "");
  for (let start = 0; start + on * 0.6 < total; start += on + off) {
    const a = where(start);
    const b = where(Math.min(total, start + on + wob(rand, 1.5 * rough)));
    const group = Math.min(groups - 1, Math.floor((start / total) * groups));
    out[group] += `M${at(a[0] + wob(rand, 0.8 * rough), a[1] + wob(rand, 0.8 * rough))}L${at(b[0] + wob(rand, 0.8 * rough), b[1] + wob(rand, 0.8 * rough))}`;
  }
  return out;
}

/** A small note of music at a place: a head, a stem and a flag. */
export function note(rand: Rand, x: number, y: number, size = 1, hand: Hand = {}): string {
  const careful = { rough: (hand.rough ?? 1) * 0.6, bow: 0.5 };
  const headD = through(turn(rand, x, y, 4.6 * size, 3.5 * size, 0.5, rand() * TAU, TAU, 0.5));
  const top: Pt = [x + 4.4 * size, y - 17 * size];
  return headD + line(rand, [x + 4.4 * size, y - 0.5 * size], top, careful) + dash(rand, top, [x + 11 * size, y - 11 * size], careful);
}
