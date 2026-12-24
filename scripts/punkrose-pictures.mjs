// Makes every picture the punkrose case study shows (public/projects/punkrose) and the list the page
// reads their sizes from (data/punkrose-pictures.json).
//
//   node scripts/punkrose-pictures.mjs            every picture
//   node scripts/punkrose-pictures.mjs real- film  only the pictures whose name starts with one of these
//
// The sources are the screenshots kept beside the app, outside this repo:
//   STUDY  D:/Projects/punkrose-portfolio             the pictures of the written study (invented songs)
//   NEW    D:/Projects/spotify-wrapper-logs/portfolio-fun/pictures   the app on 25 Dec 2026, with my own playlists
// Nothing is drawn or changed here: a picture is cut to the part the page talks about, made smaller and
// saved as WebP. Each one is saved at up to three widths, so a phone does not download a computer's copy.
// docs/case-study-captures.md says what each picture shows.

import { execFileSync } from "node:child_process";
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
  ["first-computer", cs("first-day/computer-1-home.png"), { max: 2400 }],
  ["now-computer", cs("today/computer-1-home.png"), { max: 2400 }],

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
  // One design, five more albums
  ["real-blue-player", fresh("phone-colour-blue-player.png")],
  ["real-cream-player", fresh("phone-colour-cream-player.png")],
  ["real-green-player", fresh("phone-colour-green-player.png")],
  ["real-night-player", fresh("phone-colour-night-player.png")],
  ["real-yellow-player", fresh("phone-colour-yellow-player.png")],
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

  // ── The materials, close up ──
  ["mat-record", fresh("phone-player.png"), { crop: [0, 210, 1170, 1150], max: 1170 }],
  ["mat-deck", fresh("phone-player.png"), { crop: [0, 1890, 1170, 642], max: 1170 }],
  ["mat-stickers", fresh("phone-home.png"), { crop: [0, 860, 1170, 800], max: 1170 }],
  ["mat-shelf", fresh("phone-more.png"), { crop: [0, 440, 1170, 1320], max: 1170 }],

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
  ["drag-1", cs("queue-drag/1-rest.png"), { crop: [0, 640, 1170, 1090] }],
  ["drag-2", cs("queue-drag/2-lifted.png"), { crop: [0, 640, 1170, 1090] }],
  ["drag-3", cs("queue-drag/3-room.png"), { crop: [0, 640, 1170, 1090] }],
  ["drag-4", cs("queue-drag/4-dropped.png"), { crop: [0, 640, 1170, 1090] }],
  ["menu-1", cs("snoopy-menu/1-hold.png"), { crop: [330, 1860, 840, 672] }],
  ["menu-2", cs("snoopy-menu/2-slide-queue.png"), { crop: [330, 1860, 840, 672] }],
  ["menu-3", cs("snoopy-menu/2-slide-recent.png"), { crop: [330, 1860, 840, 672] }],
  ["pull-0", top("swipe-close/pull-0.jpg")],
  ["pull-1", top("swipe-close/pull-1.jpg")],
  ["pull-2", top("swipe-close/pull-2.jpg")],
  ["pull-3", top("swipe-close/pull-3.jpg")],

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

// The films (NEW): each one is a short loop with no sound; the light dot in it is the finger. The films
// of one phone are copied as they are. The wide film stands on the cover, where it loads before the first
// scroll, so ffmpeg (on the PATH) packs it again at about half the weight.
const FILMS = ["film", "film-colour", "film-swipe", "film-queue-drag", "film-snoopy", "film-record", "film-christmas"];
const COVER_FILM = "film";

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

const only = process.argv.slice(2);
const wanted = (name) => only.length === 0 || only.some((start) => name.startsWith(start));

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

async function make(name, source, { crop, max } = {}) {
  if (!existsSync(source)) {
    missing.push(`${name}: ${source}`);
    return;
  }
  const meta = await sharp(source).metadata();
  const box = crop
    ? { left: crop[0], top: crop[1], width: Math.min(crop[2], meta.width - crop[0]), height: Math.min(crop[3], meta.height - crop[1]) }
    : { left: 0, top: 0, width: meta.width, height: meta.height };
  const largest = Math.min(max ?? PHONE, box.width);
  const widths = widthsFor(largest);
  for (const width of widths) {
    await sharp(source)
      .extract(box)
      .resize({ width, kernel: "lanczos3" })
      // Screens are flat colour and small text: sharp chroma keeps the letters crisp.
      .webp({ quality: 82, alphaQuality: 92, effort: 5, smartSubsample: true })
      .toFile(join(OUT, `${name}-${width}.webp`));
  }
  list[name] = { w: largest, h: Math.round((largest * box.height) / box.width), widths: widths.sort((a, b) => a - b) };
  console.log(`${name}  ${list[name].w} x ${list[name].h}  [${list[name].widths.join(", ")}]`);
}

for (const [name, source, options] of PICTURES) {
  if (wanted(name)) await make(name, source, options);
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
    if (name === COVER_FILM) {
      const from = fresh(`${name}.mp4`);
      const quiet = ["-y", "-v", "error", "-i", from, "-an", "-pix_fmt", "yuv420p"];
      execFileSync("ffmpeg", [...quiet, "-c:v", "libvpx-vp9", "-crf", "38", "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "1", "-g", "150", join(OUT, `${name}.webm`)]);
      execFileSync("ffmpeg", [...quiet, "-c:v", "libx264", "-crf", "25", "-preset", "veryslow", "-movflags", "+faststart", join(OUT, `${name}.mp4`)]);
    }
    films[name] = {
      w: width,
      h: height,
      mp4: `${name}.mp4`,
      ...(existsSync(fresh(`${name}.webm`)) ? { webm: `${name}.webm` } : {}),
      poster: `${name}-poster.webp`,
    };
  }
  list.films = films;
  console.log(`films  ${Object.keys(films).length}`);
}

writeFileSync(LIST, `${JSON.stringify(list, null, 2)}\n`);
if (missing.length) console.log(`\nNot found, left out:\n  ${missing.join("\n  ")}`);
console.log(`\nPictures in ${OUT}\nSizes in ${LIST}`);
