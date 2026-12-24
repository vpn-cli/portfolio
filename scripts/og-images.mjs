// Makes the pictures the link preview cards use (lib/og/images). The cards are drawn by next/og,
// which reads JPEG and PNG but not WebP, so each picture is a JPEG copy of one the site already shows:
// the poster frame of each case study's hero clip (for punkrose, the still of its cover film).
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
  woodnote: "public/projects/woodnote/woodnote-demo-poster.webp",
  punkrose: "public/projects/punkrose/film-poster.webp",
};

mkdirSync(OUT, { recursive: true });

for (const [slug, source] of Object.entries(POSTERS)) {
  await sharp(join(ROOT, source))
    .resize({ width: 960 })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(OUT, `${slug}.jpg`));
}

console.log(`Pictures written to ${OUT}`);
