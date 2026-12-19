// Makes the pictures the link previews use: lib/og/images for the cards next/og draws, and the home
// page's app/opengraph-image.jpg, which is the photo alone. The cards are drawn by next/og,
// which reads JPEG and PNG but not WebP, so each picture is a JPEG copy of one the site already shows:
// the poster frame of each case study's hero clip, and the home page portrait.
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

// The home page's preview is the hero portrait alone, cut to 1200 × 630 around the face. WhatsApp shows
// a square from the middle of it, so the face sits at the centre. The box is in the 1280 × 1600 photo:
// the whole hat across, crown to chin.
await sharp(join(ROOT, "public/images/vipin-hat.jpg"))
  .extract({ left: 0, top: 124, width: 1130, height: 593 })
  .resize(1200, 630)
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(join(ROOT, "app", "opengraph-image.jpg"));

console.log(`Pictures written to ${OUT} and app/opengraph-image.jpg`);
