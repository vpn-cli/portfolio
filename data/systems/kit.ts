// The kit: one page that shows every block once, with made-up content about a tea shop.
// It is an example for the people who write a system page, and a test of the page itself.
// `ready` stays false for ever: the build, the sitemap and every link leave it out. The dev server shows it at /work/kit/system.

import type { BoardData } from "@/components/system-study/board/types";
import type { SystemPage } from "@/components/system-study/types";

const at = (path: string) => ({ path, href: `https://example.com/tea-shop/blob/abc1234/${path}` });

const board: BoardData = {
  title: "The three parts of a tea shop, and two journeys through them",
  hint: "Choose a journey. The board draws it, arrow after arrow.",
  describes: "A whiteboard drawing with three parts: a browser on the left, a server in the middle and a database under it. The chosen journey is drawn as numbered arrows.",
  nodes: [
    { id: "browser", part: "browser", name: "The browser", sub: "a made-up shop", address: "tea.example", screen: "cards" },
    { id: "api", part: "server", name: "The API", sub: "one machine", rows: [{ icon: "cart", text: "takes the order" }, { icon: "key", text: "the login" }], door: "every order comes in here" },
    { id: "db", part: "drum", name: "The database", sub: "the orders", hue: "blue" },
  ],
  journeys: [
    {
      id: "buy",
      label: "Buy tea",
      icon: "cart",
      hops: [
        { from: "browser", to: "api", text: "The browser sends the order.", says: "one tea, please", carries: "order" },
        { from: "api", to: "db", text: "The API saves the order once.", says: "save it once", carries: "order", stamp: "SAVED" },
        { from: "api", to: "browser", text: "The API says that the order is in.", says: "it is in", carries: "yes" },
      ],
      end: "The order is saved before the shop says yes.",
    },
    {
      id: "down",
      label: "The database is gone",
      icon: "warn",
      out: { id: "db", is: "gone" },
      hops: [
        { from: "browser", to: "api", text: "The browser sends the order.", says: "one tea, please", carries: "order" },
        { from: "api", to: "db", text: "The API can't reach the database.", says: "save it once", carries: "order", stamp: "503" },
        { from: "api", to: "browser", text: "The API says so, and takes no money.", says: "not now", carries: "503" },
      ],
      end: "An order that was not saved is never called saved.",
    },
  ],
  wide: {
    w: 1320,
    h: 640,
    places: [
      { id: "browser", x: 60, y: 150, w: 290, h: 330 },
      { id: "api", x: 560, y: 150, w: 360, h: 240, door: { x: 16, w: 76, h: 124 } },
      { id: "db", x: 950, y: 440, rx: 62, tall: 80, words: "right" },
    ],
    lanes: [
      { ends: ["browser", "api"], bow: 24, chars: 16 },
      { ends: ["api", "db"], from: { side: "right", at: 0.7 }, to: { side: "top", at: 0.5 }, chars: 14 },
    ],
  },
  // The same parts for a phone, one under the other. Without `tall` a phone shows the wide drawing, far too small to read.
  tall: {
    w: 400,
    h: 860,
    words: "carries",
    places: [
      { id: "browser", x: 14, y: 62, w: 372, flat: true },
      { id: "api", x: 60, y: 330, w: 280, h: 230, door: { x: 14, w: 60, h: 100 } },
      { id: "db", x: 100, y: 700, rx: 54, tall: 68, words: "right" },
    ],
    lanes: [
      { ends: ["browser", "api"], from: { side: "bottom", at: 0.66 }, to: { side: "top", at: 0.72 }, bow: 12, chars: 9 },
      { ends: ["api", "db"], from: { side: "bottom", at: 0.5 }, to: { side: "top", at: 0.5 }, chars: 9 },
    ],
  },
};

export const kitSystem: SystemPage = {
  slug: "kit",
  ready: false,
  theme: "appforge",
  title: "The kit",
  lead: "Every block of a system page, once. The tea shop is made up.",
  say: "Nothing on this page is a fact about a real project. It shows how each block looks, and it is never built.",
  description: "An example page: every block of a system page once, high level and low level.",
  board,
  metrics: [{ value: "17", label: "kinds of blocks on this page", how: "Counted in components/system-study/types.ts." }],

  high: {
    blocks: [
      { kind: "must", id: "must", star: "S", hand: "the brief", heading: "What the shop must do", does: ["take an order", "save it once"], is: ["quick to a press", "honest when a part is gone"], not: ["take money before the order is saved"] },
      { kind: "board" },
      {
        kind: "estimate",
        id: "estimate",
        hand: "a small sum",
        heading: "How many orders fit?",
        honest: "A calculation, not a measurement.",
        given: ["The database takes 100 writes a second.", "One order is 3 writes."],
        sums: [{ sum: "100 ÷ 3", sign: "≈", is: "33", what: "orders a second, at most" }],
        so: "So one machine is enough for a small shop.",
        note: "\"At most\", because a login writes too.",
        sources: [at("src/db.ts")],
      },
      { kind: "goals", id: "goals", star: "T", heading: "Two rules", say: "What every part was built to.", goals: [{ title: "An order is saved once", target: "One key for one order", detail: "A second press makes no second order." }, { title: "Never guess", target: "Unknown is its own state", detail: "The shop says what it knows." }] },
      { kind: "tradeoffs", id: "tradeoffs", star: "A", hand: "the trade-offs", heading: "What each store may be wrong about", rows: [{ data: "The orders", store: "the database", gone: "The shop takes no order.", choice: "consistent", why: "An order must not be lost." }, { data: "The menu", store: "the cache", gone: "The last menu is shown.", choice: "available", why: "An old menu is better than none." }] },
      { kind: "failures", id: "failures", hand: "when something breaks", heading: "One answer for each failure", rows: [{ mark: "503", stamp: true, what: "The database is gone", does: "The shop says so and takes no money." }, { mark: "slow", what: "The page is slow", does: "The order waits, with a sign that it waits." }] },
      { kind: "live", id: "live", hand: "try it", heading: "A live drawing in its frame", live: "appforge", title: "The frame of a live drawing", hint: "Press the button to cut the stream.", result: "Nothing was pressed yet.", source: at("src/stream.ts") },
      { kind: "next", id: "next", title: "What I would change with 10,000 customers", text: "In the order I would do it.", items: ["A second machine.", "A queue in front of the database."] },
    ],
  },

  low: {
    blocks: [
      { kind: "sequence", id: "login", star: "A", starWord: "Action, up close", hand: "the login", heading: "Signing in, as a sequence", lanes: ["The browser", "The API", "The database"], steps: [{ from: 0, to: 1, text: "\"Sign me in\"" }, { from: 1, to: 2, text: "Is this person known?" }, { from: 2, to: 1, text: "Yes" }, { from: 1, to: 1, text: "Makes a cookie." }, { from: 1, to: 0, text: "The cookie is set." }] },
      { kind: "code", id: "code", hand: "the code", heading: "Lines out of one file", code: { filename: "src/order.ts, lines 10 to 14", language: "typescript", code: "export async function save(order: Order) {\n  // The key makes a second press harmless.\n  return db.insert(orders).values(order).onConflictDoNothing();\n}", note: "A repeated request changes nothing.", href: "https://example.com/tea-shop/blob/abc1234/src/order.ts#L10-L14" } },
      {
        kind: "tables",
        id: "tables",
        hand: "the tables",
        heading: "Two tables",
        apart: "These two are not connected.",
        tables: [
          { name: "orders", what: "one row for one order", logo: "postgres", columns: [{ name: "id", type: "uuid", rule: "random", key: "primary" }, { name: "customer_id", type: "text", rule: "who", key: "unique" }, { name: "request_key", type: "text", rule: "from the browser", key: "unique" }, { name: "total", type: "integer", rule: "in cents" }], unique: "One customer, one key, one order. A second press makes no second row." },
          { name: "menu", what: "one row for one tea", logo: "postgres", columns: [{ name: "id", type: "text", rule: "the tea", key: "primary" }, { name: "name, price", type: "text, integer" }], rules: ["A tea that is sold out stays in the table."] },
        ],
        sources: [at("src/db/schema.ts")],
      },
      { kind: "drawers", id: "keys", hand: "the keys", heading: "What lies in the cache, and for how long", logo: "redis", groups: [{ name: "The menu", drawers: [{ name: "menu:{language}", holds: "the whole menu", label: "5 min" }, { name: "menu:lock", holds: "one writer at a time", label: "10 s", labelNote: "or until the writer is done" }] }, { name: "Logins", drawers: [{ name: "session:{token hash}", also: ["session:count"], holds: "who is signed in", label: "30 days" }] }], notes: ["\"Hash\" is SHA-256."], sources: [at("src/cache.ts")] },
      {
        kind: "routes",
        id: "routes",
        hand: "the routes",
        heading: "The routes, and who may call each",
        marks: [{ id: "everyone", label: "everyone", icon: "globe" }, { id: "login", label: "a login", icon: "key" }],
        routes: [
          { methods: ["GET"], path: "/api/menu", marks: ["everyone"], does: "the menu" },
          { methods: ["POST"], path: "/api/orders", marks: ["login"], who: "with a request key", does: "takes one order" },
          { methods: ["GET", "DELETE"], path: "/api/orders/{id}", also: [{ methods: ["GET"], path: "/api/orders" }], marks: ["login"], does: "one order, or all of them" },
        ],
        no: { title: "How a route says no", codes: [{ code: "401", means: "no login" }, { code: "503", means: "the database is gone" }] },
        honest: "A made-up list: the kit has no code behind it.",
        sources: [at("src/routes.ts")],
      },
      { kind: "words", id: "words", hand: "words", heading: "Paragraphs, or cards with a title", items: [{ title: "A card", text: "Two cards stand side by side.", list: ["with a list", "of two lines"] }, { title: "A second card", text: "With a commit under it.", commit: { hash: "abc1234", href: "https://example.com/tea-shop/commit/abc1234" } }] },
      { kind: "words", id: "plain-words", hand: "plain words", heading: "A paragraph without a card", items: [{ text: "Without a title there is no card. The list and the commit stay under the words.", list: ["a list of one line"], commit: { hash: "abc1234", href: "https://example.com/tea-shop/commit/abc1234" } }] },
    ],
  },

  result: {
    heading: "What it gave",
    summary: "The result stays last, with the sources.",
    blocks: [
      { kind: "numbers", numbers: [{ value: "33", label: "orders a second, at most", how: "The sum above. A calculation, not a measurement." }, { value: "0", label: "orders saved twice", how: "Made up, like everything on this page." }] },
      { kind: "outcomes", outcomes: [{ title: "A second press", first: { label: "before", text: "Two orders." }, then: { label: "after", text: "One order." }, source: "Made up." }] },
      { kind: "proof", title: "The proof", text: "The files that test what this page describes.", files: [at("src/__tests__/order.test.ts"), at("src/__tests__/menu.test.ts")] },
    ],
  },
};
