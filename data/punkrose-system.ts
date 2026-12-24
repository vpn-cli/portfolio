// punkrose, the second page: the system behind the screens (/work/punkrose/system).
// The first page (data/punkrose.ts) is about design. This one is about the login, the requests,
// the cache, the limits and the failures.
//
// Where the facts come from:
//   · the app's repository, github.com/vpn-cli/spotify-wrapper, at commit 4c76004 (25 Dec 2026).
//     Each part names the files it was read from, and links them at that commit.
//   · the measured numbers: one evening by hand on the live app, 25 Dec 2026 at about 03:05,
//     one browser and one laptop, each answer read from the X-Cache header. Not monitoring.
//   · every claim about the code was checked against the files at that commit. Where the first notes
//     said more than the code does, the page says what the code does.
// A number that is in neither of the two is not on the page.

import { FUN_PROJECTS } from "@/content/fun";

const fun = FUN_PROJECTS.find((project) => project.slug === "punkrose")!;

/** The commit every file link points at. */
export const SYSTEM_AT = "4c76004";

const file = (path: string) => `${fun.repo}/blob/${SYSTEM_AT}/${encodeURI(path)}`;
const commit = (hash: string) => `${fun.repo}/commit/${hash}`;

export interface SourceFile {
  /** The path in the app's repository. */
  path: string;
  href: string;
}

export interface CommitRef {
  hash: string;
  href: string;
}

const src = (...paths: string[]): SourceFile[] => paths.map((path) => ({ path, href: file(path) }));
const at = (hash: string): CommitRef => ({ hash, href: commit(hash) });

const PROXY = "src/app/api/spotify/proxy/[...path]/route.ts";

// ━━━ The map ━━━

export type MapNodeId = "browser" | "server" | "redis" | "postgres" | "spotify" | "lrclib";

export interface MapNode {
  id: MapNodeId;
  name: string;
  /** What it is made of, or whose it is. */
  sub: string;
  holds: string[];
  /** Not my part of the system. */
  outside?: boolean;
}

export interface MapHop {
  from: MapNodeId;
  to: MapNodeId;
  text: string;
  /** A stamp on this hop: the answer that decides the journey. */
  stamp?: Stamp;
}

export interface MapJourney {
  id: string;
  label: string;
  hops: MapHop[];
  /** What the journey shows, in one sentence. */
  end: string;
}

export type Stamp = "HIT" | "MISS" | "403" | "429" | "504" | "SAVED";

// ━━━ One request ━━━

export interface Gate {
  n: number;
  question: string;
  detail: string;
}

/** What one gate did with one kind of request. */
export interface GateAnswer {
  /** pass: it went on. stop: it ended here. skip: this gate does not ask this kind. */
  state: "pass" | "stop" | "skip";
  /** A few words: the gate's answer. */
  says: string;
  stamp?: Stamp;
}

export interface RequestCase {
  id: string;
  label: string;
  /** The request as the server sees it. */
  line: string;
  /** One answer per gate, in order. A request that stopped has fewer answers than gates. */
  answers: GateAnswer[];
  /** What the browser gets back. */
  gets: string;
  note: string;
}

// ━━━ The page ━━━

export interface SystemStudy {
  slug: string;
  title: string;
  /** The small handwritten words beside the title. */
  side: string;
  year: string;
  role: string;
  timeline: string;
  stack: string[];
  tagline: string;
  lead: string;
  say: string;
  links: { demo: string; repo: string; design: string };
  metrics: { value: string; label: string; how: string }[];
  /** The cover's picture: one request as a receipt. */
  receipt: { title: string; line: string; rows: { ask: string; answer: string; stamp?: Stamp }[]; total: string; source: string };

  situation: {
    heading: string;
    summary: string;
    map: { title: string; hint: string; nodes: MapNode[]; journeys: MapJourney[]; sound: string; sources: SourceFile[] };
  };

  task: {
    heading: string;
    summary: string;
    goals: { title: string; target: string; detail: string }[];
  };

  keys: {
    hand: string;
    heading: string;
    say: string;
    lanes: [string, string, string];
    /** A message goes from one lane to another. With from === to it is a note in that lane. */
    steps: { from: 0 | 1 | 2; to: 0 | 1 | 2; text: string }[];
    tags: { name: string; where: string; lives: string; reaches: boolean }[];
    tagsNote: string;
    price: string;
    refresh: { title: string; text: string; code: CodeExcerpt };
    unknown: { title: string; text: string; commit: CommitRef };
    sources: SourceFile[];
  };

  request: {
    hand: string;
    heading: string;
    say: string;
    gates: Gate[];
    cases: RequestCase[];
    exception: { title: string; text: string; commit: CommitRef };
    honest: string;
    sources: SourceFile[];
  };

  cache: {
    hand: string;
    heading: string;
    say: string;
    lifetimes: { what: string; lives: string; size: 0 | 1 | 2 | 3 }[];
    lifetimesNote: string;
    browser: string;
    key: string;
    measured: {
      title: string;
      when: string;
      runs: { label: string; reads: number; fromRedis: number; median: string; note: string }[];
      third: { value: string; label: string; note: string };
      bars: { label: string; ms: number }[];
      barsNote: string;
    };
    price: string;
    found: string;
    code: CodeExcerpt;
    sources: SourceFile[];
  };

  limits: {
    hand: string;
    heading: string;
    say: string;
    layers: { where: string; rule: string; source?: SourceFile }[];
    window: { title: string; text: string; budget: number; seconds: number; speed: number; still: string };
    script: { title: string; text: string; code: CodeExcerpt };
    after: { title: string; items: string[]; note: string };
    honest: string;
    sources: SourceFile[];
  };

  lists: {
    hand: string;
    heading: string;
    say: string;
    sizes: { n: string; what: string }[];
    sizesNote: string;
    pacing: { title: string; text: string; pages: number; noPause: number; pauseSeconds: number };
    place: string;
    choice: { title: string; text: string; cursors: string };
    honest: string;
    sources: SourceFile[];
  };

  failures: {
    hand: string;
    heading: string;
    say: string;
    rows: { mark: string; stamp?: boolean; what: string; does: string }[];
    optimistic: { title: string; text: string };
    sources: SourceFile[];
  };

  cap: {
    hand: string;
    heading: string;
    say: string;
    rows: { data: string; store: string; gone: string; choice: "available" | "consistent" | "neither" | "one source"; why: string }[];
    twice: string;
    careful: string;
    commit: CommitRef;
    sources: SourceFile[];
  };

  safety: {
    hand: string;
    heading: string;
    items: { text: string; commit?: CommitRef }[];
    sources: SourceFile[];
  };

  result: {
    heading: string;
    summary: string;
    outcomes: { title: string; first: { label: string; text: string }; then: { label: string; text: string }; source: string }[];
    next: { title: string; say: string; items: string[] };
    proof: { title: string; text: string; tests: SourceFile[] };
    other: { hand: string; title: string; text: string; cta: string };
  };

  /** The band on the design page that leads here. */
  teaser: { hand: string; heading: string; text: string; value: string; label: string; source: string; cta: string };

  hello: { heading: string; text: string };
  footerLine: string;
}

export interface CodeExcerpt {
  /** The file, and the lines the excerpt was copied from. */
  filename: string;
  language: string;
  code: string;
  note: string;
  href: string;
}

const MEASURED = "Measured by hand on the live app on 25 December 2026, at about 03:05: one browser, one laptop at home, each answer read from the X-Cache header.";

export const punkroseSystem: SystemStudy = {
  slug: "punkrose",
  title: "punkrose",
  side: "the system",
  year: fun.year,
  role: fun.role,
  timeline: fun.timeline,
  stack: [
    "Next.js 16",
    "React 19",
    "TanStack Query",
    "Zustand",
    "Upstash Redis",
    "Neon Postgres",
    "Drizzle",
    "Spotify Web API",
    "Web Playback SDK",
    "Vitest",
  ],
  tagline: "How a music player for Spotify feels instant when Spotify owns the music and the limits.",
  lead: "Spotify owns the music and the limits. The app has to feel instant anyway.",
  say: "This is the back of the paper: the login, the one door that every request goes through, the cache, the limits, and what happens when a part is gone. Each choice has its reason and its price.",
  links: { demo: fun.demo, repo: fun.repo, design: `/work/${fun.slug}` },

  metrics: [
    {
      value: "92 %",
      label: "of the reads came from Redis on the second start",
      how: `11 of 12 reads. ${MEASURED} One evening, not monitoring.`,
    },
    {
      value: "615 → 343 ms",
      label: "median read, first start and second start",
      how: "12 reads on each start. On the first one every read went to Spotify. On the second one Redis answered 11 of the 12. Same evening, by hand.",
    },
    {
      value: "1,353",
      label: "unit tests passed",
      how: `At commit ${SYSTEM_AT}. 13 test files cover this layer: the limiter, the door, the login, the recovery. They are listed at the end.`,
    },
  ],

  receipt: {
    title: "one request, as my server sees it",
    line: "GET  me/playlists",
    rows: [
      { ask: "From this app?", answer: "a read, no check" },
      { ask: "Is Spotify resting?", answer: "no" },
      { ask: "Do I know it already?", answer: "yes", stamp: "HIT" },
    ],
    total: "Answered from Redis. Spotify was not asked.",
    source: "The second start of the app: 11 of 12 reads ended like this one.",
  },

  situation: {
    heading: "Spotify owns the music and the limits. The app has to feel instant anyway.",
    summary:
      "Every list on the screen and every press on Play is a request to Spotify. Spotify decides how many requests the whole app may send, and I don't know that number. So my server stands between the browser and Spotify, with a memory and a budget. Everything on this page follows from that.",
    map: {
      title: "The six parts, and five journeys through them",
      hint: "Choose a journey. Its path lights up, step by step.",
      nodes: [
        {
          id: "browser",
          name: "The browser",
          sub: "Next.js 16 and React 19",
          holds: [
            "TanStack Query: what the server said",
            "Zustand: what the player does",
            "Web Playback SDK: the browser itself is a Spotify device",
          ],
        },
        {
          id: "server",
          name: "My server",
          sub: "Next.js routes on Vercel, in Mumbai",
          holds: ["one door for the Spotify requests", "the login and its cookies", "memories, lyrics, share links, the widget"],
        },
        {
          id: "redis",
          name: "Redis",
          sub: "Upstash, over HTTP",
          holds: ["Spotify's answers, for a time", "the limiter and the breaker", "share links and widget keys"],
        },
        { id: "postgres", name: "Postgres", sub: "Neon, with Drizzle", holds: ["memories", "saved lyrics"] },
        {
          id: "spotify",
          name: "Spotify",
          sub: "not mine",
          holds: ["Accounts: the login", "Web API: lists and commands", "SDK: the sound"],
          outside: true,
        },
        { id: "lrclib", name: "LRCLIB", sub: "not mine", holds: ["lyrics with times"], outside: true },
      ],
      journeys: [
        {
          id: "home-again",
          label: "Open Home again",
          hops: [
            { from: "browser", to: "server", text: "The browser asks for my playlists." },
            { from: "server", to: "redis", text: "Is Spotify resting? No. Do I know this list?" },
            { from: "redis", to: "server", text: "Yes, here it is.", stamp: "HIT" },
            { from: "server", to: "browser", text: "The list goes back with the header X-Cache: HIT." },
          ],
          end: "Spotify was never asked. On the second start of the app, 11 of 12 reads ended like this, with a median of 343 ms.",
        },
        {
          id: "home-first",
          label: "Open Home the first time",
          hops: [
            { from: "browser", to: "server", text: "The browser asks for my playlists." },
            { from: "server", to: "redis", text: "Resting? No. Known? No. Room in the budget? Yes.", stamp: "MISS" },
            { from: "server", to: "spotify", text: "The server asks Spotify and waits at most 10 seconds." },
            { from: "spotify", to: "server", text: "Spotify sends the first 50 playlists." },
            { from: "server", to: "redis", text: "The answer is kept for 1 hour." },
            { from: "server", to: "browser", text: "The list goes back with X-Cache: MISS." },
          ],
          end: "The first start with a new login: 12 reads, none from Redis, median 615 ms.",
        },
        {
          id: "play",
          label: "Press play",
          hops: [
            { from: "browser", to: "server", text: "The press does not wait in the browser's line of requests." },
            { from: "server", to: "redis", text: "Is Spotify resting? No. And my own limiter never refuses a press." },
            { from: "server", to: "spotify", text: "The command goes to Spotify: play this song on this browser." },
            { from: "spotify", to: "browser", text: "The sound comes from Spotify straight to the browser. It never passes my server." },
          ],
          end: "A song that starts 8 seconds after the press is worse than no song. So a press takes the short way.",
        },
        {
          id: "memory",
          label: "Save a memory",
          hops: [
            { from: "browser", to: "server", text: "The card is on the screen at once. Then the browser sends it." },
            { from: "server", to: "redis", text: "Who is this login? Redis keeps the person's Spotify id for this token. If it does not, the server asks Spotify once." },
            { from: "server", to: "postgres", text: "Save the memory. If this person already has one for this song, change that one." },
            { from: "postgres", to: "server", text: "Saved.", stamp: "SAVED" },
            { from: "server", to: "browser", text: "Yes. If the answer is no, the card goes back and says so." },
          ],
          end: "A note that somebody wrote must never look saved when it is not.",
        },
        {
          id: "lyrics",
          label: "Open lyrics",
          hops: [
            { from: "browser", to: "server", text: "The browser asks for the lyrics of this song." },
            { from: "server", to: "postgres", text: "Are they saved already? Not yet." },
            { from: "server", to: "lrclib", text: "The server asks LRCLIB for lyrics with times." },
            { from: "server", to: "postgres", text: "It saves them, so the next time nobody waits." },
            { from: "server", to: "browser", text: "The lines arrive, each with its time." },
          ],
          end: "If LRCLIB is down, nothing is saved as \"no lyrics\". The song waits 60 seconds and is asked again.",
        },
      ],
      sound: "the sound",
      sources: src("vercel.json", "src/lib/server/redis.ts", "src/db/schema.ts", "src/providers/SpotifyPlayerProvider.tsx", "src/lib/lyricsLookup.ts"),
    },
  },

  task: {
    heading: "Three rules for everything behind the screen",
    summary:
      "I can't make Spotify faster, and I can't raise its limit. I can decide what waits, what is remembered, and what the app says when a part is gone.",
    goals: [
      {
        title: "A press is never late",
        target: "Play and skip jump the line",
        detail: "A list may arrive a moment later. A press on Play may not. So the two travel differently, from the browser's line of requests to my own limiter.",
      },
      {
        title: "Ask Spotify as little as possible",
        target: "Known answers come from memory",
        detail: "Each kind of list has a lifetime. For each one I asked: how wrong may it be, and for how long? The answers are numbers in the code.",
      },
      {
        title: "Never guess about a failure",
        target: "Unknown is its own state",
        detail: "\"I can't reach Spotify\" is not \"you are logged out\". A note that was not saved must not look saved. The app says what it knows.",
      },
    ],
  },

  keys: {
    hand: "the keys",
    heading: "Signing in, and who holds which key",
    say: "The login is OAuth with PKCE. My server makes a random secret of 32 bytes and sends Spotify only its SHA-256 hash. When Spotify sends the person back, the secret proves that this is the login I started. So the app needs no client secret.",
    lanes: ["The browser", "My server", "Spotify"],
    steps: [
      { from: 0, to: 1, text: "\"Connect Spotify\"" },
      { from: 1, to: 1, text: "Makes the secret: 32 random bytes. Keeps it in a cookie for 10 minutes." },
      { from: 1, to: 2, text: "Sends the person to Spotify, with the secret's SHA-256 hash" },
      { from: 2, to: 2, text: "The person says yes." },
      { from: 2, to: 1, text: "Back to my server, with a code that works once" },
      { from: 1, to: 2, text: "The code and the secret, for the tokens. No client secret." },
      { from: 1, to: 0, text: "The cookies are set. The secret is deleted." },
    ],
    tags: [
      { name: "the login's secret", where: "a cookie the page's code can't read", lives: "10 minutes, deleted after the login", reaches: false },
      { name: "access token", where: "a cookie, and the page's memory", lives: "as long as Spotify says: 1 hour", reaches: true },
      { name: "its end time", where: "a cookie the page's code can't read. The page is told the time.", lives: "30 days", reaches: true },
      { name: "refresh token", where: "a cookie the page's code can't read", lives: "30 days from each refresh", reaches: false },
    ],
    tagsNote: "All four cookies are httpOnly, SameSite=Lax, and Secure on the live site.",
    price:
      "The price: the access token does reach the page, because the Web Playback SDK needs it to play sound. The refresh token never does. So the worst leak lasts an hour, not a month.",
    refresh: {
      title: "One refresh at a time",
      text: "Two tabs that refresh together can use up each other's token. So only one route refreshes: when it is asked and the token has 60 seconds or less left. In the browser there is one shared promise for each tab and one lock over all tabs. A tab that comes too late waits 600 ms and asks once more: by then the winner's cookie is set.",
      code: {
        filename: "src/lib/spotifyClient.ts, lines 151 to 166",
        language: "ts",
        code: `if (inFlightTokenPromise) {
  return inFlightTokenPromise;
}

inFlightTokenPromise = (async () => {
  try {
    if (typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function') {
      return await navigator.locks.request('spotify-token-refresh', async () => {
        return await fetchSessionPayload(silent);
      });
    }
    return await fetchSessionPayload(silent);
  } finally {
    inFlightTokenPromise = null;
  }
})();`,
        note: "The promise is shared inside one tab. The lock, where the browser has one, holds over all tabs.",
        href: file("src/lib/spotifyClient.ts"),
      },
    },
    unknown: {
      title: "Unavailable is not logged out",
      text: "If Spotify answers invalid_grant, the login is really over, and the app asks for a new one. Every other failure keeps the cookies. While the old token still works, the app goes on with it. When it is over, the server answers 503 and the app says that it can't reach Spotify. It does not throw the listener out.",
      commit: at("59496ff"),
    },
    sources: src(
      "src/app/api/spotify/login/route.ts",
      "src/app/api/spotify/callback/route.ts",
      "src/app/api/spotify/session/route.ts",
      "src/lib/server/spotifyAuthServer.ts",
      "src/lib/spotifyClient.ts"
    ),
  },

  request: {
    hand: "one door",
    heading: "The life of one request",
    say: "Every Web API request of the browser goes through one route on my server. The route asks seven questions, in this order, and each one can end the request.",
    gates: [
      {
        n: 1,
        question: "From this app?",
        detail: "Only writes are asked. A write that comes from another website is refused: the server reads the Origin and Sec-Fetch-Site headers.",
      },
      {
        n: 2,
        question: "Is Spotify resting?",
        detail: "When Spotify answers 429, one key in Redis lives exactly as long as Spotify's Retry-After. While it is there, nobody asks Spotify.",
      },
      {
        n: 3,
        question: "Do I know it already?",
        detail: "A read that is in Redis ends here, with the header X-Cache: HIT. A hit never touches the limiter.",
      },
      {
        n: 4,
        question: "Is somebody asking the same right now?",
        detail: "Equal reads wait for one answer. This works inside one server instance.",
      },
      {
        n: 5,
        question: "Is there budget?",
        detail: "My own limiter: 30 requests for each login token and 50 for the whole app, in 30 seconds.",
      },
      { n: 6, question: "Ask Spotify", detail: "The server waits at most 10 seconds." },
      {
        n: 7,
        question: "Remember it",
        detail: "A read is kept for its lifetime. After a write, exactly the lists that changed are deleted: a changed playlist deletes the list of playlists and that playlist, nothing else.",
      },
    ],
    cases: [
      {
        id: "known",
        label: "A list I know",
        line: "GET me/playlists",
        answers: [
          { state: "skip", says: "a read" },
          { state: "pass", says: "no" },
          { state: "stop", says: "yes", stamp: "HIT" },
        ],
        gets: "200, with X-Cache: HIT",
        note: "Answered from Redis. Spotify is not asked, and the limiter does not count it.",
      },
      {
        id: "new",
        label: "A list for the first time",
        line: "GET me/playlists",
        answers: [
          { state: "skip", says: "a read" },
          { state: "pass", says: "no" },
          { state: "pass", says: "no", stamp: "MISS" },
          { state: "pass", says: "nobody" },
          { state: "pass", says: "yes" },
          { state: "pass", says: "answered" },
          { state: "pass", says: "for 1 hour" },
        ],
        gets: "200, with X-Cache: MISS",
        note: "The whole way. The next equal read within the hour ends at question 3.",
      },
      {
        id: "play",
        label: "A press on Play",
        line: "PUT me/player/play",
        answers: [
          { state: "pass", says: "yes" },
          { state: "pass", says: "no" },
          { state: "skip", says: "a write" },
          { state: "skip", says: "a write" },
          { state: "pass", says: "never refused" },
          { state: "pass", says: "answered" },
          { state: "skip", says: "nothing to keep" },
        ],
        gets: "Spotify's own answer",
        note: "The exception. Only Spotify's rest, question 2, can refuse a press.",
      },
      {
        id: "foreign",
        label: "A write from another website",
        line: "POST playlists/…/tracks",
        answers: [{ state: "stop", says: "no", stamp: "403" }],
        gets: "403",
        note: "It ends at the first question. Nothing behind it is touched.",
      },
      {
        id: "resting",
        label: "While Spotify rests",
        line: "GET me/playlists",
        answers: [
          { state: "skip", says: "a read" },
          { state: "stop", says: "yes", stamp: "429" },
        ],
        gets: "429, with the seconds that are left",
        note: "The price of this order: the rest is asked before the cache, so now even a list that is in Redis is refused.",
      },
      {
        id: "full",
        label: "The budget is used up",
        line: "GET playlists/…/tracks",
        answers: [
          { state: "skip", says: "a read" },
          { state: "pass", says: "no" },
          { state: "pass", says: "no", stamp: "MISS" },
          { state: "pass", says: "nobody" },
          { state: "stop", says: "no room", stamp: "429" },
        ],
        gets: "429, with Retry-After",
        note: "My own limiter says no before Spotify has to. The browser waits and tries a read once more.",
      },
      {
        id: "silent",
        label: "Spotify does not answer",
        line: "GET me/top/tracks",
        answers: [
          { state: "skip", says: "a read" },
          { state: "pass", says: "no" },
          { state: "pass", says: "no", stamp: "MISS" },
          { state: "pass", says: "nobody" },
          { state: "pass", says: "yes" },
          { state: "stop", says: "10 seconds, nothing", stamp: "504" },
        ],
        gets: "504",
        note: "The server gives up after 10 seconds and says so. Nothing is remembered.",
      },
    ],
    exception: {
      title: "The exception that makes it feel instant",
      text: "Play and skip are writes under me/player. They don't stand in the browser's line, my own limiter never refuses them, and after a wait for a 429 they are not sent again. A song that starts 8 seconds after the press is worse than no song. Pause and seek go straight from the Spotify SDK in the browser to Spotify, so they never reach my server at all.",
      commit: at("2940d63"),
    },
    honest:
      "Three calls of the server don't use this door: the question \"who is this login\", the song of a share link, and the token calls. The first two use the same breaker and the same limiter.",
    sources: src(PROXY, "src/lib/server/sameOrigin.ts", "src/lib/server/redis.ts", "src/lib/server/spotifyInFlight.ts"),
  },

  cache: {
    hand: "the memory",
    heading: "How wrong may it be, and for how long?",
    say: "That one question gives each kind of list its lifetime. The queue is never remembered. Top songs may be six hours old.",
    lifetimes: [
      { what: "The queue", lives: "never", size: 0 },
      { what: "Recently played", lives: "60 seconds", size: 1 },
      { what: "Profile, playlists, the songs of a playlist, liked songs, \"is it saved?\", search", lives: "1 hour", size: 2 },
      { what: "Top songs and top artists", lives: "6 hours", size: 3 },
    ],
    lifetimesNote: "The strips are not to scale.",
    browser:
      "The browser has a memory of its own (TanStack Query): 10 seconds for the queue, 1 minute for playlists, 2 minutes for recent songs, 5 minutes for most others. A list that is opened again within 30 minutes shows at once.",
    key: "The key in Redis is the SHA-256 hash of the access token, then the Spotify address in plain text, with its parameters sorted. So no token is ever stored in Redis, only its hash, and one login can never get the list of another.",
    measured: {
      title: "Measured on the live app",
      when: `${MEASURED} This is one evening by hand, not monitoring.`,
      runs: [
        {
          label: "First start, with a new login",
          reads: 12,
          fromRedis: 0,
          median: "615 ms",
          note: "Every read goes to Spotify.",
        },
        {
          label: "Start again within the hour",
          reads: 12,
          fromRedis: 11,
          median: "343 ms",
          note: "The one miss is \"recently played\", which may only be 60 seconds old.",
        },
      ],
      third: {
        value: "2",
        label: "requests left the browser when I opened all seven screens a second time, without a reload",
        note: "Both were answered by Redis. The browser's own memory answered the rest.",
      },
      bars: [
        { label: "A read on the first start (median of 12)", ms: 615 },
        { label: "A read on the second start (median of 12)", ms: 343 },
        { label: "An answer from Redis (median of 12)", ms: 340 },
        { label: "An answer of my server without Redis", ms: 335 },
        { label: "A static file", ms: 190 },
      ],
      barsNote: "Redis costs about 5 ms, less than the noise of one evening: the cache is not what costs time, the way to the server is.",
    },
    price:
      "The price: the key has the token in it, so every hour the cache starts empty. That is the 0 of 12. A key by person would keep it warm. It needs one more lookup, and a clean delete at logout.",
    found:
      "Found while measuring for this page: the Memories screen asks for single songs, and those have no lifetime yet. On my account that was five requests, none of them remembered. This and the key by token are the next two things to fix.",
    code: {
      filename: `${PROXY}, from line 33`,
      language: "ts",
      code: `export const ENDPOINT_CACHE_RULES: EndpointCacheRule[] = [
  // me/player/queue: never cached in Redis
  { exact: 'me/player/queue', ttl: null },
  // me/top/tracks and me/top/artists: 6 hours (21600 seconds)
  { prefix: 'me/top/tracks', ttl: 21600 },
  { prefix: 'me/top/artists', ttl: 21600 },
  // me/player/recently-played: 60 seconds
  { prefix: 'me/player/recently-played', ttl: 60 },
  // Existing cached endpoints (1 hour = 3600 seconds)
  { exact: 'me', ttl: 3600 },
  { prefix: 'me/playlists', ttl: 3600 },
  { prefix: 'search', ttl: 3600 },
  { prefix: 'me/tracks', ttl: 3600 },
  { prefix: 'me/library', ttl: 3600 },
  { prefix: 'playlists/', ttl: 3600 },
];`,
      note: "The lifetimes, in seconds. An address that matches no rule is not remembered.",
      href: file(PROXY),
    },
    sources: src(PROXY, "src/lib/server/redis.ts", "src/hooks/useSpotify.ts", "src/providers/QueryProvider.tsx"),
  },

  limits: {
    hand: "the budget",
    heading: "Three limits, one behind the other",
    say: "Spotify's limit counts for the whole app, and I don't know its number. One busy listener could stop everybody. So I count twice before Spotify has to.",
    layers: [
      {
        where: "The browser",
        rule: "At most 2 requests at once, and 2 new ones every 200 ms.",
        source: src("src/lib/spotifyClient.ts")[0],
      },
      {
        where: "My server",
        rule: "30 requests for each login token and 50 for the whole app, in a sliding window of 30 seconds. These are the defaults in the code.",
        source: src("src/lib/server/redis.ts")[0],
      },
      {
        where: "Spotify",
        rule: "Its own limit. When a 429 comes anyway, the breaker closes for everybody, for as long as Spotify says.",
      },
    ],
    window: {
      title: "A window that slides",
      text: "An entry leaves the window 30 seconds after it came. Only then may a new one enter. Send requests and watch the budget of one login token: 30.",
      budget: 30,
      seconds: 30,
      speed: 6,
      still: "Here the window stands still and full: 30 entries fit, and the 31st is refused until the oldest one is 30 seconds old.",
    },
    script: {
      title: "One script, and a sorted set",
      text: "One Lua script runs inside Redis: cut the old entries, count both budgets, and add the new entry only if both have room. It is atomic, so two servers can't both take the last place. It is a sorted set and not a counter, because a fixed window lets twice the budget through at its edge.",
      code: {
        filename: "src/lib/server/redis.ts, lines 129 to 135 and 159 to 165",
        language: "lua",
        code: `-- 1. Trim expired entries from both sets
redis.call('ZREMRANGEBYSCORE', userKey, '-inf', cutoff)
redis.call('ZREMRANGEBYSCORE', appKey, '-inf', cutoff)

-- 2. Count current elements
local userCount = redis.call('ZCARD', userKey)
local appCount = redis.call('ZCARD', appKey)

-- 5. Under budget: add entry to both sets and refresh TTL
redis.call('ZADD', userKey, now, member)
redis.call('ZADD', appKey, now, member)
redis.call('EXPIRE', userKey, expireSec)
redis.call('EXPIRE', appKey, expireSec)

return { 1, 0, appCount + 1, userCount + 1, '' }`,
        note: "Steps 3 and 4 are left out here: the two checks that end the script with a refusal and the seconds to wait.",
        href: file("src/lib/server/redis.ts"),
      },
    },
    after: {
      title: "When my own limiter says no",
      items: [
        "A read waits and tries once more.",
        "Background polling is dropped.",
        "A write is never repeated.",
        "A list that got a 429 loads again by itself when the wait is over.",
      ],
      note: "When Spotify itself says stop, a small paper note in the app says until what time: \"Spotify is resting. Back at\", and the hour.",
    },
    honest: "The limiter counts for each login token, not for each person: a second device, or a token after its refresh, has its own 30.",
    sources: src("src/lib/server/redis.ts", "src/lib/spotifyClient.ts", "src/providers/QueryProvider.tsx", "src/components/music/SpotifyRestingBanner.tsx"),
  },

  lists: {
    hand: "long lists",
    heading: "The first page at once, the rest behind it",
    say: "Spotify gives its lists in pages. A long playlist is many requests. The first one is on the screen at once, and the others must not eat the budget that Play needs.",
    sizes: [
      { n: "50", what: "playlists" },
      { n: "100", what: "songs of a playlist" },
      { n: "50", what: "liked songs" },
      { n: "10", what: "search results" },
    ],
    sizesNote: "The size of one page. For search, a comment in the code says that ten is Spotify's maximum since February 2026.",
    pacing: {
      title: "Three without a pause, then one every 1.5 seconds",
      text: "After the first page, the next 3 come without a pause. Then there is 1.5 seconds between pages. So a long list leaves room for Play, Next and covers inside the 30 requests in 30 seconds, as the comment in the code says.",
      pages: 8,
      noPause: 3,
      pauseSeconds: 1.5,
    },
    place: "A song keeps its place in the real list. Podcasts and removed songs are left out on the screen, but Spotify still counts them.",
    choice: {
      title: "Offset or cursor?",
      text: "These lists are offset pages: a limit and an offset. That is Spotify's choice. Its weakness: when the list changes between two pages, a song can come twice or not at all. So a change loads the first page and the rest again, together. Spotify also offers a snapshot_id, which says \"I mean this version of the list\". My functions accept it, but no screen sends it yet.",
      cursors:
        "Cursors are in two places. \"Recently played\" is a cursor list at Spotify, but the app needs only the newest 50, so it never turns the page. And deleting cache entries walks Redis with the cursor of SCAN, not with KEYS, which blocks.",
    },
    honest: "This holds for the playlists and the songs of a playlist. The liked songs in the Library show one page of 50 at a time; more pages load only for the play queue, up to 500 songs.",
    sources: src("src/lib/spotify/pages.ts", "src/lib/spotify/playlists.ts", "src/lib/spotify/library.ts", "src/lib/spotify/search.ts", "src/lib/server/redis.ts"),
  },

  failures: {
    hand: "when something breaks",
    heading: "What breaks, and what the app does then",
    say: "Each failure has one answer, and I chose it before the failure came.",
    rows: [
      { mark: "401", stamp: true, what: "The token is over", does: "Refresh once and repeat the request once. Only then ask for the login." },
      { mark: "403", stamp: true, what: "Premium is needed", does: "The app changes to its free look. No retry." },
      {
        mark: "404",
        stamp: true,
        what: "No active device",
        does: "Move the sound to this browser. If Spotify answers 404 to that too, reconnect the player (10 s), then up to 4 tries with 0.4, 0.8 and 1.6 s between them. Then repeat the press once. One recovery at a time.",
      },
      { mark: "429", stamp: true, what: "Spotify says stop", does: "The breaker closes for everybody for Retry-After seconds. The browser remembers it over a reload." },
      { mark: "504", stamp: true, what: "No answer at the door", does: "After 10 seconds the server gives up and says so." },
      { mark: "Redis", what: "Redis is down", does: "Music and lists go on, slower, without my limiter and without the breaker. Share links and the iPhone widget stop with a 503." },
      { mark: "Postgres", what: "Postgres is down", does: "Lyrics are looked up again without the database. A memory is not saved: the card goes back and says so." },
      { mark: "LRCLIB", what: "LRCLIB is down", does: "Nothing is remembered as \"no lyrics\". This song waits 60 s. A real \"not found\" is remembered for 7 days." },
      { mark: "crash", what: "The app crashes", does: "A page with a way back, and one line of JSON in the server log, without cookies and without the query." },
      { mark: "offline", what: "No internet", does: "One saved offline page. No old copy of the app." },
    ],
    optimistic: {
      title: "Show first, or wait?",
      text: "A like and a memory show at once, and go back if the server says no. A playlist change waits for Spotify's yes, and says so when it fails. A fast double tap on the star ends as the person left it.",
    },
    sources: src(
      "src/lib/spotifyClient.ts",
      "src/lib/spotifyRecovery.ts",
      "src/store/spotifyLockStore.ts",
      "src/app/api/lyrics/route.ts",
      "src/lib/server/crashLog.ts",
      "src/lib/spotify/songLikes.ts",
      "public/sw.js"
    ),
  },

  cap: {
    hand: "the trade",
    heading: "What each store may be wrong about",
    say: "CAP is about the moment when a store can't be reached. Then there are two answers: one that may be old, or none. I did not choose once for the whole app. I chose for each kind of data.",
    rows: [
      {
        data: "Remembered playlists, liked songs, search and top songs",
        store: "Redis",
        gone: "Ask Spotify.",
        choice: "available",
        why: "Up to 1 or 6 hours old is fine.",
      },
      {
        data: "The limiter and the breaker",
        store: "Redis",
        gone: "Let the request through.",
        choice: "available",
        why: "A limiter that is down must not stop the music.",
      },
      { data: "Lyrics", store: "Postgres", gone: "Look them up again, and don't save.", choice: "available", why: "Lyrics can be fetched again." },
      {
        data: "Memories",
        store: "Postgres",
        gone: "Refuse, take the card back, say so.",
        choice: "consistent",
        why: "A note that somebody wrote must never look saved when it is not.",
      },
      {
        data: "The login",
        store: "Spotify",
        gone: "Keep the cookies. \"Can't reach\", not \"logged out\".",
        choice: "neither",
        why: "Unknown is its own state. The app does not guess.",
      },
      {
        data: "What plays next",
        store: "the screen",
        gone: "The list on the screen decides, and Spotify follows.",
        choice: "one source",
        why: "Two orders would mean the wrong next song.",
      },
    ],
    twice: "A memory is unique for one person and one Spotify item: a song, an artist or a playlist. Saving it twice changes the first one and makes no second card, so a repeated request does no harm.",
    careful: "Neon and Upstash make their own choices inside. This table is only about what my app does.",
    commit: at("9f78dde"),
    sources: src(PROXY, "src/app/api/lyrics/route.ts", "src/app/api/memories/route.ts", "src/db/schema.ts", "src/components/music/playback/queueOrder.ts"),
  },

  safety: {
    hand: "safety, short",
    heading: "Four things I closed",
    items: [
      {
        text: "The colour route fetched any address it was given. Now it takes only https pictures on four image hosts of Spotify, and picture files of the app itself: 5 seconds, 5 MB, at most 3 redirects, and each one is checked.",
        commit: at("c4cc141"),
      },
      { text: "Playlist descriptions are shown as text, not as HTML.", commit: at("e1d5ff2") },
      { text: "The iPhone widget has its own random key of 32 bytes. Only its hash is stored, and the widget never sees the Spotify login." },
      { text: "For each memory the server checks who is signed in. A row is only touched with its id and its person." },
    ],
    sources: src("src/app/api/album-palette/imagePolicy.ts", "src/lib/plainText.ts", "src/app/api/widget/store.ts", "src/app/api/memories/route.ts"),
  },

  result: {
    heading: "Eleven of twelve answers from memory, and a list of what is next",
    summary:
      "The app can't be faster than the way to my server. Inside that, the second start asks Spotify once and not twelve times. The numbers are from one evening, so the last part of this page says what I would measure and change next.",
    outcomes: [
      {
        title: "Starting the app",
        first: { label: "first start", text: "12 reads, 0 from Redis. Median 615 ms." },
        then: { label: "again within the hour", text: "11 of 12 from Redis. Median 343 ms." },
        source: MEASURED,
      },
      {
        title: "Looking around",
        first: { label: "all seven screens, a second time", text: "No reload between them." },
        then: { label: "left the browser", text: "2 requests, both answered by Redis." },
        source: "The same evening. The browser's own memory answered the rest.",
      },
      {
        title: "The cost of the cache",
        first: { label: "my server without Redis", text: "335 ms" },
        then: { label: "an answer from Redis", text: "340 ms. About 5 ms more, less than the noise of one evening." },
        source: "The same evening, median of 12. A static file took 190 ms. The cache is not what costs time, the way to the server is.",
      },
    ],
    next: {
      title: "What I would change with 10,000 listeners",
      say: "Today it is a personal app with a few invited listeners. This is what breaks first when it grows, in the order I would fix it.",
      items: [
        "The cache key by person, not by token. Then the cache stays warm over the hour.",
        "A lifetime for single songs, and many songs in one request where Spotify allows it.",
        "Equal requests are joined inside one server instance. With many instances that needs a short lock in Redis.",
        "To delete a few keys the server walks over all of them with SCAN. That is fine now. Then: one set of keys for each person.",
        "Measure the hit rate all the time, not by hand on one evening.",
        "Send the snapshot_id with moves and deletes, so two devices can't change the same playlist blindly.",
        "Spotify itself is the wall: a personal app may only have a few invited listeners.",
      ],
    },
    proof: {
      title: "The proof",
      text: `1,353 unit tests passed at commit ${SYSTEM_AT}. These 13 files test what this page describes.`,
      tests: src(
        "src/lib/server/__tests__/rateLimiter.test.ts",
        "src/lib/server/__tests__/redisScan.test.ts",
        "src/lib/server/__tests__/spotifyAuthUser.test.ts",
        "src/app/api/spotify/proxy/[...path]/__tests__/proxyRoute.test.ts",
        "src/app/api/spotify/__tests__/requestGuards.test.ts",
        "src/app/api/spotify/session/__tests__/sessionRoute.test.ts",
        "src/app/api/spotify/callback/__tests__/callbackRoute.test.ts",
        "src/lib/__tests__/spotifyClient.test.ts",
        "src/lib/__tests__/spotifyRecovery.test.ts",
        "src/app/api/lyrics/__tests__/lyricsRoute.test.ts",
        "src/app/api/memories/__tests__/memoriesRoute.test.ts",
        "src/app/api/album-palette/__tests__/albumPaletteSecurity.test.ts",
        "src/components/music/playback/__tests__/queueOrder.test.ts"
      ),
    },
    other: {
      hand: "the front of the paper",
      title: "The design study",
      text: "The materials, the colour, the gestures and the mistakes, with a picture for each choice.",
      cta: "Read the design study",
    },
  },

  teaser: {
    hand: "the back of the paper",
    heading: "Spotify owns the music and the limits. The app has to feel instant anyway.",
    text: "Behind these screens are a login, one door for every request, a cache, three limits and a plan for each failure. That story has a page of its own.",
    value: "92 %",
    label: "of the reads came from Redis on the second start",
    source: "11 of 12 reads, measured by hand on 25 December 2026, one browser.",
    cta: "Read the system design",
  },

  hello: {
    heading: "Want to talk about the trade-offs?",
    text: "I like to talk about what a system may be wrong about, and what it costs to be right.",
  },
  footerLine: "Personal fan project, not for sale. Snoopy belongs to Peanuts, Hello Kitty to Sanrio, and every album cover and other character to its owner.",
};
