"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { box, boxPoints, curve, dash, ellipse, ellipsePoints, hatch, head, line, seeded, type Pt } from "../board/rough";
import type { LiveProps } from "../types";
import { useReady } from "../useReady";
import "./stream-mart.css";

// "Pull the plug": one checkout as eight steps in three services, and five places where a process can die.
// It keeps the order of the steps of the real code (github.com/vpn-cli/StreamMart at f1fe2bd):
//
//   Payment  1 one transaction saves the payment and its event   payment-service/index.js:53-78
//            2 the relay sends the event to Kafka                payment-service/worker.js:141-169
//            3 only then it marks the event as sent              payment-service/worker.js:184-191
//   Orders   4 one transaction saves the order, its slip and the next event   order-service/consumer-processor.js:349-393
//            5 then it tells Kafka how far it has read            order-service/consumer-processor.js:485-491
//            6 its relay sends the order event
//   E-mail   7 it sends the e-mail first                         email-service/consumer-processor.js:189-193
//            8 and saves its slip second                         email-service/consumer-processor.js:195-233
//
// Only place c is tested by a script that kills a running container (scripts/test-mid-batch-crash.js and
// scripts/test-order-crash-recovery.js both kill between step 4 and step 5). The other four are read from the code.
//
// With reduced motion, and until the page's code runs, nothing moves: the drawing shows what each place leaves.

interface Spot {
  letter: string;
  name: string;
  orders: 0 | 1;
  mails: 0 | 1 | 2;
  tested: boolean;
  /** The result line after a press. */
  says: string;
  /** The same story in the written list. */
  words: string;
}

const SPOTS: Spot[] = [
  {
    letter: "a",
    name: "before the save",
    orders: 0,
    mails: 0,
    tested: false,
    says: 'Pulled before the save: nothing was saved, and the client heard no "paid". No order, no e-mail.',
    words: 'The transaction never commits. Postgres keeps no payment and no event, and the client hears no "paid".',
  },
  {
    letter: "b",
    name: "sent, not marked",
    orders: 1,
    mails: 1,
    tested: false,
    says: "Pulled between the send and the mark: the event went out twice, and the slip stopped the second one. One order, one e-mail.",
    words: "After the restart the relay sends the event again. The order service finds the slip of the first one and skips the second. Not tested.",
  },
  {
    letter: "c",
    name: "saved, no bookmark",
    orders: 1,
    mails: 1,
    tested: true,
    says: "Pulled between the commit and the bookmark: the batch came again, and the slips knew all of it. One order, one e-mail.",
    words: "After the restart Kafka gives the batch again. Every event has its slip, so nothing is written. A test kills the service at this place: 50 of 50 orders, none twice.",
  },
  {
    letter: "d",
    name: "bookmark, not sent",
    orders: 1,
    mails: 1,
    tested: false,
    says: "Pulled between the bookmark and the send: the order event waited in the outbox table. One order, one e-mail.",
    words: "The order event was saved with the order, so it waits in the outbox table until the relay sends it. The tests kill one step earlier.",
  },
  {
    letter: "e",
    name: "mailed, no slip",
    orders: 1,
    mails: 2,
    tested: false,
    says: "Pulled between the e-mail and its slip: the event came again, and nothing stopped it. One order, two e-mails.",
    words: "After the restart the event comes again, no slip stops it, and the e-mail goes out a second time. Not tested.",
  },
];

/** The result line with no place chosen. The block of the page (data/systems/stream-mart.ts) starts with the same sentence. */
const ALL = "Five places where a process can die, and what one checkout leaves after each. No place makes a second order. Only the last one makes a second e-mail.";

const STEPS: [string, string][] = [
  ["save payment", "and event"],
  ["send it", "to Kafka"],
  ["mark it", "as sent"],
  ["save order", "and slip"],
  ["move the", "bookmark"],
  ["send the", "order event"],
  ["send the", "e-mail"],
  ["save its", "slip"],
];

const NAMES = ["Payment", "Orders", "E-mail"];

// What the drawing shows after a press, in the order in which it happened.
type Beat =
  | { is: "done"; step: number }
  | { is: "crash" }
  | { is: "again"; step: number; twice: boolean }
  | { is: "known" }
  | { is: "note"; step: number; lines: string[]; bad?: boolean }
  | { is: "not"; step: number }
  | { is: "second" };

const done = (from: number, to: number): Beat[] => Array.from({ length: to - from + 1 }, (_, at): Beat => ({ is: "done", step: from + at }));

const STORY: Beat[][] = [
  // a: the transaction never commits
  [{ is: "crash" }, { is: "not", step: 0 }, { is: "note", step: 0, lines: ["nothing is saved"], bad: true }],
  // b: only the payment service dies, so the first event goes its whole way. Then the relay sends it again.
  [...done(0, 1), { is: "crash" }, ...done(3, 7), { is: "again", step: 1, twice: true }, { is: "done", step: 2 }, { is: "known" }],
  // c: Kafka gives the batch again, and every event in it has its slip
  [...done(0, 3), { is: "crash" }, { is: "again", step: 3, twice: false }, { is: "known" }, ...done(4, 7)],
  // d: the order event was saved in the same transaction as the order
  [...done(0, 4), { is: "crash" }, { is: "note", step: 5, lines: ["the outbox", "kept it"] }, ...done(5, 7)],
  // e: the e-mail is out, and no slip says so
  [...done(0, 6), { is: "crash" }, { is: "again", step: 6, twice: true }, { is: "second" }, { is: "done", step: 7 }],
];

// ━━━ The two sheets: a wide one, and a tall one for a phone ━━━

interface Sheet {
  kind: "wide" | "tall";
  w: number;
  h: number;
  /** Where the wire starts. */
  start: Pt;
  /** The eight steps. */
  st: Pt[];
  /** The five places where the plug can be pulled. */
  plug: Pt[];
  /** Kafka, between two services. */
  tube: Pt[];
  /** The three services: x, y, width, height. */
  boxes: [number, number, number, number][];
  strip: number;
}

const WIDE_Y = 176;
const WIDE: Sheet = {
  kind: "wide",
  w: 980,
  h: 380,
  start: [15, WIDE_Y],
  st: [88, 190, 292, 442, 548, 654, 804, 910].map((x): Pt => [x, WIDE_Y]),
  plug: [42, 241, 495, 601, 857].map((x): Pt => [x, WIDE_Y]),
  tube: [
    [367, WIDE_Y],
    [729, WIDE_Y],
  ],
  boxes: [
    [8, 12, 336, 248],
    [390, 12, 316, 248],
    [752, 12, 220, 248],
  ],
  strip: 28,
};

const TALL_X = 46;
const TALL: Sheet = {
  kind: "tall",
  w: 400,
  h: 816,
  start: [TALL_X, 37],
  st: [96, 160, 224, 344, 408, 472, 592, 656].map((y): Pt => [TALL_X, y]),
  plug: [58, 193, 377, 441, 625].map((y): Pt => [TALL_X, y]),
  tube: [
    [TALL_X, 264],
    [TALL_X, 512],
  ],
  boxes: [
    [8, 6, 384, 244],
    [8, 278, 384, 220],
    [8, 526, 384, 156],
  ],
  strip: 26,
};

/** Under each place on the wide sheet, and the columns of the table on the tall one. */
const WIDE_COL = [52, 241, 495, 601, 857];
const TALL_COL = [128, 188, 248, 308, 368];

const pen = (name: string) => seeded(`pull the plug ${name}`);
const CALM = { rough: 0.6 };
const FINE = { rough: 0.4, bow: 0.4 };
const LAMP = { rough: 0.5, once: true };

const parcel = (name: string, x: number, y: number) => {
  const rand = pen(name);
  return box(rand, x, y + 2, 18, 14, 2, FINE) + dash(rand, [x + 1, y + 7], [x + 17, y + 7], FINE) + dash(rand, [x + 9, y + 2], [x + 9, y + 7], FINE);
};

const envelope = (name: string, x: number, y: number) => {
  const rand = pen(name);
  return box(rand, x, y + 2, 20, 14, 2, FINE) + dash(rand, [x + 1, y + 3], [x + 10, y + 10], FINE) + dash(rand, [x + 10, y + 10], [x + 19, y + 3], FINE);
};

const tick = (name: string, x: number, y: number) => {
  const rand = pen(name);
  return line(rand, [x, y - 5], [x + 4, y], FINE) + line(rand, [x + 4, y], [x + 11, y - 10], FINE);
};

// What never changes on a sheet: the three machines, the wire, the steps, the plugs and Kafka.
function ground(s: Sheet) {
  const flat = s.kind === "wide";
  const along = (p: Pt, by: number): Pt => (flat ? [p[0] + by, p[1]] : [p[0], p[1] + by]);
  const tubeHalf = flat ? 18 : 10;

  const machines = s.boxes.map(([x, y, w, h], at) => {
    const rand = pen(`${s.kind} machine ${at}`);
    const mid = y + s.strip / 2;
    // On the tall sheet the wire comes in through the strip, so the lamps stand at its other end.
    const lamp = flat ? x + 18 : x + w - 50;
    const name: Pt = [flat ? x + 68 : x + 62, mid + 6];
    return {
      body: box(rand, x, y, w, h, 12, { rough: 0.9 }) + line(rand, [x + 2, y + s.strip], [x + w - 2, y + s.strip], { rough: 0.9 }),
      green: ellipse(rand, lamp, mid, 4.4, 4.4, LAMP) + ellipse(rand, lamp + 16, mid, 4.4, 4.4, LAMP),
      yellow: ellipse(rand, lamp + 32, mid, 4.4, 4.4, LAMP),
      name,
    };
  });

  // The wire, in pieces: it stops at every step, at every plug and at Kafka.
  const stops: [Pt, number][] = [
    [s.start, 0],
    [s.plug[0], 16],
    [s.st[0], 15],
    [s.st[1], 15],
    [s.plug[1], 16],
    [s.st[2], 15],
    [s.tube[0], tubeHalf],
    [s.st[3], 15],
    [s.plug[2], 16],
    [s.st[4], 15],
    [s.plug[3], 16],
    [s.st[5], 15],
    [s.tube[1], tubeHalf],
    [s.st[6], 15],
    [s.plug[4], 16],
    [s.st[7], 15],
  ];
  const piece = (at: number) => line(pen(`${s.kind} wire ${at}`), along(stops[at][0], stops[at][1]), along(stops[at + 1][0], -stops[at + 1][1]), CALM);
  let rest = "";
  for (let at = 1; at < stops.length - 1; at++) rest += piece(at);
  // An arrow where the wire comes into a service.
  const way: Pt = flat ? [1, 0] : [0, 1];
  const heads = [0, 3, 6].map((step) => head(pen(`${s.kind} head ${step}`), along(s.st[step], -15), way, 9));

  return {
    machines,
    first: piece(0) + heads[0],
    rest: rest + heads[1] + heads[2],
    rings: s.st.map(([x, y], at) => ellipse(pen(`${s.kind} step ${at}`), x, y, 13, 13, CALM)),
    fills: s.st.map(([x, y], at) => hatch(pen(`${s.kind} fill ${at}`), ellipsePoints(x, y, 12, 12), 4.5, -41, CALM)),
    twice: s.st.map(([x, y], at) => ellipse(pen(`${s.kind} twice ${at}`), x, y, 17.5, 17.5, CALM)),
    // A plug and its socket, drawn along the wire. The tall sheet turns them.
    sockets: s.plug.map((_, at) => box(pen(`${s.kind} socket ${at}`), 3, -8, 9, 16, 2, FINE)),
    pins: s.plug.map((_, at) => {
      const rand = pen(`${s.kind} pin ${at}`);
      return box(rand, -14, -6.5, 12, 13, 3, FINE) + dash(rand, [-2, -3.5], [3.5, -3.5], FINE) + dash(rand, [-2, 3.5], [3.5, 3.5], FINE);
    }),
    tubes: s.tube.map(([x, y], at) => {
      const rand = pen(`${s.kind} kafka ${at}`);
      return {
        fill: hatch(rand, boxPoints(x - 15, y - 7, 30, 14, 7), 5, -41, CALM),
        edge: box(rand, x - 15, y - 7, 30, 14, 7, FINE) + ellipse(rand, x - 9, y, 3.2, 6, { rough: 0.4, once: true }),
      };
    }),
  };
}

const GROUND = { wide: ground(WIDE), tall: ground(TALL) };

function Stamp({ x, y, word, mood }: { x: number; y: number; word: string; mood: "g" | "r" }) {
  const half = word.length * 5.4 + 9;
  return (
    <g className={`bd-stamp ${mood}`} transform={`translate(${x} ${y}) rotate(-5)`}>
      <rect x={-half} y={-12} width={half * 2} height={24} rx={5} />
      <text textAnchor="middle" y={5.5}>
        {word}
      </text>
    </g>
  );
}

/** A row of small pictures with its middle at `cx`: one for each order or e-mail, and words after them if they are given. */
function Count({ id, mail, n, cx, y, words }: { id: string; mail: boolean; n: number; cx: number; y: number; words?: string }) {
  if (n === 0)
    return (
      <text x={cx} y={y} textAnchor="middle" className="lv-small">
        {words ?? "none"}
      </text>
    );
  const text = words ? words.length * 7.6 + 6 : 0;
  const left = cx - (n * 24 - 4 + text) / 2;
  return (
    <>
      {Array.from({ length: n }, (_, at) => (
        <path key={at} d={mail ? envelope(`${id} ${at}`, left + at * 24, y - 15) : parcel(`${id} ${at}`, left + at * 24 + 1, y - 15)} className={at > 0 ? "bl r" : "bl"} />
      ))}
      {words && (
        <text x={left + n * 24 + 2} y={y} className={n > 1 ? "lv-two" : "lv-small"}>
          {words}
        </text>
      )}
    </>
  );
}

function Drawing({ sheet: s, pick, moving }: { sheet: Sheet; pick: number | null; moving: boolean }) {
  const flat = s.kind === "wide";
  const art = GROUND[s.kind];
  const id = `plug-${s.kind}`;
  const spot = pick === null ? null : SPOTS[pick];
  /** A thing that is new with the press comes up, `wait` seconds after it. */
  const rise = (wait: number) => (moving ? { "data-in": "", style: { "--d": `${wait.toFixed(2)}s` } as CSSProperties } : {});
  // With the first place nothing after the first step ever happens.
  const never = pick === 0 ? "" : undefined;
  const dim = (at: number) => (pick !== null && pick !== at ? "" : undefined);

  const beats: ReactNode[] = [];
  if (pick !== null) {
    const [px, py] = s.plug[pick];
    let wait = 0;
    STORY[pick].forEach((beat, at) => {
      const key = `${beat.is} ${at}`;
      const name = `${s.kind} ${pick} ${key}`;
      const [sx, sy] = "step" in beat ? s.st[beat.step] : s.st[3];
      if (beat.is === "done") {
        beats.push(
          <g key={key} {...rise(wait)}>
            <path d={art.fills[beat.step]} className="bh g" />
            <path d={art.rings[beat.step]} className="bl g" />
          </g>
        );
        wait += 0.16;
      } else if (beat.is === "crash") {
        beats.push(
          <g key={key} {...rise(wait)}>
            {flat && <path d={line(pen(name), [px, py - 15], [Math.max(px - 12, 52), py - 59], FINE)} className="bl r thin" />}
            <Stamp x={flat ? Math.max(px - 12, 52) : 126} y={flat ? py - 72 : py} word="CRASH" mood="r" />
          </g>
        );
        wait += 0.7;
      } else if (beat.is === "again") {
        const rand = pen(name);
        // Back to the step that runs once more.
        const turn: Pt[] = flat
          ? [
              [px - 9, py - 10],
              [(px + sx) / 2 - 2, py - 40],
              [sx + 9, py - 13],
            ]
          : [
              [px - 9, py - 8],
              [px - 27, (py + sy) / 2 + 4],
              [sx - 14, sy + 3],
            ];
        const tip = turn[2];
        const from = turn[1];
        const length = Math.sqrt((tip[0] - from[0]) ** 2 + (tip[1] - from[1]) ** 2);
        beats.push(
          <g key={key} {...rise(wait)}>
            <path d={curve(rand, turn, CALM) + head(rand, tip, [(tip[0] - from[0]) / length, (tip[1] - from[1]) / length], 8)} className="bl y" />
            {beat.twice && <path d={art.twice[beat.step]} className="bl y" />}
          </g>
        );
        wait += 0.45;
      } else if (beat.is === "known") {
        beats.push(
          <g key={key} {...rise(wait)}>
            <Stamp x={flat ? sx + 22 : 322} y={flat ? sy - 106 : sy} word="DUPLICATE" mood="g" />
          </g>
        );
        wait += 0.45;
      } else if (beat.is === "note") {
        const x = flat ? (beat.step === 0 ? 66 : sx + 2) : beat.step === 0 ? 72 : 272;
        const y = flat ? (beat.lines.length > 1 ? sy - 44 : sy - 30) : beat.step === 0 ? sy + 30 : sy - 2;
        beats.push(
          <text key={key} y={y} textAnchor={flat && beat.step > 0 ? "middle" : undefined} className={beat.bad ? "wo r small" : "wo small"} {...rise(wait)}>
            {beat.lines.map((each, row) => (
              <tspan key={each} x={x} dy={row === 0 ? 0 : 18}>
                {each}
              </tspan>
            ))}
          </text>
        );
        wait += 0.45;
      } else if (beat.is === "not") {
        const rand = pen(name);
        beats.push(<path key={key} d={line(rand, [sx - 11, sy - 11], [sx + 11, sy + 11], CALM) + line(rand, [sx + 11, sy - 11], [sx - 11, sy + 11], CALM)} className="bl r bd-cross" {...rise(wait)} />);
        wait += 0.3;
      } else {
        // The second e-mail, at the step that sends it.
        const [x, y] = flat ? [s.st[6][0] - 40, s.st[6][1] - 30] : [226, s.st[6][1] + 6];
        beats.push(
          <g key={key} {...rise(wait)}>
            <text x={x} y={y} className="wo r small">
              +1
            </text>
            <path d={envelope(name, x + 22, y - 14)} className="bl r" />
          </g>
        );
        wait += 0.45;
      }
    });
  }

  return (
    <svg className="bd-svg lv-plug-draw" data-kind={s.kind} viewBox={`0 0 ${s.w} ${s.h}`} role="img" aria-labelledby={`${id}-title ${id}-desc`}>
      <title id={`${id}-title`}>Pull the plug: eight steps of one checkout, and five places where a process can die</title>
      <desc id={`${id}-desc`}>
        {"The payment service saves the payment and its event, sends the event to Kafka and marks it as sent. The order service saves the order and its slip, moves its bookmark and sends the order event. The e-mail service sends the e-mail and saves its slip. " +
          "The plug can be pulled at five places. " +
          SPOTS.map((each) => `${each.letter}, ${each.name}: ${each.orders === 0 ? "no order" : "one order"}, ${each.mails === 0 ? "no e-mail" : each.mails === 1 ? "one e-mail" : "two e-mails"}, ${each.tested ? "tested" : "from the code"}.`).join(" ") +
          (spot ? ` Now: ${spot.says}` : "")}
      </desc>

      {/* The three services */}
      {art.machines.map((machine, at) => (
        <g key={NAMES[at]} className="lv-fade" data-off={at > 0 ? never : undefined}>
          <path d={machine.body} className="bl" />
          <path d={machine.green} className="bl g" />
          <path d={machine.yellow} className="bl y" />
          <text x={machine.name[0]} y={machine.name[1]} className="lv-name">
            {NAMES[at]}
          </text>
        </g>
      ))}

      {/* The wire of one checkout, and Kafka between the services */}
      <path d={art.first} className="bl" />
      <g className="lv-fade" data-off={never}>
        <path d={art.rest} className="bl" />
        {art.tubes.map((tube, at) => (
          <g key={at}>
            <path d={tube.fill} className="bh v" />
            <path d={tube.edge} className="bl v" />
            <text x={flat ? s.tube[at][0] : 70} y={flat ? WIDE_Y + 26 : s.tube[at][1] + 5} textAnchor={flat ? "middle" : undefined} className="lv-small">
              Kafka
            </text>
          </g>
        ))}
      </g>

      {/* The eight steps */}
      {s.st.map(([x, y], at) => (
        <g key={at} className="lv-fade" data-off={at > 0 ? never : undefined}>
          <path d={art.rings[at]} className="bl" />
          {flat ? (
            <text y={y + 46} textAnchor="middle" className="lv-lab">
              <tspan x={x}>{STEPS[at][0]}</tspan>
              <tspan x={x} dy={19}>
                {STEPS[at][1]}
              </tspan>
            </text>
          ) : (
            <text x={72} y={y + 6} className="lv-lab">
              {STEPS[at].join(" ")}
            </text>
          )}
        </g>
      ))}

      {/* What happened after the press, in its order */}
      <g key={pick ?? "none"}>{beats}</g>

      {s.st.map(([x, y], at) => (
        <text key={at} x={x} y={y + 5.5} textAnchor="middle" className="lv-num lv-fade" data-off={at > 0 ? never : undefined}>
          {at + 1}
        </text>
      ))}

      {/* The five plugs */}
      {s.plug.map(([x, y], at) => {
        const out = pick === at;
        return (
          <g key={at}>
            <g transform={`translate(${x} ${y})${flat ? "" : " rotate(90)"}`}>
              <path d={art.sockets[at]} className="bl" />
              <g className="lv-pin" data-out={out ? "" : undefined}>
                <path d={art.pins[at]} className={out ? "bl r" : "bl"} />
              </g>
            </g>
            <text x={flat ? x : x + 21} y={flat ? y + 27 : y + 6} textAnchor={flat ? "middle" : undefined} className="lv-let">
              {SPOTS[at].letter}
            </text>
          </g>
        );
      })}

      {/* What one checkout leaves after each place */}
      {flat ? (
        SPOTS.map((each, at) => {
          const cx = WIDE_COL[at];
          return (
            <g key={each.letter} className="lv-fade" data-off={dim(at)}>
              <path d={ellipse(pen(`wide mark ${at}`), cx, 289, 11, 11, CALM)} className="bl p" />
              <text x={cx} y={294.5} textAnchor="middle" className="lv-let">
                {each.letter}
              </text>
              <Count id={`wide orders ${at}`} mail={false} n={each.orders} cx={cx} y={324} words={each.orders === 0 ? "no order" : "1 order"} />
              <Count id={`wide mails ${at}`} mail n={each.mails} cx={cx} y={347} words={each.mails === 0 ? "no e-mail" : each.mails === 1 ? "1 e-mail" : "2 e-mails"} />
              {each.tested ? (
                <>
                  <path d={tick(`wide tick ${at}`, cx - 33, 370)} className="bl g" />
                  <text x={cx - 17} y={372} className="wo g small">
                    tested
                  </text>
                </>
              ) : (
                <text x={cx} y={372} textAnchor="middle" className="lv-small">
                  from the code
                </text>
              )}
            </g>
          );
        })
      ) : (
        <>
          <path d={line(pen("tall rule"), [10, 700], [390, 700], CALM)} className="bl n thin" />
          {["orders", "e-mails", "proof"].map((word, row) => (
            <text key={word} x={12} y={752 + row * 27} className="lv-small">
              {word}
            </text>
          ))}
          {SPOTS.map((each, at) => {
            const cx = TALL_COL[at];
            return (
              <g key={each.letter} className="lv-fade" data-off={dim(at)}>
                <path d={ellipse(pen(`tall mark ${at}`), cx, 722, 11, 11, CALM)} className="bl p" />
                <text x={cx} y={727.5} textAnchor="middle" className="lv-let">
                  {each.letter}
                </text>
                <Count id={`tall orders ${at}`} mail={false} n={each.orders} cx={cx} y={752} />
                <Count id={`tall mails ${at}`} mail n={each.mails} cx={cx} y={779} />
                <text x={cx} y={806} textAnchor="middle" className={each.tested ? "wo g small" : "lv-small"}>
                  {each.tested ? "a test" : "code"}
                </text>
              </g>
            );
          })}
        </>
      )}
    </svg>
  );
}

export default function StreamMartLive({ still, say }: LiveProps) {
  const ready = useReady();
  const [pick, setPick] = useState<number | null>(null);
  const moving = !still && pick !== null;

  const pull = (at: number) => {
    const next = pick === at ? null : at;
    setPick(next);
    say(next === null ? ALL : SPOTS[next].says);
  };

  return (
    <div className="lv-plug">
      <div className="lv-plug-in">
        {ready && (
          <div className="lv-plug-keys" role="group" aria-label="Where the plug is pulled">
            <span className="lv-plug-word" aria-hidden="true">
              pull it
            </span>
            {SPOTS.map((each, at) => (
              // The name of the button is what stands on it: the letter, a space, the place.
              <button key={each.letter} type="button" className="bk-chip" aria-pressed={pick === at} onClick={() => pull(at)}>
                <span className="bk-chip-n">{each.letter}</span> <span className="lv-plug-name">{each.name}</span>
              </button>
            ))}
          </div>
        )}

        <Drawing sheet={WIDE} pick={pick} moving={moving} />
        <Drawing sheet={TALL} pick={pick} moving={moving} />

        <div className="lv-plug-words">
          <p className="lv-plug-word">the five places in words</p>
          <ol>
            {SPOTS.map((each, at) => (
              <li key={each.letter} data-on={pick === at ? "" : undefined}>
                <b>{each.name[0].toUpperCase() + each.name.slice(1)}:</b> {each.words[0].toLowerCase() + each.words.slice(1)}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
