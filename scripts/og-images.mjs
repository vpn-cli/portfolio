// Makes the pictures the link preview cards use (lib/og/images). The cards are drawn by next/og,
// which reads JPEG and PNG but not WebP, so each picture is a JPEG copy of one the site already shows:
// the poster frame of each case study's hero clip. For punkrose it is the cover picture, the player cut
// into six albums on a pie of six colours. The page draws that picture from parts (components/design-study/
// Pie.tsx); the flat copy for the card is kept beside the app's pictures, outside this repo (COVER).
//
//   node scripts/og-images.mjs
//
// Run it again when one of those pictures changes.

import { existsSync, mkdirSync } from "node:fs";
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
  woodnote: "public/projects/woodnote/woodnote-demo-poster.webp",
};

const COVER = process.env.PUNKROSE_COVER ?? "D:/Projects/spotify-wrapper-logs/portfolio-fun/dribbble/final/01-cover.jpg";

mkdirSync(OUT, { recursive: true });

for (const [slug, source] of Object.entries(POSTERS)) {
  await sharp(join(ROOT, source))
    .resize({ width: 960 })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(OUT, `${slug}.jpg`));
}

if (existsSync(COVER)) {
  await sharp(COVER).resize({ width: 1120 }).jpeg({ quality: 84, mozjpeg: true }).toFile(join(OUT, "punkrose.jpg"));
} else {
  console.log(`Not found, punkrose.jpg stays as it is: ${COVER}`);
}

console.log(`Pictures written to ${OUT}`);
