// Makes every picture the punkrose case study shows (public/projects/punkrose) and the list the page
// reads their sizes from (data/punkrose-pictures.json).
//
//   node scripts/punkrose-pictures.mjs            every picture
//   node scripts/punkrose-pictures.mjs real- film  only the pictures whose name starts with one of these
//   node scripts/punkrose-pictures.mjs --tints     no new pictures: only read each phone screen's colour again
//
// The sources are the screenshots kept beside the app, outside this repo:
//   STUDY  D:/Projects/punkrose-portfolio             the pictures of the written study (invented songs)
//   NEW    D:/Projects/spotify-wrapper-logs/portfolio-fun/pictures   the app on 25 Dec 2026, with my own playlists.
//          Its phone pictures have the shape of an iPhone 17 Pro (402 x 874 points, three pixels a point): the
//          picture tool draws the clock, the camera and the home bar on top. It is Chromium, not a real iPhone.
// Nothing is drawn or changed here: a picture is cut to the part the page talks about, made smaller and
// saved as WebP. Each one is saved at up to three widths, so a phone does not download a computer's copy.
// docs/case-study-captures.md says what each picture shows.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

sharp.concurrency(1);
sharp.cache(false);

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "projects", "punkrose");
const LIST = join(ROOT, "data", "punkrose-pictures.json");
const STUDY = process.env.PUNKROSE_STUDY ?? "D:/Projects/punkrose-portfolio";
const NEW = process.env.PUNKROSE_NEW ?? "D:/Projects/spotify-wrapper-logs/portfolio-fun/pictures";

const cs = (file) => `${STUDY}/case-study/${file}`;
const top = (file) => `${STUDY}/${file}`;
const fresh = (file) => `${NEW}/${file}`;

/** name, source, and optionally the part to cut out as [left, top, width, height] in the source's pixels. */
const PICTURES = [
  // ── The first day beside ten days later: the same screens with the same invented songs ──
  ["first-player", cs("first-day/phone-7-now-playing.png")],
  ["now-player", cs("today/phone-7-now-playing.png")],
  ["first-queue", cs("first-day/phone-8-queue.png")],
  ["now-queue", cs("today/phone-8-queue.png")],
  ["first-home", cs("first-day/phone-1-home.png")],
  ["now-home", cs("today/phone-1-home.png")],
  ["first-playlist", cs("first-day/phone-3-playlist.png")],
  ["now-playlist", cs("today/phone-3-playlist.png")],

  // ── The computer's eleven days: the same window and the same invented songs at five moments (NEW).
  //    The old versions were started again from their commits, so only the design differs. ──
  ["journey-day0", fresh("day0-computer-home.png"), { max: 2640 }],
  ["journey-first", fresh("first-day-computer-home.png"), { max: 1760 }],
  ["journey-week", fresh("week1-computer-home.png"), { max: 1760 }],
  ["journey-round4", fresh("round4-computer-home.png"), { max: 1760 }],
  ["journey-today", fresh("today-computer-home.png"), { max: 2640 }],
  // The record box of the same five windows: one crop for all five
  ["record-day0", fresh("day0-computer-home.png"), { crop: [2066, 224, 795, 800], max: 795 }],
  ["record-first", fresh("first-day-computer-home.png"), { crop: [2066, 224, 795, 800], max: 795 }],
  ["record-week", fresh("week1-computer-home.png"), { crop: [2066, 224, 795, 800], max: 795 }],
  ["record-round4", fresh("round4-computer-home.png"), { crop: [2066, 224, 795, 800], max: 795 }],
  ["record-today", fresh("today-computer-home.png"), { crop: [2066, 224, 795, 800], max: 795 }],

  // ── The app on 25 Dec 2026 with my own playlists (NEW). Lyrics and memory notes in them are sample text. ──
  ["real-home", fresh("phone-home.png")],
  ["real-player", fresh("phone-player.png")],
  ["real-side-b", fresh("phone-player-side-b.png")],
  ["real-queue", fresh("phone-queue.png")],
  ["real-lyrics", fresh("phone-lyrics.png")],
  ["real-playlist", fresh("phone-playlist.png")],
  ["real-playlists", fresh("phone-playlists.png")],
  ["real-memories", fresh("phone-memories.png")],
  ["real-more", fresh("phone-more.png")],
  // The first screen, before anybody has signed in: on a phone and in a computer window, at the same moment
  ["real-login", fresh("phone-login.png")],
  ["real-computer-login", fresh("computer-login.png"), { max: 2000 }],
  // One design, five more albums
  ["real-blue-player", fresh("phone-colour-blue-player.png")],
  ["real-cream-player", fresh("phone-colour-cream-player.png")],
  ["real-green-player", fresh("phone-colour-green-player.png")],
  ["real-night-player", fresh("phone-colour-night-player.png")],
  ["real-yellow-player", fresh("phone-colour-yellow-player.png")],
  ["real-blue-home", fresh("phone-colour-blue-home.png")],
  ["real-yellow-home", fresh("phone-colour-yellow-home.png")],
  ["real-cream-home", fresh("phone-colour-cream-home.png")],
  ["real-green-home", fresh("phone-colour-green-home.png")],
  ["real-night-home", fresh("phone-colour-night-home.png")],
  // The seasons
  ["real-xmas-home", fresh("phone-christmas-home.png")],
  ["real-xmas-player", fresh("phone-christmas-player.png")],
  ["real-eve-home", fresh("phone-eve-home.png")],
  ["real-newyear-home", fresh("phone-newyear-home.png")],
  ["real-fireworks", fresh("phone-fireworks-3.png")],
  ["midnight-count", cs("holidays/midnight-count.png")],
  // On a computer
  ["real-computer-home", fresh("computer-home.png"), { max: 2640 }],
  ["real-computer-blue", fresh("computer-colour-blue-home.png"), { max: 1760 }],
  ["real-computer-yellow", fresh("computer-colour-yellow-home.png"), { max: 1760 }],
  ["real-computer-memories", fresh("computer-memories.png"), { max: 1760 }],
  ["real-computer-playlist", fresh("computer-playlist.png"), { max: 1760 }],
  ["real-computer-lyrics", fresh("computer-lyrics.png"), { max: 1760 }],

  // ── The four materials: parts cut out of the cream player and the cream Home (1206 x 2622). They lie
  //    on a sheet of the same cream, so they need no box around them. ──
  ["cut-record", fresh("phone-colour-cream-player.png"), { crop: [24, 352, 1158, 1146], max: 1158 }],
  ["cut-paper", fresh("phone-colour-cream-player.png"), { crop: [24, 2006, 1158, 274], max: 1158 }],
  ["cut-tape", fresh("phone-colour-cream-home.png"), { crop: [36, 1030, 760, 156], max: 760 }],
  ["cut-stickers", fresh("phone-colour-cream-home.png"), { crop: [30, 1200, 1010, 496], max: 1010 }],

  // ── One edge for everything (sample songs) ──
  ["edge-menu-before", cs("paper-edge/phone-more-before.png"), { crop: [0, 250, 585, 640] }],
  ["edge-menu-after", cs("paper-edge/phone-more-after.png"), { crop: [0, 250, 585, 640] }],
  ["edge-queue-before", cs("paper-edge/phone-queue-before.png"), { crop: [0, 40, 585, 400] }],
  ["edge-queue-after", cs("paper-edge/phone-queue-after.png"), { crop: [0, 40, 585, 400] }],
  ["edge-timer-before", cs("paper-edge/phone-timer-before.png"), { crop: [0, 660, 585, 540] }],
  ["edge-timer-after", cs("paper-edge/phone-timer-after.png"), { crop: [0, 660, 585, 540] }],

  // ── The longest title on three covers: one sheet, cut into its three players ──
  ["colour-teal", cs("player-bottom/built-colours.png"), { crop: [20, 20, 683, 700] }],
  ["colour-yellow", cs("player-bottom/built-colours.png"), { crop: [723, 20, 683, 700] }],
  ["colour-ink", cs("player-bottom/built-colours.png"), { crop: [1426, 20, 683, 700] }],

  // ── The space under the player: what was there, and the three ideas ──
  ["under-before", cs("player-bottom/now-360x740.png"), { crop: [0, 1130, 720, 350] }],
  ["under-ticket", cs("player-bottom/a-360x740.png"), { crop: [0, 1130, 720, 350] }],
  ["under-strip", cs("player-bottom/b-360x740.png"), { crop: [0, 1130, 720, 350] }],
  ["under-words", cs("player-bottom/c-360x740.png"), { crop: [0, 1130, 720, 350] }],
  ["built-short", cs("player-bottom/built-360x640.png")],
  ["built-mid", cs("player-bottom/built-360x740.png")],
  ["built-tall", cs("player-bottom/built-412x892.png")],

  // ── Three looks for the menu: the sheet I chose from, cut into its four phones, from the sheet's top edge down ──
  ["look-before", cs("looks/menu-phone.png"), { crop: [0, 230, 390, 638] }],
  ["look-a", cs("looks/menu-phone.png"), { crop: [400, 230, 390, 638] }],
  ["look-b", cs("looks/menu-phone.png"), { crop: [800, 230, 390, 638] }],
  ["look-c", cs("looks/menu-phone.png"), { crop: [1200, 230, 390, 638] }],

  // ── Two ideas for the bottom bar ──
  ["bar-before", cs("bottom-bar/before.png"), { crop: [0, 2010, 1080, 210], max: 1080 }],
  ["bar-a", cs("bottom-bar/a.png"), { crop: [0, 2010, 1080, 210], max: 1080 }],
  ["bar-b", cs("bottom-bar/b.png"), { crop: [0, 2010, 1080, 210], max: 1080 }],

  // ── The gestures, moment by moment ──

  // ── The states nobody looks at ──
  ["loading-before", cs("loading/before.png"), { max: 1500 }],
  ["loading-after", cs("loading/after.png"), { max: 1500 }],
  ["start-before", cs("start/before-phone.png")],
  ["start-after", cs("start/after-iphone.png")],
  ["state-search", cs("stickers/search-error.png"), { crop: [0, 0, 780, 560] }],
  ["state-next", cs("stickers/next-empty.png"), { crop: [0, 1180, 780, 508] }],

  // ── The stickers at work ──
  ["sticker-change", cs("stickers/song-change.png")],
  ["job-sleep", cs("stickers/sleep.png"), { crop: [0, 960, 780, 728] }],
  ["job-toast", cs("stickers/toast.png"), { crop: [0, 1130, 780, 420] }],
  ["job-memories", cs("stickers/memories.png"), { crop: [0, 130, 780, 880] }],

  // ── The faults: before and after ──
  ["lyrics-flat", cs("lyrics/before-phone.png")],
  ["lyrics-depth", cs("lyrics/after-phone.png")],
  ["empty-before", top("empty-player/phone-before.jpg")],
  ["empty-after", top("empty-player/phone-after.jpg")],
  ["glow-before", top("swipe-close/close-old.jpg")],
  ["glow-after", top("swipe-close/close-new.jpg")],

  // ── Apple's iPhone simulator, and the widget (invented songs) ──
  ["iphone-home", top("iphone/rounded/home.png")],
  ["iphone-player", top("iphone/rounded/now-playing.png")],
  ["iphone-queue", top("iphone/rounded/queue.png")],
  ["iphone-memories", top("iphone/rounded/memories.png")],
  ["iphone-xmas", top("iphone/rounded/christmas-home.png")],
  ["iphone-fireworks", top("iphone/rounded/newyear-fireworks.png")],
  ["widget-large", top("iphone/rounded/widget-large.png"), { crop: [0, 0, 1206, 1420] }],
  ["widget-medium", top("iphone/rounded/widget-medium-dark.png"), { crop: [0, 0, 1206, 860] }],
  ["widget-small", top("iphone/rounded/widget-small.png"), { crop: [0, 0, 640, 860] }],
];

// The films (NEW): each one is a short loop of one phone with no sound; the light dot in it is the finger.
// They are copied as they are.
// The two films of the shared song page show its entrance once: one in a computer window, one on a phone.
const FILMS = [
  "film-colour", "film-queue-drag-blue", "film-swipe", "film-snoopy-yellow", "film-record", "film-christmas",
  "share-film-pc-5", "share-film-phone-5",
];

// The page behind a shared link (NEW/share): the same page with 30 songs of my own playlists, each in a
// computer window (2880 x 1800) and on a phone (1206 x 2622). The app drew every page and chose every
// colour itself. The numbers are the songs' numbers in the test mode of the app, here in the order of
// their page colours, like a rainbow. The computer page is saved small for the wall of 30 and large for
// the window. The names of the songs are in answers.json beside the pictures folder.
const SHARE = {
  order: "14 01 17 16 05 15 13 30 10 09 29 04 11 36 25 18 03 28 32 24 07 02 26 08 19 06 34 20 22 21".split(" "),
  names: `${NEW}/../answers.json`,
  list: join(ROOT, "data", "punkrose-share.json"),
  tile: 320,
  computer: 1600,
  phone: 800,
};

// The cover picture: one player, cut like a pie into six albums. The six pictures are the same screen
// with six songs, so only the colours and the record change from slice to slice. The cuts meet in the
// middle of the record (201, 310.3 of the 402 x 874 pt screen), the first one 24 degrees past twelve
// o'clock, and the small face in the middle is whole (from the rose player). The page draws the same six
// slices behind the phone in CSS (components/design-study/pie.css), with the same middle and the same
// angles, so the cuts run on from the screen onto the page.
const PIE = {
  name: "pie-player",
  slices: ["phone-colour-blue-player", "phone-colour-cream-player", "phone-colour-night-player", "phone-colour-yellow-player", "phone-player", "phone-colour-green-player"],
  face: "phone-player",
  middle: [201 / 402, 310.3 / 874],
  from: 24,
  faceRadius: 31.2 / 402,
};

// The 45 stickers cut out of the sheet, as they are: small, with their own shape.
const STICKERS = [
  "banana", "big-heart-woodstock", "birthday-cake", "blue-book", "blue-puffer", "bow-strawberries", "cat-suit",
  "chef", "cookie", "flowers-bunch", "giggle", "glasses-thumb", "grumpy", "guitar", "happy-dance", "head-heart",
  "headphones-black-record", "headphones-mauve-record", "headphones-pink-record", "heart-box", "heart-frame",
  "heart-wings", "hibiscus", "hug-bow", "love-letters", "mouse", "mummy", "nightcap", "pink-blanket", "pink-dino",
  "pink-puffer-heart", "pink-puffer-woodstock", "pompoms", "popcorn", "pyjama-hat", "red-flower-frame",
  "red-flowers", "skateboard", "skating", "snowman", "star-frame", "strawberries", "sunflower", "weights",
  "woodstock-flower",
];

// A sticker whose file is saved under another name than the one it was cut with.
const SAVED_AS = { "birthday-cake": "cake" };

/** A phone screen is shown at most 450 px wide, so 900 px is twice that. Wider pictures say so with max. */
const PHONE = 900;

const TINTS_ONLY = process.argv.includes("--tints");
const only = process.argv.slice(2).filter((word) => !word.startsWith("--"));
const wanted = (name) => only.length === 0 || only.some((start) => name.startsWith(start));

/** A picture this tall is a whole phone screen: the page draws a phone around it (components/design-study/Phone.tsx). */
const WHOLE_PHONE = 1.9;

/** sRGB (0 to 255) as OKLab. */
function oklab(r, g, b) {
  const linear = (value) => {
    const v = value / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const [R, G, B] = [linear(r), linear(g), linear(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

// The colour a phone screen is mostly made of, as OKLCH [chroma, hue]. The app mixes every screen from
// the colour of the album, so this is the album's colour again. The phone's shadow on the page takes it.
// It is the mean of all pixels, and a pixel counts more the more colour it has.
async function tintOf(file) {
  const { data, info } = await sharp(file)
    .resize(40, 86, { fit: "fill" })
    .flatten({ background: "#ffffff" })
    .raw()
    .toBuffer({ resolveWithObject: true });
  let a = 0;
  let b = 0;
  let weight = 0;
  for (let at = 0; at < data.length; at += info.channels) {
    const [, A, B] = oklab(data[at], data[at + 1], data[at + 2]);
    const chroma = Math.hypot(A, B);
    a += A * chroma;
    b += B * chroma;
    weight += chroma;
  }
  if (!weight) return [0.02, 0];
  const hue = (Math.atan2(b / weight, a / weight) * 180) / Math.PI;
  const chroma = Math.min(0.14, Math.max(0.02, Math.hypot(a / weight, b / weight)));
  return [Number(chroma.toFixed(3)), Math.round((hue + 360) % 360)];
}

if (TINTS_ONLY) {
  const saved = JSON.parse(readFileSync(LIST, "utf8"));
  for (const [name, entry] of Object.entries(saved)) {
    if (!entry.widths || entry.h / entry.w < WHOLE_PHONE) continue;
    entry.tint = await tintOf(join(OUT, `${name}-${Math.min(...entry.widths)}.webp`));
    console.log(`${name}  ${entry.tint.join(" ")}`);
  }
  for (const [name, entry] of Object.entries(saved.films ?? {})) {
    if (entry.h / entry.w < WHOLE_PHONE) continue;
    entry.tint = await tintOf(join(OUT, entry.poster));
    console.log(`${name}  ${entry.tint.join(" ")}`);
  }
  writeFileSync(LIST, `${JSON.stringify(saved, null, 2)}\n`);
  process.exit(0);
}

mkdirSync(OUT, { recursive: true });
// A full run starts from nothing, so a picture that left the list above leaves the JSON too.
const list = only.length && existsSync(LIST) ? JSON.parse(readFileSync(LIST, "utf8")) : {};
const missing = [];

/** The widths one picture is saved at: its largest, and two smaller copies for narrower screens. */
function widthsFor(largest) {
  return [...new Set([largest, Math.round(largest * 0.62), Math.round(largest * 0.4)])].filter(
    (width) => width === largest || width >= 340
  );
}

async function make(name, source, { crop, max, sizes } = {}) {
  if (!existsSync(source)) {
    missing.push(`${name}: ${source}`);
    return;
  }
  const meta = await sharp(source).metadata();
  const box = crop
    ? { left: crop[0], top: crop[1], width: Math.min(crop[2], meta.width - crop[0]), height: Math.min(crop[3], meta.height - crop[1]) }
    : { left: 0, top: 0, width: meta.width, height: meta.height };
  // "sizes" names the widths itself, where the page asks for one of them by its number.
  const largest = sizes ? Math.max(...sizes) : Math.min(max ?? PHONE, box.width);
  const widths = sizes ? [...sizes] : widthsFor(largest);
  for (const width of widths) {
    await sharp(source)
      .extract(box)
      .resize({ width, kernel: "lanczos3" })
      // Screens are flat colour and small text: sharp chroma keeps the letters crisp.
      .webp({ quality: 82, alphaQuality: 92, effort: 5, smartSubsample: true })
      .toFile(join(OUT, `${name}-${width}.webp`));
  }
  list[name] = { w: largest, h: Math.round((largest * box.height) / box.width), widths: widths.sort((a, b) => a - b) };
  if (box.height / box.width >= WHOLE_PHONE) list[name].tint = await tintOf(join(OUT, `${name}-${widths[0]}.webp`));
  console.log(`${name}  ${list[name].w} x ${list[name].h}  [${list[name].widths.join(", ")}]`);
}

for (const [name, source, options] of PICTURES) {
  if (wanted(name)) await make(name, source, options);
}

// Each pixel takes the picture of the slice it lies in. Half a pixel from a cut it is a mix of the two
// neighbours, so the cuts are smooth lines.
async function makePie() {
  const files = [...PIE.slices, PIE.face].map((file) => fresh(`${file}.png`));
  const lost = files.filter((file) => !existsSync(file));
  if (lost.length) {
    missing.push(...lost.map((file) => `${PIE.name}: ${file}`));
    return;
  }
  const { width, height } = await sharp(files[0]).metadata();
  const raw = [];
  for (const file of files) raw.push(await sharp(file).resize(width, height, { fit: "fill" }).removeAlpha().raw().toBuffer());
  const face = raw[raw.length - 1];
  const out = Buffer.alloc(width * height * 3);
  const cx = PIE.middle[0] * width;
  const cy = PIE.middle[1] * height;
  const rim = PIE.faceRadius * width;
  const count = PIE.slices.length;
  const span = 360 / count;
  const rad = Math.PI / 180;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const far = Math.hypot(dx, dy);
      // Degrees clockwise from twelve o'clock, counted from the first cut.
      const turn = (((Math.atan2(dx, -dy) / rad - PIE.from) % 360) + 360) % 360;
      const slice = Math.min(count - 1, Math.floor(turn / span));
      const into = turn - slice * span;
      const before = far * Math.sin(into * rad);
      const after = far * Math.sin((span - into) * rad);
      let other = slice;
      let share = 1;
      if (before < 0.5) {
        other = (slice + count - 1) % count;
        share = 0.5 + before;
      } else if (after < 0.5) {
        other = (slice + 1) % count;
        share = 0.5 + after;
      }
      // The face in the middle is one picture, whole.
      const inFace = Math.min(1, Math.max(0, rim - far + 0.5));
      const at = (y * width + x) * 3;
      for (let c = 0; c < 3; c++) {
        const cut = raw[slice][at + c] * share + raw[other][at + c] * (1 - share);
        out[at + c] = Math.round(face[at + c] * inFace + cut * (1 - inFace));
      }
    }
  }
  const largest = width;
  const widths = widthsFor(largest);
  for (const size of widths) {
    await sharp(out, { raw: { width, height, channels: 3 } })
      .resize({ width: size, kernel: "lanczos3" })
      .webp({ quality: 84, effort: 5, smartSubsample: true })
      .toFile(join(OUT, `${PIE.name}-${size}.webp`));
  }
  list[PIE.name] = { w: largest, h: height, widths: widths.sort((a, b) => a - b) };
  console.log(`${PIE.name}  ${largest} x ${height}  [${widths.join(", ")}]`);
}

if (wanted(PIE.name)) await makePie();

const hex = (rgb) => `#${rgb.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;

// Three colours of one shared song page, read from its pixels: the page (the empty ground at the right
// edge), the ink (the darkest letters of the title) and the deep one (the Listen button, the part with the
// most colour). The sheet on my page takes them when its song is chosen.
async function shareColours(source) {
  const wide = 480;
  const high = 300;
  const data = await sharp(source).resize(wide, high, { fit: "fill" }).removeAlpha().raw().toBuffer();
  const part = (left, top, right, bottom) => {
    const pixels = [];
    for (let y = Math.round(top * high); y < Math.round(bottom * high); y++) {
      for (let x = Math.round(left * wide); x < Math.round(right * wide); x++) {
        const at = (y * wide + x) * 3;
        const rgb = [data[at], data[at + 1], data[at + 2]];
        const [light, a, b] = oklab(...rgb);
        pixels.push({ rgb, light, chroma: Math.hypot(a, b) });
      }
    }
    return pixels;
  };
  const mean = (pixels) => [0, 1, 2].map((c) => pixels.reduce((sum, pixel) => sum + pixel.rgb[c], 0) / pixels.length);
  const words = part(0.53, 0.3, 0.84, 0.7);
  const darkest = [...words].sort((one, two) => one.light - two.light).slice(0, Math.round(words.length * 0.012));
  const strongest = [...words].sort((one, two) => two.chroma - one.chroma).slice(0, Math.round(words.length * 0.03));
  const ink = mean(darkest);
  return { page: hex(mean(part(0.86, 0.08, 0.98, 0.92))), deep: hex(mean(strongest)), ink: hex(ink), shade: ink.map(Math.round).join(" ") };
}

/** The title as the page writes it: without "Remastered 2014" or the words in brackets after it. */
const shortTitle = (name) => (name.includes(" - ") ? name.split(" - ")[0] : name.replace(/\s*\([^)]*\)$/, ""));

if (wanted("share-")) {
  const tracks = existsSync(SHARE.names) ? JSON.parse(readFileSync(SHARE.names, "utf8")).tracks : [];
  const songs = [];
  for (const number of SHARE.order) {
    const computer = fresh(`share/pc-${number}.jpg`);
    const track = tracks.find((each) => each.id === `track_mock_${Number(number)}`);
    if (!existsSync(computer) || !track) {
      missing.push(`shared song ${number}`);
      continue;
    }
    await make(`share-pc-${number}`, computer, { sizes: [SHARE.tile, SHARE.computer] });
    await make(`share-phone-${number}`, fresh(`share/phone-${number}.jpg`), { sizes: [SHARE.phone] });
    songs.push({
      number,
      title: shortTitle(track.name),
      artist: track.artists.map((artist) => artist.name).join(", "),
      ...(await shareColours(computer)),
    });
  }
  // What a chat shows for the link of one of them.
  await make("share-card", fresh("share-card-5.jpg"), { max: 900 });
  writeFileSync(SHARE.list, `${JSON.stringify(songs, null, 2)}\n`);
  console.log(`shared songs  ${songs.length}`);
}

if (wanted("sticker-")) {
  const stickers = {};
  mkdirSync(join(OUT, "stickers"), { recursive: true });
  for (const name of STICKERS) {
    const source = top(`stickers/cut/${name}.png`);
    if (!existsSync(source)) {
      missing.push(`sticker ${name}: ${source}`);
      continue;
    }
    // On the wall a sticker is at most 96 px high, so 200 px is twice that.
    const { info } = await sharp(source)
      .resize({ height: 200, withoutEnlargement: true, kernel: "lanczos3" })
      .webp({ quality: 86, alphaQuality: 92, effort: 5 })
      .toFile(join(OUT, "stickers", `${SAVED_AS[name] ?? name}.webp`))
      .then((info) => ({ info }));
    stickers[SAVED_AS[name] ?? name] = [info.width, info.height];
  }
  list.stickers = stickers;
  console.log(`stickers  ${Object.keys(stickers).length}`);
}

if (wanted("film")) {
  const films = {};
  for (const name of FILMS) {
    const poster = fresh(`${name}-poster.webp`);
    if (!existsSync(poster) || !existsSync(fresh(`${name}.mp4`))) {
      missing.push(`film ${name}`);
      continue;
    }
    const { width, height } = await sharp(poster).metadata();
    for (const file of [`${name}.mp4`, `${name}.webm`, `${name}-poster.webp`]) {
      if (existsSync(fresh(file))) copyFileSync(fresh(file), join(OUT, file));
    }
    films[name] = {
      w: width,
      h: height,
      mp4: `${name}.mp4`,
      ...(existsSync(fresh(`${name}.webm`)) ? { webm: `${name}.webm` } : {}),
      poster: `${name}-poster.webp`,
      ...(height / width >= WHOLE_PHONE ? { tint: await tintOf(poster) } : {}),
    };
  }
  list.films = films;
  console.log(`films  ${Object.keys(films).length}`);
}

writeFileSync(LIST, `${JSON.stringify(list, null, 2)}\n`);
if (missing.length) console.log(`\nNot found, left out:\n  ${missing.join("\n  ")}`);
console.log(`\nPictures in ${OUT}\nSizes in ${LIST}`);
