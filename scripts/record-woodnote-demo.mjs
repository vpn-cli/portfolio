// Records the live woodnote demo (https://vpn-cli.github.io/woodnote/) and renders the portfolio clip,
// its poster and the stills the case study shows.
//
// Nothing on the page is changed. The recorder adds one thing a headless browser leaves out: the
// pointer, drawn where the real mouse is, so a press can be seen. Every press is a real one, on the
// real controls; the clip has no sound, as none of the portfolio's clips do.
//
// The clip starts and ends on the same view (the bars, wood kit, D major), so it loops without a seam.
//
// Usage: node scripts/record-woodnote-demo.mjs
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const URL = "https://vpn-cli.github.io/woodnote/";
// A narrow window, so the demo's one column fills the frame and reads at the size of a project card.
const VIEW = { width: 960, height: 600 };
// The stills are taken in a wider window, where the demo lays its controls out three across and a
// whole group fits in one picture.
const STILL_VIEW = { width: 1200, height: 750 };
const OUT_W = 1600;
const OUT_H = 1000;
const FPS = 30;
const CROSSFADE_S = 0.4;
const OUT = path.resolve("shots/woodnote-demo");
const FRAMES = path.join(OUT, "frames");
const SEQ = path.join(OUT, "seq");
const PUBLIC = path.resolve("public/projects/woodnote");
const NAME = "woodnote-demo";

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(FRAMES, { recursive: true });
fs.mkdirSync(SEQ, { recursive: true });
fs.mkdirSync(PUBLIC, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--mute-audio"] });
const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 2, colorScheme: "light" });
const page = await context.newPage();

// The pointer: an arrow that follows the real mouse and takes no part in the page.
await page.addInitScript(() => {
  addEventListener("DOMContentLoaded", () => {
    const pointer = document.createElement("div");
    pointer.innerHTML =
      '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L9.6 19z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    Object.assign(pointer.style, {
      position: "fixed",
      left: "0",
      top: "0",
      zIndex: "2147483647",
      pointerEvents: "none",
      transform: "translate(-100px, -100px)",
    });
    pointer.setAttribute("aria-hidden", "true");
    document.documentElement.appendChild(pointer);
    addEventListener(
      "mousemove",
      (event) => {
        pointer.style.transform = `translate(${event.clientX - 4.6}px, ${event.clientY - 2.8}px)`;
      },
      true
    );
  });
});

console.log("Opening", URL);
await page.goto(URL, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(800);

const topOf = (selector) =>
  page.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY), selector);

// ── The mouse ─────────────────────────────────────────────────────────────────
let mouse = { x: 0, y: 0 };
const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
async function glide(x, y, ms = 420) {
  const from = { ...mouse };
  const began = Date.now();
  for (;;) {
    // By the clock, so a move takes as long as it says however slow each step is to send.
    const done = Math.min(1, (Date.now() - began) / ms);
    const p = ease(done);
    await page.mouse.move(from.x + (x - from.x) * p, from.y + (y - from.y) * p);
    if (done >= 1) break;
    await page.waitForTimeout(8);
  }
  mouse = { x, y };
}
async function press(locator, { glideMs = 420, hold = 70, after = 170 } = {}) {
  const box = await locator.boundingBox();
  if (!box) throw new Error(`Not on screen: ${locator}`);
  await glide(box.x + box.width / 2, box.y + box.height / 2, glideMs);
  await page.mouse.down();
  await page.waitForTimeout(hold);
  await page.mouse.up();
  await page.waitForTimeout(after);
}
async function scrollTo(y) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y);
  let last = -1;
  for (let i = 0; i < 80; i++) {
    await page.waitForTimeout(50);
    const now = await page.evaluate(() => Math.round(scrollY));
    if (now === last && Math.abs(now - y) < 3) break;
    last = now;
  }
  await page.waitForTimeout(160);
}

const bar = (name) => page.getByRole("button", { name, exact: true });
const kit = (name) => page.locator("#kit button").filter({ hasText: name });
const sound = (name) => page.locator("section:has(#every) button").filter({ hasText: new RegExp(`^${name}$`) });

// ── Places ────────────────────────────────────────────────────────────────────
const stageY = (await topOf("#tune")) - 60;
const everyY = (await topOf("#every")) - 50;
// The segmented control and the rating sit in different rows: scroll so both are in view.
const markupY = await page.evaluate((height) => {
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  const calendar = [...document.querySelectorAll("button")].find((b) => b.textContent.includes("Calendar"));
  const star = document.querySelector('[aria-label="5 out of 5"]');
  const first = Math.min(top(calendar), top(star));
  const last = Math.max(top(calendar) + calendar.offsetHeight, top(star) + star.offsetHeight);
  return Math.round((first + last) / 2 - height / 2);
}, VIEW.height);
const PARK = { x: 790, y: 528 };

await page.evaluate((top) => window.scrollTo(0, top), stageY);
await page.mouse.move(PARK.x, PARK.y);
mouse = { ...PARK };
await page.waitForTimeout(700);

// ── Record ────────────────────────────────────────────────────────────────────
const cdp = await context.newCDPSession(page);
const frames = [];
cdp.on("Page.screencastFrame", async ({ data, metadata, sessionId }) => {
  const file = `f${String(frames.length).padStart(5, "0")}.jpg`;
  fs.writeFileSync(path.join(FRAMES, file), Buffer.from(data, "base64"));
  frames.push({ file, ts: metadata.timestamp });
  try {
    await cdp.send("Page.screencastFrameAck", { sessionId });
  } catch {}
});
await cdp.send("Page.startScreencast", {
  format: "jpeg",
  quality: 92,
  maxWidth: VIEW.width * 2,
  maxHeight: VIEW.height * 2,
  everyNthFrame: 1,
});
// A nudge, so the first frame is sent at once.
await page.mouse.move(PARK.x + 1, PARK.y);
await page.mouse.move(PARK.x, PARK.y);
const start = Date.now() / 1000;
await page.waitForTimeout(600);

// 1. The bars, struck up the scale on wood.
for (const name of ["D", "E", "F sharp", "A", "high D"]) {
  await press(bar(name), { glideMs: name === "D" ? 480 : 150, after: 100 });
}
await page.waitForTimeout(150);

// 2. The same notes on the other kits. Each change plays in the new kit and recolours the bars.
await press(kit("Glass"), { glideMs: 420, after: 460 });
for (const name of ["high D", "B", "A"]) await press(bar(name), { glideMs: name === "high D" ? 400 : 150, after: 100 });
await press(kit("Felt"), { glideMs: 400, after: 460 });
for (const name of ["F sharp", "A"]) await press(bar(name), { glideMs: name === "F sharp" ? 400 : 150, after: 100 });
await press(kit("Chip"), { glideMs: 400, after: 460 });
for (const name of ["E", "A"]) await press(bar(name), { glideMs: name === "E" ? 400 : 150, after: 100 });
await press(kit("Wood"), { glideMs: 400, after: 420 });

// 3. Every sound: a few of the 39, by name.
await scrollTo(everyY);
for (const name of ["success", "copy", "added"]) {
  await press(sound(name), { glideMs: 360, after: 240 });
}

// 4. Sounds picked from the markup: a segmented control and a rating.
await scrollTo(markupY);
const calendar = page.locator('button:has-text("Calendar")').first();
await press(calendar, { glideMs: 460, after: 300 });
await press(calendar.locator("xpath=..").locator("button").first(), { glideMs: 300, after: 280 });
await press(page.locator('[aria-label="5 out of 5"]'), { glideMs: 500, after: 300 });
await press(page.locator('[aria-label="4 out of 5"]'), { glideMs: 220, after: 300 });

// 5. Back to the bars, as the clip began.
await scrollTo(stageY);
await glide(PARK.x, PARK.y, 480);
await page.waitForTimeout(500);
const end = Date.now() / 1000;
await cdp.send("Page.stopScreencast");
await page.waitForTimeout(200);
console.log(`Recorded ${frames.length} frames over ${(end - start).toFixed(1)}s`);

// ── Stills for the case study, from the same visit ───────────────────────────
async function still(name, y) {
  await page.mouse.move(-50, -50);
  await page.evaluate((top) => window.scrollTo(0, top), y);
  await page.waitForTimeout(450);
  const shot = await page.screenshot({ type: "png" });
  const file = path.join(PUBLIC, `${name}.webp`);
  await sharp(shot).resize({ width: OUT_W }).webp({ quality: 86 }).toFile(file);
  console.log(file, `${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
}
// The pointer is the recorder's own, so the stills are taken without it.
await page.evaluate(() => document.documentElement.lastElementChild.remove());
// The page's layout changes with the window, so every place is measured again.
await page.setViewportSize(STILL_VIEW);
await page.waitForTimeout(500);
await still("woodnote-hero", 0);
await still("woodnote-kits", (await topOf("#tune")) - 90);
// Placed so that the list is alone in the picture, between the section before it and the one after.
await still("woodnote-every-sound", (await topOf("#every")) - 122);
await still(
  "woodnote-markup",
  Math.round(
    await page.locator("h3", { hasText: "Presses and choices" }).evaluate((el) => el.getBoundingClientRect().top + scrollY)
  ) - 44
);
await still("woodnote-own-sounds", (await topOf("#own")) - 90);
await browser.close();

// ── Frames at a steady rate: each output frame is the last one the browser had sent by then ─────
const total = Math.round((end - start) * FPS);
const pad = (n) => String(n).padStart(5, "0");
const sized = new Map();
let cursor = 0;
for (let i = 0; i < total; i++) {
  const t = start + i / FPS;
  while (cursor + 1 < frames.length && frames[cursor + 1].ts <= t) cursor++;
  const source = frames[cursor].file;
  const target = path.join(SEQ, `${pad(i)}.jpg`);
  if (!sized.has(source)) {
    await sharp(path.join(FRAMES, source)).resize(OUT_W, OUT_H, { fit: "cover", position: "top" }).jpeg({ quality: 95 }).toFile(target);
    sized.set(source, target);
  } else {
    fs.copyFileSync(sized.get(source), target);
  }
}

// The last frames fade into the first, so the loop has no visible seam even if a pixel differs.
const fade = Math.round(CROSSFADE_S * FPS);
const first = await sharp(path.join(SEQ, `${pad(0)}.jpg`)).raw().toBuffer();
for (let i = 0; i < fade; i++) {
  const file = path.join(SEQ, `${pad(total - fade + i)}.jpg`);
  const frame = await sharp(file).raw().toBuffer();
  const p = ease((i + 1) / fade);
  const mix = Buffer.alloc(frame.length);
  for (let b = 0; b < mix.length; b++) mix[b] = Math.round(frame[b] * (1 - p) + first[b] * p);
  await sharp(mix, { raw: { width: OUT_W, height: OUT_H, channels: 3 } }).jpeg({ quality: 95 }).toFile(file);
}
console.log(`Clip ${(total / FPS).toFixed(1)}s`);

// ── Encode ────────────────────────────────────────────────────────────────────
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
await sharp(path.join(SEQ, `${pad(0)}.jpg`)).webp({ quality: 86 }).toFile(path.join(PUBLIC, `${NAME}-poster.webp`));

for (const ext of [".mp4", ".webm", "-poster.webp"]) {
  const file = path.join(PUBLIC, `${NAME}${ext}`);
  console.log(file, `${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
}
