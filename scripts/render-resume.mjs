// Makes the picture of the résumé that the home card and /resume show, and the list of links on it,
// both from public/resume.pdf. Run it again whenever that PDF changes.
//
//   node scripts/render-resume.mjs
//
// Chrome's own PDF viewer draws the page, so nothing has to be installed. The PDF has to be one page,
// as the site says it is.
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { inflateSync } from "node:zlib";
import sharp from "sharp";

const PDF = path.resolve("public/resume.pdf");
const PICTURE = path.resolve("public/resume-preview.webp");
const LINKS = path.resolve("content/resume-links.json");
const WIDTH = 2000;

// ── What the PDF says: its size, and where its links are ─────────────────────
const file = fs.readFileSync(PDF);
let text = file.toString("latin1");
const pages = text.match(/\/Type\s*\/Page(?![a-z])/g)?.length ?? 0;
for (const found of file.toString("latin1").matchAll(/stream\r?\n/g)) {
  const from = found.index + found[0].length;
  const to = file.indexOf("endstream", from);
  try {
    text += "\n" + inflateSync(file.subarray(from, to)).toString("latin1");
  } catch {
    // Not a compressed stream: a font or a picture kept as it is.
  }
}
const box = text.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
if (!box) throw new Error("No page size found in the PDF.");
if (pages > 1) throw new Error(`The PDF has ${pages} pages; the site shows one.`);
const [pageW, pageH] = [Number(box[1]), Number(box[2])];

const share = (value, whole) => Number(((value / whole) * 100).toFixed(3));
const links = [...text.matchAll(/\/URI \((.*?)\)\s*>>.*?\/Rect \[ ([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) \]/g)].map(
  ([, href, x0, y0, x1, y1]) => ({
    href,
    label: href.replace(/^(https?:\/\/|mailto:)/, "").replace(/\/$/, ""),
    // Percentages of the page from its top left; a PDF measures from the bottom left.
    left: share(x0, pageW),
    top: share(pageH - y1, pageH),
    width: share(x1 - x0, pageW),
    height: share(y1 - y0, pageH),
  })
);
fs.writeFileSync(LINKS, JSON.stringify(links, null, 2) + "\n");
console.log(`${links.length} links → ${path.relative(".", LINKS)}`);

// ── The picture ──────────────────────────────────────────────────────────────
// The window is wider than the picture, and has the page's shape with room for the viewer's margins,
// so the page is drawn larger than it is saved and nothing needs a scroll bar.
const view = { width: 2200, height: Math.ceil((2200 * pageH) / pageW) + 60 };
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: view });
await page.goto(`${pathToFileURL(PDF).href}#toolbar=0&navpanes=0&view=FitH`);

// The viewer gives no sign that it has finished, so wait until two pictures in a row are the same.
let shot = await page.screenshot();
for (let same = 0, tries = 0; same < 2; tries++) {
  if (tries > 40) throw new Error("The PDF viewer never settled.");
  await page.waitForTimeout(500);
  const next = await page.screenshot();
  same = next.equals(shot) && (await sharp(next).stats()).channels[0].mean > 128 ? same + 1 : 0;
  shot = next;
}
await browser.close();

// The page is the white part: find its edges along lines that cross only the paper's margins.
const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const white = (x, y) => data[(y * info.width + x) * 3] > 250;
const probe = 30;
let left = 0;
let top = 0;
while (!white(left, probe)) left++;
while (!white(left + probe, top)) top++;
let right = info.width - 1;
let bottom = info.height - 1;
while (!white(right, probe)) right--;
while (!white(left + probe, bottom)) bottom--;
const crop = { left, top, width: right - left + 1, height: bottom - top + 1 };
if (Math.abs(crop.height / crop.width - pageH / pageW) > 0.004) {
  throw new Error(`The cut-out is ${crop.width}×${crop.height}, which is not the page's shape.`);
}
if (crop.width < WIDTH) throw new Error(`The page was drawn only ${crop.width} px wide.`);

await sharp(shot)
  .extract(crop)
  .resize(WIDTH, Math.round((WIDTH * pageH) / pageW), { fit: "fill" })
  .webp({ quality: 90, smartSubsample: true })
  .toFile(PICTURE);
const saved = await sharp(PICTURE).metadata();
console.log(`${saved.width}×${saved.height}, ${(fs.statSync(PICTURE).size / 1024).toFixed(0)} KB → ${path.relative(".", PICTURE)}`);
