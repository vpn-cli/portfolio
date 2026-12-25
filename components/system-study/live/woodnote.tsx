"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSound } from "@/components/feedback/FeedbackProvider";
import { playSound } from "@/components/feedback/sound";
import { box, boxPoints, dashes, ellipse, hatch, head, line, note, seeded, type Cubic, type Pt } from "../board/rough";
import { CAREFUL, DOT, HAND } from "../board/parts/kit";
import type { LiveProps } from "../types";
import { useReady } from "../useReady";
import "./woodnote.css";

// The live drawing of woodnote: "Too early".
// Two clocks on one time line. The wall clock always runs. The audio clock stands still until the first press.
// The reader lets the page ask for a sound, chooses how long it may wait, and makes the first press. The drawing
// does what src/woodnote.ts does (github.com/vpn-cli/woodnote at commit e93f5cc):
//   - while the browser holds audio, nothing is scheduled: the sound waits for "running" (lines 194-200, 222-223)
//   - the wait has an end: 500 ms by default, the number the page gives, and none at all for Infinity (lines 79, 220-221, 237-238)
//   - a sound whose wait is over is forgotten. It does not play later (lines 214-219)
//   - when audio runs, a sound is laid out 4 ms ahead (line 191)
//   - the press's own tap goes the same way, and lands with the sounds that still wait (src/attach.ts:137-150)
// What the drawing leaves out: after "running" the code waits until the audio clock has moved, 100 ms at most
// (lines 202-212). And the drawing imitates a page where sound is on: with sound off nothing would wait at all (line 227).
//
// The sounds are real: they come from the site's own woodnote, by name and without `force`, so the visitor's
// switch decides whether anything is heard. While the drawn browser holds audio, the drawing plays nothing.
// Its buttons stand inside data-sound="custom", so the site's listener adds no sound of its own to them:
// what is heard in this frame is only what the drawn page plays.

/** What the page asks for, in this order. Three names: equal names inside 40 ms would be one press to the gate. */
const SOUNDS = ["success", "notice", "receive"] as const;
type Asked = (typeof SOUNDS)[number];

const WAITS = [
  { ms: 500, label: "500 ms" },
  { ms: 8000, label: "8 s" },
  { ms: Infinity, label: "for ever" },
] as const;

interface Ask {
  name: Asked;
  /** How long it may wait for audio, in ms. */
  wait: number;
  /** Its place on the time line: the events of a run stand in the order they happened. */
  col: number;
  state: "waits" | "dropped" | "played";
  /** Asked while the browser still held audio. */
  early: boolean;
}

interface Scene {
  asks: Ask[];
  /** The place of the first press on the time line. Null: the browser still holds audio. */
  press: number | null;
}

const EMPTY: Scene = { asks: [], press: null };
/** What a reader sees before a button is pressed, and with reduced motion: the block's own sentence in data/systems/woodnote.ts. */
const FIRST: Scene = { asks: [{ name: "success", wait: 500, col: 0, state: "dropped", early: true }], press: 1 };

const waitWords = (ms: number) => (ms === Infinity ? "for ever" : ms >= 1000 ? `${ms / 1000} s` : `${ms} ms`);
const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

/** The result line of a scene. For FIRST it is the block's own sentence. */
function tell(scene: Scene): string {
  const early = scene.asks.filter((ask) => ask.early);
  const parts: string[] = [];
  for (const ask of early) if (ask.state === "dropped") parts.push(`${ask.name} waited ${waitWords(ask.wait)} for audio and was dropped.`);
  for (const ask of early) {
    if (ask.state === "waits") parts.push(ask.wait === Infinity ? `${ask.name} waits until audio starts.` : `${ask.name} waits for audio, ${waitWords(ask.wait)} at most.`);
  }
  if (scene.press === null) {
    if (!early.length) parts.push("The browser holds audio. Nothing is asked for yet.");
    return parts.join(" ");
  }
  const kept = early.filter((ask) => ask.state === "played").map((ask) => ask.name);
  if (kept.length) parts.push(`The first press started audio: ${list(kept)} played with tap, 4 ms ahead.`);
  else parts.push(early.length ? "The first press played tap only." : "The first press started audio and played tap, 4 ms ahead.");
  const late = scene.asks.filter((ask) => !ask.early).map((ask) => ask.name);
  if (late.length) parts.push(`Audio runs now, so ${list(late)} played at once.`);
  return parts.join(" ");
}

// ━━━ Where things stand: once on a wide sheet, once on a tall one ━━━

interface Geo {
  w: number;
  /** The sheet starts at `top` and ends at `h`. */
  top: number;
  h: number;
  /** A tall sheet: time runs down, and the two clocks stand side by side. */
  down: boolean;
  /** Along the time: where the clocks stand, where their lines end, and the four places of a run's events. */
  from: number;
  to: number;
  cols: number[];
  /** Across: the wall clock's line, the place where a sound waits, the audio clock's line. */
  wall: number;
  mid: number;
  audio: number;
  /** The small page: x, y, width, height, and the height of its bar. */
  page: [number, number, number, number, number];
  code: Pt;
  button: [number, number, number, number];
}

const WIDE: Geo = {
  w: 1000,
  top: 54,
  h: 350,
  down: false,
  from: 286,
  to: 982,
  cols: [470, 592, 714, 836],
  wall: 128,
  mid: 210,
  audio: 292,
  page: [14, 76, 204, 236, 38],
  code: [30, 170],
  button: [40, 214, 152, 50],
};

const TALL: Geo = {
  w: 380,
  top: 0,
  h: 780,
  down: true,
  from: 176,
  to: 764,
  cols: [262, 380, 498, 616],
  wall: 112,
  mid: 200,
  audio: 288,
  page: [14, 12, 352, 92, 30],
  code: [28, 79],
  button: [216, 52, 136, 40],
};

const PEN: Record<Asked | "tap", string> = { tap: "", success: " g", notice: " y", receive: " v" };

function draw(g: Geo) {
  const rand = seeded(`too early ${g.w}`);
  /** A point from its place along the time and its place across. */
  const at = (along: number, across: number): Pt => (g.down ? [across, along] : [along, across]);
  const way: Pt = g.down ? [0, 1] : [1, 0];
  const straight = (a: Pt, b: Pt): Cubic => ({ p0: a, c1: [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3], c2: [a[0] + ((b[0] - a[0]) * 2) / 3, a[1] + ((b[1] - a[1]) * 2) / 3], p3: b });

  const [px, py, pw, ph, bar] = g.page;
  const [bx, by, bw, bh] = g.button;
  const dots = py + bar / 2;
  const start = g.from + 24;

  return {
    g,
    at,
    // The small page: a window with its three dots, and one button.
    page: box(rand, px, py, pw, ph, 14, HAND) + line(rand, [px + 2, py + bar], [px + pw - 2, py + bar], HAND),
    dots: [ellipse(rand, px + 20, dots, 5, 5, DOT), ellipse(rand, px + 37, dots, 5, 5, DOT), ellipse(rand, px + 54, dots, 5, 5, DOT)],
    button: box(rand, bx, by, bw, bh, 12, HAND),
    pressed: hatch(rand, boxPoints(bx, by, bw, bh, 12), 7, -41, HAND),
    // The two clocks, and the lines that are their time.
    faces: [ellipse(rand, ...at(g.from, g.wall), 16, 16, CAREFUL), ellipse(rand, ...at(g.from, g.audio), 16, 16, CAREFUL)],
    wall: line(rand, at(start, g.wall), at(g.to, g.wall), CAREFUL) + head(rand, at(g.to, g.wall), way, 11, CAREFUL),
    held: dashes(rand, straight(at(start, g.audio), at(g.to, g.audio)), 9, 9, 1, CAREFUL)[0],
    // For each place the first press can have: its line from one clock to the other, and the audio clock's line from there on.
    presses: g.cols.map((col) => ({
      mark: line(rand, at(col, g.wall), at(col, g.audio), CAREFUL),
      runs: line(rand, at(col, g.audio), at(g.to, g.audio), CAREFUL) + head(rand, at(g.to, g.audio), way, 11, CAREFUL),
    })),
    ring: ellipse(seeded("a sound"), 0, 0, 13, 13, DOT),
    note: note(seeded("its note"), -3, 5.5, 0.72, CAREFUL),
    cross: line(seeded("gone"), [-11, -11], [11, 11], CAREFUL) + line(seeded("gone too"), [11, -11], [-11, 11], CAREFUL),
  };
}

type Art = ReturnType<typeof draw>;

const ART = { wide: draw(WIDE), tall: draw(TALL) };

function Stamp({ at, text, mood, enter }: { at: Pt; text: string; mood: "g" | "r" | "n"; enter: boolean }) {
  const half = text.length * 5.4 + 9;
  return (
    <g className={`bd-stamp ${mood}${enter ? " tel-in" : ""}`} transform={`translate(${at[0]} ${at[1]}) rotate(-5)`}>
      <rect x={-half} y="-1" width={half * 2} height="24" rx="5" />
      <text textAnchor="middle" y="16.5">
        {text}
      </text>
    </g>
  );
}

function Clock({ at, runs }: { at: Pt; runs: boolean }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <g className="tel-hand" data-runs={runs}>
        <path d="M0 0L0 -10.5" className="bl" />
      </g>
      <circle r="2.2" className="tel-dot" />
    </g>
  );
}

interface SheetProps {
  art: Art;
  className: string;
  scene: Scene;
  /** Which run this is. 0: no button was pressed yet. */
  run: number;
  still: boolean;
  label: string;
}

function Sheet({ art, className, scene, run, still, label }: SheetProps) {
  const { g, at } = art;
  const [px, py, , , bar] = g.page;
  const [bx, by, bw, bh] = g.button;
  const pressed = scene.press !== null;
  const moves = run > 0 && !still;
  const ease = still ? "none" : "transform 0.34s cubic-bezier(0.2, 0, 0, 1), opacity 0.24s linear";
  const pressAt = pressed ? g.cols[scene.press!] : 0;

  // Where a sound lands when the first press starts audio: the tap first, then the ones that waited.
  const land = (n: number) => at(pressAt + 22 + 34 * n, g.audio);
  const waited = scene.asks.filter((ask) => ask.early && ask.state === "played");
  const spot = (ask: Ask): Pt => {
    if (ask.state !== "played") return at(g.cols[ask.col], g.mid);
    return ask.early ? land(1 + waited.indexOf(ask)) : at(g.cols[ask.col], g.audio);
  };
  /** Under a waiting sound, and beside a sound on the audio clock's line. */
  const under = (place: Pt): Pt => [place[0], place[1] + 22];
  const beside = (along: number): Pt => (g.down ? [g.audio + 50, along - 12] : [along, g.audio + 20]);

  return (
    <svg className={`bd-svg ${className}`} viewBox={`0 ${g.top} ${g.w} ${g.h - g.top}`} role="img" aria-label={label}>
      {/* The small page. Its button is drawn pressed after the first press. */}
      <path d={art.pressed} className="bh p" style={{ opacity: pressed ? 1 : 0, transition: ease }} />
      <path d={art.page} className="bl" />
      {art.dots.map((d, n) => (
        <path key={n} d={d} className={`bl ${"ryg"[n]}`} />
      ))}
      <path d={art.button} className="bl" />
      <text x={px + 72} y={py + bar / 2 + 5.5} className="ws" style={{ fontSize: 16 }}>
        a page
      </text>
      {!g.down && (
        <text x={g.code[0]} y={g.code[1] - 22} className="ws" style={{ fontSize: 15.5 }}>
          its own code:
        </text>
      )}
      <text x={g.code[0]} y={g.code[1]} className="wc" style={{ fontSize: 13.5 }}>
        playSound(name)
      </text>
      <text x={bx + bw / 2} y={by + bh / 2 + 6} textAnchor="middle" className="wb" style={{ fontSize: 17 }}>
        a button
      </text>

      {/* The two clocks. The audio clock's line is dashed for as long as the browser holds audio. */}
      <path d={art.wall} className="bl" />
      <path d={art.held} className="bl n" />
      {pressed && <path d={art.presses[scene.press!].runs} className={`bl b tel-runs${moves ? " tel-in" : ""}`} />}
      {pressed && <path d={art.presses[scene.press!].mark} className={`bl p${moves ? " tel-in" : ""}`} />}
      {art.faces.map((d, n) => (
        <g key={n}>
          <circle cx={at(g.from, n ? g.audio : g.wall)[0]} cy={at(g.from, n ? g.audio : g.wall)[1]} r="15" className="bg" />
          <path d={d} className={n ? "bl b" : "bl"} />
        </g>
      ))}
      <Clock at={at(g.from, g.wall)} runs />
      <Clock at={at(g.from, g.audio)} runs={pressed} />
      {g.down ? (
        <>
          <text x={g.wall} y={g.from - 48} textAnchor="middle" className="wb">
            the wall clock
          </text>
          <text x={g.wall} y={g.from - 29} textAnchor="middle" className="ws" style={{ fontSize: 15 }}>
            always runs
          </text>
          <text x={g.audio} y={g.from - 48} textAnchor="middle" className="wb">
            the audio clock
          </text>
          <text x={g.audio} y={g.from - 29} textAnchor="middle" className="ws" style={{ fontSize: 15 }}>
            still until a press
          </text>
        </>
      ) : (
        <>
          <text x={g.from - 18} y={g.wall - 32} className="wb">
            the wall clock
          </text>
          <text x={g.from + 24} y={g.wall + 25} className="ws" style={{ fontSize: 15 }}>
            always runs
          </text>
          <text x={g.from - 18} y={g.audio - 30} className="wb">
            the audio clock
          </text>
          <text x={g.from + 24} y={g.audio + 27} className="ws" style={{ fontSize: 15 }}>
            still until a press
          </text>
        </>
      )}

      {/* What happened, in its order: each ask and the first press have a place on the wall clock's line. */}
      {scene.asks.map((ask) => {
        const [x, y] = at(g.cols[ask.col], g.wall);
        return (
          <g key={`${run}-${ask.name}`} className={moves ? "tel-in" : undefined}>
            <circle cx={x} cy={y} r="4" className="tel-dot" />
            <text x={g.down ? x - 12 : x} y={g.down ? y - 4 : y - 42} textAnchor={g.down ? "end" : "middle"} className="wc">
              {ask.name}
            </text>
            <text x={g.down ? x - 12 : x} y={g.down ? y + 14 : y - 24} textAnchor={g.down ? "end" : "middle"} className="ws" style={{ fontSize: 15 }}>
              {g.down ? (ask.wait === Infinity ? "for ever" : `max ${waitWords(ask.wait)}`) : `wait: ${waitWords(ask.wait)}`}
            </text>
          </g>
        );
      })}
      {pressed && (
        <g className={moves ? "tel-in" : undefined}>
          <circle cx={at(pressAt, g.wall)[0]} cy={at(pressAt, g.wall)[1]} r="4" className="tel-dot p" />
          <text x={g.down ? g.mid : pressAt} y={g.down ? pressAt - 10 : g.wall - 24} textAnchor="middle" className="wo small">
            the first press
          </text>
        </g>
      )}

      {/* The sounds themselves. One that waits hangs between the clocks, and a ring around it runs empty. */}
      {scene.asks.map((ask) => {
        const [x, y] = spot(ask);
        const style: CSSProperties = { transform: `translate(${x}px, ${y}px)`, transition: ease };
        return (
          <g key={`${run}-${ask.name}`} style={style}>
            <g className={moves ? "tel-in" : undefined}>
              {ask.state === "waits" && (
                <circle r="18.5" pathLength="100" className="tel-ring" data-ever={ask.wait === Infinity} style={{ "--wait": `${ask.wait === Infinity ? 0 : ask.wait}ms` } as CSSProperties} />
              )}
              <g style={{ opacity: ask.state === "dropped" ? 0.55 : 1, transition: ease }}>
                <circle r="13" className="bg" />
                <path d={art.ring} className={`bl${PEN[ask.name]}`} />
                <path d={art.note} className={`bl${PEN[ask.name]}`} />
              </g>
              {ask.state === "dropped" && <path d={art.cross} className="bl r" />}
            </g>
          </g>
        );
      })}
      {pressed && (
        <g transform={`translate(${land(0)[0]} ${land(0)[1]})`}>
          <g className={moves ? "tel-in" : undefined}>
            <circle r="13" className="bg" />
            <path d={art.ring} className="bl" />
            <path d={art.note} className="bl" />
          </g>
        </g>
      )}
      {pressed && (
        <text
          x={g.down ? g.audio - 18 : land(0)[0]}
          y={g.down ? land(0)[1] + 5 : g.audio - 20}
          textAnchor={g.down ? "end" : "middle"}
          className={`wc${moves ? " tel-in" : ""}`}
        >
          tap
        </text>
      )}

      {/* The stamps: what became of each sound. */}
      {scene.asks.map((ask) =>
        ask.state === "played" ? null : (
          <Stamp key={`${run}-${ask.name}-${ask.state}`} at={under(spot(ask))} text={ask.state === "waits" ? "WAITS" : "DROPPED"} mood={ask.state === "waits" ? "n" : "r"} enter={moves} />
        )
      )}
      {pressed && <Stamp key={`${run}-press`} at={beside(pressAt + 22 + (waited.length ? 17 : 0))} text="+4 ms" mood="g" enter={moves} />}
      {scene.asks.map((ask) => (ask.state === "played" && !ask.early ? <Stamp key={`${run}-${ask.name}-late`} at={beside(g.cols[ask.col])} text="+4 ms" mood="g" enter={moves} /> : null))}
    </svg>
  );
}

export default function WoodnoteLive({ still, say }: LiveProps) {
  const ready = useReady();
  const { soundOn } = useSound();
  const [scene, setScene] = useState<Scene>(FIRST);
  const [run, setRun] = useState(0);
  const [wait, setWait] = useState<number>(WAITS[0].ms);
  // The scene as the timers and the buttons see it: a sound is dropped by a timer, not by a picture.
  const live = useRef<Scene>(FIRST);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // The hands of the clocks turn only while the drawing is on the screen.
  const root = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  const put = (next: Scene) => {
    live.current = next;
    setScene(next);
  };
  const forget = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => forget, []);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // The result is said when a button was pressed, and again when a sound is dropped.
  useEffect(() => {
    if (run > 0) say(tell(scene));
  }, [run, scene, say]);

  // Standing still, the frame shows the block's own sentence again: the drawing goes back to the scene it describes.
  useEffect(() => {
    if (!still) return;
    forget();
    live.current = FIRST;
    setScene(FIRST);
    setRun(0);
  }, [still]);

  /** The scene a button starts from. The first press of any button clears the example. */
  const begin = (): Scene => {
    if (run > 0) return live.current;
    forget();
    setRun(1);
    return EMPTY;
  };

  const ask = () => {
    const base = begin();
    if (base.asks.length >= SOUNDS.length) return put(base);
    const name = SOUNDS[base.asks.length];
    const col = base.asks.length + (base.press === null ? 0 : 1);
    if (base.press !== null) {
      // Audio runs: the sound plays at once.
      playSound(name);
      return put({ ...base, asks: [...base.asks, { name, wait, col, state: "played", early: false }] });
    }
    // Audio is held: the sound waits, and a timer ends the wait. No timer for Infinity.
    put({ ...base, asks: [...base.asks, { name, wait, col, state: "waits", early: true }] });
    if (wait === Infinity) return;
    timers.current.push(
      setTimeout(() => {
        const now = live.current;
        put({ ...now, asks: now.asks.map((each) => (each.name === name && each.state === "waits" ? { ...each, state: "dropped" } : each)) });
      }, wait)
    );
  };

  const press = () => {
    const base = begin();
    if (base.press !== null) return;
    // The waits end here: what still waits plays now, with the press's own tap.
    forget();
    playSound("tap");
    for (const each of base.asks) if (each.state === "waits") playSound(each.name);
    put({ press: base.asks.length, asks: base.asks.map((each) => (each.state === "waits" ? { ...each, state: "played" } : each)) });
  };

  const again = () => {
    forget();
    setRun((now) => now + 1);
    put(EMPTY);
  };

  const full = run > 0 && scene.asks.length >= SOUNDS.length;
  const pressed = run > 0 && scene.press !== null;
  const sheet = { scene, run, still, label: `A drawing of two clocks: the wall clock always runs, and the audio clock stands still until the first press. ${tell(scene)}` };

  return (
    <div className="tel" ref={root} data-on={seen}>
      {ready && (
        <div className="tel-keys" data-sound="custom">
          <div className="bk-filter" role="group" aria-label="How long the sound may wait for audio">
            <span className="bk-filter-word" aria-hidden="true">
              it may wait
            </span>
            {WAITS.map((each) => (
              <button key={each.label} type="button" className="bk-chip" aria-pressed={wait === each.ms} onClick={() => setWait(each.ms)}>
                {each.label}
              </button>
            ))}
          </div>
          <div className="bk-filter" role="group" aria-label="What happens on the page">
            <span className="bk-filter-word" aria-hidden="true">
              on the page
            </span>
            <button type="button" className="bk-chip" aria-disabled={full} onClick={ask}>
              The page asks for a sound
            </button>
            <button type="button" className="bk-chip" aria-disabled={pressed} onClick={press}>
              Make the first press
            </button>
            <button type="button" className="bk-chip" onClick={again}>
              Start again
            </button>
          </div>
          {/* Always there, so that nothing jumps when the switch changes. */}
          <p className="tel-note">{soundOn ? "The sounds are real. While audio is held here, you hear nothing." : "Sound is off on this site. You see the same, without the sound."}</p>
        </div>
      )}
      <Sheet art={ART.wide} className="tel-wide" {...sheet} />
      <Sheet art={ART.tall} className="tel-tall" {...sheet} />
    </div>
  );
}
