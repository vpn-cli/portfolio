// Turns the frames from record-appforge-prompt-demo.mjs into the portfolio clip.
// Nothing on screen is changed. The script only chooses timing (typing plays 1.6x; the model's
// wait is shown at real speed unless it runs past MAX_WAIT_S) and a 16:10 camera that eases
// between the whole builder and the Copilot panel while the prompt is typed. It ends on the whole
// builder, so the AppForge header stays in view next to the generated app.
// The clip opens on the finished dashboard and crossfades into the build, so the poster, the
// first frame and the last frame match and the loop has no visible seam.
//
// Usage: node scripts/render-appforge-prompt-demo.mjs <light|dark>
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const THEME = process.argv[2] === "dark" ? "dark" : "light";
const SRC = path.resolve("shots/appforge-demo", THEME);
const MAIN = path.join(SRC, "main");
const SEQ = path.join(SRC, "seq");
const PUBLIC = path.resolve("public/projects/appforge");
const NAME = `appforge-prompt-to-dashboard-${THEME}`;
const OUT_W = 1600;
const OUT_H = 1000;
const ASPECT = OUT_W / OUT_H;
const FPS = 30;
const TYPING_SPEEDUP = 1.6;
const MAX_WAIT_S = 3.4;
const OPEN_HOLD_S = 1.6;
const CROSSFADE_S = 0.5;

const tl = JSON.parse(fs.readFileSync(path.join(SRC, "timeline.json"), "utf8"));
const { marks, frames, view, rects } = tl;
const first = await sharp(path.join(SRC, "frames", frames[0].file)).metadata();
const scale = first.width / view.width;

// ── Time: output seconds → source seconds ─────────────────────────────────────
const waitSpeed = Math.max(1, (marks.ready - marks.typeEnd) / MAX_WAIT_S);
const segments = [
  { from: 0, to: marks.typeStart, speed: 1 },
  { from: marks.typeStart, to: marks.typeEnd, speed: TYPING_SPEEDUP },
  { from: marks.typeEnd, to: marks.ready, speed: waitSpeed },
  { from: marks.ready, to: marks.end, speed: 1 },
];
let acc = 0;
for (const seg of segments) {
  seg.outFrom = acc;
  acc += (seg.to - seg.from) / seg.speed;
  seg.outTo = acc;
}
const toSource = (t) => {
  const seg = segments.find((s) => t <= s.outTo) ?? segments[segments.length - 1];
  return seg.from + (t - seg.outFrom) * seg.speed;
};
const toOutput = (s) => {
  const seg = segments.find((g) => s <= g.to) ?? segments[segments.length - 1];
  return seg.outFrom + (s - seg.from) / seg.speed;
};

// ── Camera rectangles in CSS pixels ───────────────────────────────────────────
const full = { x: 0, y: 0, w: view.width, h: view.height };
function fit(target, pad) {
  let w = Math.max(target.w + pad * 2, (target.h + pad * 2) * ASPECT);
  let h = w / ASPECT;
  if (h > view.height) {
    h = view.height;
    w = h * ASPECT;
  }
  const cx = target.x + target.w / 2;
  const cy = target.y + target.h / 2;
  return {
    x: Math.min(Math.max(cx - w / 2, 0), view.width - w),
    y: Math.min(Math.max(cy - h / 2, 0), view.height - h),
    w,
    h,
  };
}
const copilotFocus = rects.copilot ? fit(rects.copilot, 10) : full;

const tWide = toOutput(marks.wide);
const keys = [
  { t: 0, r: full },
  { t: toOutput(marks.typeStart) - 0.35, r: full },
  { t: toOutput(marks.typeStart) + 0.75, r: copilotFocus },
  { t: toOutput(marks.submit) + 0.2, r: copilotFocus },
  { t: toOutput(marks.submit) + 1.2, r: full },
];
const mainDuration = Math.min(tWide + 2.6, toOutput(marks.end));

const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
function cameraAt(t) {
  const i = keys.findIndex((k) => k.t > t);
  if (i === -1) return keys[keys.length - 1].r;
  if (i === 0) return keys[0].r;
  const a = keys[i - 1];
  const b = keys[i];
  const p = ease(Math.min(1, Math.max(0, (t - a.t) / Math.max(1e-6, b.t - a.t))));
  // Width moves on a log scale so a zoom feels even from start to end.
  const w = Math.exp(Math.log(a.r.w) + (Math.log(b.r.w) - Math.log(a.r.w)) * p);
  const h = w / ASPECT;
  const cx = a.r.x + a.r.w / 2 + (b.r.x + b.r.w / 2 - (a.r.x + a.r.w / 2)) * p;
  const cy = a.r.y + a.r.h / 2 + (b.r.y + b.r.h / 2 - (a.r.y + a.r.h / 2)) * p;
  return {
    x: Math.min(Math.max(cx - w / 2, 0), view.width - w),
    y: Math.min(Math.max(cy - h / 2, 0), view.height - h),
    w,
    h,
  };
}

function frameAt(s) {
  let lo = 0;
  let hi = frames.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (frames[mid].t <= s) lo = mid;
    else hi = mid - 1;
  }
  return frames[lo];
}

const pad = (n) => String(n).padStart(5, "0");

// ── Render the build, start to finished dashboard ────────────────────────────
for (const dir of [MAIN, SEQ]) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}
const n = Math.round(mainDuration * FPS);
console.log(`[${THEME}] ${n} frames (${mainDuration.toFixed(1)}s), wait shown at ${waitSpeed.toFixed(2)}x`);

for (let i = 0; i < n; i++) {
  const t = i / FPS;
  const src = frameAt(toSource(t));
  const cam = cameraAt(t);
  const left = Math.round(cam.x * scale);
  const top = Math.round(cam.y * scale);
  const width = Math.min(Math.round(cam.w * scale), first.width - left);
  const height = Math.min(Math.round(cam.h * scale), first.height - top);
  await sharp(path.join(SRC, "frames", src.file))
    .extract({ left, top, width, height })
    .resize(OUT_W, OUT_H, { kernel: "lanczos3" })
    .jpeg({ quality: 95 })
    .toFile(path.join(MAIN, `${pad(i)}.jpg`));
}

// ── Assemble: finished dashboard → crossfade → the build ─────────────────────
const lastMain = path.join(MAIN, `${pad(n - 1)}.jpg`);
const hold = Math.round(OPEN_HOLD_S * FPS);
const fade = Math.round(CROSSFADE_S * FPS);
let k = 0;
for (let i = 0; i < hold; i++) fs.copyFileSync(lastMain, path.join(SEQ, `${pad(k++)}.jpg`));
const endRaw = await sharp(lastMain).raw().toBuffer();
for (let i = 0; i < fade; i++) {
  const startRaw = await sharp(path.join(MAIN, `${pad(i)}.jpg`)).raw().toBuffer();
  const p = ease((i + 1) / (fade + 1));
  const mix = Buffer.alloc(endRaw.length);
  for (let b = 0; b < mix.length; b++) mix[b] = Math.round(endRaw[b] * (1 - p) + startRaw[b] * p);
  await sharp(mix, { raw: { width: OUT_W, height: OUT_H, channels: 3 } })
    .jpeg({ quality: 95 })
    .toFile(path.join(SEQ, `${pad(k++)}.jpg`));
}
for (let i = fade; i < n; i++) fs.copyFileSync(path.join(MAIN, `${pad(i)}.jpg`), path.join(SEQ, `${pad(k++)}.jpg`));
console.log(`[${THEME}] clip ${(k / FPS).toFixed(1)}s`);

// ── Encode ────────────────────────────────────────────────────────────────────
fs.mkdirSync(PUBLIC, { recursive: true });
const input = ["-y", "-framerate", String(FPS), "-i", path.join(SEQ, "%05d.jpg")];
// JPEG frames are full range; browsers expect limited-range BT.709 4:2:0, or playback can stall.
const color = [
  "-vf", "scale=in_range=pc:out_range=tv,format=yuv420p",
  "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
];
execFileSync(
  "ffmpeg",
  [...input, ...color, "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-movflags", "+faststart", "-an", path.join(PUBLIC, `${NAME}.mp4`)],
  { stdio: "ignore" }
);
execFileSync(
  "ffmpeg",
  [...input, ...color, "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-an", path.join(PUBLIC, `${NAME}.webm`)],
  { stdio: "ignore" }
);
await sharp(lastMain).webp({ quality: 86 }).toFile(path.join(PUBLIC, `${NAME}-poster.webp`));

for (const ext of [".mp4", ".webm", "-poster.webp"]) {
  const f = path.join(PUBLIC, `${NAME}${ext}`);
  console.log(f, `${(fs.statSync(f).size / 1024).toFixed(0)} KB`);
}
