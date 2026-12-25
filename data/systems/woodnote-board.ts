// The whiteboard of woodnote (/work/woodnote/system): eight parts and five journeys.
//
// Where the facts come from: github.com/vpn-cli/woodnote at commit e93f5cc (23 Dec 2026), which is
// the tag v1.0.0. The comment beside a hop names the file and the lines it was read from.
// woodnote has no server. So the board shows two ways: from a press to a sound (the upper part),
// and from a commit to npm (the lower part). A thing that is not in the code at that commit is not
// on the board.
//
// A lane has two paths, so a journey puts at most two arrows between the same two parts. Where the
// code takes more steps than that, the arrow says the short thing and the sentence under the board
// says the rest.

import type { BoardData, BoardSource } from "@/components/system-study/board/types";

/** The commit every file link points at. */
export const WOODNOTE_AT = "e93f5cc";

const REPO = "https://github.com/vpn-cli/woodnote";
const src = (...paths: string[]): BoardSource[] => paths.map((path) => ({ path, href: `${REPO}/blob/${WOODNOTE_AT}/${encodeURI(path)}` }));

export const woodnoteBoard: BoardData = {
  title: "The eight parts, and five journeys through them",
  hint: "Choose a journey. The board draws it, arrow after arrow.",
  describes:
    "A whiteboard drawing of the eight parts. On the left a browser window: any page, with its controls and with the saved choice, sound on or off. In the middle the four parts of woodnote, inside one thin dashed frame, because they run inside that page's own code: the listener and the rules above, the player and the instrument below. The instrument is a row of wooden bars with a mallet. On the right a loudspeaker: the browser's audio. Under them two clouds, npm and GitHub. A dashed line runs from npm up to the page, and a sentence in my handwriting stands beside it: what travels is code, the sound is made at the press. The chosen journey is drawn as numbered arrows, and the same steps are written in the list under the board.",
  drag: "you can drag the parts",
  moods: { "RULE 6": "good", "RULE 8": "plain", "+4 ms": "good", OFF: "bad", HELD: "bad", "3 OF 3": "good" },
  sources: src(
    "src/attach.ts",
    "src/cues.ts",
    "src/woodnote.ts",
    "src/page.ts",
    "src/settings.ts",
    "src/sounds.ts",
    "src/tuning.ts",
    "src/kits.ts",
    "src/synth.ts",
    ".github/workflows/ci.yml",
    ".github/workflows/release.yml",
    "RELEASING.md",
    "package.json"
  ),
  // The listener, the rules and the player are sheets of code (card): they run inside the page. The instrument is a
  // row of wooden bars (bars), and the browser's audio is a loudspeaker (speaker).
  nodes: [
    {
      id: "page",
      part: "browser",
      name: "Any page",
      sub: "HTML that I never saw",
      address: "a.example",
      screen: "cards",
      notes: [
        { name: "its controls", what: "roles and states", icon: "list" }, // src/cues.ts:84-119
        { name: "localStorage", what: "woodnote: on, off", icon: "store" }, // src/settings.ts:37-38, 173-177, 203
      ],
    },
    {
      id: "listener",
      part: "card",
      name: "The listener",
      sub: "attachSounds()",
      rows: [
        { icon: "eye", text: "13 listeners, one root" }, // src/attach.ts:254-283
        { icon: "shield", text: "it stops no event" }, // src/attach.ts:282
        { icon: "phone", text: "touch: at the click" }, // src/attach.ts:132-170
      ],
    },
    {
      id: "rules",
      part: "card",
      name: "The rules",
      sub: "eight, first match wins",
      rows: [
        { text: "1  silenced or disabled" }, // src/cues.ts:85
        { text: "2  data-sound names it" }, // src/cues.ts:87-88
        { text: "3 to 7  role and state" }, // src/cues.ts:90-116
        { text: "8  else: tap" }, // src/cues.ts:118
      ],
    },
    {
      id: "player",
      part: "card",
      name: "The player",
      sub: "playSound()",
      rows: [
        { icon: "gate", text: "sound on or off" }, // src/woodnote.ts:227
        { icon: "again", text: "40 ms: no repeat" }, // src/woodnote.ts:229-236
        { icon: "clock", text: "waits up to 500 ms" }, // src/woodnote.ts:79, 214-221
      ],
    },
    {
      id: "instrument",
      part: "bars",
      name: "The instrument",
      rows: [
        { text: "39 recipes, no files" }, // src/sounds.ts:12-52, 135-460
        { text: "a room and a limiter" }, // src/synth.ts:156-191
      ],
    },
    {
      id: "speaker",
      part: "speaker",
      name: "Web Audio",
      sub: "the browser's",
      rows: [
        { text: "silent until a press" }, // src/page.ts:78-86
        { text: "its clock can stop" }, // src/woodnote.ts:181-185, 229-230
      ],
    },
    {
      id: "github",
      part: "cloud",
      hue: "ink",
      name: "GitHub",
      sub: "my two workflows", // .github/workflows/ci.yml, release.yml
      logos: ["github", "actions"],
    },
    {
      id: "npm",
      part: "cloud",
      hue: "red",
      name: "npm",
      sub: "staged, then my yes", // RELEASING.md:5, 22
      logos: ["npm"],
    },
  ],

  // For a computer. The lower right corner stays empty: the page's narrator stands there.
  // The four parts of woodnote stand in a square: the listener and the rules above, the player and
  // the instrument below. The row between them is kept free for the one arrow from the player to
  // the browser's audio.
  wide: {
    w: 1320,
    h: 780,
    places: [
      { id: "page", x: 24, y: 200, w: 216 },
      { id: "listener", x: 394, y: 152, w: 250, h: 150, words: "inside" },
      { id: "rules", x: 806, y: 152, w: 250, h: 172, words: "inside" },
      { id: "player", x: 394, y: 428, w: 250, h: 150, words: "inside" },
      { id: "instrument", x: 826, y: 466, w: 150, h: 72 },
      { id: "speaker", x: 1180, y: 391, w: 84, h: 108, words: "under" },
      { id: "npm", x: 324, y: 690, rx: 112, ry: 50 },
      { id: "github", x: 800, y: 690, rx: 118, ry: 50 },
    ],
    lanes: [
      { ends: ["page", "listener"], from: { side: "right", at: 0.12 }, to: { side: "left", at: 0.6 }, gap: 20, bow: 8, chars: 9, nudge: [[-6, 0], null] },
      { ends: ["listener", "rules"], from: { side: "right", at: 0.6 }, to: { side: "left", at: 0.52 }, gap: 40, bow: 12, chars: [10, 9] },
      { ends: ["listener", "player"], from: { side: "bottom", at: 0.45 }, to: { side: "top", at: 0.45 }, gap: 30, bow: 8, chars: 13 },
      { ends: ["player", "instrument"], from: { side: "right", at: 0.62 }, to: { side: "left", at: 0.76 }, gap: 20, bow: 8, chars: 13, nudge: [[0, -12], null] },
      { ends: ["page", "player"], from: { side: "right", at: 0.8 }, to: { side: "left", at: 0.3 }, gap: 20, bow: 8, chars: 9, nudge: [[-6, -12], null] },
      { ends: ["instrument", "speaker"], from: { side: "right", at: 0.5 }, to: { side: "left", at: 0.8 }, gap: 16, bow: 6, chars: 7, nudge: [[38, 0], null] },
      { ends: ["player", "speaker"], from: { side: "top", at: 0.93 }, to: { side: "left", at: 0.05 }, gap: 16, bow: 8, chars: 12, nudge: [[-168, 0], null] },
      { ends: ["github", "npm"], from: { side: "left", at: 0.5 }, to: { side: "right", at: 0.5 }, gap: 16, bow: -6, chars: [22, 18] },
    ],
    threads: [
      { ends: ["npm", "page"], from: [-18, -52], to: [208, 351], pull: [[-6, -30], [8, 30]], hue: "green", says: "what travels is code. the sound is made at the press", chars: 18, note: [-157, -6] },
    ],
    // The four parts that are woodnote. They are not a server: they run in the page that installed them.
    frames: [{ x: 372, y: 118, w: 696, h: 486, text: "woodnote, inside the page's own code" }],
  },

  // For a phone. The code comes from above: GitHub, npm, then the page. A press goes down from the page.
  // An arrow carries only what travels: the sentence is in the list under the board. The frame's words are
  // shorter here, so that the first arrow can pass beside them.
  tall: {
    w: 452,
    h: 1366,
    words: "carries",
    places: [
      { id: "github", x: 100, y: 110, rx: 80, ry: 34, bare: true },
      { id: "npm", x: 366, y: 110, rx: 60, ry: 32, bare: true },
      { id: "page", x: 14, y: 296, w: 424, flat: true },
      { id: "listener", x: 60, y: 590, w: 224, h: 128, words: "inside" },
      { id: "rules", x: 14, y: 830, w: 216, h: 148, words: "inside" },
      { id: "player", x: 244, y: 830, w: 200, h: 128, words: "inside" },
      { id: "instrument", x: 40, y: 1060, w: 130, h: 64, words: "under" },
      { id: "speaker", x: 356, y: 1252, w: 70, h: 92, words: "left" },
    ],
    lanes: [
      { ends: ["github", "npm"], from: { side: "right", at: 0.5 }, to: { side: "left", at: 0.5 }, gap: 14, bow: 6, chars: [8, 10] },
      { ends: ["page", "listener"], from: { side: "bottom", at: 0.565 }, to: { side: "top", at: 0.865 }, gap: 18, bow: 6, chars: 10 },
      { ends: ["page", "player"], from: { side: "bottom", at: 0.92 }, to: { side: "top", at: 0.8 }, gap: 18, bow: -6, chars: 8 },
      { ends: ["listener", "rules"], from: { side: "bottom", at: 0.357 }, to: { side: "top", at: 0.583 }, gap: 26, bow: 8, chars: 8 },
      { ends: ["listener", "player"], from: { side: "bottom", at: 0.9 }, to: { side: "top", at: 0.1 }, gap: 16, bow: 6, chars: 8 },
      { ends: ["player", "instrument"], from: { side: "bottom", at: 0.15 }, to: { side: "top", at: 0.85 }, gap: 14, bow: 6, chars: 9, nudge: [[-22, 0], null] },
      { ends: ["player", "speaker"], from: { side: "bottom", at: 0.8 }, to: { side: "top", at: 0.68 }, gap: 14, bow: -6, chars: 8, nudge: [[0, -75], null] },
      { ends: ["instrument", "speaker"], from: { side: "right", at: 0.6 }, to: { side: "top", at: 0.25 }, gap: 14, bow: 6, chars: 8 },
    ],
    threads: [
      { ends: ["npm", "page"], from: [-4, 36], to: [384, -8], pull: [[2, 30], [-2, -30]], hue: "green", says: "what travels is code. the sound is made at the press", chars: 30, note: [-228, -22] },
    ],
    frames: [{ x: 6, y: 560, w: 440, h: 654, text: "woodnote, in the page" }],
  },

  // The small drawing for another page: names only, and the first journey.
  mini: {
    w: 680,
    h: 340,
    places: [
      { id: "page", x: 16, y: 92, w: 142, h: 132 },
      { id: "listener", x: 218, y: 56, w: 172, h: 50, words: "inside" },
      { id: "rules", x: 486, y: 56, w: 146, h: 50, words: "inside" },
      { id: "player", x: 218, y: 190, w: 160, h: 50, words: "inside" },
      { id: "instrument", x: 440, y: 198, w: 96, h: 46 },
      { id: "speaker", x: 604, y: 272, w: 42, h: 58, words: "left" },
      { id: "npm", x: 112, y: 298, rx: 54, ry: 24 },
      { id: "github", x: 330, y: 298, rx: 84, ry: 26 },
    ],
    lanes: [
      { ends: ["page", "listener"], from: { side: "right", at: 0.2 }, to: { side: "left", at: 0.6 }, gap: 16, bow: 8 },
      { ends: ["listener", "rules"], from: { side: "right", at: 0.5 }, to: { side: "left", at: 0.5 }, gap: 26, bow: 10 },
      { ends: ["listener", "player"], from: { side: "bottom", at: 0.4 }, to: { side: "top", at: 0.43 }, gap: 20, bow: 8 },
      { ends: ["player", "instrument"], from: { side: "right", at: 0.6 }, to: { side: "left", at: 0.5 }, gap: 14, bow: 6 },
      { ends: ["page", "player"], from: { side: "right", at: 0.85 }, to: { side: "left", at: 0.5 }, gap: 14, bow: 6 },
      { ends: ["instrument", "speaker"], from: { side: "right", at: 0.7 }, to: { side: "top", at: 0.5 }, gap: 14, bow: 6 },
      { ends: ["github", "npm"], from: { side: "left", at: 0.5 }, to: { side: "right", at: 0.5 }, gap: 14, bow: -6 },
    ],
    threads: [{ ends: ["npm", "page"], from: [-8, -26], to: [80, 140], pull: [[-2, -12], [2, 12]], hue: "green" }],
    frames: [{ x: 206, y: 38, w: 444, h: 220, text: "woodnote, inside the page's own code" }],
  },

  journeys: [
    {
      id: "tab",
      label: "A tab is pressed",
      icon: "note",
      hops: [
        // src/attach.ts:137-141, 94-102, 255, 282-283; src/cues.ts:13-14
        {
          from: "page",
          to: "listener",
          text: "The visitor presses the third of three tabs. The listener stands at the document, in the capture phase. It walks the path of the event outwards and takes the first thing that can be pressed. Only the main button counts.",
          says: "a press",
          carries: "the press",
        },
        // src/attach.ts:105-119; src/cues.ts:84-88
        { from: "listener", to: "rules", text: "The rules read four things from the tab: is it silenced or disabled, does it name a sound, what is its role, what is its state.", says: "what is this?", carries: "the tab" },
        // src/cues.ts:103-106, 68-72, 48-51; test/cues.test.mjs:75-83
        {
          from: "rules",
          to: "listener",
          text: "Rule 6 of 8 matches: the role is tab, and aria-selected is not true. Its place among the tabs of its tab list is 2, counted from 0.",
          says: "a tab, the third",
          carries: "select, step 2",
          stamp: "RULE 6",
        },
        // src/attach.ts:115-119, 149, 35-38
        { from: "listener", to: "player", text: 'One call: playSound("select", { step: 2, x }). x is where the pointer is across the window, from 0 to 1.', says: "select, step 2", carries: "select, step 2" },
        // src/woodnote.ts:226-239, 186-196
        {
          from: "player",
          to: "instrument",
          text: "Four checks in this order: a known name, sound on, an engine, and no select at step 2 in the last 40 ms. Audio runs, so the sound is laid out for 4 ms from now.",
          says: "clear: play",
          carries: "the order",
          stamp: "+4 ms",
        },
        // src/sounds.ts:149-155; src/tuning.ts:78-84; src/kits.ts:26-31; src/woodnote.ts:129-145; src/synth.ts:156-191, 240-256
        {
          from: "instrument",
          to: "speaker",
          text: "Note 7 of D major is F#5, about 740 Hz. The wood kit plays it as a sine, a quiet overtone at 3.99 times its pitch, and a tick of noise. 14 % also goes to the room. Everything passes one limiter. Counted in the code: 13 audio nodes.",
          says: "F#5 on wood",
          carries: "13 audio nodes",
        },
      ],
      end: 'No audio file was loaded. The page said role="tab". It never named a sound.',
    },
    {
      id: "off",
      label: "Sound is off",
      icon: "cross",
      hops: [
        // src/attach.ts:137-150
        { from: "page", to: "listener", text: "The visitor switched sound off some time ago. Now they press a plain button.", says: "a press", carries: "the press" },
        // src/attach.ts:105-119
        { from: "listener", to: "rules", text: "The listener and the rules work as always.", says: "what is this?", carries: "the button" },
        // src/cues.ts:118
        { from: "rules", to: "listener", text: "No rule before the last one matches, so the last one does: tap.", says: "a button: tap", carries: "tap", stamp: "RULE 8" },
        // src/attach.ts:115-119
        { from: "listener", to: "player", text: 'One call: playSound("tap", { x }).', says: "a tap", carries: "tap" },
        // src/settings.ts:129-132, 173-196; src/woodnote.ts:227
        {
          from: "player",
          to: "page",
          text: 'The player reads the choice the first time it needs it: localStorage, key "woodnote". After that it keeps it in memory. Any value but "off" counts as on. No value means the page\'s default.',
          says: "sound: on or off?",
          carries: "the question",
          stamp: "OFF",
        },
      ],
      // src/woodnote.ts:177-179, 227-228; src/synth.ts:217-237
      end: "The player stops at its second check: no engine is built and no audio context is made. Switching off also fades what is playing within 30 ms.",
    },
    {
      id: "early",
      label: "Too early",
      icon: "clock",
      hops: [
        // src/woodnote.ts:226-228
        { from: "page", to: "player", text: 'While the page loads, its own code asks for a sound: playSound("success"). Nobody has pressed anything yet.', says: "play success", carries: "a call" },
        // src/page.ts:53-76, 83-86, 98-103; src/woodnote.ts:79, 181-185, 194-200, 214-223
        {
          from: "player",
          to: "speaker",
          text: "The player makes the page's one audio context. The browser keeps it suspended until a first press, and its clock stands still. Nothing is scheduled on a held clock. The sound waits for at most 500 ms. Then it is dropped, not kept for later.",
          says: "running? I wait 500 ms",
          carries: "the question",
          stamp: "HELD",
        },
        // src/attach.ts:137-150
        { from: "page", to: "listener", text: "Three seconds later the visitor presses a button.", says: "the first press", carries: "the press" },
        // src/attach.ts:115-119, 252, 264-265; src/page.ts:98-108
        { from: "listener", to: "player", text: "The browser allows sound now, so the player asks the audio context to start.", says: "a tap", carries: "tap" },
        // src/woodnote.ts:198-213
        {
          from: "player",
          to: "instrument",
          text: 'When the context says "running" and its clock has moved, the tap is laid out. The old success is gone. It does not play now.',
          says: "tap. only tap",
          carries: "the order",
        },
        // test/browser.test.mjs:833-850
        { from: "instrument", to: "speaker", text: "In the test, the first press starts as many sound sources as the second press.", says: "tap, on time", carries: "8 audio nodes" },
      ],
      // README.md:40
      end: 'A sound is on time, or it is not played. A sound for the arrival of the page can ask for a longer wait: playSound("landing", { waitMs: 8000 }).',
    },
    {
      id: "quick",
      label: "Quick presses",
      icon: "bolt",
      hops: [
        // src/attach.ts:19, 196-217; src/cues.ts:26
        {
          from: "page",
          to: "listener",
          text: "The focus is in a tab list, and the visitor holds the right arrow key. An arrow key there is no press. So the listener watches the tab list for 250 ms, for a change of aria-selected.",
          says: "arrow key, held",
          carries: "the key",
        },
        // src/attach.ts:203-210; test/browser.test.mjs:455-483
        { from: "listener", to: "rules", text: "Each time another tab becomes the chosen one, the listener asks for its sound. Focus that moves alone makes no sound.", says: "the choice moved", carries: "the new tab" },
        // src/cues.ts:75-78
        { from: "rules", to: "listener", text: "The answer is select, on the note of the new tab's place.", says: "select, its note", carries: "select" },
        // src/woodnote.ts:75-76, 229-236; test/browser.test.mjs:1261-1280
        {
          from: "listener",
          to: "player",
          text: "Three orders in a row: steps 1, 2 and 3. Another step is another note, so it is another press, and none of the three is dropped. The same name at the same step inside 40 ms on the wall clock counts as one press heard twice, and the second one is dropped.",
          says: "steps 1, 2, 3",
          carries: "three orders",
          stamp: "3 OF 3",
        },
        // src/synth.ts:240-256; src/sounds.ts:149-155; src/tuning.ts:27-32
        {
          from: "player",
          to: "instrument",
          text: "Each sound gets its own voice: a gain, a panner and a send to the room. There is no limit on voices. The three notes are E5, F#5 and A5, from one scale of five notes.",
          says: "three notes",
          carries: "three voices",
        },
        // src/synth.ts:42, 156-176
        {
          from: "instrument",
          to: "speaker",
          text: "Every voice of this woodnote ends in one limiter: threshold -6 dB, ratio 12, attack 2 ms, release 100 ms. After it the master gain, 0.68 times the volume.",
          says: "one limiter",
          carries: "the sum",
        },
      ],
      end: "The brake is not a count of voices. It is 40 ms for each name and step, and one limiter holds the sum down.",
    },
    {
      id: "ship",
      label: "A version ships",
      icon: "parcel",
      hops: [
        // .github/workflows/release.yml:7-58; .github/workflows/ci.yml:14-56
        {
          from: "github",
          to: "npm",
          text: "I publish a release on GitHub. One job compares the tag with the version in package.json. Another runs every check a push gets: the types, the tests in Node and in Chrome, four size budgets, then the browser tests again in Firefox and in WebKit. When both have passed, the last job builds the package and stages it on npm, with an identity that GitHub gives the run. No token is stored.",
          says: "all checks passed. stage 1.0.0",
          carries: "the package",
        },
        // .github/workflows/release.yml:60-80; RELEASING.md:5-6
        {
          from: "npm",
          to: "github",
          text: "npm keeps the version back: it is staged, not live. GitHub goes on at once. Its next job publishes the same build to GitHub Packages, and that one is live without my approval.",
          says: "staged. waiting for my yes",
          carries: "the answer",
        },
        // RELEASING.md:22; package.json:55-58; README.md:21-23
        {
          from: "npm",
          to: "page",
          text: "I approve the staged version on npmjs.com with a security key. Then it is live, and a page can install it: dist and bin, code only.",
          says: "npm i woodnote",
          carries: "dist and bin",
        },
      ],
      // .github/workflows/release.yml:15-33
      end: "A wrong tag, one failing test in one browser, or one bundle over its budget: the staging never starts.",
    },
  ],
};
