// Makes the pictures the link preview cards use (lib/og/images). The cards are drawn by next/og,
// which reads JPEG and PNG but not WebP, so each picture is a JPEG copy of one the site already shows:
// the poster frame of each case study's hero clip, and the home page portrait cut to its 4:5 frame.
//
//   node scripts/og-images.mjs
//
// Run it again when one of those pictures changes.

import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "lib", "og", "images");

// The heroClip posters in data/projects.ts.
const POSTERS = {
  appforge: "public/projects/appforge/appforge-prompt-to-dashboard-light-poster.webp",
  sockets: "public/projects/sockets/sportz-live-score-update-poster.webp",
  "stream-mart": "public/projects/stream-mart/stream-mart-demo-poster.webp",
};

mkdirSync(OUT, { recursive: true });

for (const [slug, source] of Object.entries(POSTERS)) {
  await sharp(join(ROOT, source))
    .resize({ width: 960 })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(OUT, `${slug}.jpg`));
}

// The hero shows the portrait in a 4:5 frame with object-position 50% 62% (HomeHero, home.css).
const portrait = join(ROOT, "public/images/moi-original.jpeg");
const { width, height } = await sharp(portrait).metadata();
const frameHeight = Math.round(width * (5 / 4));
const top = Math.round((height - frameHeight) * 0.62);
await sharp(portrait)
  .extract({ left: 0, top, width, height: frameHeight })
  .resize({ width: 480 })
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(join(OUT, "portrait.jpg"));

console.log(`Pictures written to ${OUT}`);
