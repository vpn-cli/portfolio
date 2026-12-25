"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { box, cloud, ellipse, hatch, head, line, seeded, shaft, type Cubic, type Pt } from "../board/rough";
import { CAREFUL, DOT, HAND, machine, type Mark } from "../board/parts/kit";
import type { LiveProps } from "../types";
import { useReady } from "../useReady";
import "./appforge.css";

// The live drawing of AppForge: "Cut the stream".
// The reader chooses where the first model breaks, and the drawing does what lib/copilot-pipeline.ts does
// (github.com/vpn-cli/appforge at commit 6989154):
//   - the models are asked in a fixed order, Groq first, then Gemini (app/api/copilot/route.ts:120-150)
//   - a failure before the first piece moves on to the next model, which starts from the beginning (lines 67-77, 121-144)
//   - a break after the first piece ends the stream with an error: no second model, nothing stored (lines 92-110)
//   - a whole answer is stored (lines 113-117), for 7 days (route.ts:166)
//   - the browser makes a page only from a whole answer; after a broken stream it shows an error and changes nothing
//     (components/builder/CopilotFloatingPill.tsx:137-145, 272-300)
// The three pieces are the ones of the repository's own test (tests/copilot-pipeline.test.ts:152).
// One button shows what the code does NOT do: a second model that takes over in the middle. It is marked as such.

const PIECES = ['[{"type":', '"Header",', '"title":"Recovered"}]'];
const NAME = { groq: "Groq", gemini: "Gemini" } as const;
const MODELS = ["groq", "gemini"] as const;

type Model = (typeof MODELS)[number];
/** After how many pieces the first model breaks. 3: it does not break. */
type Cut = 0 | 1 | 2 | 3;

const CUTS: { at: Cut; label: string }[] = [
  { at: 0, label: "before piece 1" },
  { at: 1, label: "after piece 1" },
  { at: 2, label: "after piece 2" },
  { at: 3, label: "never" },
];

/** What the browser would hold if a second model took over after `cut` pieces. */
const glued = (cut: Cut) => PIECES.slice(0, cut).join("") + PIECES.join("");

function isJson(text: string) {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

interface Frame {
  /** Each piece: 0 still with its model, 1 at my server, 2 in the browser. */
  where: Record<string, 0 | 1 | 2>;
  /** What the browser holds, in the order it arrived. */
  rows: { model: Model; n: number }[];
  groq: "asked" | "refused" | "broken";
  gemini: "idle" | "asked" | "not asked" | "not needed" | "what if";
  end: "" | "stored" | "error" | "not json" | "json";
}

// One run, as a row of pictures. The last one is the end state.
function play(cut: Cut, whatIf: boolean): Frame[] {
  const frames: Frame[] = [];
  let now: Frame = { where: {}, rows: [], groq: "asked", gemini: "idle", end: "" };
  const add = (change: Partial<Frame>) => {
    now = { ...now, ...change };
    frames.push(now);
  };
  const send = (model: Model, n: number) => {
    const id = `${model}-${n}`;
    add({ where: { ...now.where, [id]: 1 } });
    add({ where: { ...now.where, [id]: 2 }, rows: [...now.rows, { model, n }] });
  };
  const all = (model: Model) => PIECES.forEach((_, at) => send(model, at + 1));

  add({});
  if (cut === 0) {
    // Nothing has left yet, so the next model may answer, from the start.
    add({ groq: "refused" });
    add({ gemini: "asked" });
    all("gemini");
    add({ end: "stored" });
    return frames;
  }
  for (let n = 1; n <= cut; n++) send("groq", n);
  if (cut === 3) {
    add({ gemini: "not needed", end: "stored" });
    return frames;
  }
  add({ groq: "broken" });
  if (!whatIf) {
    add({ gemini: "not asked", end: "error" });
    return frames;
  }
  // Not what the code does: the second model takes over, and its answer starts from the beginning.
  add({ gemini: "what if" });
  all("gemini");
  add({ end: isJson(glued(cut)) ? "json" : "not json" });
  return frames;
}

const pieces = (count: number) => (count === 1 ? "1 piece" : `${count} pieces`);

/** The result line of a run. The one for "after piece 1" is also the block's own sentence in data/systems/appforge.ts. */
function tell(cut: Cut, whatIf: boolean): string {
  if (cut === 0) return "Groq failed before its first piece, so nothing had left my server. Gemini answered from the start: 3 pieces from one model. The whole text is stored for 7 days.";
  if (cut === 3) return "Groq sent all 3 pieces: one answer from one model. Gemini was not needed. The whole text is stored for 7 days.";
  if (!whatIf) return `Groq sent ${cut} of 3 pieces, then the stream broke. My server ended the answer with an error. Gemini was not asked, and nothing was stored.`;
  const both = `Not what my code does. The browser would hold ${pieces(cut)} from Groq and then the whole answer of Gemini.`;
  return isJson(glued(cut)) ? `${both} This text happens to be JSON.` : `${both} JSON.parse refuses that text, so there is no page.`;
}

// ━━━ Where things stand: once on a wide sheet, once on a tall one ━━━

interface Geo {
  w: number;
  h: number;
  /** A tall sheet: the models stand on top, and the pieces fall down. */
  down: boolean;
  cloud: { groq: Pt; gemini: Pt; rx: number; ry: number };
  server: [number, number, number, number];
  panel: [number, number, number, number];
  rows: { y: number; step: number };
  stamps: { groq: Pt; gemini: Pt; server: Pt };
}

const WIDE: Geo = {
  w: 954,
  h: 348,
  down: false,
  cloud: { groq: [104, 92], gemini: [104, 256], rx: 88, ry: 48 },
  server: [372, 118, 144, 112],
  panel: [612, 18, 326, 312],
  rows: { y: 98, step: 33 },
  stamps: { groq: [290, 70], gemini: [290, 262], server: [444, 248] },
};

const TALL: Geo = {
  w: 380,
  h: 666,
  down: true,
  cloud: { groq: [98, 60], gemini: [282, 60], rx: 84, ry: 44 },
  server: [118, 200, 144, 100],
  panel: [14, 362, 352, 290],
  rows: { y: 438, step: 31 },
  stamps: { groq: [58, 148], gemini: [316, 148], server: [318, 262] },
};

function draw(g: Geo) {
  const rand = seeded(`cut the stream ${g.w}`);
  const [sx, sy, sw, sh] = g.server;
  const [px, py, pw, ph] = g.panel;
  const { rx, ry } = g.cloud;

  // An arrow from a to b that leaves and arrives straight.
  const arrow = (a: Pt, b: Pt) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const bend: Cubic = g.down ? { p0: a, c1: [a[0], a[1] + dy * 0.5], c2: [b[0], b[1] - dy * 0.5], p3: b } : { p0: a, c1: [a[0] + dx * 0.5, a[1]], c2: [b[0] - dx * 0.5, b[1]], p3: b };
    return shaft(rand, bend, CAREFUL) + head(rand, b, g.down ? [0, 1] : [1, 0], 10, CAREFUL);
  };
  const [gx, gy] = g.cloud.groq;
  const [mx, my] = g.cloud.gemini;
  const track = g.down
    ? {
        groq: arrow([gx + 8, gy + ry + 8], [sx + sw * 0.3, sy - 8]),
        gemini: arrow([mx - 8, my + ry + 8], [sx + sw * 0.7, sy - 8]),
        out: arrow([sx + sw / 2, sy + sh + 8], [sx + sw / 2, py - 8]),
      }
    : {
        groq: arrow([gx + rx + 8, gy + 10], [sx - 8, sy + sh * 0.36]),
        gemini: arrow([mx + rx + 8, my - 10], [sx - 8, sy + sh * 0.7]),
        out: arrow([sx + sw + 8, sy + sh * 0.55], [px - 8, sy + sh * 0.55]),
      };

  const clouds = MODELS.map((model) => {
    const [cx, cy] = g.cloud[model];
    const outline = cloud(rand, cx, cy, rx, ry, 9, HAND);
    return { model, cx, cy, pen: model === "groq" ? "y" : "g", fill: hatch(rand, outline.points, 8, -41, HAND), edge: outline.d, track: track[model] };
  });

  // My server, and the browser as a window with its three dots: the same hand as on the board.
  const marks: Mark[] = [];
  machine(marks, rand, sx, sy, sw, sh, 26, false);
  marks.push(
    { d: box(rand, px, py, pw, ph, 14, HAND) + line(rand, [px + 2, py + 40], [px + pw - 2, py + 40], HAND), c: "bl" },
    { d: ellipse(rand, px + 20, py + 20, 5.5, 5.5, DOT), c: "bl r" },
    { d: ellipse(rand, px + 38, py + 20, 5.5, 5.5, DOT), c: "bl y" },
    { d: ellipse(rand, px + 56, py + 20, 5.5, 5.5, DOT), c: "bl g" },
    { d: track.out, c: "bl p" }
  );

  return {
    g,
    clouds,
    marks,
    ring: ellipse(seeded("a piece"), 0, 0, 12, 12, DOT),
    // Where a piece stands: with its model, at my server, and in its row in the browser.
    start: (model: Model): Pt => (g.down ? [g.cloud[model][0], g.cloud[model][1] + ry - 4] : [g.cloud[model][0] + rx - 8, g.cloud[model][1]]),
    middle: [sx + sw / 2, sy + sh - 26] as Pt,
    row: (at: number): Pt => [px + 26, g.rows.y + at * g.rows.step],
  };
}

type Art = ReturnType<typeof draw>;

const ART = { wide: draw(WIDE), tall: draw(TALL) };

function Stamp({ at, text, mood, on, ease }: { at: Pt; text: string; mood: "g" | "r" | "n"; on: boolean; ease: string }) {
  const half = text.length * 5.4 + 9;
  return (
    <g className={`bd-stamp ${mood}`} transform={`translate(${at[0]} ${at[1]}) rotate(-5)`} style={{ opacity: on ? 1 : 0, transition: ease }}>
      <rect x={-half} y="-1" width={half * 2} height="24" rx="5" />
      <text textAnchor="middle" y="16.5">
        {text}
      </text>
    </g>
  );
}

const END: Record<Frame["end"], { stamp: string; mood: "g" | "r"; line: string }> = {
  "": { stamp: "", mood: "g", line: "" },
  stored: { stamp: "VALID JSON", mood: "g", line: "one whole answer" },
  json: { stamp: "VALID JSON", mood: "g", line: "not what my code does" },
  error: { stamp: "ERROR", mood: "r", line: "the page stays as it was" },
  "not json": { stamp: "NOT JSON", mood: "r", line: "not what my code does" },
};

const GEMINI: Record<Frame["gemini"], string> = { idle: "", asked: "SWITCH", "not asked": "NO SWITCH", "not needed": "NOT NEEDED", "what if": "WHAT IF" };

interface SheetProps {
  art: Art;
  className: string;
  frame: Frame;
  /** Which run this is. A new run draws its pieces anew, with their models. */
  run: number;
  still: boolean;
  label: string;
}

function Sheet({ art, className, frame, run, still, label }: SheetProps) {
  const { g } = art;
  const [sx, sy, sw] = g.server;
  const [px, py, pw, ph] = g.panel;
  const ease = still ? "none" : "transform 0.36s cubic-bezier(0.2, 0, 0, 1), opacity 0.24s linear";
  const groq = frame.groq === "refused" ? "429" : frame.groq === "broken" ? "BROKEN" : "";
  const gemini = GEMINI[frame.gemini];
  const end = END[frame.end];
  const awake = frame.gemini === "asked" || frame.gemini === "what if";

  return (
    <svg className={`bd-svg ${className}`} viewBox={`0 0 ${g.w} ${g.h}`} role="img" aria-label={label}>
      {/* The two models. The second one is pale until it is asked. */}
      {art.clouds.map((each) => (
        <g key={each.model} style={{ opacity: each.model === "groq" || awake ? 1 : 0.45, transition: ease }}>
          <path d={each.fill} className={`bh ${each.pen}`} />
          <path d={each.edge} className={`bl ${each.pen}`} />
          <path d={each.track} className={`bl ${each.pen}`} />
          <text x={each.cx} y={each.cy - 3} textAnchor="middle" className="wb" style={{ fontSize: 22 }}>
            {NAME[each.model]}
          </text>
          <text x={each.cx} y={each.cy + 19} textAnchor="middle" className="ws" style={{ fontSize: 16 }}>
            {each.model === "groq" ? "the first model" : "the second model"}
          </text>
        </g>
      ))}

      {art.marks.map((mark, n) => (
        <path key={n} d={mark.d} className={mark.c} />
      ))}
      <text x={sx + sw / 2} y={sy + 54} textAnchor="middle" className="wb">
        My server
      </text>
      <text x={px + 76} y={py + 26} className="ws" style={{ fontSize: 16 }}>
        the browser holds
      </text>

      {/* What the browser holds. Each row names the model that sent it. */}
      {frame.rows.map((each, n) => {
        const [, y] = art.row(n);
        return (
          <g key={`${run}-${each.model}-${each.n}`} className={run > 0 && !still ? "afl-row-in" : undefined}>
            <text x={px + 50} y={y + 5} className="wc">
              {PIECES[each.n - 1]}
            </text>
            <text x={px + pw - 14} y={y + 5} textAnchor="end" className="ws" style={{ fontSize: 15 }}>
              {NAME[each.model]}
            </text>
          </g>
        );
      })}

      {/* The pieces themselves. Each one goes from its model through my server to its row. */}
      <g key={run}>
        {MODELS.flatMap((model) =>
          PIECES.map((_, n) => {
            const id = `${model}-${n + 1}`;
            const where = frame.where[id] ?? 0;
            const rowAt = frame.rows.findIndex((each) => each.model === model && each.n === n + 1);
            const [x, y] = where === 2 ? art.row(Math.max(rowAt, 0)) : where === 1 ? art.middle : art.start(model);
            const style: CSSProperties = { transform: `translate(${x}px, ${y}px)`, opacity: where === 0 ? 0 : 1, transition: ease };
            return (
              <g key={id} style={style}>
                <circle r="12" className="bg" />
                <path d={art.ring} className={`bl ${model === "groq" ? "y" : "g"}`} />
                <text textAnchor="middle" y="5.5" className="wb" style={{ fontSize: 15, stroke: "none" }}>
                  {n + 1}
                </text>
              </g>
            );
          })
        )}
      </g>

      <Stamp at={g.stamps.groq} text={groq || "BROKEN"} mood="r" on={groq !== ""} ease={ease} />
      <Stamp at={g.stamps.gemini} text={gemini || "NO SWITCH"} mood={frame.gemini === "asked" ? "g" : "n"} on={gemini !== ""} ease={ease} />
      <Stamp at={g.stamps.server} text="STORED" mood="g" on={frame.end === "stored"} ease={ease} />
      <Stamp at={[px + pw - (end.stamp || "ERROR").length * 5.4 - 26, py + ph - 36]} text={end.stamp || "ERROR"} mood={end.mood} on={end.stamp !== ""} ease={ease} />
      {end.line && (
        <text x={px + 18} y={py + ph - 52} className="wo small">
          {end.line}
        </text>
      )}
    </svg>
  );
}

const STEP_MS = 380;
/** The run a reader sees before a button is pressed, and with reduced motion: the first model breaks after its first piece. */
const FIRST: Cut = 1;

export default function AppforgeLive({ still, say }: LiveProps) {
  const ready = useReady();
  const [cut, setCut] = useState<Cut>(FIRST);
  const [whatIf, setWhatIf] = useState(false);
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(Infinity);

  const frames = play(cut, whatIf);
  const last = frames.length - 1;
  const at = Math.min(step, last);
  const done = at === last;

  // A run goes on by itself, one picture after the other.
  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setStep((now) => now + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [at, done, run]);

  // The result is said when the run has ended, not before. `run` is 0 until a button was pressed.
  useEffect(() => {
    if (done && run > 0) say(tell(cut, whatIf));
  }, [done, run, cut, whatIf, say]);

  // Standing still, the frame shows the block's own sentence again: the drawing goes back to the run it describes.
  useEffect(() => {
    if (!still) return;
    setCut(FIRST);
    setWhatIf(false);
    setRun(0);
    setStep(Infinity);
  }, [still]);

  const start = (nextCut: Cut, nextWhatIf: boolean) => {
    setCut(nextCut);
    setWhatIf(nextWhatIf);
    setRun((now) => now + 1);
    setStep(still ? Infinity : 0);
    // While the run goes on, the line under the drawing must not still tell the end of the run before.
    if (!still) say("Groq is asked first.");
  };

  const sheet = { frame: frames[at], run, still, label: `A drawing of one answer. ${tell(cut, whatIf)}` };

  return (
    <div className="afl">
      {ready && (
        <>
          <div className="bk-filter" role="group" aria-label="Where the first model breaks">
            <span className="bk-filter-word" aria-hidden="true">
              Groq breaks
            </span>
            {CUTS.map((each) => (
              <button key={each.at} type="button" className="bk-chip" aria-pressed={cut === each.at} onClick={() => start(each.at, whatIf)}>
                {each.label}
              </button>
            ))}
          </div>
          <div className="bk-filter" role="group" aria-label="Not what my code does">
            <span className="bk-filter-word" aria-hidden="true">
              Not my code
            </span>
            <button type="button" className="bk-chip" aria-pressed={whatIf} onClick={() => start(cut, !whatIf)}>
              What if the second model took over here?
            </button>
            {/* Always there, so that nothing jumps when it starts to matter. */}
            <span className="afl-note">It needs a break after piece 1 or 2.</span>
          </div>
        </>
      )}
      <Sheet art={ART.wide} className="afl-wide" {...sheet} />
      <Sheet art={ART.tall} className="afl-tall" {...sheet} />
    </div>
  );
}
