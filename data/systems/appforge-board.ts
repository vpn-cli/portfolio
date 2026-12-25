// The whiteboard of AppForge's system page: its seven parts, six journeys through them, and where the parts stand.
//
// Where the facts come from: the app's repository, github.com/vpn-cli/appforge, at commit 6989154
// (10 Dec 2026). Every name, number and step on this board was read in the files that `sources` lists.
// A journey shows what the code does at that commit. It is not a measurement.
//
// A lane has two paths, so a journey puts at most two arrows between the same two parts. Where the
// code takes more steps than that, the arrow says the short thing and the sentence under the board says the rest.

import type { BoardData } from "@/components/system-study/board/types";
import { projects } from "@/data/projects";

const project = projects.find((each) => each.slug === "appforge")!;

/** The commit every file link points at. */
export const APPFORGE_AT = "6989154";

const src = (...paths: string[]) => paths.map((path) => ({ path, href: `${project.links.repo}/blob/${APPFORGE_AT}/${encodeURI(path)}` }));

export const appforgeBoard: BoardData = {
  title: "The seven parts, and six journeys through them",
  hint: "Choose a journey. The board draws it, arrow after arrow.",
  describes:
    "A whiteboard drawing of the seven parts. On the left the browser, a window with a preview made of cards and two notes: the JSON editor, and the preview, where every part is checked before it is drawn. Under the browser a small cloud: Clerk, the sign-in. In the middle my server, with one door in its wall, the model door. Under the server Redis, a stack of red discs, and Postgres, a blue cylinder. On the right two clouds that are not mine: Groq, the first model, and Gemini, the second model. A sentence in my handwriting points at the browser: the model writes data, never code. The chosen journey is drawn as numbered arrows, and the same steps are written in the list under the board.",
  drag: "you can drag the parts",
  moods: { MISS: "plain", BROKEN: "bad", "NO SWITCH": "plain" },
  sources: src(
    "app/api/copilot/route.ts",
    "lib/copilot-pipeline.ts",
    "lib/rate-limit.ts",
    "lib/validation.ts",
    "registry/index.tsx",
    "actions/apps.ts",
    "actions/schema.ts",
    "sql/rpc_ddl.sql",
    "lib/app-access.ts",
    "app/api/proxy/[appId]/[entity]/route.ts",
    "app/apps/[appId]/page.tsx"
  ),
  nodes: [
    {
      id: "browser",
      part: "browser",
      name: "The browser",
      sub: "Next.js 16 and React 19",
      logos: ["next", "react"],
      // The open builder: anybody may try it there without an account.
      address: "/builder/demo",
      screen: "cards",
      notes: [
        { name: "The JSON editor", what: "the page, as data", icon: "code" },
        { name: "The preview", what: "every part is checked before it is drawn", logo: "zod" },
      ],
    },
    // Clerk is where a person signs in. The browser carries the session, so no journey has an arrow to Clerk.
    { id: "clerk", part: "cloud", hue: "ink", name: "Clerk", sub: "not mine", logos: ["clerk"], rows: [{ text: "the sign-in" }] },
    {
      id: "server",
      part: "server",
      name: "My server",
      sub: "Next.js routes and actions, on Vercel",
      logos: ["next", "vercel"],
      door: "the model door: limits and a cache before every model",
      rows: [
        { icon: "store", text: "the data door: rows of an app", wide: true },
        { icon: "doc", text: "save, publish" },
        { icon: "list", text: "new tables" },
        { icon: "key", text: "the keys" },
        { icon: "shield", text: "who owns what" },
      ],
    },
    {
      id: "redis",
      part: "stack",
      name: "Redis",
      sub: "Upstash, over HTTP",
      logos: ["redis", "upstash"],
      rows: [
        { icon: "clock", text: "answers, for 7 days" },
        { icon: "gate", text: "the limits" },
      ],
    },
    {
      id: "postgres",
      part: "drum",
      name: "Postgres",
      sub: "on Supabase",
      logos: ["postgres", "supabase"],
      rows: [
        { icon: "doc", text: "the apps" },
        { icon: "list", text: "my register" },
        { icon: "store", text: "a table per entity" },
      ],
    },
    // Groq has no logo in the set: its name stands in its cloud, and nothing is invented for it.
    { id: "groq", part: "cloud", hue: "yellow", name: "Groq", sub: "not mine", rows: [{ text: "the first model" }] },
    { id: "gemini", part: "cloud", hue: "green", name: "Gemini", sub: "not mine", logos: ["gemini"], rows: [{ text: "the second model" }] },
  ],

  // For a computer. The lower right corner stays empty: the page's narrator stands there.
  wide: {
    w: 1320,
    h: 780,
    places: [
      { id: "browser", x: 30, y: 184, w: 276 },
      { id: "clerk", x: 114, y: 634, rx: 80, ry: 51, words: "inside" },
      { id: "server", x: 486, y: 258, w: 380, h: 252, cols: 2, door: { x: 16, w: 76, h: 130 } },
      { id: "redis", x: 522, y: 622, rx: 70, words: "left", chars: 26 },
      { id: "postgres", x: 700, y: 630, rx: 58, tall: 78, words: "right" },
      { id: "groq", x: 1190, y: 204, rx: 104, ry: 68, words: "inside" },
      { id: "gemini", x: 1190, y: 470, rx: 104, ry: 68, words: "inside" },
    ],
    lanes: [
      // The model door: every prompt of the builder.
      { ends: ["browser", "server"], from: { side: "right", at: 0.55 }, to: { side: "left", at: 0.58 }, gap: [60, 42], bow: 24, chars: [14, 13] },
      // Everything else (a page, Save, the rows of a table) arrives higher up in the wall, at the data door.
      { ends: ["browser", "server"], via: "side", from: { side: "right", at: 0.3 }, to: { side: "left", at: 0.151 }, gap: [60, 44], bow: 20, chars: 13 },
      { ends: ["server", "redis"], from: { side: "bottom", at: 0.292 }, to: { side: "top", at: 0.5 }, gap: 32, bow: -14, chars: [15, 12] },
      { ends: ["server", "postgres"], from: { side: "bottom", at: 0.716 }, to: { side: "top", at: 0.5 }, gap: 30, bow: -14, chars: [10, 15] },
      // The two models: the question is the lower arrow and the answer the upper one, so a long answer of Groq has the open sheet over it.
      { ends: ["server", "groq"], from: { side: "right", at: 0.12 }, to: { side: "left", at: 0.62 }, gap: [48, 38], bow: -22, chars: [19, 17], nudge: [[8, 10], [-6, -20]] },
      { ends: ["server", "gemini"], from: { side: "right", at: 0.83 }, to: { side: "left", at: 0.5 }, gap: [40, 34], bow: -18, chars: [16, 16] },
      // No journey goes to Clerk. The thin line says only: these two talk.
      { ends: ["browser", "clerk"], from: { side: "bottom", at: 0.307 }, to: { side: "top", at: 0.5 } },
    ],
    asides: [{ x: 396, y: 158, text: "the model writes data, never code", chars: 40, hue: "violet", to: [-78, 34] }],
  },

  // For a phone: the browser lies on top, my server is a tower on the left with its door on the roof,
  // and every other part has its own floor on the right.
  tall: {
    w: 440,
    h: 1258,
    words: "carries",
    places: [
      { id: "browser", x: 14, y: 62, w: 412, flat: true },
      { id: "clerk", x: 370, y: 336, rx: 56, ry: 44, words: "inside" },
      { id: "server", x: 14, y: 500, w: 200, h: 735, words: "inside", chars: 18, door: { x: 136, w: 56, h: 100, top: true, chars: 19 } },
      { id: "groq", x: 366, y: 600, rx: 60, ry: 60, words: "inside", chars: 10 },
      { id: "gemini", x: 366, y: 804, rx: 64, ry: 60, words: "inside", chars: 10 },
      { id: "redis", x: 330, y: 918, rx: 42, words: "under", bare: true },
      { id: "postgres", x: 313, y: 1102, rx: 40, tall: 84, words: "under", bare: true },
    ],
    lanes: [
      // The model door stands on the roof: every prompt comes down to it.
      { ends: ["browser", "server"], from: { side: "bottom", at: 0.398 }, to: { x: 164, y: -108 }, gap: 26, bow: 10, chars: 10 },
      // Everything else arrives on the roof beside the door.
      { ends: ["browser", "server"], via: "side", from: { side: "bottom", at: 0.267 }, to: { side: "top", at: 0.55 }, gap: 26, bow: 10, chars: [11, 6], nudge: [[0, -16], null] },
      { ends: ["server", "groq"], from: { side: "right", at: 0.136 }, to: { side: "left", at: 0.5 }, gap: 34, bow: 10, chars: 10 },
      // A stamp over a flat arrow needs a little more room over the arrow's number.
      { ends: ["server", "gemini"], from: { side: "right", at: 0.414 }, to: { side: "left", at: 0.5 }, gap: 34, bow: 10, chars: 10, nudge: [[0, -12], null] },
      { ends: ["server", "redis"], from: { side: "right", at: 0.618 }, to: { side: "left", at: 0.5 }, gap: 34, bow: 10, chars: 9, nudge: [[-6, -12], null] },
      // The answer of Postgres is the upper arrow, so its stamp stands over the drum and not on its name.
      { ends: ["server", "postgres"], from: { side: "right", at: 0.849 }, to: { side: "left", at: 0.2 }, gap: 34, bow: -10, chars: [9, 10], nudge: [null, [22, -12]] },
      { ends: ["browser", "clerk"], from: { side: "bottom", at: 0.864 }, to: { side: "top", at: 0.5 } },
    ],
    asides: [{ x: 262, y: 30, text: "the model writes data, never code", chars: 18, hue: "violet", to: [-26, 30] }],
  },

  // The small drawing for another page: names only, and the first journey.
  mini: {
    w: 680,
    h: 340,
    places: [
      { id: "browser", x: 16, y: 96, w: 196, h: 150 },
      { id: "clerk", x: 58, y: 298, rx: 42, ry: 24 },
      { id: "server", x: 300, y: 104, w: 168, h: 112, door: { x: 12, w: 40, h: 62 } },
      { id: "redis", x: 288, y: 262, rx: 36, words: "left" },
      { id: "postgres", x: 432, y: 252, rx: 30, tall: 36, words: "right" },
      { id: "groq", x: 596, y: 84, rx: 66, ry: 44 },
      { id: "gemini", x: 596, y: 214, rx: 66, ry: 44 },
    ],
    lanes: [
      { ends: ["browser", "server"], from: { side: "right", at: 0.42 }, to: { side: "left", at: 0.66 }, gap: [40, 34], bow: 14 },
      { ends: ["server", "redis"], from: { side: "bottom", at: 0.2 }, to: { side: "top", at: 0.5 }, gap: 26, bow: -8 },
      { ends: ["server", "postgres"], from: { side: "bottom", at: 0.8 }, to: { side: "top", at: 0.5 }, gap: 26, bow: 8 },
      { ends: ["server", "groq"], from: { side: "right", at: 0.3 }, to: { side: "left", at: 0.6 }, gap: 26, bow: 10 },
      { ends: ["server", "gemini"], from: { side: "right", at: 0.75 }, to: { side: "left", at: 0.45 }, gap: 26, bow: 10 },
      { ends: ["browser", "clerk"], from: { side: "bottom", at: 0.3 }, to: { side: "top", at: 0.5 } },
    ],
  },

  journeys: [
    {
      id: "ask",
      label: "Ask for an app",
      icon: "spark",
      hops: [
        { from: "browser", to: "server", text: "The builder sends the words, and the page that is on the screen now.", says: "build me a CRM", carries: "the words" },
        { from: "server", to: "redis", text: "Two questions to Redis. Is there room in this person's limit? Yes. Do I know these words already? No.", says: "room? yes. known? no", carries: "the question", stamp: "MISS" },
        { from: "server", to: "groq", text: "The server sends the words with a system prompt. That prompt is built from the same schemas that check the answer later.", says: "the page, as JSON", carries: "the words" },
        { from: "groq", to: "server", text: "The first piece arrives. From now on only Groq may answer this request.", says: "here is the first piece", carries: "the first piece" },
        { from: "server", to: "browser", text: "The pieces go on to the browser as plain text, as they come.", says: "the pieces, as they come", carries: "the pieces" },
        { from: "server", to: "redis", text: "When the stream has ended well, the whole text is kept for 7 days.", says: "keep it 7 days", carries: "the answer" },
      ],
      end: "The browser reads the text once, at the end. It checks each part against its schema, and then it draws the page.",
    },
    {
      id: "guest",
      label: "A guest asks",
      icon: "person",
      hops: [
        { from: "browser", to: "server", text: "A visitor without an account sends the same words from the open builder, with the same page on the screen.", says: "build me a CRM", carries: "the words" },
        { from: "server", to: "redis", text: "Two questions again. May this guest still ask? A guest has a small budget. And do I know these words?", says: "may this guest ask? known?", carries: "the question" },
        {
          from: "redis",
          to: "server",
          text: "Yes to both. The key is the words, in lower case and with single spaces, and a short hash of the page if one was on the screen. No person is in the key, so the answer from the first journey fits.",
          says: "yes, and here it is",
          carries: "the answer",
          stamp: "HIT",
        },
        { from: "server", to: "browser", text: "The stored text goes back in one piece.", says: "the stored answer", carries: "the answer" },
      ],
      end: "No model was asked. The cache knows the same words, not the same meaning: one other word is a new question.",
    },
    {
      id: "failover",
      label: "Groq fails",
      icon: "warn",
      hops: [
        { from: "browser", to: "server", text: "New words. The limit says yes and the cache says no, as in the first journey.", says: "build me an order tracker", carries: "the words" },
        { from: "server", to: "groq", text: "Groq stands first on the list of models.", says: "the page, as JSON", carries: "the words" },
        { from: "groq", to: "server", text: "Groq fails, for example with a 429, or it ends without a single piece. Nothing has gone to the browser yet.", says: "429. too many requests", carries: "an error", stamp: "429" },
        { from: "server", to: "gemini", text: "So the server asks the next model on the list, from the start: Gemini 2.5 Flash.", says: "then you, from the start", carries: "the words", stamp: "SWITCH" },
        { from: "gemini", to: "server", text: "The first piece arrives. From now on only Gemini may answer this request.", says: "here is the first piece", carries: "the first piece" },
        { from: "server", to: "browser", text: "The browser gets Gemini's pieces only, from the first one.", says: "one answer, one model", carries: "the pieces" },
      ],
      end: "The person waits a little longer and gets one whole answer. A test in the repository plays this switch.",
    },
    {
      id: "broken",
      label: "Stream breaks",
      icon: "fuse",
      hops: [
        { from: "browser", to: "server", text: "New words, as in the first journey.", says: "build me a help desk", carries: "the words" },
        { from: "server", to: "groq", text: "Groq is asked first.", says: "the page, as JSON", carries: "the words" },
        { from: "groq", to: "server", text: "The first piece arrives, and the server passes it on at once. Then the connection to Groq breaks in the middle of the answer.", says: "first piece, then silence", carries: "half an answer", stamp: "BROKEN" },
        {
          from: "server",
          to: "browser",
          text: "The browser has the first pieces already. So the server does not ask Gemini. It ends the stream with an error and keeps nothing in Redis.",
          says: "first pieces, then an error",
          carries: "the error",
          stamp: "NO SWITCH",
        },
      ],
      end: "Half an answer from one model and the start of another are not valid JSON together. So the chat shows an error, and the person asks again. A test checks that the second model is not called.",
    },
    {
      id: "save",
      label: "Save makes tables",
      icon: "store",
      hops: [
        { from: "browser", to: "server", via: "side", text: "Save is a button. The whole description of the app goes to my server, with the person's session.", says: "save this app", carries: "the app" },
        {
          from: "server",
          to: "postgres",
          text: "First the app's row: it is written only where the id is this app and the owner is the person of the session. Then, for each entity of the app, one call to a function in the database with three values: the app's id, the entity's name and its fields. No SQL text leaves my server.",
          says: "theirs? a table for leads",
          carries: "three values",
        },
        {
          from: "postgres",
          to: "server",
          text: "The function checks the names and the types again. It creates the table, turns row level security on and takes every right away from the public roles. Then my server writes the table into its register.",
          says: "created, and locked",
          carries: "the answer",
          stamp: "LOCKED",
        },
        { from: "server", to: "browser", via: "side", text: 'The builder shows "Draft Saved".', says: "draft saved", carries: "the answer" },
      ],
      end: "The entities come from a template or from the person, not from the model. And these are separate steps, not one transaction.",
    },
    {
      id: "stranger",
      label: "A stranger opens it",
      icon: "globe",
      hops: [
        { from: "browser", to: "server", via: "side", text: "Nobody is signed in. The address of a published app is public.", says: "open this app", carries: "the request" },
        { from: "server", to: "postgres", text: "Only the published copy is read, never the draft. Without a published copy the answer is the 404 page.", says: "published copy?", carries: "the question" },
        { from: "server", to: "browser", via: "side", text: "The page goes back. Each part passes the same check as in the builder.", says: "the page, part by part", carries: "the page" },
        { from: "server", to: "redis", text: "The table on the page asks the data door for its rows. A read without a login has its own limit for each address.", says: "room for this read?", carries: "the question" },
        { from: "server", to: "postgres", text: "The app must be published, and the table must be in my register. Then the rows go back, the newest first.", says: "in my register? then rows", carries: "the rows", stamp: "READ ONLY" },
      ],
      end: "A stranger can read a published app and nothing else. A write without a login gets 401. A private app answers 404, the same as an app that does not exist. And Postgres refuses everybody but my server.",
    },
  ],
};
