# The system page of a project

`/work/<slug>/system` is the second page of a project: the system behind it, drawn on a whiteboard and written in two halves.

- **High level**: what are the parts, and why these?
- **Low level**: what exactly is in them?
- **Result**: stays last, with the sources.

A project describes its page as data. Nothing in this folder knows a project.

## 1. Where things are

| What | Where |
|---|---|
| Your page | `data/systems/<slug>.ts`: one object of the type `SystemPage` |
| The list of pages | `data/systems/index.ts` |
| The types of a page and its blocks | `components/system-study/types.ts` |
| The types of a board | `components/system-study/board/types.ts` |
| The blocks | `components/system-study/blocks/` |
| Your live drawing | `components/system-study/live/<slug>.tsx` |
| The route | `app/work/[slug]/system/page.tsx` |
| The link picture | `app/work/[slug]/system/opengraph-image.tsx`: the name, the lead and the two halves, in the project's colours from `lib/og/assets.ts` |

`ready: false` keeps a page out of the build, the sitemap and every link. The dev server shows it. Set `ready: true` only when every fact has its source.

punkrose has its own view (`SystemStudyView.tsx`), because it has drawings that only it needs. It uses the same blocks, so it is the example to read: `data/punkrose-system.ts`.

## 2. The page

```ts
export const myProjectSystem: SystemPage = {
  slug: "my-project", ready: false, title: "My Project",
  lead: "One sentence: what this page shows.",
  description: "For search engines. It names high level and low level once.",
  board,                      // the whiteboard, see 3
  high: { blocks: [/* ... */] },
  low: { blocks: [/* ... */] },
  result: { heading: "What it gave", blocks: [/* ... */] },
};
```

Each block may have `id` (its anchor), `hand` (a few handwritten words), `heading`, `say`, `honest` (what it does not prove) and `sources` (the files it was read from, linked at one commit). `star: "S"` opens a chapter with its big letter and gives the section bar a stop. The board takes the whole width. The blocks after it go on beside the letters' column.

- `theme: "appforge"` gives the page the colours of another project. Without it the page takes the colours of its own slug, and a slug without colours in `case-study.css` and `project-themes.css` has no accent.
- Each half opens with its question and, from 1100 px on, a small drawing (`blocks/HalfArt.tsx`): the whole system far away for "High level", a key under a magnifying glass for "Low level". The drawings are the same on every page.

## 3. The board

A board is its parts (`nodes`), the journeys through them (`journeys`) and where the parts stand (`wide`, and `tall` for a phone, `mini` for a small still drawing).

Give every board a `tall` arrangement. Without it a phone shows the wide drawing, far too small to read. `data/systems/kit.ts` has a short one to copy.

```ts
const board: BoardData = {
  title: "The four parts, and two journeys through them",
  hint: "Choose a journey. The board draws it, arrow after arrow.",
  describes: "What the drawing shows, for somebody who can't see it.",
  nodes: [
    { id: "browser", part: "browser", name: "The browser", sub: "React 19", logos: ["react"], address: "example.dev", screen: "bars" },
    { id: "api", part: "server", name: "The API", sub: "Express 5", rows: [{ icon: "key", text: "the login" }], door: "every request comes in here" },
    { id: "db", part: "drum", name: "Postgres", sub: "the orders", logos: ["postgres"], hue: "blue" },
  ],
  journeys: [{
    id: "buy", label: "Buy something", icon: "cart",
    hops: [
      { from: "browser", to: "api", text: "The browser sends the order.", says: "one order, please", carries: "order" },
      { from: "api", to: "db", text: "The API saves it once.", says: "save it once", carries: "order", stamp: "SAVED" },
    ],
    end: "The order is saved before anything else happens.",
  }],
  wide: {
    w: 1320, h: 780,
    places: [
      { id: "browser", x: 40, y: 180, w: 290, h: 400 },
      { id: "api", x: 520, y: 260, w: 360, h: 240, door: { x: 16, w: 76, h: 130 } },
      { id: "db", x: 700, y: 620, rx: 60, tall: 78, words: "right" },
    ],
    lanes: [{ ends: ["browser", "api"], bow: 22, chars: 16 }],
  },
};
```

- `text` is the step as a sentence, for the written list under the board. `says` stands on the arrow. `carries` is the word on the pointer, and the only word on a phone.
- A hop without a lane gets a straight one. A `LaneSpec` places it: `from` and `to` (a side and how far along it), `gap`, `bow`, `chars`, `nudge`.
- `journey.out: { id: "db", is: "gone", until: 3 }` draws a part pale with a red cross until hop 3. `is: "frozen"` draws a snowflake.
- An aside is a sentence on the ground of the board: `{ x, y, text, to: [dx, dy] }` with an arrow, or `fence: [dx, dy]` with a fence.
- A stamp from 400 on is drawn in red, every other in green. `moods: { MISS: "plain" }` changes one.

More fields of an arrangement, all of them optional:

| Field | What it does |
|---|---|
| `lane.via: "side"` | a second lane between the same two parts. A hop asks for it with the same `via`. |
| `lane.stamp: [[dx, dy], null]` | the stamp of the path there stands at this point, counted from the path's number, and not under its words. Use it when the words stand over a flat arrow and the stamp would fall on the number. |
| `place.door.quiet: true` | the machine keeps its door and leaves out the sentence about it. An aside says the sentence. |
| `place.logos: false` | the part is drawn without its logos here: for a part too small to carry them. |
| `frames: [{ x, y, w, h, text, hue }]` | a dashed frame around a group of parts, with its words on the upper edge at the left end. It is drawn first, under everything. A small drawing (`mini`) leaves the words out. |

The journey buttons stand in one row that slides sideways when it is too long: the edge fades where there is more, and the chosen journey moves into view. While the board passes the top of the window the row stays in view under the page's bar. `--bd-under` (98 px) says how far from the top; set it on `.bd` if the page's bar has another height. From a board width of 1150 px down the row and the zoom buttons stand outside the drawing. Under 900 px the `tall` arrangement is drawn. Under 560 px "Draw it again" is an icon with the same name for a screen reader.

### The parts (`part:`)

| Part | What it draws | The fields it reads |
|---|---|---|
| `browser` | a window with three dots and an address | `address`, `screen`, `notes` |
| `phone` | a phone, upright | `screen`, `notes` |
| `server` | a machine; with `door` it has a door | `rows`, `door` |
| `servers` | equal machines side by side | `instances: ["instance A", "instance B"]` |
| `worker` | a small machine with a gear | `rows` |
| `stack` | flat discs: Redis, a cache | `rows` |
| `drum` | a cylinder: a database | `rows` |
| `topic` | a tube with numbered boxes | `topic: { boxes: 6, offset: 3, mark: "the worker is here" }` |
| `table` | one table, as a card | `columns: [{ name: "request_key", type: "text", key: true }]` |
| `cloud` | somebody else's service | `sub: "not mine"`, `rows` |
| `sandbox` | a box with a fence | `rows` |
| `person` | a person | `name`, `sub` |
| `card` | a sheet of paper with a folded corner: code that lives in a page | `rows`; with `words: "inside"` in the place, the name and the rows stand on the sheet |
| `bars` | five wooden bars and a mallet: an instrument | `rows` |
| `speaker` | a loudspeaker: where the sound leaves the code | `name`, `sub` |

A new part is one file in `board/parts/`, one name in `PartKind` (`board/types.ts`) and one line in `board/parts.ts`. The page that uses a part may improve its drawing. Keep the shape of the function and the box that it returns: the lanes of every board end at that box. A change shows on every page that uses the part, so draw their boards again after it.

Logos: `board/logos.ts` (made by `node components/system-study/board/make-logos.mjs`; add a line to its `WANT` list). Icons: `board/icons.ts`. Both are decoration: the name beside them says the same.

## 4. The blocks (`kind:`)

| Kind | What it is | The least it needs |
|---|---|---|
| `must` | must do, must be, leaves out | `does: [...]`, `is: [...]`, `not: [...]` |
| `board` | the whiteboard | nothing: it draws `page.board` |
| `estimate` | a small sum in handwriting | `given: [...]`, `sums: [{ sum: "50 ÷ 12", sign: "≈", is: "4", what: "fresh starts, at most" }]`, `honest: "A calculation, not a measurement."` |
| `goals` | the rules it was built to | `goals: [{ title, target, detail }]` |
| `sequence` | messages between lanes | `lanes: ["The browser", "My server"]`, `steps: [{ from: 0, to: 1, text: "..." }]` |
| `tables` | tables as cards | `tables: [{ name, what, columns: [{ name, type, rule, key: "unique" }], unique: "why a repeated request makes no second row" }]`, `apart: "These two are not connected."` |
| `drawers` | keys, topics or sorted sets as drawers | `groups: [{ name: "Song links", drawers: [{ name: "share:song:{id}", holds: "a shared song", label: "1 year" }] }]` |
| `routes` | routes, who may call them, a filter | `marks: [{ id: "login", label: "a login", icon: "key" }]`, `routes: [{ methods: ["GET"], path: "/api/x", marks: ["login"], does: "..." }]`, `no: { title: "How a route says no", codes: [{ code: "401", means: "no login" }] }` |
| `code` | lines out of one file | `code: { filename, language, code, note, href }` |
| `failures` | one row for each failure | `rows: [{ mark: "429", stamp: true, what: "...", does: "..." }]`; `doesWord: "What the release does"` if the thing is not an app |
| `tradeoffs` | what each store may be wrong about | `rows: [{ data, store, gone, choice: "available", why }]` |
| `numbers` | numbers with how they were measured | `numbers: [{ value: "92 %", label: "...", how: "..." }]` |
| `outcomes` | before and after | `outcomes: [{ title, first: { label, text }, then: { label, text }, source }]` |
| `next` | what I would change next | `title`, `items: [...]` |
| `proof` | the tests behind the page | `title`, `text`, `files: [{ path, href }]` |
| `words` | paragraphs, or cards with a title | `items: [{ title: "...", text: "..." }]` |
| `live` | your own live drawing, in its frame | `live: "my-project"`, `title`, `hint`, `result`, `source` |

Rules that the blocks keep for you: a part in braces in a drawer's name is written in another colour; a status code from 400 on is stamped as a "no", and so is every sign that is not a status code ("exit 1") in the failures and in a route's list of refusals; a sum breaks only before its sign, so no number is split on a narrow phone; on a phone a table row has two lines, and drawers and routes start folded behind a real button, with everything in the page.

### The live drawing

`live/<slug>.tsx` exports one component with the props `{ still, say }`. The frame (`blocks/LiveFrame.tsx`) gives it the title, the hint, the result line and the source.

- `still` is true with reduced motion, and until the page's code runs: draw the end state at once, and move nothing.
- `say("3 of 5 tokens arrived, then the stream was cut")` writes the result line. It is read aloud.
- Draw with the board's pen (`board/rough.ts`) inside `<svg className="bd-svg">`. Animate only transform, opacity and stroke-dashoffset. A button is a `<button>`.

## 5. Looking at a page

- The dev server: `http://127.0.0.1:3000/work/<slug>/system`. It belongs to the owner: don't stop it, and don't start a second one.
- A board without the dev server, one picture for each journey, and a list of every word that touches a part or a line:
  `bash D:/Projects/spotify-wrapper-logs/portfolio-fun/tools/board.sh <slug> "data/systems/<slug>.ts#<export>.board" wide all light,dark`
  `tall` and `mini` in place of `wide` draw the other two arrangements. "nothing touches" is the aim.
- Every block once, with made-up words: `http://127.0.0.1:3000/work/kit/system` (`data/systems/kit.ts`). It is never built.
- Check light and dark at 1440, 1280, 1024, 820 and 390, with reduced motion, and without JavaScript: the page must read in full.

## 6. The rules

- Invent nothing. A number without a source is not on the page.
- A state is never a colour alone: a stamp carries a word, a pressed button says so.
- Buttons are buttons. Every drawing has a title and a description, and its steps stand as a written list.
- Don't use `useId`: on this site it is not the same on the server and in the browser. Ids come from names.
