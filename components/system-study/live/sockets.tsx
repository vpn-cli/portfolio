"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { arc, box, dash, ellipse, hatch, head, line, seeded, type Pt } from "../board/rough";
import type { LiveProps } from "../types";
import { useReady } from "../useReady";
import "./sockets.css";

// "The hole": a small machine that keeps the rules of the real code (github.com/vpn-cli/sportz at a183fc8).
//
//   1. Postgres gives an event its number before it is sent (ingest-service.js:38-56, 200-203).
//   2. Redis hands an event only to a server whose line is open at that moment. It keeps nothing.
//   3. A watcher asks for missed events only when a number arrives that is higher than its highest number
//      plus one, and only if it had a number before (useWebSocket.ts:138-149).
//   4. Equal questions share one query to Postgres (server.js:455-463): 1,000 watchers cost one question.
//   5. A number that was seen before is dropped (useWebSocket.ts:132-135).
//   6. One answer holds at most 200 events (server.js:471-478). The drawing stops long before that.
//
// It starts one press before the end of the story: the hole is there, and the next event will show it.
// With reduced motion, and until the page's code runs, it shows the finished story at once and moves nothing.

type Move = "send" | "cut" | "mend";

/** Both watchers start with 11 and 12. */
const FIRST = 12;
/** The drawing stops here: far below the 200 events of one answer. */
const MOST = FIRST + 30;
/** Where the drawing starts: two events went out while the line was cut. The hole is there, and nothing shows it. */
const START: Move[] = ["cut", "send", "send", "mend"];
/** The finished story: the next event shows the hole. */
const STORY: Move[] = [...START, "send"];
const CROWDS = [1, 10, 100, 1000];

interface Scene {
  /** The last number that Postgres gave. */
  last: number;
  /** Server B's line to Redis is cut. */
  cut: boolean;
  /** The highest number of the watcher on server B. */
  highest: number;
  /** How often server B asked Postgres. */
  asked: number;
  /** What the watcher on server B has: live through Redis, or later from Postgres. */
  b: Map<number, "live" | "later">;
  /** Set when the last move showed a hole: the watcher had `after`, and `at` arrived. */
  heal: { after: number; at: number } | null;
}

function play(moves: Move[]): Scene {
  const b = new Map<number, "live" | "later">([
    [FIRST - 1, "live"],
    [FIRST, "live"],
  ]);
  const scene: Scene = { last: FIRST, cut: false, highest: FIRST, asked: 0, b, heal: null };
  for (const move of moves) {
    scene.heal = null;
    if (move === "cut") scene.cut = true;
    else if (move === "mend") scene.cut = false;
    else {
      // Rule 1: the number comes first. Rule 2: a server with a cut line never gets this event from Redis.
      scene.last += 1;
      if (scene.cut) continue;
      if (scene.last > scene.highest + 1) {
        // Rules 3, 4 and 5: a hole, one question, and the rest comes from Postgres.
        scene.heal = { after: scene.highest, at: scene.last };
        scene.asked += 1;
        for (let n = scene.highest + 1; n < scene.last; n++) b.set(n, "later");
      }
      b.set(scene.last, "live");
      scene.highest = scene.last;
    }
  }
  return scene;
}

const count = (n: number) => n.toLocaleString("en-US");
const span = (from: number, to: number) => (from === to ? `${from}` : to === from + 1 ? `${from} and ${to}` : `${from} to ${to}`);

/** The result line after a press. */
function tell(move: Move, now: Scene, crowd: number): string {
  if (move === "cut") return "Server B's line to Redis is cut. Nothing looks different yet.";
  if (move === "mend") {
    if (now.last === now.highest) return "The line is back. Nothing was missed.";
    return `The line is back. Redis does not send again what server B missed: ${crowd === 1 ? "its watcher still has" : "its watchers still have"} ${now.highest} as the newest.`;
  }
  if (now.cut) {
    const onB = crowd === 1 ? "The watcher on server B still has" : `The ${count(crowd)} watchers on server B still have`;
    return `${now.last} went out. The watcher on server A has it. ${onB} ${now.highest} as the newest, and ${crowd === 1 ? "sees" : "see"} nothing wrong.`;
  }
  if (!now.heal) return `${now.last} went out, and the watchers on both servers have it.`;
  const who = crowd === 1 ? "The watcher" : `All ${count(crowd)} watchers`;
  return `${now.heal.at} arrived after ${now.heal.after}: a hole. ${who} on server B asked for all after ${now.heal.after}, and server B asked Postgres once. ${span(now.heal.after + 1, now.heal.at - 1)} came from Postgres, and the second copy of ${now.heal.at} was dropped.`;
}

// ━━━ The drawing. Everything stands in a sheet of 400 by 500, so that it reads on a phone. ━━━

const PI = 3.141592653589793;
const pen = (name: string) => seeded(`the hole ${name}`);

function arrow(name: string, a: Pt, b: Pt): string {
  const rand = pen(name);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length = Math.sqrt(dx * dx + dy * dy);
  return line(rand, a, b) + head(rand, b, [dx / length, dy / length], 10);
}

const POSTGRES = (() => {
  const rand = pen("postgres");
  return ellipse(rand, 62, 26, 34, 9) + line(rand, [28, 26], [28, 70]) + line(rand, [96, 26], [96, 70]) + arc(rand, 62, 70, 34, 9, 0, PI);
})();
const POSTGRES_FILL = hatch(pen("postgres fill"), [[30, 37], [94, 37], [94, 76], [30, 76]], 7, -41, { rough: 0.6 });

const REDIS = (() => {
  const rand = pen("redis");
  return ellipse(rand, 200, 126, 30, 8) + arc(rand, 200, 138, 30, 8, 0, PI) + arc(rand, 200, 150, 30, 8, 0, PI) + line(rand, [170, 126], [170, 150]) + line(rand, [230, 126], [230, 150]);
})();
const REDIS_FILL = hatch(pen("redis fill"), [[172, 136], [228, 136], [228, 155], [172, 155]], 6, -41, { rough: 0.6 });

const TO_REDIS = arrow("to redis", [154, 65], [187, 115]);
const TO_A = arrow("to a", [176, 158], [114, 204]);
const TO_B = arrow("to b", [224, 158], [286, 204]);
const TO_B_CUT = dash(pen("to b cut"), [224, 158], [286, 204]);
const CROSS = line(pen("cross"), [248, 173], [262, 189]) + line(pen("cross back"), [262, 173], [248, 189]);

const ROW = 36;
const ROW_TOP = 244;

/** One stroke of the tally: four upright, the fifth across them. */
function tally(at: number): string {
  const left = 246 + Math.floor(at / 5) * 48;
  const k = at % 5;
  const rand = pen(`tally ${at}`);
  if (k === 4) return line(rand, [left - 6, 58], [left + 33, 43], { rough: 0.7 });
  return line(rand, [left + k * 9, 40], [left + k * 9 - 1.5, 62], { rough: 0.7 });
}

export default function SocketsLive({ still, say }: LiveProps) {
  const ready = useReady();
  // Nothing pressed yet: the finished story when the drawing stands still, one press before its end when it may move.
  const [moves, setMoves] = useState<Move[] | null>(null);
  const [crowd, setCrowd] = useState(1);

  // Standing still, the frame shows the block's own sentence again: the drawing goes back to the story it describes.
  useEffect(() => {
    if (still) setMoves(null);
  }, [still]);

  const shown = moves ?? (still ? STORY : START);
  const scene = play(shown);
  const move = shown[shown.length - 1];
  const moving = !still && moves !== null;
  const sent = move === "send";
  const { heal } = scene;
  const behind = scene.last - scene.highest;

  const press = (next: Move) => {
    if (next === "send" && scene.last >= MOST) {
      say("That is enough for one drawing. Start again.");
      return;
    }
    const then = [...shown, next];
    setMoves(then);
    say(tell(next, play(then), crowd));
  };

  const again = () => {
    setMoves([]);
    say("Both watchers have 11 and 12. Server B's line to Redis is open.");
  };

  const choose = (n: number) => {
    setCrowd(n);
    say(n === 1 ? "One watcher is on server B." : `${count(n)} watchers are on server B. They all have the same numbers, so they would all ask the same thing.`);
  };

  /** A thing that is new with the last press comes up, `wait` seconds after the press. */
  const rise = (wait: number) => (moving ? { "data-in": "", style: { "--d": `${wait}s` } as CSSProperties } : {});

  const from = Math.max(FIRST - 1, scene.last - 5);
  const rows: number[] = [];
  for (let n = from; n <= scene.last; n++) rows.push(n);
  const top = (n: number) => ROW_TOP + (n - from) * ROW;

  const note = heal
    ? crowd === 1
      ? "one question to Postgres"
      : `${count(crowd)} asked. Postgres was asked once.`
    : behind > 0
      ? crowd === 1
        ? "the watcher on B sees nothing wrong"
        : "the watchers on B see nothing wrong"
      : scene.cut
        ? "the line is cut. nothing was missed yet"
        : "both have every number";

  const onB = crowd === 1 ? "The watcher on server B" : `Each of the ${count(crowd)} watchers on server B`;
  const describes =
    `Postgres gave number ${scene.last} last. The watcher on server A has every number up to ${scene.last}. ` +
    (behind > 0
      ? `${onB} has ${scene.highest} as its newest. ${span(scene.highest + 1, scene.last)} ${behind === 1 ? "is" : "are"} missing there, and nothing shows it. `
      : `${onB} has every number up to ${scene.last}. `) +
    (heal ? `${span(heal.after + 1, heal.at - 1)} came from Postgres after one question, and the second copy of ${heal.at} was dropped. ` : "") +
    `Server B's line to Redis is ${scene.cut ? "cut" : "open"}. Questions to Postgres so far: ${scene.asked}.`;

  return (
    <div className="lv-hole">
      <div className="lv-hole-in">
        {ready && (
          <div className="lv-hole-keys">
            <div className="lv-hole-row">
              <button type="button" className="bk-chip" onClick={() => press("send")}>
                Send an event
              </button>
              <button type="button" className="bk-chip" onClick={() => press(scene.cut ? "mend" : "cut")}>
                {scene.cut ? "Mend B's line to Redis" : "Cut B's line to Redis"}
              </button>
              <button type="button" className="bk-chip" onClick={again}>
                Start again
              </button>
            </div>
            <div className="bk-filter" role="group" aria-label="Watchers on server B">
              <span className="bk-filter-word" aria-hidden="true">
                watchers on server B
              </span>
              {CROWDS.map((n) => (
                <button key={n} type="button" className="bk-chip" aria-pressed={crowd === n} onClick={() => choose(n)}>
                  {count(n)}
                </button>
              ))}
            </div>
          </div>
        )}

        <svg className="bd-svg lv-hole-draw" viewBox="0 0 400 500" role="img" aria-labelledby="hole-title hole-desc">
          <title id="hole-title">The hole: what the watcher on each server has</title>
          <desc id="hole-desc">{describes}</desc>

          {/* Postgres, and the number it gave last */}
          <path d={POSTGRES_FILL} className="bh b" />
          <path d={POSTGRES} className="bl b" />
          <text x={62} y={99} textAnchor="middle" className="lv-name">
            Postgres
          </text>
          <g key={`no ${scene.last}`} {...(sent ? rise(0) : {})}>
            <g className="bd-stamp g" transform="rotate(-4 149 44)">
              <rect x={110} y={30} width={78} height={28} rx={4} />
              <text x={149} y={49.5} textAnchor="middle">
                No. {scene.last}
              </text>
            </g>
          </g>
          <text x={62} y={119} textAnchor="middle" className="wo small">
            numbered first
          </text>

          {/* How often server B asked Postgres */}
          <text x={390} y={28} textAnchor="end" className="ww lv-small">
            questions to Postgres
          </text>
          {scene.asked === 0 && (
            <text x={390} y={57} textAnchor="end" className="ww lv-small">
              none yet
            </text>
          )}
          {Array.from({ length: scene.asked }, (_, at) => (
            <path key={at} d={tally(at)} className="bl" {...(heal && at === scene.asked - 1 ? rise(1.35) : {})} />
          ))}
          {heal && (
            <text key={`ask ${shown.length}`} x={390} y={85} textAnchor="end" className="wo small" {...rise(1.35)}>
              asked: all after {heal.after}
            </text>
          )}

          {/* Redis between the two servers */}
          <path d={TO_REDIS} className="bl" />
          <path d={REDIS_FILL} className="bh r" />
          <path d={REDIS} className="bl r" />
          <text x={240} y={135} className="lv-name">
            Redis
          </text>
          <text x={240} y={153} className="ww lv-small">
            keeps nothing
          </text>
          <path d={TO_A} className="bl" />
          <g key={scene.cut ? "cut" : "open"} {...(move === "cut" || move === "mend" ? rise(0) : {})}>
            {scene.cut ? (
              <>
                <path d={TO_B_CUT} className="bl n lv-dash" />
                <path d={CROSS} className="bl r bd-cross" />
                <text x={272} y={176} className="wo r small">
                  cut
                </text>
              </>
            ) : (
              <path d={TO_B} className="bl" />
            )}
          </g>

          <text x={100} y={229} textAnchor="middle" className="lv-name">
            a watcher on A
          </text>
          <text x={300} y={229} textAnchor="middle" className="lv-name">
            {crowd === 1 ? "a watcher on B" : `${count(crowd)} watchers on B`}
          </text>

          {/* One row for each number: what A has on the left, what B has on the right */}
          {rows.map((n) => {
            const y = top(n);
            const has = scene.b.get(n);
            const newest = sent && n === scene.last;
            const healed = heal !== null && n > heal.after && n < heal.at;
            return (
              <g key={n}>
                <g {...(newest ? rise(0.15) : {})}>
                  <path d={box(pen(`a ${n}`), 64, y, 72, 28, 7)} className="bl" />
                  <text x={100} y={y + 20} textAnchor="middle" className="lv-n">
                    {n}
                  </text>
                </g>

                {has === "live" && (
                  <g {...(newest ? rise(0.4) : {})}>
                    <path d={box(pen(`b ${n}`), 264, y, 72, 28, 7)} className="bl" />
                    <text x={300} y={y + 20} textAnchor="middle" className="lv-n">
                      {n}
                    </text>
                  </g>
                )}

                {/* The hole, for a moment: only while the drawing may move */}
                {moving && healed && (
                  <g key={`hole ${shown.length}`} data-in="flash" style={{ "--d": "0.8s", "--out": "1.85s" } as CSSProperties}>
                    <path d={box(pen(`hole ${n}`), 264, y, 72, 28, 7, { once: true })} className="bl r lv-dash" />
                    <text x={300} y={y + 20} textAnchor="middle" className="wo r small">
                      ?
                    </text>
                    <text x={200} y={y + 19} textAnchor="middle" className="wo r small">
                      a hole
                    </text>
                  </g>
                )}

                {has === "later" && (
                  <g {...(healed ? rise(2.15) : {})}>
                    <path d={box(pen(`b ${n}`), 264, y, 72, 28, 7)} className="bl b" />
                    <text x={300} y={y + 20} textAnchor="middle" className="lv-n">
                      {n}
                    </text>
                    <text x={200} y={y + 19} textAnchor="middle" className="wo b small">
                      from Postgres
                    </text>
                  </g>
                )}

                {/* The newest number came a second time with the answer, and was dropped */}
                {heal !== null && n === heal.at && (
                  <g {...rise(2.65)}>
                    <text x={200} y={y + 19} textAnchor="middle" className="ww lv-small">
                      came twice
                    </text>
                    <path d={box(pen(`twice ${n}`), 346, y + 2, 42, 24, 6, { once: true })} className="bl n thin" />
                    <text x={367} y={y + 19.5} textAnchor="middle" className="lv-gone">
                      {n}
                    </text>
                    <path d={line(pen(`struck ${n}`), [349, y + 22], [386, y + 6], { rough: 0.6 })} className="bl n" />
                  </g>
                )}
              </g>
            );
          })}

          <text key={note} x={200} y={485} textAnchor="middle" className="wo small" {...rise(heal ? 2.65 : 0.5)}>
            {note}
          </text>
        </svg>

        <div className="lv-hole-words">
          <p className="lv-hole-word">the same story in words</p>
          <ol>
            <li>Server B&apos;s line to Redis is cut. Events 13 and 14 go out.</li>
            <li>The watcher on server A gets both. The watcher on server B still has 12 as its newest, and sees nothing wrong.</li>
            <li>The line is mended. Redis does not send again what server B missed.</li>
            <li>Event 15 arrives on both servers. 15 is more than 12 + 1: a hole.</li>
            <li>The watcher asks on the same socket for all after 12. Server B asks Postgres once, also when 1,000 watchers ask the same thing.</li>
            <li>13 and 14 come from Postgres. 15 comes a second time and is dropped.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
