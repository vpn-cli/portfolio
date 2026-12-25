// The system page of Sportz (/work/sockets/system).
//
// Where the facts come from: github.com/vpn-cli/sportz at commit a183fc8 (10 Dec 2026). The code was read,
// nothing was run. The numbers are the repository's own (README.md, BENCHMARKS.md and the raw files under
// sportz-websockets-main/benchmarks/) and the CI run of that commit. Each one says what was measured, how,
// when and on what machine. The board is in sockets-board.ts, the live drawing in
// components/system-study/live/sockets.tsx.

import type { Source, SystemPage } from "@/components/system-study/types";
import { SOCKETS_AT, socketsBoard } from "./sockets-board";

const REPO = "https://github.com/vpn-cli/sportz";

/** A file at the commit, or some of its lines: file(SERVER, "455-476"). */
const file = (path: string, lines?: string): Source => ({
  path,
  href: `${REPO}/blob/${SOCKETS_AT}/${path}${lines ? `#L${lines.replace("-", "-L")}` : ""}`,
});

const SERVER = "sportz-websockets-main/src/ws/server.js";
const REDIS = "sportz-websockets-main/src/redis/redis.js";
const INGEST = "sportz-websockets-main/src/ingestor/ingest-service.js";
const SCHEMA = "sportz-websockets-main/src/db/schema.js";
const DB = "sportz-websockets-main/src/db/db.js";
const ARCJET = "sportz-websockets-main/src/arcjet.js";
const INDEX = "sportz-websockets-main/src/index.js";
const MATCHES = "sportz-websockets-main/src/routes/matches.js";
const COMMENTARY = "sportz-websockets-main/src/routes/commentary.js";
const CHECK_BODY = "sportz-websockets-main/src/validation/commentary.js";
const HOOK = "sportz-frontend-main/hooks/useWebSocket.ts";
const MATCH_DATA = "sportz-frontend-main/hooks/useMatchData.ts";
const T_REPLAY = "sportz-websockets-main/test/reconnect-replay.test.js";
const T_SERVER = "sportz-websockets-main/test/ws-server.test.js";
const T_INGEST = "sportz-websockets-main/test/ingest-service.test.js";
const T_DB = "sportz-websockets-main/test/db-resilience.test.js";
const T_ARCJET = "sportz-websockets-main/test/arcjet.test.js";
const T_HOOK = "sportz-frontend-main/test/useWebSocket.test.ts";
const S_625 = "sportz-websockets-main/scripts/measure-undelivered-distribution.js";
const S_PAUSE = "sportz-websockets-main/scripts/docker-pause-test.js";

const CI_RUN: Source = { path: "the CI run of 10 December 2026", href: `${REPO}/actions/runs/48542249240` };

export const socketsSystem: SystemPage = {
  slug: "sockets",
  ready: false,
  title: "Sportz",
  lead: "Live commentary for a match, sent through two servers: Redis carries each event, and Postgres gave it its number first.",
  description:
    "The system design of Sportz at a high level and at a low level: two WebSocket servers behind nginx, Redis Pub/Sub between them, and Postgres, which gives every event its number before it is sent.",
  board: socketsBoard,
  say: "Redis Pub/Sub keeps no message. So every event has a number, and a watcher who gets 14 after 12 knows that 13 is missing and asks for it.",

  metrics: [
    {
      value: "0 of 625,000",
      label: "reaction messages that did not arrive within 2 s: 5,000 sockets on two servers, all on one laptop",
      how: "5 runs of 25 rounds, 18 November 2026. The low level half says what this does not prove.",
    },
    {
      value: "1 for 1,000",
      label: "questions to Postgres, for watchers who ask for the same missed events. In CI, one server; the test accepts 2",
      how: "Printed by the test in the CI run of 10 December 2026.",
    },
    {
      value: "126",
      label: "tests pass: 112 server, 14 web app, in CI on 10 December 2026",
      how: "The server tests use a real Redis 7 and a real Postgres 16.",
    },
  ],

  // ━━━ HIGH LEVEL ━━━
  high: {
    holds: "seven parts, five journeys, the choices",
    blocks: [
      {
        kind: "must",
        id: "must",
        star: "S",
        hand: "the brief",
        heading: "What the system must do",
        does: [
          "show the matches and their scores",
          "push each commentary event to every watcher of its match, on either server",
          "give a watcher the events it missed, without a reload",
          "count emoji reactions across both servers",
          "store an event that the feed sends twice only once",
        ],
        is: [
          "quick: an event should be on the screen well inside a second",
          "in order and without holes for commentary, also after a break",
          "alive when Redis is gone",
          "cheap for Postgres when many watchers ask the same thing",
        ],
        not: [
          "accounts: every visitor may send an event with the simulator of the page",
          "a check of slow readers, yet",
          "numbers for scores and reactions: only commentary has them",
        ],
        sources: [file(MATCHES, "19-43"), file(SERVER, "417-437"), file(INGEST, "38-56"), file(HOOK, "122-153")],
      },

      {
        kind: "board",
        id: "board",
        honest: "The board shows the setup of Docker Compose: two servers behind nginx.",
        sources: [file("docker-compose.yml"), file("nginx.conf")],
      },

      {
        kind: "goals",
        id: "rules",
        star: "T",
        hand: "three rules",
        heading: "Redis forgets, so Postgres remembers",
        goals: [
          {
            title: "Number first, send second",
            target: "One transaction before any send",
            detail: "The server locks the row of the match, takes the next number and stores the event. Then it tells the others.",
          },
          {
            title: "A hole must show",
            target: "14 after 12 means 13 is missing",
            detail: "Redis may lose a message. The number makes the loss visible, and the watcher asks for the rest on the open socket.",
          },
          {
            title: "One question for many",
            target: "Equal questions share one query",
            detail: "Watchers who miss the same events ask the same thing. A server asks Postgres once and keeps the answer for one second.",
          },
        ],
        sources: [file(INGEST, "200-203"), file(HOOK, "138-149"), file(SERVER, "455-476")],
      },

      {
        kind: "estimate",
        id: "estimate",
        hand: "a small sum",
        heading: "What stops first: the sockets or the list?",
        honest: "A calculation, not a measurement. The 262 ms: one measured query from a laptop in India to the database in Ohio, 17 November 2026.",
        given: [
          "An open page asks for the list of matches every 5 seconds: one SELECT.",
          "Two servers have 40 connections to Postgres, 20 each.",
          "One query takes 262 ms there and back.",
        ],
        sums: [
          { sum: "5,000 ÷ 5", is: "1,000", what: "SELECTs a second from 5,000 open pages" },
          { sum: "40 ÷ 0.262", sign: "≈", is: "153", what: "SELECTs a second that 40 connections can finish" },
          { sum: "153 × 5", sign: "≈", is: "760", what: "open pages, before the list has to wait" },
        ],
        so: "So the list stops long before the sockets do. The benchmark did not see it: its clients never ask for the list.",
        note: "With 100 ms for one query it is 2,000 pages.",
        sources: [file(MATCH_DATA, "245-250"), file(MATCHES, "29-37"), file(DB, "37-43"), file("BENCHMARKS.md")],
      },

      {
        kind: "tradeoffs",
        id: "tradeoffs",
        star: "A",
        hand: "the trade-offs",
        heading: "What each store may be wrong about",
        rows: [
          {
            data: "Matches and commentary",
            store: "Postgres",
            gone: "A posted event fails, and nobody sees it.",
            choice: "consistent",
            why: "No event is sent before it has its number and its row.",
          },
          {
            data: "An event on its way",
            store: "Redis Pub/Sub",
            gone: "Each server sends to its own watchers only.",
            choice: "available",
            why: "Commentary has numbers: a watcher sees the hole and gets the event from Postgres. A missed score or reaction stays missed until the next one.",
          },
          {
            data: "Emoji totals",
            store: "a hash in Redis",
            gone: "Each server counts alone, and two servers can show different totals.",
            choice: "available",
            why: "The totals are decoration. When Redis is back, each server adds its own clicks. A click can count twice if the answer of Redis got lost.",
          },
        ],
        honest: "The price: every event pays one transaction with a row lock before anybody sees it.",
        sources: [file(INGEST, "38-56"), file(SERVER, "417-437"), file(REDIS, "146-162"), file(T_REPLAY, "392-534")],
      },

      {
        kind: "failures",
        id: "failures",
        hand: "when something breaks",
        heading: "One answer for each failure",
        rows: [
          {
            mark: "500 ms",
            what: "Redis freezes",
            does: "A publish waits at most 500 ms. Then the server sends to its own watchers, and drops the late copy from Redis by its number.",
          },
          {
            mark: "alone",
            what: "Redis is down",
            does: "Each server serves its own watchers. A hole in the commentary heals with the next event. After 10 failed tries, about 5.5 s, a server stops trying until it is restarted.",
          },
          {
            mark: "503",
            stamp: true,
            what: "Postgres can't be reached",
            does: "The list answers 503 with Retry-After: 1. A posted event fails with 500 and is not sent.",
          },
          {
            mark: "1 to 30 s",
            what: "A server dies",
            does: "The web app waits 1 s, then 2, 4, 8, 16 and at most 30 s. It comes back on a living server and says its last number.",
          },
          {
            mark: "passes",
            what: "Arcjet answers with an error",
            does: "The request passes. If the call itself throws in production, the request is refused.",
          },
        ],
        sources: [file(REDIS, "23-46"), file(SERVER, "417-437"), file(DB, "98-151"), file(HOOK, "182-204"), file(ARCJET, "283-308")],
      },

      {
        kind: "next",
        id: "next",
        hand: "with ten times the load",
        title: "What I would change, in this order",
        items: [
          "Push the list of matches, or keep its answer for a second.",
          "Look at each socket's buffer before a send. Skip or close a watcher that is too far behind.",
          "Never give up on Redis.",
          "A random part in the wait before a reconnect, so the watchers of a dead server do not all return in the same second.",
          "Measure with the load on another machine, and through the proxy.",
        ],
      },
    ],
  },

  // ━━━ LOW LEVEL ━━━
  low: {
    holds: "tables, names, doors and one rule in code",
    blocks: [
      {
        kind: "tables",
        id: "tables",
        star: "A",
        starWord: "Action, up close",
        hand: "the tables",
        heading: "Two tables in Postgres",
        say: "The number of an event stands in two places: on the event, and as the last number on its match.",
        tables: [
          {
            name: "matches",
            what: "one row for one match",
            logo: "postgres",
            columns: [
              { name: "id", type: "serial", key: "primary" },
              { name: "sport, home_team, away_team", type: "text" },
              { name: "status", type: "enum", rule: "scheduled, live or finished" },
              { name: "home_score, away_score", type: "integer", rule: "0 at first" },
              { name: "last_seq", type: "integer", rule: "the number of the newest event" },
              { name: "start_time, end_time", type: "timestamp" },
              { name: "provider, provider_match_id", type: "text", rule: "the feed the match came from" },
              { name: "created_at", type: "timestamp" },
            ],
            rules: ["A new event locks this row (SELECT … FOR UPDATE), takes last_seq + 1 and writes it back, in one transaction. Two posts for one match wait for each other."],
          },
          {
            name: "commentary",
            what: "one row for one event",
            logo: "postgres",
            columns: [
              { name: "id", type: "serial", key: "primary" },
              { name: "match_id", type: "integer", rule: "points to matches.id" },
              { name: "sequence", type: "integer", rule: "the event's number inside its match" },
              { name: "message", type: "text" },
              { name: "minute", type: "integer" },
              { name: "period, event_type, actor, team", type: "text" },
              { name: "provider", type: "text", rule: "the feed", key: "unique" },
              { name: "provider_event_id", type: "text", rule: "the feed's own name for the event", key: "unique" },
              { name: "metadata, tags", type: "jsonb, text[]" },
              { name: "created_at", type: "timestamp" },
            ],
            unique: "The feed sees the same state again and again. A repeated event makes no second row, takes no number and is not sent again.",
            rules: ["The index on (match_id, sequence) serves the replay. It is not unique: the lock on the match keeps the numbers single and without holes."],
          },
        ],
        sources: [file(SCHEMA, "5-41"), file(INGEST, "38-56")],
      },

      {
        kind: "drawers",
        id: "names",
        hand: "who remembers what",
        heading: "Redis keeps almost nothing. Each side keeps a little.",
        noun: "names",
        groups: [
          {
            name: "Redis",
            drawers: [
              { name: "sportz:match:{id}", holds: "commentary and reaction messages of one match. A server listens only while it has a watcher of that match.", label: "nothing kept" },
              { name: "sportz:global", holds: "score updates and new matches, for every server", label: "nothing kept" },
              { name: "sportz:match:{id}:reactions", holds: "a hash: one total for each of the six emojis", label: "no end date" },
            ],
          },
          {
            name: "One server's memory",
            drawers: [
              { name: "matchSubscribers", holds: "match → its sockets on this server", label: "while open" },
              { name: "recentlyBroadcastSeq", holds: "the last numbers this server sent for a match: a late copy from Redis is dropped", label: "500 numbers", labelNote: "the oldest goes first" },
              { name: "inFlightReplayQueries", holds: "\"match:last number\" → the query that runs now. Equal questions wait for it.", label: "while it runs" },
              { name: "recentReplayCache", holds: "\"match:last number\" → the answer", label: "1 s" },
            ],
          },
          {
            name: "The web app's memory",
            drawers: [
              { name: "lastSeenSeqByMatch", holds: "the highest number seen for each match", label: "until reload", labelNote: "or until the match is closed" },
              { name: "seenSeqsByMatch", holds: "every number seen for each match: a second copy is dropped", label: "until reload", labelNote: "or until the match is closed" },
            ],
          },
        ],
        notes: ["Each Redis command waits at most 500 ms.", "A server's memory is lost at a restart. The watchers come back and say their last number, and the events come from Postgres."],
        sources: [file(REDIS, "9-17"), file(SERVER, "166-188"), file(HOOK, "32-34")],
      },

      {
        kind: "routes",
        id: "doors",
        hand: "the doors",
        heading: "The routes below /matches, and one socket",
        say: "There is no login. Arcjet stands before all of these: an attack check, a bot check and a limit for each address.",
        noun: "doors",
        marks: [
          { id: "everyone", label: "everyone", icon: "globe" },
          { id: "socket", label: "on an open socket", icon: "link" },
        ],
        routes: [
          { methods: ["GET"], path: "/matches", marks: ["everyone"], does: "the newest matches, 100 at most" },
          { methods: ["POST"], path: "/matches", marks: ["everyone"], does: "makes a match and tells every socket" },
          { methods: ["PATCH"], path: "/matches/{id}/score", marks: ["everyone"], does: "writes the score and tells every socket" },
          { methods: ["GET"], path: "/matches/{id}/commentary", marks: ["everyone"], does: "the newest events of a match, 100 at most" },
          { methods: ["POST"], path: "/matches/{id}/commentary", marks: ["everyone"], does: "stores one event with its number, then sends it to the watchers of the match" },
          { methods: ["GET"], path: "/matches/{id}/ai-insights", marks: ["everyone"], does: "a short analysis by Gemini, or a fixed one without a key" },
          { methods: ["GET"], path: "/ws", marks: ["everyone"], does: "opens the socket. Arcjet is asked before the upgrade." },
          { methods: ["WS"], path: "subscribe { matchId, lastSeq? }", marks: ["socket"], does: "joins the room. With lastSeq the missed events follow, in order." },
          { methods: ["WS"], path: "replay { matchId, lastSeq }", marks: ["socket"], does: "up to 200 missed events come back in order" },
          { methods: ["WS"], path: "reaction { matchId, emoji }", marks: ["socket"], does: "counts one of six emojis and sends the new totals to the room" },
          { methods: ["WS"], path: "client_replay { matchId, speed }", marks: ["socket"], does: "plays a finished match to this socket only" },
          { methods: ["WS"], path: "unsubscribe { matchId }", also: [{ methods: ["WS"], path: "ping" }], marks: ["socket"], does: "leaves the room, or asks for a pong" },
        ],
        no: {
          title: "How a door says no",
          codes: [
            { code: "400", means: "the body or the query is wrong" },
            { code: "403", means: "Arcjet refused the request" },
            { code: "404", means: "no such match" },
            { code: "409", means: "the match is finished" },
            { code: "429", means: "too many requests from one address" },
            { code: "503", means: "Postgres can't be reached: try again in 1 s" },
          ],
        },
        honest: "Not in the list: the routes for health and configuration.",
        sources: [file(INDEX, "136-139"), file(MATCHES, "17-180"), file(COMMENTARY, "13-82"), file(SERVER, "595-870"), file(ARCJET, "331-399")],
      },

      {
        kind: "code",
        id: "code",
        hand: "the hardest part",
        heading: "An event that got lost comes back",
        say: "The server never learns that a watcher missed something. The watcher finds out by counting.",
        code: {
          filename: "sportz-frontend-main/hooks/useWebSocket.ts, lines 132 to 149",
          language: "typescript",
          code: [
            "if (seen.has(seq)) {",
            "  // Drop duplicate message",
            "  return;",
            "}",
            "seen.add(seq);",
            "",
            "const prevMax = lastSeenSeqByMatch.current.get(matchId) || 0;",
            "if (prevMax > 0 && seq > prevMax + 1) {",
            "  // Gap detected! Client received seq N while it last saw seq < N-1.",
            "  // Request replay from last seen seq over the open socket without reconnecting.",
            "  if (socket.readyState === WebSocket.OPEN) {",
            "    socket.send(JSON.stringify({",
            "      type: 'replay',",
            "      matchId: Number(matchId),",
            "      lastSeq: prevMax,",
            "    }));",
            "  }",
            "}",
          ].join("\n"),
          note: "A number that was seen is dropped. A number above \"highest + 1\" means a hole, and the question for the rest goes out on the same socket.",
          href: `${REPO}/blob/${SOCKETS_AT}/${HOOK}#L132-L149`,
        },
        honest: "Part of the correctness is in the browser. The web app's test checks a copy of this rule, not the hook itself.",
        sources: [file(T_HOOK, "52-132"), file(T_REPLAY, "413-435")],
      },

      {
        kind: "live",
        id: "hole",
        hand: "try it",
        heading: "A hole is invisible until the next event arrives",
        say: "Redis does not send again what a server missed.",
        live: "sockets",
        title: "The hole",
        hint: "Send one more event. Then cut the line yourself.",
        result: "13 and 14 went out while server B's line to Redis was cut. Its watcher sees the hole only when 15 arrives. Then it asks for all after 12, and server B asks Postgres once.",
        source: file(HOOK, "132-149"),
        honest: "The sharing works inside one server and for equal questions only. Two servers ask twice.",
        sources: [file(SERVER, "455-476"), file(INGEST, "200-203")],
      },

      {
        kind: "sequence",
        id: "order",
        hand: "where the order matters",
        heading: "A live event arrives while the replay is read",
        say: "The server makes the waiting queue before it joins the room. The other way round, 15 could reach the watcher before 13.",
        lanes: ["The web app", "The server", "Postgres", "Redis"],
        steps: [
          { from: 0, to: 1, text: "subscribe: match 7, I have 12" },
          { from: 1, to: 1, text: "Makes a waiting queue for this socket and match 7." },
          { from: 1, to: 1, text: "Now joins the room." },
          { from: 1, to: 0, text: "subscribed, then the emoji totals" },
          { from: 1, to: 2, text: "The events of match 7 after 12?" },
          { from: 3, to: 1, text: "Live event 15. It goes into the queue, not to the socket." },
          { from: 2, to: 1, text: "13 and 14" },
          { from: 1, to: 0, text: "replay_events, then 13, then 14" },
          { from: 1, to: 0, text: "15, out of the queue" },
        ],
        honest: "A test holds this order.",
        sources: [file(SERVER, "564-658"), file(T_REPLAY, "337-390")],
      },

      {
        kind: "outcomes",
        id: "first-watchers",
        hand: "the same idea, measured",
        heading: "The first watchers of a match",
        outcomes: [
          {
            title: "1,000 sockets subscribe at once to a match that the server does not know yet",
            first: { label: "before", text: "1,000 queries to Postgres, 27.5 s." },
            then: { label: "after", text: "1 query, 2.4 s with the database asleep at the start." },
            source: "BENCHMARKS.md, 17 November 2026, three weeks before the commit of this page. One server on a laptop in India, the database in Ohio.",
          },
        ],
        sources: [file(SERVER, "304-363"), file("BENCHMARKS.md")],
      },

      {
        kind: "words",
        id: "safety",
        hand: "safety, short",
        heading: "What is checked",
        items: [
          {
            text: "Zod checks the body of every HTTP write. Behind a trusted proxy the server takes the right-most address of X-Forwarded-For, because a client can write the ones on the left. By default Arcjet refuses only in production: elsewhere it writes a log line.",
          },
        ],
        sources: [file(CHECK_BODY, "7-19"), file(ARCJET, "94-112")],
      },

      {
        kind: "words",
        id: "not-proved",
        hand: "the small print",
        heading: "What the 625,000 do not prove",
        say: "The benchmark sent emoji reactions through two servers and one Redis that was up the whole time.",
        items: [
          {
            title: "It says nothing about",
            text: "Four things that this run could not show:",
            list: [
              "duplicates: the script reads only the first message of each client in a round",
              "commentary: a reaction does not pass through Postgres",
              "a Redis break",
              "a real network: everything shared one laptop, and the clients went straight to the servers",
            ],
          },
          {
            title: "For a Redis break",
            text: "There is one small test, outside CI: no duplicate in the pause test (one event, two watchers, Redis paused once).",
          },
        ],
        sources: [file(S_625, "17-28"), file(S_PAUSE, "96-139")],
      },
    ],
  },

  // ━━━ RESULT ━━━
  result: {
    heading: "What it gave",
    summary: "Each number with its setup. Nothing here was measured on the live site.",
    blocks: [
      {
        kind: "numbers",
        id: "numbers",
        hand: "measured",
        numbers: [
          {
            value: "0 of 625,000",
            label: "reaction messages that did not arrive within 2 s",
            how: "5,000 sockets, 2,500 on each of two servers with one Redis, in 5 rooms of 1,000. 5 runs of 25 rounds. The same two servers and one Redis as on the board, without nginx: the clients went straight to the servers. Arcjet was off. Servers, Redis and clients all ran on one laptop (Windows 11, Ryzen 7 6800H, 16 GB). 18 November 2026.",
          },
          {
            value: "98.6 %",
            label: "of them arrived within 400 ms",
            how: "616,554 of the 625,000. The slowest took 639 ms. Why some were late is not known.",
          },
          {
            value: "1 for 1,000",
            label: "questions to Postgres, for watchers who ask for the same missed events",
            how: "In CI on 10 December 2026, on GitHub's Linux runner with Postgres 16 and Redis 7. One server. All 1,000 sockets were open and asked with the same last number. The test accepts 1 or 2.",
          },
          {
            value: "126",
            label: "tests pass: 112 server, 14 web app",
            how: "In CI on 10 December 2026, at commit a183fc8.",
          },
        ],
        honest: "The first number says nothing about duplicates, commentary, a Redis break or a real network.",
        sources: [file(S_625, "365-398"), file(T_REPLAY, "536-623"), file("BENCHMARKS.md"), CI_RUN],
      },
      {
        kind: "proof",
        id: "proof",
        title: "The proof",
        text: "The tests behind this page. In CI the server's tests run against a real Redis and a real Postgres.",
        files: [file(T_REPLAY), file(T_SERVER), file(T_INGEST), file(T_DB), file(T_ARCJET), file(T_HOOK), file(S_625), file(S_PAUSE), CI_RUN],
      },
    ],
  },
};
