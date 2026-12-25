// The whiteboard of Sportz (/work/sockets/system): seven parts and five journeys.
//
// Where the facts come from: github.com/vpn-cli/sportz at commit a183fc8 (10 Dec 2026). The comment
// beside a hop names the file and the lines it was read from. The server is in
// sportz-websockets-main/ (short: "server/"), the web app in sportz-frontend-main/ (short: "web/").
// The board shows the setup of docker-compose.yml: two servers behind nginx, one Redis.
// A thing that is not in the code at that commit is not on the board.

import type { BoardData, BoardRow, BoardSource } from "@/components/system-study/board/types";

/** The commit every file link points at. */
export const SOCKETS_AT = "a183fc8";

const REPO = "https://github.com/vpn-cli/sportz";
const src = (...paths: string[]): BoardSource[] => paths.map((path) => ({ path, href: `${REPO}/blob/${SOCKETS_AT}/${encodeURI(path)}` }));

// The two servers run the same code, so they hold the same three things, each for itself.
const SERVER_ROWS: BoardRow[] = [
  { icon: "shield", text: "Arcjet at the door" }, // server/src/ws/server.js:890-912
  { icon: "person", text: "its own watchers" }, // server/src/ws/server.js:166 (matchSubscribers)
  { icon: "list", text: "its last 500 numbers" }, // server/src/ws/server.js:176-188
];

export const socketsBoard: BoardData = {
  title: "The seven parts, and five journeys through them",
  hint: "Choose a journey. The board draws it, arrow after arrow.",
  describes:
    "A whiteboard drawing of the seven parts. On the left the web app, a browser window. A small machine named nginx stands between the web app and two equal servers, Server A above and Server B below. Between the two servers Redis, a stack of red discs. On the right Postgres, a blue cylinder, and above it the feed, a small machine that posts the events. Over the servers a sentence in my handwriting says: Redis only carries the event. Postgres gave it its number first. The chosen journey is drawn as numbered arrows, and the same steps are written in the list under the board.",
  drag: "you can drag the parts",
  moods: { "No. 12": "good", "500 ms": "bad", DROPPED: "plain", GAP: "bad", "1 QUERY": "good" },
  nodes: [
    {
      id: "browser",
      part: "browser",
      name: "The web app",
      sub: "React 19 and Vite",
      logos: ["react", "vite"],
      address: "sportz-rho.vercel.app",
      screen: "cards",
      notes: [
        { name: "one WebSocket", what: "it comes back by itself", icon: "bolt" }, // web/hooks/useWebSocket.ts:182-204
        { name: "highest number", what: "one for each match", icon: "bars" }, // web/hooks/useWebSocket.ts:33, 151-153
        { name: "seen numbers", what: "a second copy is dropped", icon: "check" }, // web/hooks/useWebSocket.ts:34, 132-136
      ],
    },
    // nginx.conf:4-22: round robin over the two servers, and the WebSocket upgrade. No sticky sessions.
    { id: "proxy", part: "servers", name: "nginx", sub: "Docker Compose: two servers behind nginx", logos: ["nginx"], instances: ["nginx"] },
    { id: "serverA", part: "server", name: "Server A", logos: ["node", "express"], rows: SERVER_ROWS },
    { id: "serverB", part: "server", name: "Server B", logos: ["node", "express"], rows: SERVER_ROWS },
    {
      id: "redis",
      part: "stack",
      name: "Redis",
      sub: "it keeps no message",
      logos: ["redis"],
    },
    {
      id: "postgres",
      part: "drum",
      name: "Postgres",
      sub: "Neon, with Drizzle",
      logos: ["postgres", "neon", "drizzle"],
      rows: [
        { icon: "queue", text: "numbers each event" }, // server/src/ingestor/ingest-service.js:38-56
        { icon: "store", text: "keeps every event" }, // server/src/db/schema.js:21-41
      ],
    },
    {
      id: "feed",
      part: "worker",
      name: "The feed",
      sub: "a script that posts events",
      logos: ["node"],
      rows: [
        { icon: "doc", text: "a match from a file" }, // server/src/seed/seed.js:19, 132
      ],
    },
  ],

  // For a computer. The lower right corner stays empty: the page's narrator stands there.
  wide: {
    w: 1320,
    h: 780,
    places: [
      // 310 wide: the address line is then long enough for the address.
      { id: "browser", x: 12, y: 206, w: 310 },
      { id: "proxy", x: 404, y: 427, w: 92, h: 56, words: "inside" },
      { id: "serverA", x: 520, y: 170, w: 256, h: 152, words: "inside" },
      { id: "serverB", x: 520, y: 590, w: 256, h: 152, words: "inside" },
      { id: "redis", x: 581, y: 410, rx: 62, words: "right" },
      { id: "postgres", x: 950, y: 400, rx: 58, tall: 76, words: "right", chars: 22 },
      { id: "feed", x: 1076, y: 186, w: 116, h: 84, chars: 24 },
    ],
    lanes: [
      { ends: ["feed", "serverA"], from: { side: "left", at: 0.5 }, to: { side: "right", at: 0.17 }, gap: 36, bow: -14, chars: 16, nudge: [[24, 0], null] },
      // The way out is the upper path and the way back the lower one, so the numbers go down the board.
      { ends: ["serverA", "postgres"], from: { side: "right", at: 0.52 }, to: { side: "top", at: 0.22 }, gap: 36, bow: 16, chars: 14, nudge: [null, [16, 0]] },
      { ends: ["serverB", "postgres"], from: { side: "right", at: 0.48 }, to: { side: "bottom", at: 0.22 }, gap: 36, bow: -16, chars: 14, nudge: [[-12, 0], null] },
      // The words of the way into Redis stand on its left, so the right side belongs to Postgres.
      // The words of the way back are one line and stand further out: the mark of ice sits at that corner of Redis.
      { ends: ["serverA", "redis"], from: { side: "bottom", at: 0.5 }, to: { side: "top", at: 0.5 }, gap: 40, bow: -12, chars: [12, 22], nudge: [null, [24, 0]] },
      { ends: ["redis", "serverB"], from: { side: "bottom", at: 0.5 }, to: { side: "top", at: 0.5 }, gap: 40, bow: 12, chars: 12 },
      // An open socket: the web app and one server. In Docker Compose it runs through nginx.
      { ends: ["browser", "serverA"], from: { side: "right", at: 0.14 }, to: { side: "left", at: 0.6 }, gap: 44, bow: 18, chars: 16, link: false },
      // The words of the way back stand a little to the left, clear of the dotted line from nginx to server B.
      { ends: ["browser", "serverB"], from: { side: "right", at: 0.93 }, to: { side: "left", at: 0.2 }, gap: 44, bow: -18, chars: [20, 16], nudge: [null, [-10, 0]], link: false },
      // A new socket: nginx takes the next server in turn.
      { ends: ["browser", "proxy"], from: { side: "right", at: 0.56 }, to: { side: "left", at: 0.5 }, gap: 24, bow: 8, chars: 8, nudge: [[12, -2], null] },
      { ends: ["proxy", "serverA"], from: { side: "top", at: 0.6 }, to: { side: "left", at: 0.92 }, gap: 24, bow: -10, chars: 6 },
      { ends: ["proxy", "serverB"], from: { side: "bottom", at: 0.6 }, to: { side: "left", at: 0.08 }, gap: 24, bow: 10, chars: 6 },
    ],
    // The sentence that matters stands over the two servers.
    asides: [{ x: 461, y: 122, text: "Redis only carries the event. Postgres gave it its number first.", chars: 34 }],
  },

  // For a phone: the web app on top, the twins side by side under it, and the two stores under the twins,
  // Redis first. The arrows carry only their numbers here: seven parts leave no calm room for words.
  tall: {
    w: 400,
    h: 1210,
    words: "none",
    places: [
      { id: "browser", x: 14, y: 62, w: 372, flat: true },
      { id: "proxy", x: 164, y: 420, w: 72, h: 50, words: "inside" },
      { id: "serverA", x: 12, y: 540, w: 178, h: 78, words: "inside", bare: true },
      { id: "serverB", x: 210, y: 540, w: 178, h: 78, words: "inside", bare: true },
      { id: "redis", x: 155, y: 706, rx: 40, words: "under", chars: 12 },
      { id: "postgres", x: 158, y: 950, rx: 42, tall: 48, words: "under", chars: 22 },
      { id: "feed", x: 28, y: 916, w: 76, h: 58, words: "under", bare: true },
    ],
    lanes: [
      { ends: ["browser", "serverA"], from: { side: "bottom", at: 0.16 }, to: { side: "top", at: 0.35 }, gap: 26, bow: 8, link: false },
      { ends: ["browser", "serverB"], from: { side: "bottom", at: 0.84 }, to: { side: "top", at: 0.65 }, gap: 26, bow: -8, link: false },
      { ends: ["browser", "proxy"], from: { side: "bottom", at: 0.5 }, to: { side: "top", at: 0.5 }, gap: 20, bow: 6 },
      { ends: ["proxy", "serverA"], from: { side: "bottom", at: 0.25 }, to: { side: "top", at: 0.9 }, gap: 18, bow: 5 },
      { ends: ["proxy", "serverB"], from: { side: "bottom", at: 0.75 }, to: { side: "top", at: 0.1 }, gap: 18, bow: -5 },
      { ends: ["serverA", "redis"], from: { side: "bottom", at: 0.88 }, to: { side: "top", at: 0.3 }, gap: 24, bow: -8 },
      { ends: ["redis", "serverB"], from: { side: "top", at: 0.7 }, to: { side: "bottom", at: 0.12 }, gap: 24, bow: -8 },
      { ends: ["serverA", "postgres"], from: { side: "bottom", at: 0.38 }, to: { side: "left", at: 0.32 }, gap: 24, bow: 10 },
      { ends: ["serverB", "postgres"], from: { side: "bottom", at: 0.62 }, to: { side: "right", at: 0.32 }, gap: 24, bow: -10 },
      { ends: ["feed", "serverA"], from: { side: "top", at: 0.35 }, to: { side: "bottom", at: 0.16 }, gap: 22, bow: 6 },
    ],
    asides: [{ x: 44, y: 1166, text: "Redis only carries the event. Postgres gave it its number first.", chars: 34 }],
  },

  // The small drawing for another page: the names, and the first journey.
  mini: {
    w: 760,
    h: 420,
    places: [
      { id: "browser", x: 14, y: 128, w: 140, h: 150 },
      { id: "proxy", x: 196, y: 184, w: 60, h: 44, words: "inside" },
      { id: "serverA", x: 300, y: 30, w: 172, h: 74, words: "inside" },
      { id: "serverB", x: 300, y: 318, w: 172, h: 74, words: "inside" },
      { id: "redis", x: 347, y: 176, rx: 34, words: "right" },
      { id: "postgres", x: 560, y: 172, rx: 34, tall: 44, words: "above" },
      { id: "feed", x: 600, y: 36, w: 64, h: 46 },
    ],
    lanes: [
      { ends: ["feed", "serverA"], from: { side: "left", at: 0.5 }, to: { side: "right", at: 0.3 }, gap: 22, bow: -6 },
      { ends: ["serverA", "postgres"], from: { side: "right", at: 0.75 }, to: { side: "left", at: 0.3 }, gap: 22, bow: 8 },
      { ends: ["serverB", "postgres"], from: { side: "right", at: 0.25 }, to: { side: "left", at: 0.7 }, gap: 22, bow: -8 },
      { ends: ["serverA", "redis"], from: { side: "bottom", at: 0.5 }, to: { side: "top", at: 0.5 }, gap: 26, bow: -8 },
      { ends: ["redis", "serverB"], from: { side: "bottom", at: 0.5 }, to: { side: "top", at: 0.5 }, gap: 26, bow: 8 },
      { ends: ["browser", "serverA"], from: { side: "right", at: 0.14 }, to: { side: "left", at: 0.6 }, gap: 24, bow: 10, link: false },
      { ends: ["browser", "serverB"], from: { side: "right", at: 0.86 }, to: { side: "left", at: 0.4 }, gap: 24, bow: -10, link: false },
      { ends: ["browser", "proxy"], from: { side: "right", at: 0.5 }, to: { side: "left", at: 0.5 }, gap: 16, bow: 5 },
      { ends: ["proxy", "serverA"], from: { side: "top", at: 0.6 }, to: { side: "left", at: 0.9 }, gap: 16, bow: -6 },
      { ends: ["proxy", "serverB"], from: { side: "bottom", at: 0.6 }, to: { side: "left", at: 0.1 }, gap: 16, bow: 6 },
    ],
  },

  journeys: [
    {
      id: "goal",
      label: "A goal goes out",
      icon: "ball",
      hops: [
        // server/src/routes/commentary.js:48-59
        { from: "feed", to: "serverA", text: "The feed posts one event to a server: POST /matches/7/commentary. The server checks the body first.", says: "goal, minute 42", carries: "the event" },
        // server/src/ingestor/ingest-service.js:38-56, 108-122, 177-189
        {
          from: "serverA",
          to: "postgres",
          text: "One transaction: lock the row of match 7, take its last number plus one, insert the event, write the new last number.",
          says: "lock match 7. next number?",
          carries: "the event",
        },
        // server/src/ingestor/ingest-service.js:198-203
        { from: "postgres", to: "serverA", text: "The transaction is committed. The event is number 12. Only now may the server tell anybody.", says: "stored", carries: "the number", stamp: "No. 12" },
        // server/src/ws/server.js:417-430; server/src/redis/redis.js:128-141
        {
          from: "serverA",
          to: "redis",
          text: "Server A publishes the event to the channel of match 7 and waits at most 500 ms. It does not send to its own watchers itself: they get the event from Redis, like everybody.",
          says: "for match 7: number 12",
          carries: "the event",
        },
        // server/src/ws/server.js:255-267, 365-378
        { from: "redis", to: "serverB", text: "Redis hands the event to every server that has a watcher of match 7 right now.", says: "match 7: number 12", carries: "the event" },
        // server/src/ws/server.js:202-214; web/hooks/useWebSocket.ts:138-153
        {
          from: "serverB",
          to: "browser",
          text: "Server B turns the event into text once for the whole room and sends it to each watcher. The web app checks the number: 12 comes after 11, so nothing is missing.",
          says: "goal! number 12",
          carries: "the event",
        },
      ],
      end: "The event had its number and its row in Postgres before anybody saw it. The other journeys depend on that order.",
    },
    {
      id: "fan",
      label: "A fan reacts",
      icon: "heart",
      hops: [
        // server/src/ws/server.js:26, 813-821
        { from: "browser", to: "serverB", text: "A fan presses the clap. One message on the open socket: a reaction, match 7, the clap. Six emojis are allowed.", says: "a clap for match 7", carries: "the click" },
        // server/src/redis/redis.js:146-162; server/src/ws/server.js:842-847
        {
          from: "serverB",
          to: "redis",
          text: "Three commands: HINCRBY adds one to the clap in the hash of match 7, HGETALL reads all six totals, PUBLISH sends the totals to the channel of match 7.",
          says: "one more clap. tell everyone",
          carries: "the click",
        },
        // server/src/ws/server.js:255-267
        { from: "redis", to: "serverA", text: "Every server with a watcher of match 7 gets the totals. Server B gets them back the same way.", says: "match 7: 41 claps", carries: "the totals" },
        // web/hooks/useMatchData.ts:105-112
        { from: "serverA", to: "browser", text: "Every watcher shows the same totals. A message that comes twice changes nothing, because it carries totals and not a plus one.", says: "41 claps", carries: "the totals" },
      ],
      // server/test/ws-server.test.js:761-803
      end: "The count is in Redis, and Redis adds in one step. In the test, 10 clicks at the same moment from two servers gave 10.",
    },
    {
      id: "freeze",
      label: "Redis freezes",
      icon: "warn",
      // Redis is paused while the journey starts, and wakes up with hop 3.
      out: { id: "redis", is: "frozen", until: 3 },
      hops: [
        // server/src/redis/redis.js:117-141
        {
          from: "serverA",
          to: "redis",
          text: "Event 13 has its number. Server A publishes it, but Redis is frozen (docker pause): the connection is open and nobody answers. After 500 ms the server stops waiting.",
          says: "for match 7: number 13",
          carries: "the event",
          stamp: "500 ms",
        },
        // server/src/ws/server.js:421-429, 193-201, 176-188
        {
          from: "serverA",
          to: "browser",
          text: "Server A sends the event to its own watchers itself, and writes 13 into its list of the last 500 numbers of this match. The watchers on server B see nothing yet.",
          says: "goal! number 13",
          carries: "the event",
        },
        // README.md:436-438; server/src/ws/server.js:258-265
        {
          from: "redis",
          to: "serverA",
          text: "Redis wakes up. The publish was waiting in the connection, so Redis delivers it now. Server A finds 13 in its list and drops the message.",
          says: "number 13, late",
          carries: "the late event",
          stamp: "DROPPED",
        },
        // server/src/ws/server.js:255-267
        { from: "redis", to: "serverB", text: "Server B gets the same late message. It never sent 13 itself.", says: "number 13, late", carries: "the late event" },
        // server/scripts/docker-pause-test.js:133-139, 161-167
        { from: "serverB", to: "browser", text: "Its watchers get the event late, and once.", says: "goal! number 13", carries: "the event" },
      ],
      end: "No duplicate in the pause test: one event, two watchers, Redis paused once. If the connection breaks and does not only freeze, server B never gets 13 from Redis. The next journey repairs that.",
    },
    {
      id: "gap",
      label: "A gap heals",
      icon: "queue",
      hops: [
        // web/hooks/useWebSocket.ts:138-149
        {
          from: "browser",
          to: "serverB",
          text: "Number 14 arrives, but the highest number that the web app has for match 7 is 12. So 13 is missing. It asks on the same socket: replay, match 7, last number 12.",
          says: "all after 12, please",
          carries: "the question",
          stamp: "GAP",
        },
        // server/src/ws/server.js:455-476, 507-520
        {
          from: "serverB",
          to: "postgres",
          text: "One query: the events of match 7 with a number above 12, in order. Watchers who ask the same thing at this moment wait for this one answer, and it is kept for one second.",
          says: "match 7, after 12?",
          carries: "the question",
          stamp: "1 QUERY",
        },
        // server/src/ingestor/ingest-service.js:200-203
        { from: "postgres", to: "serverB", text: "Postgres has every event, because the event was stored before it was sent.", says: "13 and 14", carries: "the events" },
        // server/src/ws/server.js:564-588; web/hooks/useWebSocket.ts:132-136
        {
          from: "serverB",
          to: "browser",
          text: "The missed events go out in order. New events for this watcher wait in a queue until the replay is out. The web app drops 14, which it has seen, and shows 13.",
          says: "here: 13, 14",
          carries: "the events",
        },
      ],
      // server/test/reconnect-replay.test.js:536-623
      end: "In the test, 1,000 sockets on one server asked this at the same moment, and Postgres was asked once (the test accepts twice). Up to 200 missed events come back in order.",
    },
    {
      id: "back",
      label: "Back after a break",
      icon: "link",
      hops: [
        // web/hooks/useWebSocket.ts:5-11, 182-204; web/constants.ts:10-11
        { from: "browser", to: "proxy", text: "The socket closed. The web app waits 1 second, then 2, 4, 8, 16 and at most 30, and opens a new one.", says: "me again", carries: "a new socket" },
        // nginx.conf:4-7, 12-22; server/src/ws/server.js:890-912
        {
          from: "proxy",
          to: "serverA",
          text: "nginx takes the next server in turn, so it can be the other server than before. At the door, Arcjet looks at the address: a socket that it refuses gets 429 or 403.",
          says: "a new socket",
          carries: "the socket",
        },
        // web/hooks/useWebSocket.ts:94-107; server/src/ws/server.js:628-636
        {
          from: "browser",
          to: "serverA",
          text: "The web app subscribes again and says its last number: subscribe, match 7, last number 12. The server makes the waiting queue for this socket first and joins the room second.",
          says: "match 7, I have 12",
          carries: "the question",
        },
        // server/src/ws/server.js:471-476
        { from: "serverA", to: "postgres", text: "The same query as in the journey before: everything of match 7 after 12.", says: "match 7, after 12?", carries: "the question" },
        { from: "postgres", to: "serverA", text: "Seven events were stored in the meantime.", says: "13 to 19", carries: "the events" },
        // server/src/ws/server.js:638-658
        {
          from: "serverA",
          to: "browser",
          text: "The answer: subscribed, the reaction totals, then the missed events in order.",
          says: "subscribed. here: 13 to 19",
          carries: "the events",
        },
      ],
      // server/test/reconnect-replay.test.js:237-291
      end: "It does not matter which server answers. The missed events come from Postgres, not from the memory of a server.",
    },
  ],

  sources: src(
    "docker-compose.yml",
    "nginx.conf",
    "sportz-websockets-main/src/ws/server.js",
    "sportz-websockets-main/src/redis/redis.js",
    "sportz-websockets-main/src/ingestor/ingest-service.js",
    "sportz-websockets-main/src/db/schema.js",
    "sportz-frontend-main/hooks/useWebSocket.ts",
    "sportz-websockets-main/test/reconnect-replay.test.js",
    "sportz-websockets-main/scripts/docker-pause-test.js"
  ),
};
