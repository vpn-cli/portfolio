// The system page of woodnote (/work/woodnote/system).
//
// Where the facts come from: github.com/vpn-cli/woodnote at commit e93f5cc (23 Dec 2026), which the tag v1.0.0
// points at. The code was read, nothing was run. The sizes and the test counts are those of the release run of
// 23 December 2026. The speed numbers are the README's own: they were measured before the last five changes to
// src/, and the page says so beside them. woodnote has no server, so "the system" is two ways: from a press to
// a sound, and from a commit to npm. The board is in woodnote-board.ts, the live drawing in
// components/system-study/live/woodnote.tsx.

import type { Source, SystemPage } from "@/components/system-study/types";
import { WOODNOTE_AT, woodnoteBoard } from "./woodnote-board";

const REPO = "https://github.com/vpn-cli/woodnote";

/** A file at the commit, or some of its lines: file(PLAYER, "226-239"). */
const file = (path: string, lines?: string): Source => ({
  path,
  href: `${REPO}/blob/${WOODNOTE_AT}/${path}${lines ? `#L${lines.replace("-", "-L")}` : ""}`,
});

const ATTACH = "src/attach.ts";
const CUES = "src/cues.ts";
const PLAYER = "src/woodnote.ts";
const SETTINGS = "src/settings.ts";
const PAGE = "src/page.ts";
const SOUNDS = "src/sounds.ts";
const SYNTH = "src/synth.ts";
const KITS = "src/kits.ts";
const TUNING = "src/tuning.ts";
const EXPORT = "src/export.ts";
const INDEX = "src/index.ts";
const REACT = "src/react.ts";
const TOGGLE = "src/toggle.ts";
const BIN = "bin/woodnote.mjs";
const SIZE = "scripts/size.mjs";
const PERF = "scripts/perf.mjs";
const CI = ".github/workflows/ci.yml";
const RELEASE = ".github/workflows/release.yml";
const T_BROWSER = "test/browser.test.mjs";
const T_CUES = "test/cues.test.mjs";
const T_TABS = "test/tabs.test.mjs";
const T_SERVER = "test/server.test.mjs";

export const woodnoteSystem: SystemPage = {
  slug: "woodnote",
  ready: false,
  title: "woodnote",
  lead: "No audio file is loaded. Every sound is built at the press, from code.",
  description:
    "How woodnote works, in two halves. High level: the eight parts between a press and a sound, five journeys through them, and what each choice cost. Low level: the eight rules in their order, one sound written out node by node, the clock that decides if a sound is on time, and the checks a version passes before it ships.",
  board: woodnoteBoard,
  say: "woodnote is an npm package without a server. A page calls it once, and from then on each press gets a sound that fits the control. The hard part is time: a browser keeps a page silent until the first press, and while it does, its audio clock stands still.",

  metrics: [
    {
      value: "39",
      label: "sounds, 0 audio files",
      how: "Counted in the code. The package holds dist and bin.",
    },
    {
      value: "12.5 kB",
      label: "everything in the main entry, minified and gzipped",
      how: "CI fails above 13. Release run of 23 December 2026.",
    },
    {
      value: "124",
      label: "tests: 75 in Node and 49 in Chrome",
      how: "47 of the 49 again in Firefox and in WebKit. Release run of 23 December 2026.",
    },
  ],

  // ━━━ HIGH LEVEL ━━━
  high: {
    holds: "eight parts, five journeys, the choices",
    blocks: [
      {
        kind: "must",
        id: "must",
        star: "S",
        hand: "the brief",
        heading: "What the system must do",
        does: [
          "hear every press on a page that I never saw, with one call",
          "choose a sound from what the control says about itself: its role and its state",
          "make the sound in the browser, at the press",
          "keep every tuned sound in one five-note scale",
          "give the visitor one switch, and follow it in every open tab",
        ],
        is: [
          "small: 12.5 kB for the main entry, and no dependencies",
          "on time: a sound that can't start within its wait is dropped, not played late",
          "silent when the visitor says so: off stops what is playing within 30 ms",
          "harmless to the page: the listeners are passive and stop no event",
        ],
        not: [
          "recorded sound: a page adds its own sounds as recipes for the same instruments",
          "a queue, or a limit on voices",
          "a memory for more than one thing: on or off",
        ],
        sources: [file(ATTACH, "254-283"), file(CUES, "84-119"), file(PLAYER, "226-239"), file(SETTINGS, "198-213"), file("package.json")],
      },

      {
        kind: "board",
        id: "board",
        honest: "woodnote has no server. The four sheets in the frame are code inside somebody else's page. The two clouds are the way of a new version.",
        sources: [file(ATTACH), file(CUES), file(PLAYER), file(SYNTH), file(RELEASE)],
      },

      {
        kind: "goals",
        id: "rules",
        star: "T",
        hand: "three rules",
        heading: "The browser decides when a page may make sound",
        goals: [
          {
            title: "The control names the sound",
            target: "Role and state, eight rules",
            detail: "A tab says role=\"tab\", and that is enough. The page names a sound only when it wants another one.",
          },
          {
            title: "On time, or not played",
            target: "4 ms ahead, or a wait with an end",
            detail: "When audio runs, a sound is laid out 4 ms after the call. While the browser holds audio, it waits 500 ms at most and is then dropped.",
          },
          {
            title: "Off means off",
            target: "Silent within 30 ms",
            detail: "A press with sound off builds nothing, not even an audio context. The switch is a promise that the page keeps, not a lock: its code can still force a sound.",
          },
        ],
        sources: [file(CUES, "84-119"), file(PLAYER, "186-239"), file(SYNTH, "217-237")],
      },

      {
        kind: "estimate",
        id: "estimate",
        hand: "a small sum",
        heading: "How many audio files are not in the package?",
        honest: "A calculation, not a measurement.",
        given: [
          "39 sounds. Three of them change their note with a step: select has 7 notes, slide 11, page-in 5.",
          "A page can set 4 kits, 12 keys and 3 scales.",
        ],
        sums: [
          { sum: "36 + 7 + 11 + 5", is: "59", what: "files for one kit, key and scale. The export command writes these." },
          { sum: "4 × 12 × 3", is: "144", what: "settings a page can choose" },
          { sum: "59 × 144", is: "8,496", what: "files, if somebody exported every setting" },
        ],
        so: "So a page chooses among thousands of sounds with three words of config, and downloads none of them.",
        note: "At most: 8 sounds have no note and change only with the kit. That leaves 7,376 that can differ.",
        sources: [file(SOUNDS, "12-52"), file(EXPORT), file(BIN, "116-124"), file(SETTINGS, "7-34")],
      },

      {
        kind: "tradeoffs",
        id: "tradeoffs",
        star: "A",
        hand: "the trade-offs",
        heading: "What each store may be wrong about",
        rows: [
          {
            data: "The visitor's choice: on or off",
            store: "localStorage, under the key woodnote",
            gone: "Storage is blocked: the choice lives in memory until the page is loaded again.",
            choice: "available",
            why: "A sound setting is not worth an error. Both the read and the write are caught.",
          },
          {
            data: "The same choice in a second tab",
            store: "that tab's memory",
            gone: "It is old until the browser's storage event arrives.",
            choice: "available",
            why: "The event makes the tab read again. A test with two tabs holds this.",
          },
          {
            data: "The time of a press",
            store: "the wall clock, not the audio clock",
            gone: "The audio clock stands still while the browser holds audio.",
            choice: "one source",
            why: "The wait and the repeat rule count on the wall clock. Only the notes are laid out on the audio clock.",
          },
          {
            data: "A sound that can't start yet",
            store: "a wait, not a queue",
            gone: "After 500 ms, or the wait that the page gives, it is dropped.",
            choice: "consistent",
            why: "Sounds that wait in line would all play at once, late, on the first press.",
          },
        ],
        honest:
          "The price of the wait: a sound that the page asks for before the first press is lost, unless the page gives it more time. The first press itself can be silent when audio needs more than 500 ms to start.",
        sources: [file(SETTINGS, "149-204"), file(PLAYER, "186-239"), file(T_TABS)],
      },

      {
        kind: "failures",
        id: "failures",
        hand: "when something breaks",
        heading: "Mostly silence, and no error",
        doesWord: "What woodnote does",
        rows: [
          {
            mark: "silent",
            what: "No Web Audio, or no window at all (a server)",
            does: "Every play returns, and attachSounds() gives back an empty function. Nothing throws.",
          },
          {
            mark: "500 ms",
            what: "The browser still holds audio",
            does: "The sound waits 500 ms at most and is then dropped. The browser is not asked to start before a press.",
          },
          {
            mark: "30 s",
            what: "woodnote rested the audio after 30 quiet seconds",
            does: "A mouse move, a focus move or a finger that lands starts the wake before the press.",
          },
          {
            mark: "tap",
            what: "The page names a sound that does not exist",
            does: "The control sounds like what it is. A call by name warns once and stays silent.",
          },
          {
            mark: "once",
            what: "Two copies of the package, or two listeners around one press",
            does: "One press, one sound. Both copies find the same state, and only the nearest listener plays.",
          },
        ],
        sources: [file(PAGE, "19-108"), file(PLAYER, "119-143"), file(SETTINGS, "184-204"), file(CUES, "62-65"), file(T_SERVER)],
      },

      {
        kind: "next",
        id: "next",
        hand: "with ten times the load",
        title: "What I would change, in this order",
        items: [
          "A limit on voices, or nodes that are used again. Today every sound builds new nodes, and the only brake is 40 ms for each name and step.",
          "One limiter for the page. Today each woodnote has its own.",
          "One watch for each group of options. Today each arrow key starts a new one for 250 ms.",
          "Remember a control's place among its neighbours. Today each press asks the page for all of them again.",
        ],
      },
    ],
  },

  // ━━━ LOW LEVEL ━━━
  low: {
    ask: "A sound is on time, or it is not played.",
    holds: "eight rules, one sound node by node, two clocks, a release",
    blocks: [
      {
        kind: "goals",
        id: "eight-rules",
        star: "S",
        starWord: "Selection",
        hand: "the eight rules",
        heading: "Which sound a control gets",
        say: "The first rule that matches wins. This is the order of the code.",
        goals: [
          {
            title: "Silenced or disabled?",
            target: "nothing",
            detail: "data-sound=\"none\" or \"custom\" on it or around it, disabled, or aria-disabled=\"true\".",
          },
          {
            title: "Does data-sound name a sound?",
            target: "that sound",
            detail: "The step comes from data-sound-step. A name that does not exist falls through to the next rules.",
          },
          {
            title: "A summary element?",
            target: "expand or collapse",
            detail: "collapse when its details element is open.",
          },
          {
            title: "Does it have aria-expanded?",
            target: "expand or collapse",
            detail: "collapse when it says \"true\".",
          },
          {
            title: "A switch or a checkbox?",
            target: "select or deselect, step 2",
            detail: "By its role. deselect when aria-checked is \"true\".",
          },
          {
            title: "A tab, a radio button or an option?",
            target: "tap, or select on its place",
            detail: "tap when it is the chosen one. Else select, and the step is its place among its neighbours: the third tab plays the third note.",
          },
          {
            title: "Does it have aria-pressed?",
            target: "a choice, or a switch",
            detail: "With other such buttons in its group it is a choice, as in rule 6. Alone it is a switch, as in rule 5.",
          },
          {
            title: "Nothing of the above",
            target: "tap",
            detail: "A plain button, or a link.",
          },
        ],
        honest: "Before the rules, the listener decides which event is a press. A touch gets its sound at the click, so a scroll stays silent.",
        sources: [file(CUES, "84-119"), file(ATTACH, "132-170"), file(T_CUES)],
      },

      {
        kind: "code",
        id: "recipe",
        hand: "one sound",
        heading: "A sound is a recipe of a few lines",
        say: "This is select, the sound of the third tab on the board.",
        code: {
          filename: "src/sounds.ts, lines 149 to 155",
          language: "typescript",
          code: [
            "select: {",
            "  room: 0.14,",
            "  play: (e, out, at, step) => {",
            "    air(e, out, at, 2600, 2.6, 0.012, 0.2);",
            "    mallet(e, out, at + 0.004, note(5 + (step % 7)), 0.12, 0.42);",
            "  },",
            "},",
          ].join("\n"),
          note: "air() is a tick of noise at the press. mallet() strikes a bar 4 ms later, on a note of the scale. For step 2 in D major that note is F♯5, about 740 Hz.",
          href: `${REPO}/blob/${WOODNOTE_AT}/${SOUNDS}#L149-L155`,
        },
        sources: [file(TUNING, "78-84"), file(KITS, "26-31")],
      },

      {
        kind: "drawers",
        id: "nodes",
        hand: "written out",
        heading: "The same sound as audio nodes: 13, counted in the code",
        labelWord: "nodes",
        noun: "parts",
        groups: [
          {
            name: "The recipe's two lines",
            drawers: [
              { name: "air()", holds: "A tick of air: a noise player, a band-pass filter at 2,600 Hz and a gain.", label: "3", labelNote: "at the press" },
              {
                name: "mallet()",
                holds: "A wooden bar: a sine with its gain, a quiet overtone at 3.99 times its pitch with its gain, and the felt of the mallet as noise, a filter and a gain.",
                label: "7",
                labelNote: "4 ms later",
              },
            ],
          },
          {
            name: "Around them",
            drawers: [{ name: "voice()", holds: "A gain, a panner that puts the sound where the press was, and a gain that sends 14 % to the room.", label: "3" }],
          },
          {
            name: "Shared by every sound, built once for each kit",
            drawers: [
              {
                name: "buildEngine()",
                holds: "The dry path and the room end in one limiter: threshold -6 dB, ratio 12, attack 2 ms, release 100 ms. Then the master gain.",
                label: "6",
              },
            ],
          },
        ],
        notes: [
          "3 + 7 + 3 = 13. Four of them make sound. They play once and are let go. A tap from a press is 8 nodes.",
          "A limiter holds a burst of quick presses down. No test plays a burst and measures it.",
        ],
        sources: [file(SYNTH, "156-256"), file(KITS, "26-31")],
      },

      {
        kind: "code",
        id: "gate",
        star: "T",
        starWord: "Timing",
        hand: "the hardest part",
        heading: "Every sound passes one gate",
        say: "While the browser holds audio, its audio clock stands still. So the gate counts on the wall clock, and a sound gets a wait with an end.",
        code: {
          filename: "src/woodnote.ts, lines 226 to 239",
          language: "typescript",
          code: [
            "function playSound(name: PlayableSound, options: SoundOptions = {}) {",
            "  if (!known(name) || (!settings.isEnabled() && !options.force)) return;",
            "  if (!liveEngine()) return;",
            "  // The same sound twice within a blink is one press heard twice: keep the first. Timed by the wall",
            "  // clock, since the audio clock stands still while the browser holds audio.",
            "  // A note at another step is another press: an arrow key held down in a list moves the choice on.",
            "  const now = performance.now();",
            "  const gap = KEY_SOUNDS.has(name) ? 12 : 40;",
            "  const press = `${name} ${options.step ?? 0}`;",
            "  if (now - (lastPlayed.get(press) ?? -Infinity) < gap) return;",
            "  lastPlayed.set(press, now);",
            "  const waitMs = options.waitMs;",
            "  playWhenLive(name, options, typeof waitMs === \"number\" && waitMs >= 0 ? waitMs : FRESH_MS);",
            "}",
          ].join("\n"),
          note: "Four checks in order: a known name, sound on, an engine, and no repeat within 40 ms. FRESH_MS is 500. playWhenLive plays 4 ms ahead when audio runs. If not, it waits, and drops the sound when the wait is over.",
          href: `${REPO}/blob/${WOODNOTE_AT}/${PLAYER}#L226-L239`,
        },
        honest:
          "The price of the 40 ms: two presses with the same sound and step inside 40 ms are heard as one. Most browser tests let audio start without a press. One test, in Chrome only, runs with the browser's own rule.",
        sources: [file(PLAYER, "186-224"), file(PAGE, "83-108"), file(T_BROWSER, "1297-1328")],
      },

      {
        kind: "live",
        id: "too-early",
        hand: "try it",
        heading: "A sound that is asked for too early",
        say: "Two clocks: the wall clock always runs, and the audio clock starts with the first press.",
        live: "woodnote",
        title: "Too early",
        hint: "Let the page ask for a sound. Then make the first press.",
        result: "success waited 500 ms for audio and was dropped. The first press played tap only.",
        source: file(PLAYER, "186-224"),
        honest: "The drawing imitates a browser that still holds audio. What you hear is the real package, and only when sound is on for this site.",
        sources: [file(PAGE, "83-108"), file(T_BROWSER, "852-880")],
      },

      {
        kind: "sequence",
        id: "order",
        hand: "where the order matters",
        heading: "The switch goes off, and you still hear it go",
        say: "If the goodbye came before the stop, the stop would cut it.",
        lanes: ["The visitor", "The switch", "The settings", "Storage", "The engine"],
        steps: [
          { from: 0, to: 1, text: "A press. The listener leaves the switch alone." },
          { from: 1, to: 2, text: "toggleSound(): the choice in memory is off." },
          { from: 2, to: 3, text: "woodnote = \"off\"" },
          { from: 2, to: 2, text: "Tells the other woodnotes on this page." },
          { from: 2, to: 4, text: "Stop: waiting sounds are called off, the rest fades in 30 ms." },
          { from: 2, to: 1, text: "Now the listeners hear of it. The switch shows off." },
          { from: 1, to: 4, text: "sound-off, forced: two falling notes on a new engine." },
        ],
        honest: "A test holds this order, with a long sound playing.",
        sources: [file(SETTINGS, "198-213"), file(PLAYER, "241-246"), file(TOGGLE, "17-37"), file(T_BROWSER, "641-669")],
      },

      {
        kind: "drawers",
        id: "names",
        hand: "who remembers what",
        heading: "One word is saved",
        say: "Kit, key, scale and volume are the page's to set on every load.",
        noun: "names",
        groups: [
          {
            name: "The page's storage",
            drawers: [{ name: "woodnote", holds: "\"on\" or \"off\". The page can rename the key.", label: "until cleared" }],
          },
          {
            name: "The page's memory",
            drawers: [
              {
                name: "Symbol.for(\"woodnote.page\")",
                holds: "The page's one audio context, the rest timer, who listens at which root, and the page's own sounds. Two copies of the package find the same one.",
                label: "until reload",
              },
              { name: "{name} {step}", holds: "When this sound was last asked for at this step, on the wall clock.", label: "until reload" },
            ],
          },
        ],
        notes: [
          "Fixed times in the code: 4 ms ahead, 40 ms between equal sounds (12 ms for the key sounds), 500 ms of waiting, 250 ms of watching after an arrow key, 30 ms for a fade, 30 s until audio rests.",
        ],
        sources: [file(SETTINGS, "173-204"), file(PAGE, "4-33"), file(PLAYER, "229-236")],
      },

      {
        kind: "routes",
        id: "doors",
        hand: "the doors",
        heading: "No login: every script on the page may use every door",
        noun: "doors",
        marks: [
          { id: "script", label: "a script", icon: "code" },
          { id: "markup", label: "the markup", icon: "doc" },
          { id: "terminal", label: "a terminal", icon: "lines" },
        ],
        routes: [
          { methods: ["call"], path: "attachSounds(root?, { hover })", marks: ["script"], does: "listens under the root, and gives back a function that stops" },
          { methods: ["call"], path: "playSound(name, { x, step, force, volume, waitMs })", marks: ["script"], does: "plays one sound by name, if sound is on" },
          { methods: ["call"], path: "configureSound({ kit, key, scale, volume, storageKey, defaultOn })", marks: ["script"], does: "changes the settings that are given" },
          {
            methods: ["call"],
            path: "toggleSound()",
            also: [{ methods: ["call"], path: "setSoundEnabled(on)" }],
            marks: ["script"],
            does: "switches, saves, and tells the other woodnotes and tabs",
          },
          { methods: ["call"], path: "stopSounds()", marks: ["script"], does: "fades everything in 30 ms and calls off the sounds that still wait" },
          { methods: ["call"], path: "defineSound(name, { room, play })", marks: ["script"], does: "adds a sound of the page's own, built from the same instruments" },
          { methods: ["call"], path: "createWoodnote(config?)", marks: ["script"], does: "a second woodnote with its own settings and engine" },
          {
            methods: ["hook"],
            path: "useSoundCues()",
            also: [{ methods: ["tag"], path: "<SoundToggle />" }],
            marks: ["script"],
            who: "from woodnote/react",
            does: "the listener and the switch for React, in an entry of its own",
          },
          {
            methods: ["attr"],
            path: "data-sound",
            also: [{ methods: ["attr"], path: "data-sound-step" }],
            marks: ["markup"],
            does: "names a sound and its step, or silences with none or custom",
          },
          { methods: ["run"], path: "woodnote export [sound ...]", marks: ["terminal"], does: "writes WAV files: 59 for one kit, key and scale" },
        ],
        no: {
          title: "How a door says no",
          codes: [
            { code: "silence", means: "sound is off, the name is unknown, there is no Web Audio, it is a repeat, or it is too late" },
            { code: "warn", means: "an unknown kit, key or scale: one line in the console, and the old one stays" },
            { code: "exit 1", means: "the terminal command, for an unknown sound or setting" },
          ],
        },
        honest: "Not in the list: the questions, such as isSoundEnabled() and hasSound(name).",
        sources: [file(INDEX, "8-66"), file(REACT, "31-180"), file(BIN, "8-30")],
      },

      {
        kind: "failures",
        id: "release",
        star: "A",
        starWord: "Approval",
        hand: "a version ships",
        heading: "How a release is stopped",
        doesWord: "What the release does",
        say: "A release on GitHub starts one workflow. It holds no npm token: it stages the version with an identity that GitHub gives the run. The version goes live when I approve it on npmjs.com.",
        rows: [
          {
            mark: "exit 1",
            stamp: true,
            what: "The tag is not \"v\" plus the version in package.json",
            does: "The tag check fails, and the npm job never starts.",
          },
          {
            mark: "3 browsers",
            what: "A test fails in Node, Chrome, Firefox or WebKit",
            does: "The npm job needs both jobs before it, so nothing is staged.",
          },
          {
            mark: "13 kB",
            what: "A bundle is over its budget",
            does: "The size script exits with 1. The four budgets are 9, 11.5, 12.5 and 13 kB.",
          },
          {
            mark: "skipped",
            what: "npm has this version already",
            does: "The staging step is skipped with a message.",
          },
          {
            mark: "my yes",
            what: "The staged version looks wrong",
            does: "I don't approve it, and it does not go live on npm.",
          },
        ],
        honest:
          "GitHub Packages gets the same version as soon as npm has staged it, without my approval. No machine checks how a sound has changed: I listen in every kit. The tests in Firefox and in WebKit came with 1.0.0.",
        sources: [file(RELEASE), file(CI), file(SIZE, "7-40"), file("RELEASING.md")],
      },

      {
        kind: "words",
        id: "safety",
        hand: "safety, short",
        heading: "What is checked",
        items: [
          {
            text: "Every listener is passive, and no code in src/ stops an event. Both uses of storage are inside a try. src/ has no fetch and no Audio element. In the release, only the npm job may ask GitHub for an identity.",
          },
        ],
        sources: [file(ATTACH, "254-283"), file(SETTINGS, "184-204"), file(RELEASE, "11-37")],
      },
    ],
  },

  // ━━━ RESULT ━━━
  result: {
    heading: "What it gave",
    summary: "Each number with its setup. The sizes and the tests are from the release run of 23 December 2026, on GitHub's Linux runner.",
    blocks: [
      {
        kind: "numbers",
        id: "numbers",
        hand: "measured",
        numbers: [
          {
            value: "12.5 kB",
            label: "everything in the main entry, minified and gzipped (the React entry is a file of its own)",
            how: "Bundled and minified with esbuild, gzip level 9, bytes divided by 1,000. The budget is 13: above it CI fails.",
          },
          {
            value: "8.8 kB",
            label: "playSound alone",
            how: "The same script, budget 9. With attachSounds and the switch: 11.4 of 11.5. The React hook and switch: 11.9 of 12.5.",
          },
          {
            value: "124",
            label: "tests passed: 75 in Node and 49 in Chrome",
            how: "At commit e93f5cc. In Firefox and in WebKit 47 of the 49 passed, and 2 were skipped: they run in Chrome only.",
          },
          {
            value: "0.57 ms",
            label: "that playSound holds the main thread: the median of the 39 sounds",
            how: "Chrome, 25 calls for each sound, on a laptop with a Ryzen 7 6800H. 3.6 ms with the processor slowed 4 times. Measured before the last five changes to the code. The repository holds the script, not the output of a run.",
          },
        ],
        honest: "Nothing here was measured on a real phone or in Safari. WebKit is Playwright's build on Linux.",
        sources: [file("README.md"), file(SIZE, "7-40"), file(PERF, "15-83"), file(CI, "14-56")],
      },
      {
        kind: "proof",
        id: "proof",
        title: "The proof",
        text: "The tests behind this page: 75 in Node and 49 in a browser. One of them renders each of the 39 sounds in each of the 4 kits.",
        files: [
          file(T_BROWSER),
          file(T_CUES),
          file("test/export.test.mjs"),
          file("test/react.test.mjs"),
          file("test/settings.test.mjs"),
          file("test/tuning.test.mjs"),
          file("test/instances.test.mjs"),
          file("test/define.test.mjs"),
          file("test/default.test.mjs"),
          file(T_TABS),
          file("test/toggle.test.mjs"),
          file(T_SERVER),
        ],
      },
    ],
  },
};
