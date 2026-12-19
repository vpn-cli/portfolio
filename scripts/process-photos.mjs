// Turns the photos of Vipin in photo-source/ (kept out of git, like art-source/) into the files the site
// serves from public/images. Each one is denoised by ffmpeg, then given a little contrast, colour and
// sharpening by sharp. Nothing is added to the picture: no upscaling, no retouching.
//
//   node scripts/process-photos.mjs
//
// Needs ffmpeg on the PATH.

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const SOURCE = "photo-source";
const OUT = join("public", "images");

const PHOTOS = [
  {
    // The home hero shows this in its 4:5 frame (HomeHero, home.css), so it is cut to 4:5 here: the
    // full height, and a width that keeps the hat and both hands.
    input: "hat-peace-sign.png",
    output: "vipin-hat.jpg",
    denoise: 1.4,
    shadows: 1,
    crop: { left: 190, top: 0, width: 1280, height: 1600 },
  },
  {
    // A night shot from a phone, so it is noisier and gets its shadows lifted a little.
    input: "cat-at-night.png",
    output: "vipin-cat.jpg",
    denoise: 2.2,
    shadows: 1.06,
  },
];

const work = mkdtempSync(join(tmpdir(), "photos-"));
try {
  for (const photo of PHOTOS) {
    const clean = join(work, `${photo.output}.png`);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", join(SOURCE, photo.input), "-vf", `nlmeans=s=${photo.denoise}:p=7:r=15`, clean]);

    let image = sharp(clean);
    if (photo.crop) image = image.extract(photo.crop);
    const info = await image
      .gamma(2.2, 2.2 * photo.shadows)
      .modulate({ saturation: 1.05 })
      .linear(1.05, -5)
      .sharpen({ sigma: 0.9, m1: 0.7, m2: 2.4 })
      .jpeg({ quality: 90, mozjpeg: true })
      .toFile(join(OUT, photo.output));
    console.log(`${photo.output}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
