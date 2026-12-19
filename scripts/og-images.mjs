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

// The home page's preview is the hero portrait alone, on the site's paper. WhatsApp shows a square from
// the middle of the 1200 × 630 card, so that square holds the hat, the face and the T-shirt down to its
// logo: 1000 × 1000 of the 1280 × 1600 photo, with the face (x = 565) at the centre. The photo is
// 1130 wide either side of the face, so it stops short of the card's edges, and the paper fills them.
const PHOTO = { left: 0, top: 110, width: 1130, height: 1000 };
const SCALE = 630 / PHOTO.height;
const portrait = await sharp(join(ROOT, "public/images/vipin-hat.jpg"))
  .extract(PHOTO)
  .resize(Math.round(PHOTO.width * SCALE), 630)
  .toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#f1eadd" } }) // --paper
  .composite([{ input: portrait, left: Math.round(600 - (PHOTO.width / 2) * SCALE), top: 0 }])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(join(ROOT, "app", "opengraph-image.jpg"));

console.log(`Pictures written to ${OUT} and app/opengraph-image.jpg`);
