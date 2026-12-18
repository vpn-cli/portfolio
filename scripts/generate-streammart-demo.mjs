// Renders the StreamMart film (scripts/streammart-film/film.html) to the clip and stills the site uses.
// StreamMart has no UI, so the film is a diagram and is labelled as one. Its figures are the
// README's: 500/500 HTTP 200 in 2.21s with Kafka stopped, 500/500 orders 31.1s after it restarts,
// 0 lost, 0 duplicates (scripts/test-outbox-outage.js in vpn-cli/streammart).
//
// Run from the project root (needs ffmpeg and Microsoft Edge):
//   node scripts/generate-streammart-demo.mjs               full render
//   node scripts/generate-streammart-demo.mjs --preview     serve the film to watch in a browser
//   node scripts/generate-streammart-demo.mjs --frame 12.5  one still at 12.5s, into the temp folder
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

const ROOT = process.cwd();
const FILM = "/scripts/streammart-film/film.html";
const OUT_DIR = path.join(ROOT, "public/projects/stream-mart");
const VID_DIR = path.join(ROOT, "public/videos/stream-mart");
const TMP = path.join(os.tmpdir(), "streammart-film");
const FPS = 30;
// The film is laid out at 1440x900 and captured at 4/3 scale: 1920x1200.
const VIEWPORT = { width: 1440, height: 900 };
const SCALE = 4 / 3;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

// The film loads gsap and the site's zero glyph by path, so it is served from the project root.
function serve() {
  const server = http.createServer((req, res) => {
    const file = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
    const type = TYPES[path.extname(file)];
    if (!file.startsWith(ROOT) || !type || !fs.existsSync(file)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

const ffmpeg = (...args) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { stdio: "inherit" });

const args = process.argv.slice(2);
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}${FILM}`;

if (args.includes("--preview")) {
  console.log(`Film playing at ${base}  (Ctrl+C to stop)`);
  await new Promise(() => {});
}

fs.mkdirSync(TMP, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: SCALE });
await page.goto(`${base}?capture`, { waitUntil: "load" });
if (!(await page.evaluate(() => window.__film.ready))) {
  await browser.close();
  server.close();
  throw new Error("Inter, Caveat or the zero glyph did not load, so the film would render in the wrong type. Check the network and retry.");
}
const film = await page.evaluate(() => ({ duration: window.__film.duration, poster: window.__film.poster }));
const shoot = async (seconds, file) => {
  await page.evaluate((t) => window.__film.seek(t), seconds);
  await page.screenshot({ path: file });
};

const frameAt = args.indexOf("--frame");
if (frameAt !== -1) {
  const seconds = Number(args[frameAt + 1]);
  const file = path.join(TMP, `still-${seconds}.png`);
  await shoot(seconds, file);
  console.log(file);
  await browser.close();
  server.close();
  process.exit(0);
}

const frames = path.join(TMP, "frames");
fs.rmSync(frames, { recursive: true, force: true });
fs.mkdirSync(frames, { recursive: true });
const total = Math.round(film.duration * FPS);
for (let f = 0; f < total; f++) {
  await shoot(f / FPS, path.join(frames, `f-${String(f).padStart(5, "0")}.png`));
  if (f % 150 === 0) console.log(`frame ${f}/${total}`);
}
const posterPng = path.join(TMP, "poster.png");
await shoot(film.poster, posterPng);
await browser.close();
server.close();

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(VID_DIR, { recursive: true });
const input = ["-framerate", String(FPS), "-i", path.join(frames, "f-%05d.png")];
// Flat colour and slow moves: tagged BT.709 so the panel tone matches the page around it.
const colour = ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
const mp4 = path.join(OUT_DIR, "stream-mart-demo.mp4");
const webm = path.join(OUT_DIR, "stream-mart-demo.webm");
ffmpeg(...input, "-an", ...colour, "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-movflags", "+faststart", mp4);
ffmpeg(...input, "-an", ...colour, "-c:v", "libvpx-vp9", "-crf", "38", "-b:v", "0", "-row-mt", "1", webm);

// Stills, all from the film's closing frame: the clip's poster, the home page card and the project image.
const poster = path.join(OUT_DIR, "stream-mart-demo-poster.webp");
ffmpeg("-i", posterPng, "-q:v", "90", poster);
ffmpeg("-i", posterPng, "-vf", "scale=1600:1000", "-q:v", "90", path.join(ROOT, "public/projects/teaser-stream-mart.webp"));
ffmpeg("-i", posterPng, "-vf", "scale=1600:1000", path.join(ROOT, "public/projects/stream-mart.png"));
fs.copyFileSync(mp4, path.join(VID_DIR, "brag.mp4"));
fs.copyFileSync(webm, path.join(VID_DIR, "brag.webm"));
ffmpeg("-i", posterPng, "-vf", "scale=1440:900", "-q:v", "3", path.join(VID_DIR, "brag.jpg"));

const kb = (file) => `${Math.round(fs.statSync(file).size / 1024)} KB`;
console.log(`StreamMart film: ${film.duration}s, ${total} frames. mp4 ${kb(mp4)}, webm ${kb(webm)}, poster ${kb(poster)}`);
