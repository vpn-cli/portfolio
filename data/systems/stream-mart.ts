// The system page of StreamMart (/work/stream-mart/system).
//
// Where the facts come from: github.com/vpn-cli/StreamMart at commit f1fe2bd (19 Nov 2026). The code was read,
// nothing was run. The numbers are the repository's own (README.md, PHASE1-BENCHMARKS.md, benchmarks/raw/), and
// each one says how it was measured, when and on what machine. The board is in stream-mart-board.ts.
//
// Two words, as on the board: a "slip" is a row of the table processed_events (this service has finished this
// event). The "receipt" is the e-mail to the buyer.

import type { Source, SystemPage } from "@/components/system-study/types";
import { STREAM_MART_AT, streamMartBoard } from "./stream-mart-board";

const REPO = "https://github.com/vpn-cli/StreamMart";

/** A file at the commit, or some of its lines: file("init-db.sql", "27-32"). */
const file = (path: string, lines?: string): Source => ({
  path,
  href: `${REPO}/blob/${STREAM_MART_AT}/${path}${lines ? `#L${lines.replace("-", "-L")}` : ""}`,
});

// Every number of the load test has the same machine, the same load and the same day.
const LAPTOP = "One laptop (Ryzen 7 6800H, 16 GB), everything in Docker, k6 on the same machine.";
const LOAD = "k6, 100 virtual users, 30 seconds, mean of 3 runs, 18 November 2026.";

export const streamMartSystem: SystemPage = {
  slug: "stream-mart",
  ready: false,
  title: "StreamMart",
  lead: "The back end of a small shop: the checkout is saved before Kafka hears of it, and an event that arrives twice still makes one order.",
  description:
    "The system design of StreamMart at a high level and at a low level: five Node.js services, one Postgres and one Kafka broker, an outbox between the checkout and Kafka, and readers that are safe when a message comes twice.",
  board: streamMartBoard,
  say: "Five small Node.js services, one Postgres and one Kafka broker, all in Docker Compose on one laptop. The payment and the e-mail are simulated. What is real is the way between them: what is written first, what is sent second, and what happens when a process dies between the two.",

  metrics: [
    {
      value: "500 of 500",
      label: "checkouts accepted while Kafka was stopped",
      how: "One run of scripts/test-outbox-outage.js on my laptop, as the README of 19 November 2026 gives it.",
    },
    {
      value: "48.42 → 375.75",
      label: "completed checkouts a second, after the order service got batches",
      how: "The order service only: 100 virtual users, mean of 3 runs, one laptop, 18 November 2026.",
    },
    {
      value: "50 of 50",
      label: "orders after a kill between the commit and the bookmark, none twice",
      how: "scripts/test-mid-batch-crash.js, on my laptop and in GitHub Actions.",
    },
  ],

  // ━━━ HIGH LEVEL ━━━
  high: {
    holds: "eight parts, six journeys, the choices",
    blocks: [
      {
        kind: "must",
        id: "must",
        star: "S",
        hand: "the brief",
        heading: "What the system must do",
        does: [
          "take a checkout from a client with a valid token, and answer as soon as it is saved",
          "save the payment and the news of it together",
          "make one order for each paid checkout, later, in another service",
          "send a receipt for each order, and count every event for analytics",
          "put a message that can't be used aside, and go on with the next one",
        ],
        is: [
          "open for checkouts while Kafka is down",
          "safe when a message arrives twice, or when a service dies between two steps",
          "clear about its health: \"the process is alive\" and \"the relay reaches Kafka\" are two answers",
        ],
        not: [
          "a real payment or a real e-mail: both are simulated",
          "a login: a demo route gives a token for any user id",
          "prices on the server: the amount is the sum of the prices that the client sent",
        ],
        sources: [file("payment-service/index.js", "39-82"), file("email-service/consumer-processor.js", "25-28"), file("api-gateway/index.js", "29-40"), file("docker-compose.yml")],
      },

      { kind: "board", id: "board" },

      {
        kind: "words",
        id: "sentence",
        star: "T",
        starWord: "Trade-offs",
        hand: "the one sentence",
        heading: "The checkout never touches Kafka",
        items: [
          {
            title: "What it buys",
            text: "The request writes the payment and its event into Postgres in one transaction, and answers. A loop in the same service, the relay, sends the event to Kafka later. So Kafka can be slow or gone while people pay.",
          },
          {
            title: "What it costs",
            text: "The client hears \"paid\" before an order exists, and the answer holds no order id. And the relay sends first and marks second, so an event can reach Kafka twice. The low level half is about that.",
          },
        ],
        sources: [file("payment-service/index.js", "39-82"), file("payment-service/worker.js", "106-197")],
      },
      {
        kind: "estimate",
        id: "estimate",
        hand: "a small sum",
        heading: "Ten rows for one checkout",
        honest: "A calculation, not a measurement. The benchmark ran for 30 seconds at a time.",
        given: [
          "One checkout becomes three events: paid, ordered, mailed.",
          "The payment service writes 2 rows, the order service 3, the e-mail service 2, analytics 3.",
          "The measured rate: 319.53 checkouts a second (100 virtual users, one laptop, 18 November 2026).",
        ],
        sums: [
          { sum: "2 + 3 + 2 + 3", is: "10", what: "rows in Postgres for one checkout" },
          { sum: "319.53 × 10", sign: "≈", is: "3,200", what: "new rows a second at that rate" },
          { sum: "319.53 × 5 × 3,600", sign: "≈", is: "5.75 million", what: "slips in one hour at that rate" },
        ],
        so: "Five of the ten rows are slips. Sent events are deleted after an hour. Nothing deletes the slips.",
        sources: [file("payment-service/index.js", "54-73"), file("order-service/consumer-processor.js", "350-392"), file("email-service/consumer-processor.js", "201-232"), file("analytic-service/consumer-processor.js", "83-92")],
      },
      {
        kind: "tradeoffs",
        id: "tradeoffs",
        hand: "the trade",
        heading: "What each store may be wrong about",
        say: "Sending is at least once. The result is one order for each event.",
        rows: [
          {
            data: "A payment and its event",
            store: "Postgres, one transaction",
            gone: "The checkout says no with a 500. Neither row exists.",
            choice: "consistent",
            why: "I would rather refuse a checkout than accept one without a record.",
          },
          {
            data: "The order for a paid checkout",
            store: "Postgres, written later",
            gone: "With Kafka gone the checkout still says 200. The order waits as an event in the outbox.",
            choice: "available",
            why: "The order may be late. In the outage test all 500 orders were there 31.1 s after Kafka was healthy again.",
          },
          {
            data: "The slip for a receipt",
            store: "Postgres, after the mail went out",
            gone: "A crash between the mail and its slip sends the mail again.",
            choice: "available",
            why: "For a receipt I chose twice over never.",
          },
        ],
        honest: "One Postgres and one broker, with no copies. So this is not CAP in its strict sense. It is a choice about what may wait and what is refused.",
        sources: [file("payment-service/index.js", "53-81"), file("payment-service/worker.js", "163-190"), file("order-service/consumer-processor.js", "301-334"), file("email-service/consumer-processor.js", "189-233")],
      },

      {
        kind: "failures",
        id: "failures",
        star: "A",
        starWord: "Accidents",
        hand: "when something breaks",
        heading: "What the system does then",
        rows: [
          {
            mark: "200",
            stamp: true,
            what: "Kafka is gone",
            does: "The checkout answers as always. The events wait in the outbox, and the relay tries Kafka again after 1, 2, 4 and 8 seconds, then every 10. Tested: 500 of 500 checkouts accepted with Kafka stopped.",
          },
          {
            mark: "DLQ",
            what: "One message can't be used",
            does: "The batch is undone and tried again one by one. The bad message gets three tries, then goes to a dead-letter topic, and the reader goes on. Tested: 49 orders from 49 good messages.",
          },
          {
            mark: "503",
            stamp: true,
            what: "The relay starts without Kafka",
            does: "/relay-status says 503 and /health stays 200, so Docker does not restart a service that still takes checkouts. Tested with a script that is not part of CI.",
          },
          {
            mark: "lost",
            what: "The e-mail service can't write three times",
            does: "It logs the message and counts it as done: that order gets no receipt. From the code, not tested.",
          },
        ],
        honest: "\"Tested\" means a script that breaks a running stack. The four scripts stand at the end of the page.",
        sources: [file("payment-service/worker.js", "204-228"), file("payment-service/index.js", "14-37"), file("order-service/consumer-processor.js", "402-451"), file("email-service/consumer-processor.js", "106-111")],
      },
      {
        kind: "next",
        id: "next",
        hand: "with ten times the load",
        title: "What I would change, in this order",
        text: "Everything shares one Postgres and one broker today. These come first.",
        items: [
          "Tell a bad message from a database that is away. Today the order service can't: a short break of the database sends good events to the dead-letter topic, and nothing reads that topic yet.",
          "Delete old slips. They must live longer than Kafka keeps its messages, not for ever.",
          "Give each service its own database. All four write to one Postgres, and three of them share the outbox table.",
          "More partitions, but after the batches: six partitions with one transaction for each message gave 87.88 checkouts a second, batches on one partition gave 375.75.",
          "A key for the checkout itself. The slips stop a repeated message, not a client that sends the same checkout twice.",
        ],
      },
    ],
  },

  // ━━━ LOW LEVEL ━━━
  low: {
    holds: "tables, topics, doors and one transaction",
    blocks: [
      {
        kind: "words",
        id: "twice",
        hand: "the rule of this half",
        heading: "Every message may come twice. No event makes two orders.",
        items: [
          {
            text: "Three pairs of steps can't share one transaction: the send to Kafka and its mark, the write in Postgres and the bookmark in Kafka, the mail and its slip. In each pair the work comes first and its note second, so a crash between the two repeats the work and never skips it. That is why each reader keeps a slip for every event it has finished, and the database refuses a second slip for the same event. The order service saves slip and order in one transaction. The e-mail service can't: the mail has left before its slip is saved. The condition for all of it: the event carries an id. The relays always set one.",
          },
        ],
        sources: [file("payment-service/worker.js", "130"), file("order-service/consumer-processor.js", "301-393"), file("email-service/consumer-processor.js", "156-233")],
      },

      {
        kind: "tables",
        id: "tables",
        star: "S",
        starWord: "Schema",
        hand: "the tables",
        heading: "Four tables in one Postgres",
        say: "Every service reads and writes the same database. That is simple, and it is the first thing that fills up.",
        tables: [
          {
            name: "payments",
            what: "one accepted checkout",
            logo: "postgres",
            columns: [
              { name: "id", type: "uuid", rule: "random", key: "primary" },
              { name: "user_id", type: "text", rule: "from the token, written by the gateway" },
              { name: "amount", type: "numeric", rule: "the sum of the prices in the cart" },
              { name: "status", type: "text", rule: "always completed: no provider is called" },
              { name: "created_at", type: "timestamp", rule: "now" },
            ],
            rules: ["No unique rule: two equal requests make two payments."],
          },
          {
            name: "outbox_events",
            what: "one event that must reach Kafka",
            columns: [
              { name: "id", type: "uuid", rule: "the event id, given by the service", key: "primary" },
              { name: "topic", type: "text", rule: "one of the three topics" },
              { name: "payload", type: "jsonb", rule: "the whole message" },
              { name: "published", type: "boolean", rule: "false, until the relay has sent it" },
              { name: "created_at", type: "timestamp", rule: "the relay sends in this order" },
            ],
            rules: [
              "Shared by three services. A sent row is deleted when it is older than an hour.",
              "One partial index for each topic, only over rows that still wait. The relay's question stays small, however many sent rows lie in the table.",
            ],
          },
          {
            name: "orders",
            what: "one order",
            columns: [
              { name: "id", type: "uuid", rule: "random", key: "primary" },
              { name: "user_id", type: "text", rule: "not null: the bad message breaks this rule" },
              { name: "items", type: "jsonb", rule: "the cart" },
              { name: "status", type: "text", rule: "always processing: no code changes it" },
              { name: "created_at", type: "timestamp", rule: "now" },
            ],
            rules: ["No column names the payment. The link is an id inside the events."],
          },
          {
            name: "processed_events",
            what: "a slip: this service has finished this event",
            columns: [
              { name: "event_id", type: "text", rule: "the event that was read", key: "unique" },
              { name: "service_name", type: "text", rule: "order-service, email-service or analytic-service", key: "unique" },
              { name: "processed_at", type: "timestamp", rule: "now" },
            ],
            unique: "this is the guard. the question before it is only a shortcut.",
            rules: [
              "The two marked columns are the primary key. One event is read by two services, and each needs its own slip.",
              "No code deletes a slip.",
            ],
          },
        ],
        apart: "no foreign keys: the tables meet only in the events",
        sources: [file("init-db.sql"), file("docker-compose.yml", "113")],
      },
      {
        kind: "drawers",
        id: "topics",
        hand: "the topics",
        heading: "Three topics and a bin",
        say: "Each topic is a log of its own, with one partition and one copy. The label is the key of a message.",
        logo: "kafka",
        labelWord: "key",
        noun: "topics",
        groups: [
          {
            name: "Kafka",
            drawers: [
              { name: "payment-successful", holds: "a paid checkout. The payment relay writes it, the order service and analytics read it", label: "user id" },
              { name: "order-successful", holds: "a new order. The order relay writes it, the e-mail service and analytics read it", label: "order id" },
              { name: "email-successful", holds: "a receipt that went out. The e-mail relay writes it, analytics reads it", label: "order id" },
              {
                name: "payment-successful.DLQ",
                holds: "a payment event that the order service could not use, with the error. Only the order service has such a topic",
                label: "event id",
                labelNote: "nothing reads it yet",
              },
            ],
          },
        ],
        notes: [
          "With one partition the key chooses nothing yet. It is there for the day with more partitions.",
          "Every message carries three ids: its own, the id of the first event of its checkout, and the id of the event that caused it.",
        ],
        sources: [file("docker-compose.yml", "56-68"), file("payment-service/worker.js", "141-156"), file("order-service/consumer-processor.js", "20-52")],
      },

      {
        kind: "sequence",
        id: "relay",
        star: "T",
        starWord: "Transactions",
        hand: "where the order matters",
        heading: "Send first, mark second",
        say: "A crash between step 4 and step 5 undoes the mark. The rows are free again, and the next round sends them a second time. The other order, mark first and send second, could lose an event.",
        lanes: ["The relay", "Postgres", "Kafka"],
        steps: [
          { from: 0, to: 1, text: "Begin. Give me at most 50 events that are not sent, the oldest first. Skip the rows that another relay holds." },
          { from: 1, to: 0, text: "Here they are. They are locked until you commit." },
          { from: 0, to: 2, text: "All of them, in one send." },
          { from: 2, to: 0, text: "Received." },
          { from: 0, to: 1, text: "These are sent. Commit." },
          { from: 0, to: 0, text: "Wait 25 ms, or 500 ms after an empty round." },
        ],
        honest: "The lock stops two relays from holding the same row at once. It does not stop a second send after a crash.",
        sources: [file("payment-service/worker.js", "106-197")],
      },
      {
        kind: "code",
        id: "batch",
        hand: "the hardest part",
        heading: "A batch may come twice. An order may not.",
        say: "Before these lines the reader asks once which event ids already have a slip, and drops those. Then it writes what is left.",
        code: {
          filename: "order-service/consumer-processor.js, lines 349 to 370",
          language: "js",
          code: `      await db.transaction(async (tx) => {
        const insertedOrders = await tx
          .insert(orders)
          .values(
            newItems.map((item) => ({
              userId: item.userId,
              items: item.cart,
              status: "processing",
            }))
          )
          .returning();

        const processedValues = newItems
          .filter((item) => item.eventId)
          .map((item) => ({
            eventId: item.eventId,
            serviceName: "order-service",
          }));

        if (processedValues.length > 0) {
          await tx.insert(processedEvents).values(processedValues);
        }`,
          note: "The orders and their slips go into one transaction. The same transaction then adds one order-successful event for each order (lines 372 to 392) and commits. A second slip for the same event breaks the primary key, so a second order can't be committed with it. Only after the commit does the reader move its bookmark in Kafka.",
          href: `${REPO}/blob/${STREAM_MART_AT}/order-service/consumer-processor.js#L349-L370`,
        },
        honest: "Before this change each message had its own transaction: 22.10 of the 24.22 ms for one message (500 messages under load, timers in the code, the same laptop).",
      },
      {
        kind: "live",
        id: "plug",
        hand: "try it",
        heading: "Where can a process die?",
        live: "stream-mart",
        title: "Pull the plug",
        hint: "Choose where the process dies.",
        result: "Five places where a process can die, and what one checkout leaves after each. No place makes a second order. Only the last one makes a second e-mail.",
        source: file("order-service/consumer-processor.js"),
      },

      {
        kind: "routes",
        id: "doors",
        star: "A",
        starWord: "Access",
        hand: "the doors",
        heading: "One open port",
        say: "Only the gateway can be reached from the laptop, on port 8085. Postgres, Kafka and the four services have no port outside the Docker network.",
        marks: [
          { id: "all", label: "everyone", icon: "globe" },
          { id: "token", label: "a token", icon: "key" },
          { id: "inside", label: "inside the network", icon: "lock" },
        ],
        routes: [
          {
            methods: ["POST"],
            path: "/api/payment",
            marks: ["token"],
            who: "gateway",
            does: "Checks the token, writes the user id from it into a header, and passes the checkout to the payment service.",
          },
          {
            methods: ["POST"],
            path: "/api/auth/token",
            also: [{ methods: ["POST"], path: "/api/auth/tokens/batch" }],
            marks: ["all"],
            who: "gateway, demo only",
            does: "Signs a token for the user id in the body, valid for 24 hours. The second route makes many at once, for load tests. Both exist only while the demo switch is on.",
          },
          { methods: ["GET"], path: "/health", marks: ["all"], who: "gateway", does: "200 while the gateway runs." },
          {
            methods: ["POST"],
            path: "/payment",
            marks: ["inside"],
            who: "payment service",
            does: "Payment and event in one transaction, then 200. It checks no token itself: it relies on having no port.",
          },
          {
            methods: ["GET"],
            path: "/relay-status",
            also: [{ methods: ["GET"], path: "/health" }],
            marks: ["inside"],
            who: "payment service",
            does: "Two answers on purpose: /health says that the process is alive, /relay-status says whether the relay reaches Kafka.",
          },
          {
            methods: ["GET"],
            path: "/consumer-stats",
            marks: ["inside"],
            who: "order service",
            does: "The reader's own timings. Each of the three readers also has /health: 200 when it is connected to Kafka, 503 while it starts or stops.",
          },
        ],
        no: {
          title: "How a door says no",
          codes: [
            { code: "401", means: "no token" },
            { code: "403", means: "a bad or old token, or a token that names no user" },
            { code: "404", means: "a demo route while the demo switch is off" },
            { code: "500", means: "the database transaction failed: nothing was saved" },
            { code: "503", means: "the relay is not connected to Kafka, or a reader is still starting" },
          ],
        },
        sources: [file("api-gateway/index.js"), file("api-gateway/auth.middleware.js"), file("payment-service/index.js", "14-82"), file("order-service/index.js", "54-65"), file("docker-compose.yml", "79-80")],
      },
    ],
  },

  // ━━━ RESULT ━━━
  result: {
    heading: "What it gave",
    summary: "A checkout that stays open without Kafka, and an order service that completes almost eight times as many checkouts a second since it writes a batch in one transaction.",
    blocks: [
      {
        kind: "numbers",
        id: "numbers",
        hand: "measured",
        numbers: [
          {
            value: "48.42 → 375.75",
            label: "completed checkouts a second: one transaction for each message, then one for a batch",
            how: `7.76 times. The order service only, on one partition. Completed means orders ÷ (30 s + the time to catch up). ${LOAD} ${LAPTOP}`,
          },
          {
            value: "319.53",
            label: "accepted checkouts a second, with batches in all three readers",
            how: "Runs of 358.29, 341.14 and 259.16. All orders, e-mail slips and analytics rows were there at the first count after the 30 seconds. The same laptop, load and day. It is another count than the tile before, so the two are not a before and an after.",
          },
          {
            value: "500 of 500",
            label: "checkouts accepted with Kafka stopped",
            how: "In 2.21 s, with no order in that time. 31.1 s after Kafka was healthy again: 500 orders, none missing, none twice. One run of scripts/test-outbox-outage.js on the same laptop, as the README of 19 November 2026 gives it.",
          },
          {
            value: "50 of 50",
            label: "orders after a kill between the database commit and the bookmark",
            how: "50 messages were still unread when the order service was killed, and none after its restart. No order twice. scripts/test-mid-batch-crash.js, same README.",
          },
          {
            value: "49 + 1",
            label: "orders and dead letters from a batch of 50 with one bad message",
            how: "The message after the batch was processed too. scripts/test-poison-batch.js, same README.",
          },
        ],
        honest: "Each virtual user waits for its answer and then 50 ms more. So these are numbers about this load on this laptop, not the most the system can take.",
        sources: [file("README.md"), file("PHASE1-BENCHMARKS.md"), file("benchmarks/gateway-load.js"), file("benchmarks/raw/summary-experiment-fix_b.json"), file("benchmarks/raw/summary-downstream-fix_b_downstream_after.json")],
      },
      {
        kind: "proof",
        id: "proof",
        title: "Four scripts that break a running stack",
        text: "Each one starts from the real containers, breaks one thing and counts rows in Postgres. GitHub Actions runs them on each push, after the unit tests.",
        files: [
          file("scripts/test-outbox-outage.js"),
          file("scripts/test-mid-batch-crash.js"),
          file("scripts/test-order-crash-recovery.js"),
          file("scripts/test-poison-batch.js"),
          file(".github/workflows/ci.yml"),
        ],
      },
    ],
  },
};
