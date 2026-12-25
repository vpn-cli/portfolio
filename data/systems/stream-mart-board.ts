// The whiteboard of StreamMart (/work/stream-mart/system): eight parts and six journeys.
//
// Where the facts come from: github.com/vpn-cli/StreamMart at commit f1fe2bd (19 Nov 2026). The comment
// beside a hop names the file and the lines it was read from. The board shows the setup of
// docker-compose.yml: five small services, one Postgres and one Kafka broker, all on one laptop.
// A thing that is not in the code at that commit is not on the board.
//
// Two words of my own, so that no word means two things: a "slip" is a row of the table
// processed_events (this service has finished this event). The "receipt" is the e-mail to the buyer.

import type { BoardData, BoardSource } from "@/components/system-study/board/types";

/** The commit every file link points at. */
export const STREAM_MART_AT = "f1fe2bd";

const REPO = "https://github.com/vpn-cli/StreamMart";
const src = (...paths: string[]): BoardSource[] => paths.map((path) => ({ path, href: `${REPO}/blob/${STREAM_MART_AT}/${encodeURI(path)}` }));

export const streamMartBoard: BoardData = {
  title: "The eight parts, and six journeys through them",
  hint: "Choose a journey. The board draws it, arrow after arrow.",
  describes:
    "A whiteboard drawing of the eight parts. On the left the client, a person, and under it the gateway, a machine with one door on its roof. To the right of the gateway stand three machines in a row: the payment service, the order service and the e-mail service. Over them is Kafka: three thin tubes with numbered boxes, one for each topic, and a small bin for dead letters beside the first tube. To the right of Kafka stands the analytics service. Under the row is Postgres, a blue cylinder that all services share. A small fence with the words \"the checkout never touches Kafka\" stands between the client's side and Kafka. The chosen journey is drawn as numbered arrows, and the same steps are written in the list under the board.",
  drag: "you can drag the parts",
  moods: { "NO ANSWER": "bad", ROLLBACK: "bad", DLQ: "plain" },
  nodes: [
    {
      id: "client",
      part: "person",
      name: "The client",
      sub: "k6, test scripts, a demo page",
      logos: ["k6", "next"], // benchmarks/gateway-load.js (k6), client/package.json (Next.js 15.3.3)
    },
    {
      id: "gateway",
      part: "server",
      name: "Gateway",
      sub: "Express 4, port 8085", // api-gateway/package.json, docker-compose.yml:79-80 (the only published port)
      logos: ["jwt"],
      door: "no token, no entry", // api-gateway/auth.middleware.js:4-26
      rows: [
        { icon: "person", text: "writes the user id" }, // api-gateway/auth.middleware.js:21
        { icon: "link", text: "sockets stay open" }, // api-gateway/index.js:17-25
      ],
    },
    {
      id: "payment",
      part: "server",
      name: "Payment",
      logos: ["node", "express"], // payment-service/package.json (Express 5)
      rows: [
        { icon: "card", text: "payment and event, one transaction" }, // payment-service/index.js:53-78
        { icon: "gear", text: "a relay loop inside" }, // payment-service/worker.js:104-246
      ],
    },
    {
      id: "order",
      part: "worker",
      name: "Orders",
      icon: "parcel",
      rows: [
        { icon: "queue", text: "reads in batches" }, // order-service/index.js:128-146 (eachBatch)
        { icon: "check", text: "one event, one order" }, // order-service/consumer-processor.js:323-393
        { icon: "warn", text: "bad one: three tries" }, // order-service/consumer-processor.js:62-63, 143-200
      ],
    },
    {
      id: "email",
      part: "worker",
      name: "E-mail",
      icon: "mail",
      rows: [
        { icon: "doc", text: "a mail is a log line" }, // email-service/consumer-processor.js:130 (no mail provider)
        { icon: "check", text: "then its own slip" }, // email-service/consumer-processor.js:199-233
      ],
    },
    {
      id: "analytic",
      part: "worker",
      name: "Analytics",
      sub: "reads all three topics", // analytic-service/index.js:58-61
      icon: "bars",
    },
    {
      id: "kafka",
      part: "topic",
      name: "Kafka",
      logos: ["kafka", "docker"], // docker-compose.yml: apache/kafka 3.7.0, one broker, KRaft
      // Three topics with one partition each, and the dead-letter topic of the order service: order-service/consumer-processor.js:20-52
      topic: { boxes: 5, offset: 3, mark: "the order service is here", names: ["payment-successful", "order-successful", "email-successful"], bin: { name: "dead letters", after: 0 } },
    },
    {
      id: "postgres",
      part: "drum",
      name: "Postgres",
      logos: ["postgres", "drizzle"], // docker-compose.yml: postgres 16, one database for all services
      rows: [
        { icon: "mail", text: "outbox: events to send" }, // init-db.sql (outbox_events)
        { icon: "check", text: "slips: events done" }, // init-db.sql (processed_events)
      ],
    },
  ],
  // For a computer. The lower right corner stays empty: the page's narrator stands there.
  wide: {
    w: 1320,
    h: 780,
    places: [
      { id: "client", x: 140, y: 138, words: "right", bare: true },
      { id: "gateway", x: 22, y: 366, w: 230, h: 150, words: "inside", chars: 20, door: { x: 90, w: 56, h: 58, top: true, chars: 9 } },
      { id: "payment", x: 382, y: 352, w: 244, h: 150, words: "inside", chars: 19 },
      { id: "order", x: 656, y: 352, w: 244, h: 150, words: "inside", chars: 21 },
      { id: "email", x: 930, y: 352, w: 244, h: 150, words: "inside", chars: 21 },
      { id: "kafka", x: 572, y: 126 },
      { id: "analytic", x: 1150, y: 200, w: 112, h: 84, words: "under" },
      { id: "postgres", x: 581, y: 606, rx: 60, tall: 58, words: "under", cols: 2 },
    ],
    lanes: [
      // The client comes to the door on the roof of the gateway.
      { ends: ["client", "gateway"], from: { side: "bottom", at: 0.5 }, to: { x: 118, y: -66 }, gap: 40, bow: 12, chars: 8 },
      { ends: ["gateway", "payment"], from: { side: "right", at: 0.7 }, to: { side: "left", at: 0.793 }, gap: 40, bow: 18, chars: 11 },
      // The relay loop goes straight up, past the end of the fence.
      { ends: ["payment", "kafka"], from: { side: "top", at: 0.88 }, to: { side: "bottom", at: 0.065 }, gap: 40, bow: 14, chars: 11 },
      { ends: ["kafka", "order"], from: { side: "bottom", at: 0.487 }, to: { side: "top", at: 0.426 }, gap: 44, bow: 14, chars: 10 },
      // The same way, with its words on the other side: for a journey that needs the right side for something else.
      { ends: ["kafka", "order"], via: "left", from: { side: "bottom", at: 0.487 }, to: { side: "top", at: 0.426 }, gap: 44, bow: -14, chars: 10 },
      // To the bin beside the first tube.
      { ends: ["kafka", "order"], via: "bin", from: { x: 366, y: 40 }, to: { side: "top", at: 0.985 }, gap: 0, bow: -3, chars: 11, nudge: [[0, 34], null] },
      { ends: ["kafka", "email"], from: { x: 362, y: 106 }, to: { side: "top", at: 0.22 }, gap: [14, 44], bow: 14, chars: 10, nudge: [[10, 14], [-4, -14]] },
      { ends: ["kafka", "analytic"], from: { x: 362, y: 92 }, to: { side: "left", at: 0.36 }, gap: 0, bow: 14, chars: 16 },
      { ends: ["payment", "postgres"], from: { side: "bottom", at: 0.5 }, to: { side: "left", at: 0.45 }, gap: [40, 30], bow: -16, chars: 14, nudge: [null, [8, 12]] },
      { ends: ["order", "postgres"], from: { side: "bottom", at: 0.5 }, to: { side: "right", at: 0.45 }, gap: [40, 30], bow: 16, chars: 14, nudge: [[34, 8], [-6, 14]] },
      { ends: ["email", "postgres"], from: { side: "bottom", at: 0.03 }, to: { side: "right", at: 0.72 }, gap: 0, bow: 14, chars: 14 },
    ],
    asides: [{ x: 296, y: 194, text: "the checkout never touches Kafka", chars: 18, fence: [186, 48] }],
  },
  // For a phone. The e-mail service stands lower here, between the other two, so that every lane stays straight.
  // The arrows carry only their numbers: three lanes side by side leave no room for words, and the steps stand in
  // the list under the board.
  tall: {
    w: 400,
    h: 1140,
    words: "none",
    places: [
      { id: "client", x: 61, y: 160, words: "right", bare: true },
      { id: "analytic", x: 300, y: 200, w: 86, h: 60, words: "left", bare: true },
      { id: "gateway", x: 14, y: 350, w: 140, h: 76, words: "inside", bare: true, door: { x: 22, w: 50, h: 50, top: true, chars: 9 } },
      { id: "kafka", x: 172, y: 444, w: 218 },
      { id: "payment", x: 14, y: 720, w: 160, h: 76, words: "inside", bare: true },
      { id: "order", x: 254, y: 720, w: 132, h: 76, words: "inside", bare: true },
      { id: "email", x: 134, y: 850, w: 132, h: 76, words: "inside", bare: true },
      { id: "postgres", x: 154, y: 1020, rx: 46, tall: 44, words: "under", bare: true },
    ],
    lanes: [
      { ends: ["client", "gateway"], from: { side: "bottom", at: 0.5 }, to: { x: 47, y: -58 }, gap: 28, bow: 10 },
      { ends: ["gateway", "payment"], from: { side: "bottom", at: 0.4 }, to: { side: "top", at: 0.35 }, gap: 28, bow: 10 },
      { ends: ["payment", "kafka"], from: { side: "top", at: 0.8 }, to: { side: "bottom", at: 0.04 }, gap: 20, bow: 8 },
      { ends: ["kafka", "order"], from: { side: "bottom", at: 0.62 }, to: { side: "top", at: 0.4 }, gap: 26, bow: 8 },
      { ends: ["kafka", "order"], via: "left", from: { side: "bottom", at: 0.62 }, to: { side: "top", at: 0.4 }, gap: 26, bow: -8 },
      // To the bin, past the right ends of the tubes.
      { ends: ["kafka", "order"], via: "bin", from: { x: 193, y: 62 }, to: { side: "top", at: 0.84 }, gap: 0, bow: 4 },
      { ends: ["kafka", "email"], from: { side: "bottom", at: 0.19 }, to: { side: "top", at: 0.6 }, gap: 26, bow: 8 },
      // From the name of Kafka, not from a tube: the names stand over the tubes here, and the bin is at their end.
      { ends: ["kafka", "analytic"], from: { x: 146, y: -22 }, to: { side: "bottom", at: 0.4 }, gap: 0, bow: 8 },
      { ends: ["payment", "postgres"], from: { side: "bottom", at: 0.25 }, to: { side: "left", at: 0.5 }, gap: 24, bow: -10 },
      { ends: ["order", "postgres"], from: { side: "bottom", at: 0.75 }, to: { side: "right", at: 0.5 }, gap: 24, bow: 10 },
      { ends: ["email", "postgres"], from: { side: "bottom", at: 0.5 }, to: { side: "top", at: 0.5 }, gap: 26, bow: 8 },
    ],
    asides: [{ x: 40, y: 84, text: "the checkout never touches Kafka", chars: 40, fence: [300, 24] }],
  },
  // The small drawing for another page: names only, and the first journey.
  mini: {
    w: 680,
    h: 450,
    places: [
      { id: "client", x: 61, y: 66, words: "right" },
      { id: "kafka", x: 282, y: 50 },
      { id: "analytic", x: 552, y: 76, w: 74, h: 54, words: "under" },
      { id: "gateway", x: 12, y: 230, w: 130, h: 76, words: "inside", door: { x: 22, w: 46, h: 46, top: true, chars: 9 } },
      { id: "payment", x: 206, y: 230, w: 150, h: 76, words: "inside" },
      { id: "order", x: 372, y: 230, w: 132, h: 76, words: "inside" },
      { id: "email", x: 520, y: 230, w: 132, h: 76, words: "inside" },
      { id: "postgres", x: 370, y: 356, rx: 40, tall: 32, words: "right" },
    ],
    lanes: [
      { ends: ["client", "gateway"], from: { side: "bottom", at: 0.5 }, to: { x: 45, y: -54 }, gap: 28, bow: 10 },
      { ends: ["gateway", "payment"], from: { side: "right", at: 0.5 }, to: { side: "left", at: 0.5 }, gap: 30, bow: 10 },
      { ends: ["payment", "kafka"], from: { side: "top", at: 0.6 }, to: { side: "bottom", at: 0.06 }, gap: 20, bow: 6 },
      { ends: ["kafka", "order"], from: { side: "bottom", at: 0.6 }, to: { side: "top", at: 0.4 }, gap: 24, bow: 8 },
      { ends: ["kafka", "email"], from: { x: 178, y: 104 }, to: { side: "top", at: 0.25 }, gap: 20, bow: 8 },
      { ends: ["kafka", "analytic"], from: { x: 180, y: 92 }, to: { side: "left", at: 0.5 }, gap: 0, bow: 8 },
      { ends: ["payment", "postgres"], from: { side: "bottom", at: 0.6 }, to: { side: "left", at: 0.5 }, gap: 24, bow: -10 },
      { ends: ["order", "postgres"], from: { side: "bottom", at: 0.3 }, to: { side: "top", at: 0.5 }, gap: 22, bow: 8 },
      { ends: ["email", "postgres"], from: { side: "bottom", at: 0.3 }, to: { side: "right", at: 0.4 }, gap: 22, bow: 8 },
    ],
  },
  journeys: [
    {
      id: "pay",
      label: "Pay",
      icon: "card",
      hops: [
        // api-gateway/index.js:64-66 (POST /api/payment), api-gateway/auth.middleware.js:4-26
        { from: "client", to: "gateway", text: "The client sends its cart to the gateway, with a token. Without a good token it gets 401 or 403 and the journey ends here.", says: "here is my cart", carries: "the cart" },
        // api-gateway/auth.middleware.js:21 (x-user-id), api-gateway/index.js:17-25, 67-74
        {
          from: "gateway",
          to: "payment",
          text: "The gateway takes the user id out of the token and writes it into the request itself. Then it passes the request on, over a socket that it keeps open.",
          says: "this user pays",
          carries: "the request",
        },
        // payment-service/index.js:53-78
        { from: "payment", to: "postgres", text: "One transaction writes the payment and the event that tells about it.", says: "payment and event, together", carries: "two rows", stamp: "COMMIT" },
        // payment-service/index.js:81
        { from: "payment", to: "gateway", text: "The payment service answers at once. The event waits in the outbox table.", says: "paid. the event waits", carries: "the answer" },
        { from: "gateway", to: "client", text: "The gateway passes the answer on.", says: "you are done", carries: "the answer", stamp: "200" },
      ],
      end: "The client hears \"paid\" before any order exists. Nothing on this way talks to Kafka.",
    },
    {
      id: "event-to-order",
      label: "Event to order",
      icon: "parcel",
      hops: [
        // payment-service/worker.js:112-117 (ORDER BY created_at ASC LIMIT 50 FOR UPDATE SKIP LOCKED)
        {
          from: "payment",
          to: "postgres",
          text: "A loop in the payment service asks for the 50 oldest events that are not sent, and locks them. A second loop would skip the locked rows.",
          says: "the oldest 50 unsent?",
          carries: "the question",
        },
        // payment-service/worker.js:141-169 (key: userId)
        { from: "payment", to: "kafka", text: "It sends them to the topic payment-successful in one call. The key of each message is the user id.", says: "50 events, one send", carries: "50 events" },
        // payment-service/worker.js:184-191, 241-242 (25 ms after a full batch, 500 ms after an empty one)
        { from: "payment", to: "postgres", text: "Only then it marks the 50 as sent and commits. If the loop dies between the two steps, the events go out again.", says: "these 50 are sent", carries: "the mark" },
        // order-service/index.js:98 (group order-service), 128-146
        { from: "kafka", to: "order", text: "Kafka gives the order service a batch.", says: "a batch for you", carries: "a batch" },
        // order-service/consumer-processor.js:301-321, 349-393
        {
          from: "order",
          to: "postgres",
          text: "One transaction writes the orders, one slip for each event and the next events for the outbox.",
          says: "orders, slips, next events",
          carries: "the rows",
          stamp: "COMMIT",
        },
        // order-service/consumer-processor.js:485-491
        { from: "order", to: "kafka", text: "Then the order service tells Kafka how far it has read.", says: "done up to here", carries: "the offset" },
      ],
      end: "The loop sends first and marks second. So every event is sent at least once, and a reader must be ready for a message that comes twice.",
    },
    {
      id: "kafka-gone",
      label: "Kafka is gone",
      icon: "cross",
      out: { id: "kafka", is: "gone", until: 5 },
      hops: [
        { from: "gateway", to: "payment", text: "Kafka is stopped. A checkout comes in through the gateway, as in the first journey.", says: "this user pays", carries: "the request" },
        // payment-service/index.js:53-78
        { from: "payment", to: "postgres", text: "The payment and its event are written in one transaction. This needs only Postgres.", says: "payment and event, together", carries: "two rows" },
        // payment-service/index.js:81
        { from: "payment", to: "gateway", text: "The client gets its answer, as on any other day.", says: "paid", carries: "the answer", stamp: "200" },
        // payment-service/worker.js:204-228 (1, 2, 4, 8 s, then every 10 s), payment-service/index.js:14-28 (/relay-status 503)
        {
          from: "payment",
          to: "kafka",
          text: "The relay loop tries to send. Nobody answers. It tries again after 1, 2, 4 and 8 seconds, then every 10 seconds. The events stay in the outbox table.",
          says: "are you there?",
          carries: "a try",
          stamp: "NO ANSWER",
        },
        // payment-service/worker.js:112-117, 141-169
        { from: "payment", to: "kafka", text: "Kafka is back. The loop sends what has waited, the oldest events first.", says: "here they are, late", carries: "the events" },
        // order-service/index.js:128-146
        { from: "kafka", to: "order", text: "The order service gets its batches and makes the orders.", says: "a batch for you", carries: "a batch" },
      ],
      // README.md:120, scripts/test-outbox-outage.js
      end: "Tested with Kafka stopped: 500 of 500 checkouts were accepted in 2.21 seconds, and there were 0 orders. 31.1 seconds after Kafka was healthy again there were 500 orders, none of them twice. One laptop, everything in Docker.",
    },
    {
      id: "batch-twice",
      label: "A batch twice",
      icon: "again",
      hops: [
        { from: "kafka", to: "order", text: "Kafka gives the order service 50 events.", says: "50 events for you", carries: "50 events" },
        // order-service/consumer-processor.js:323-340, 349-393
        {
          from: "order",
          to: "postgres",
          text: "It asks for the 50 event ids in one question: none has a slip. One transaction writes 50 orders and 50 slips.",
          says: "50 orders, 50 slips",
          carries: "the rows",
          stamp: "COMMIT",
        },
        // scripts/test-mid-batch-crash.js:114-123 (SIGKILL before the offset is committed)
        {
          from: "kafka",
          to: "order",
          text: "Before the service can tell Kafka, it is killed. It starts again. Kafka does not know that the batch is done, so it gives the same 50 again.",
          says: "after the crash: the same 50",
          carries: "the same 50",
        },
        // order-service/consumer-processor.js:323-340; the guard is the primary key (event_id, service_name) in init-db.sql
        { from: "order", to: "postgres", text: "It asks again. All 50 have a slip, so it writes nothing and tells Kafka that it is done.", says: "do I know these?", carries: "the question", stamp: "ALL KNOWN" },
      ],
      // README.md:119
      end: "Tested with a killed order service: 50 of 50 orders, none of them twice. The commit in the database is the truth. The offset in Kafka is only a bookmark.",
    },
    {
      id: "bad-message",
      label: "A bad message",
      icon: "warn",
      hops: [
        { from: "kafka", to: "order", via: "left", text: "A batch of 50 arrives. One message in it has no user id.", says: "50 events for you", carries: "50 events" },
        // init-db.sql:5 (user_id NOT NULL), order-service/consumer-processor.js:346-399
        { from: "order", to: "postgres", text: "The one transaction for the whole batch fails, and nothing of it stays.", says: "all 50 in one write", carries: "the rows", stamp: "ROLLBACK" },
        // order-service/consumer-processor.js:402-435
        { from: "order", to: "postgres", text: "So the service takes the messages one by one, in their order. 49 of them go through.", says: "then one by one", carries: "one event" },
        // order-service/consumer-processor.js:62-63, 143-200 (three tries, 100 and 200 ms), 20-52 and 215-226 (payment-successful.DLQ)
        {
          from: "order",
          to: "kafka",
          via: "bin",
          text: "The bad one gets three tries, 100 and 200 milliseconds apart. Then it goes to the dead-letter topic payment-successful.DLQ, with the reason. The service reads on.",
          says: "I can't use this one",
          carries: "the bad one",
          stamp: "DLQ",
        },
      ],
      // README.md:118
      end: "Tested: 49 orders from 49 good messages, 1 dead letter, and message 51 was processed after it. Nothing reads the dead-letter topic yet.",
    },
    {
      id: "receipt",
      label: "The receipt",
      icon: "mail",
      hops: [
        // order-service/worker.js:36-98 (key: orderId)
        { from: "order", to: "kafka", via: "left", text: "The order service has a relay loop of its own. It sends \"this order is made\" to the topic order-successful.", says: "this order is made", carries: "an event" },
        // email-service/index.js:53, 61-64
        { from: "kafka", to: "email", text: "Kafka gives the e-mail service a batch.", says: "a batch for you", carries: "a batch" },
        // email-service/consumer-processor.js:130, 189-193 (the mail), 199-233 (the write)
        {
          from: "email",
          to: "postgres",
          text: "The service \"sends\" the receipt first: a line in its log, there is no mail provider. Then one transaction writes its slip and the next event.",
          says: "mail first, then the slip",
          carries: "the rows",
          stamp: "COMMIT",
        },
        // email-service/worker.js:36-98
        { from: "email", to: "kafka", text: "Its relay loop sends \"the mail went out\" to the topic email-successful.", says: "the mail went out", carries: "an event" },
        // analytic-service/index.js:51, 58-61, analytic-service/consumer-processor.js:82-92
        { from: "kafka", to: "analytic", text: "The analytics service reads all three topics and keeps one row for each event.", says: "all three topics", carries: "the events" },
      ],
      end: "The mail goes out before the write. If the service dies between the two, the same mail goes out again.",
    },
  ],
  sources: src(
    "docker-compose.yml",
    "init-db.sql",
    "api-gateway/auth.middleware.js",
    "payment-service/index.js",
    "payment-service/worker.js",
    "order-service/consumer-processor.js",
    "email-service/consumer-processor.js",
    "scripts/test-outbox-outage.js",
    "scripts/test-mid-batch-crash.js"
  ),
};
