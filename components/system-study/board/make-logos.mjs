// Draws the logos of the board with the board's own pen, and writes them to logos.ts.
//
//   node components/system-study/board/make-logos.mjs
//
// It reads the shapes from the package simple-icons (CC0), walks along each outline, keeps the
// corners, lets the pen wobble a little, and writes only the finished paths. The page never loads
// the package. To add a logo: add a line to WANT, run the script, commit logos.ts.

import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const icons = require("simple-icons");

// The name on the board: the name in simple-icons.
const WANT = {
  next: "siNextdotjs",
  react: "siReact",
  vercel: "siVercel",
  redis: "siRedis",
  upstash: "siUpstash",
  postgres: "siPostgresql",
  neon: "siNeon",
  drizzle: "siDrizzle",
  spotify: "siSpotify",
  tanstack: "siTanstack",
  typescript: "siTypescript",
  javascript: "siJavascript",
  node: "siNodedotjs",
  express: "siExpress",
  kafka: "siApachekafka",
  docker: "siDocker",
  supabase: "siSupabase",
  vite: "siVite",
  zod: "siZod",
  gemini: "siGooglegemini",
  clerk: "siClerk",
  sentry: "siSentry",
  tailwind: "siTailwindcss",
  k6: "siK6",
  jwt: "siJsonwebtokens",
  github: "siGithub",
  actions: "siGithubactions",
  npm: "siNpm",
  socketio: "siSocketdotio",
  mongodb: "siMongodb",
  cloudflare: "siCloudflare",
  render: "siRender",
  railway: "siRailway",
  nginx: "siNginx",
};

// ---- a small seeded random number, the same every time the script runs ----
function seeded(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- reading a path ----
function read(d) {
  let i = 0;
  const number = /[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/iy;
  const skip = () => {
    while (i < d.length && " ,\n\t\r".includes(d[i])) i++;
  };
  const num = () => {
    skip();
    number.lastIndex = i;
    const found = number.exec(d);
    if (!found) throw new Error(`no number at ${i}: ${d.slice(i, i + 12)}`);
    i += found[0].length;
    return Number(found[0]);
  };
  const flag = () => {
    skip();
    const c = d[i++];
    if (c !== "0" && c !== "1") throw new Error(`no flag at ${i}`);
    return Number(c);
  };
  const out = [];
  let cmd = "";
  for (;;) {
    skip();
    if (i >= d.length) break;
    if (/[a-zA-Z]/.test(d[i])) cmd = d[i++];
    else if (cmd === "M") cmd = "L";
    else if (cmd === "m") cmd = "l";
    const low = cmd.toLowerCase();
    if (low === "z") out.push([cmd]);
    else if (low === "h" || low === "v") out.push([cmd, num()]);
    else if (low === "m" || low === "l" || low === "t") out.push([cmd, num(), num()]);
    else if (low === "s" || low === "q") out.push([cmd, num(), num(), num(), num()]);
    else if (low === "c") out.push([cmd, num(), num(), num(), num(), num(), num()]);
    else if (low === "a") out.push([cmd, num(), num(), num(), flag(), flag(), num(), num()]);
    else throw new Error(`unknown command ${cmd}`);
  }
  return out;
}

const STEP = 0.12;

function cubic(points, p0, c1, c2, p3) {
  const reach = Math.hypot(c1[0] - p0[0], c1[1] - p0[1]) + Math.hypot(c2[0] - c1[0], c2[1] - c1[1]) + Math.hypot(p3[0] - c2[0], p3[1] - c2[1]);
  const n = Math.max(2, Math.min(90, Math.ceil(reach / STEP)));
  for (let k = 1; k <= n; k++) {
    const t = k / n;
    const u = 1 - t;
    points.push([
      u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1],
    ]);
  }
}

// An arc as the SVG standard describes it: from its two ends to its middle, then along it.
function arcTo(points, p0, rx, ry, turn, large, sweep, p1) {
  if (rx === 0 || ry === 0) {
    points.push(p1);
    return;
  }
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const phi = (turn * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (p0[0] - p1[0]) / 2;
  const dy = (p0[1] - p1[1]) / 2;
  const x1 = cos * dx + sin * dy;
  const y1 = -sin * dx + cos * dy;
  const scale = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (scale > 1) {
    rx *= Math.sqrt(scale);
    ry *= Math.sqrt(scale);
  }
  const top = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const bottom = rx * rx * y1 * y1 + ry * ry * x1 * x1;
  const root = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, top / bottom));
  const cx1 = (root * rx * y1) / ry;
  const cy1 = (-root * ry * x1) / rx;
  const cx = cos * cx1 - sin * cy1 + (p0[0] + p1[0]) / 2;
  const cy = sin * cx1 + cos * cy1 + (p0[1] + p1[1]) / 2;
  const angle = (ux, uy, vx, vy) => {
    const dot = ux * vx + uy * vy;
    const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    const a = Math.acos(Math.max(-1, Math.min(1, dot / len)));
    return ux * vy - uy * vx < 0 ? -a : a;
  };
  const start = angle(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
  let sweepBy = angle((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
  if (!sweep && sweepBy > 0) sweepBy -= 2 * Math.PI;
  if (sweep && sweepBy < 0) sweepBy += 2 * Math.PI;
  const n = Math.max(2, Math.min(120, Math.ceil((Math.abs(sweepBy) * Math.max(rx, ry)) / STEP)));
  for (let k = 1; k <= n; k++) {
    const a = start + (sweepBy * k) / n;
    const x = rx * Math.cos(a);
    const y = ry * Math.sin(a);
    points.push(k === n ? p1 : [cos * x - sin * y + cx, sin * x + cos * y + cy]);
  }
}

// Straight lines are walked in small steps too, so that a long edge can bend a little.
function lineTo(points, corners, p0, p1) {
  corners.add(points.length - 1);
  points.push(p1);
  corners.add(points.length - 1);
  void p0;
}

/** The outlines of a path: each a list of points and the places where the outline has a corner. */
function outlines(d) {
  const shapes = [];
  let points = [];
  let corners = new Set();
  let at = [0, 0];
  let start = [0, 0];
  let last = null; // the last control point, for S and T
  let lastKind = "";
  const close = () => {
    if (points.length > 2) shapes.push({ points, corners });
    points = [];
    corners = new Set();
  };
  for (const [cmd, ...v] of read(d)) {
    const rel = cmd === cmd.toLowerCase();
    const low = cmd.toLowerCase();
    const to = (x, y) => (rel ? [at[0] + x, at[1] + y] : [x, y]);
    if (low === "m") {
      close();
      at = to(v[0], v[1]);
      start = at;
      points.push(at);
    } else if (low === "z") {
      if (Math.hypot(at[0] - start[0], at[1] - start[1]) > 0.02) lineTo(points, corners, at, start);
      at = start;
      close();
      points.push(at);
    } else if (low === "l") {
      const p = to(v[0], v[1]);
      lineTo(points, corners, at, p);
      at = p;
    } else if (low === "h") {
      const p = [rel ? at[0] + v[0] : v[0], at[1]];
      lineTo(points, corners, at, p);
      at = p;
    } else if (low === "v") {
      const p = [at[0], rel ? at[1] + v[0] : v[0]];
      lineTo(points, corners, at, p);
      at = p;
    } else if (low === "c" || low === "s") {
      let c1;
      let c2;
      let p;
      if (low === "c") {
        c1 = to(v[0], v[1]);
        c2 = to(v[2], v[3]);
        p = to(v[4], v[5]);
      } else {
        c1 = lastKind === "c" && last ? [2 * at[0] - last[0], 2 * at[1] - last[1]] : at;
        c2 = to(v[0], v[1]);
        p = to(v[2], v[3]);
      }
      cubic(points, at, c1, c2, p);
      last = c2;
      at = p;
    } else if (low === "q" || low === "t") {
      let c;
      let p;
      if (low === "q") {
        c = to(v[0], v[1]);
        p = to(v[2], v[3]);
      } else {
        c = lastKind === "q" && last ? [2 * at[0] - last[0], 2 * at[1] - last[1]] : at;
        p = to(v[0], v[1]);
      }
      cubic(points, at, [at[0] + ((c[0] - at[0]) * 2) / 3, at[1] + ((c[1] - at[1]) * 2) / 3], [p[0] + ((c[0] - p[0]) * 2) / 3, p[1] + ((c[1] - p[1]) * 2) / 3], p);
      last = c;
      at = p;
    } else if (low === "a") {
      const p = to(v[5], v[6]);
      arcTo(points, at, v[0], v[1], v[2], v[3], v[4], p);
      at = p;
    }
    lastKind = low === "s" ? "c" : low === "t" ? "q" : low;
  }
  close();
  return shapes;
}

// Where the outline turns sharply, it has a corner. A corner stays a corner; the rest is made round again.
function withCorners({ points: raw, corners: rawCorners }) {
  // A point that stands on the point before it says nothing about the direction: it is left out.
  let points = [];
  const corners = new Set();
  raw.forEach((p, i) => {
    const before = points[points.length - 1];
    if (!before || Math.hypot(p[0] - before[0], p[1] - before[1]) > 0.01) points.push(p);
    if (rawCorners.has(i)) corners.add(points.length - 1);
  });
  // The last point of a closed outline is its first one again.
  const first = points[0];
  const end = points[points.length - 1];
  if (points.length > 1 && Math.hypot(first[0] - end[0], first[1] - end[1]) < 0.02) {
    points = points.slice(0, -1);
    if (corners.has(points.length)) corners.add(0);
  }
  const n = points.length;
  const sharp = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    const a = points[(i - 1 + n) % n];
    const b = points[i];
    const c = points[(i + 1) % n];
    const turn = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])));
    // The end of a straight line is a corner only if the outline really turns there.
    if (turn > 0.5) sharp[i] = true;
    else if (corners.has(i) && turn > 0.3) sharp[i] = true;
  }
  return { points, sharp };
}

// Fewer points, with the same shape: the corners stay, a curve keeps a point where it bends most.
function fewer({ points, sharp }, tolerance) {
  const n = points.length;
  const keep = new Array(n).fill(false);
  let anchors = [];
  for (let i = 0; i < n; i++) if (sharp[i]) anchors.push(i);
  if (anchors.length < 2) {
    // A round outline: four anchors around it, the corner among them if there is one.
    const base = anchors[0] ?? 0;
    anchors = [0, 1, 2, 3].map((k) => (base + Math.floor((k * n) / 4)) % n).sort((a, b) => a - b);
  }
  const far = (a, b, p) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    if (len < 1e-9) return Math.hypot(p[0] - a[0], p[1] - a[1]);
    return Math.abs(dx * (a[1] - p[1]) - (a[0] - p[0]) * dy) / len;
  };
  const split = (from, to) => {
    // from and to are counted along the outline; to may be past the end.
    let worst = 0;
    let at = -1;
    for (let i = from + 1; i < to; i++) {
      const distance = far(points[from % n], points[to % n], points[i % n]);
      if (distance > worst) {
        worst = distance;
        at = i;
      }
    }
    if (worst > tolerance && at > 0) {
      keep[at % n] = true;
      split(from, at);
      split(at, to);
    }
  };
  for (let k = 0; k < anchors.length; k++) {
    const from = anchors[k];
    const to = k + 1 < anchors.length ? anchors[k + 1] : anchors[0] + n;
    keep[from] = true;
    split(from, to);
  }
  const out = { points: [], sharp: [] };
  for (let i = 0; i < n; i++) {
    if (!keep[i]) continue;
    out.points.push(points[i]);
    out.sharp.push(sharp[i]);
  }
  return out;
}

// The pen: every point a little beside its place, and a long straight edge with a slight bend in it.
function wobble({ points, sharp }, rand, by) {
  const out = { points: [], sharp: [] };
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const next = points[(i + 1) % n];
    out.points.push([p[0] + (rand() - 0.5) * 2 * by, p[1] + (rand() - 0.5) * 2 * by]);
    out.sharp.push(sharp[i]);
    const dx = next[0] - p[0];
    const dy = next[1] - p[1];
    const len = Math.hypot(dx, dy);
    if (len > 4.5) {
      const bend = (rand() - 0.5) * 2 * by * 1.6;
      out.points.push([p[0] + dx / 2 + (-dy / len) * bend, p[1] + dy / 2 + (dx / len) * bend]);
      out.sharp.push(false);
    }
  }
  return out;
}

// Writing numbers short: tenths, no leading zero, and relative to the place before.
function writer() {
  let text = "";
  let x = 0;
  let y = 0;
  const tenth = (value) => Math.round(value * 10);
  const show = (tenths) => {
    const sign = tenths < 0 ? "-" : "";
    const whole = Math.floor(Math.abs(tenths) / 10);
    const rest = Math.abs(tenths) % 10;
    return sign + (rest === 0 ? String(whole) : `${whole === 0 ? "" : whole}.${rest}`);
  };
  const list = (numbers) => {
    let out = "";
    for (const each of numbers) {
      const shown = show(each);
      out += out && shown[0] !== "-" ? ` ${shown}` : shown;
    }
    return out;
  };
  return {
    move(p) {
      x = tenth(p[0]);
      y = tenth(p[1]);
      text += `M${list([x, y])}`;
    },
    line(p) {
      const nx = tenth(p[0]);
      const ny = tenth(p[1]);
      if (nx === x && ny === y) return;
      text += `l${list([nx - x, ny - y])}`;
      x = nx;
      y = ny;
    },
    bend(c, p) {
      const cx = tenth(c[0]);
      const cy = tenth(c[1]);
      const nx = tenth(p[0]);
      const ny = tenth(p[1]);
      text += `q${list([cx - x, cy - y, nx - x, ny - y])}`;
      x = nx;
      y = ny;
    },
    close() {
      text += "z";
    },
    get text() {
      return text;
    },
  };
}

// One outline as a path: straight to a corner, a soft bend around every other point.
function drawOutline(pen, { points, sharp }) {
  const n = points.length;
  if (n < 3) return;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  // The pen goes from the middle of one edge to the middle of the next: around a point, or over a corner.
  pen.move(mid(points[n - 1], points[0]));
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    const half = mid(points[i], points[next]);
    if (sharp[i]) {
      pen.line(points[i]);
      if (!sharp[next]) pen.line(half);
    } else {
      pen.bend(points[i], half);
    }
  }
  pen.close();
}

function luminance(hex) {
  const part = (at) => {
    const v = parseInt(hex.slice(at, at + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * part(0) + 0.7152 * part(2) + 0.0722 * part(4);
}

const lines = [];
let total = 0;
for (const [name, key] of Object.entries(WANT)) {
  const icon = icons[key];
  if (!icon) {
    console.warn(`simple-icons has no ${key}: left out`);
    continue;
  }
  const rand = seeded(`logo ${name}`);
  const shapes = outlines(icon.path)
    .map(withCorners)
    .map((each) => fewer(each, 0.26));
  const count = shapes.reduce((sum, each) => sum + each.points.length, 0);
  const pen = writer();
  for (const shape of shapes) drawOutline(pen, wobble(shape, rand, 0.1));
  // A simple logo is drawn twice, as the board draws its boxes.
  if (count < 26) for (const shape of shapes) drawOutline(pen, wobble(shape, rand, 0.16));
  const light = luminance(icon.hex);
  // A black or a nearly white logo is drawn with the ink of the board, so that it is there in the dark too.
  const colour = light < 0.035 || light > 0.78 ? "" : `#${icon.hex.toLowerCase()}`;
  total += pen.text.length;
  lines.push(`  ${name}: { name: ${JSON.stringify(icon.title)}, c: ${JSON.stringify(colour)}, d: ${JSON.stringify(pen.text)} },`);
  console.log(name.padEnd(12), String(count).padStart(4), "points", String(pen.text.length).padStart(5), "letters");
}

const file = `// The logos on the board, each drawn with the board's own pen. This file is made by make-logos.mjs:
// do not change it by hand. The shapes come from the package simple-icons (CC0); only these paths
// reach the page. Each logo is drawn in a square of 24 by 24. An empty colour means: the ink of the board.

export const LOGOS = {
${lines.join("\n")}
} as const satisfies Record<string, { name: string; c: string; d: string }>;

export type LogoName = keyof typeof LOGOS;
`;
writeFileSync(fileURLToPath(new URL("./logos.ts", import.meta.url)), file);
console.log(`${lines.length} logos, ${total} letters of path`);
