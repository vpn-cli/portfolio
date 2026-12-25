"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { useReady } from "../useReady";
import { boardHand } from "./font";
import { ICONS, type IconName } from "./icons";
import { widest } from "./measure";
import { LOGOS, type LogoName } from "./logos";
import type { Art, Pic, Words } from "./parts";
import { arrange, arrives, hopShape, linkCurve, placesOf, threadCurve, type HopShape, type Kind, type Plan, type PlanThread, type Places } from "./plan";
import { boxPoints, cos, dashes, ellipse, hatch, head, line, note, pointOn, seeded, shaft, sin, TAU, wayOn, type Cubic, type Pt } from "./rough";
import type { BoardData, BoardHop, BoardJourney } from "./types";

import "./board.css";

// How long one arrow takes, from the first stroke to its words, in milliseconds.
const STEP = 1050;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.5;
// From this width on the board shows its wide arrangement.
const WIDE_FROM = 900;

const MOOD_PEN = { good: "g", plain: "n", bad: "r" } as const;
const moodOf = (board: BoardData, stamp: string) => MOOD_PEN[board.moods?.[stamp] ?? (/^[45]\d\d$/.test(stamp) ? "bad" : "good")];

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const one = (value: number) => Math.round(value * 10) / 10;
// The ids of a drawing come from what it shows, so they are the same on the server and in the browser.
// (useId is not the same on both sides on this site, and the icons and logos are found by these ids.)
function idOf(text: string): string {
  let hash = 2166136261;
  for (let at = 0; at < text.length; at++) {
    hash ^= text.charCodeAt(at);
    hash = Math.imul(hash, 16777619);
  }
  return `bd${(hash >>> 0).toString(36)}`;
}

function Say({ words, lead }: { words: Words; lead: number }) {
  return (
    <text x={one(words.x)} y={one(words.y)} className={words.c} textAnchor={words.a}>
      {words.lines.map((each, at) =>
        at === 0 ? (
          each
        ) : (
          <tspan key={at} x={one(words.x + (words.indent ?? 0))} dy={lead}>
            {each}
          </tspan>
        )
      )}
    </text>
  );
}

// A small picture: a drawn icon, or a logo with a light hatch in its own colour. Both are decoration.
function Picture({ pic, uid }: { pic: Pic; uid: string }) {
  const place = `translate(${one(pic.x)} ${one(pic.y)}) scale(${Math.round((pic.size / 24) * 1000) / 1000})`;
  if (pic.kind === "icon") return <use href={`#${uid}i-${pic.name}`} className="bd-ico" transform={place} />;
  const colour = LOGOS[pic.name as LogoName]?.c;
  return (
    <g className="bd-logo" transform={place} style={colour ? ({ "--c": colour } as CSSProperties) : undefined}>
      <use href={`#${uid}h`} clipPath={`url(#${uid}c-${pic.name})`} className="bd-logo-h" />
      <use href={`#${uid}l-${pic.name}`} className="bd-logo-l" />
    </g>
  );
}

function Drawn({ art, lead, uid }: { art: Art; lead: number; uid: string }) {
  return (
    <>
      {art.marks.map((mark, at) => (
        <path key={at} d={mark.d} className={mark.c} />
      ))}
      {art.pics.length > 0 && (
        <g aria-hidden="true">
          {art.pics.map((pic, at) => (
            <Picture key={at} pic={pic} uid={uid} />
          ))}
        </g>
      )}
      {art.words.map((words, at) => (
        <Say key={at} words={words} lead={words.c.startsWith("wo") ? lead + 1 : lead} />
      ))}
    </>
  );
}

// The shapes that the small pictures of this drawing point to: each icon and each logo once.
function Shapes({ plan, uid }: { plan: Plan; uid: string }) {
  const pics = [...plan.things, ...plan.asides].flatMap((thing) => thing.art.pics);
  const icons = [...new Set(pics.filter((pic) => pic.kind === "icon").map((pic) => pic.name))] as IconName[];
  const logos = [...new Set(pics.filter((pic) => pic.kind === "logo").map((pic) => pic.name))] as LogoName[];
  return (
    <>
      {icons.map((name) => (
        <path key={name} id={`${uid}i-${name}`} d={ICONS[name]} />
      ))}
      {logos.map((name) => (
        <path key={name} id={`${uid}l-${name}`} d={LOGOS[name].d} />
      ))}
      {logos.map((name) => (
        <clipPath key={name} id={`${uid}c-${name}`}>
          <use href={`#${uid}l-${name}`} />
        </clipPath>
      ))}
      {logos.length > 0 && <path id={`${uid}h`} d={hatch(seeded("logo hatch"), boxPoints(-1, -1, 26, 26, 0), 3.3, -41, { rough: 0.25, bow: 0.3 })} />}
    </>
  );
}

// A dashed line that is always there, with its words and, for sound, its notes of music. As a hop it is drawn part by part.
function ThreadLine({ thread, cubic, lead }: { thread: PlanThread; cubic: Cubic; lead: number }) {
  const rand = seeded(`thread ${thread.ends.join(" ")}`);
  const parts = dashes(rand, cubic, 12, 9, 8);
  const tip = pointOn(cubic, 1);
  const middle = pointOn(cubic, 0.5);
  const pen = `bl${thread.pen} bd-part`;
  const music = !thread.music
    ? []
    : [0.14, 0.4, 0.62, 0.84].map((t, at) => {
        const [x, y] = pointOn(cubic, t);
        const [wx, wy] = wayOn(cubic, t);
        // The notes stand over the line, or to its right where it runs straight up.
        let nx = wy;
        let ny = -wx;
        if (ny > 0.2 || (Math.abs(ny) <= 0.2 && nx < 0)) {
          nx = -nx;
          ny = -ny;
        }
        return note(rand, x + nx * 17 - 4, y + ny * 17 + 6, at % 2 ? 1 : 1.15);
      });
  return (
    <>
      {parts.map((d, at) => (
        <path key={at} d={d} className={pen} style={{ "--k": at } as CSSProperties} />
      ))}
      <path d={head(rand, tip, wayOn(cubic, 1), 14)} className={pen} style={{ "--k": parts.length } as CSSProperties} />
      {music.map((d, at) => (
        <path key={at} d={d} className={pen} style={{ "--k": 1 + at * 2 } as CSSProperties} />
      ))}
      {thread.lines.length > 0 && <Say words={{ x: middle[0] + thread.note[0], y: middle[1] + thread.note[1], lines: thread.lines, c: `wo${thread.pen}`, a: "middle" }} lead={lead + 1} />}
    </>
  );
}

function Badge({ at, n }: { at: Pt; n: number }) {
  return (
    <g className="bd-badge" transform={`translate(${one(at[0])} ${one(at[1])})`}>
      <circle r="12.5" className="bg" />
      <path d={ellipse(seeded(`badge ${n}`), 0, 0, 12, 12, { rough: 0.5 })} className="bl p" />
      <text className="wn" textAnchor="middle" y="5.4">
        {n}
      </text>
    </g>
  );
}

function Hop({ shape, hop, n, journeyId, lead, wait, mood }: { shape: HopShape; hop: BoardHop; n: number; journeyId: string; lead: number; wait: number; mood: string }) {
  const rand = seeded(`hop ${journeyId} ${n}`);
  const { label } = shape;
  // The stamp stands under the words, or at a place of its own (a lane can give it one).
  const side = label.free || label.a === "middle" ? 0 : label.a === "end" ? -1 : 1;
  const stamp = hop.stamp && label.stamp && (
    <g className={`bd-stamp ${mood}`} transform={`translate(${one(label.stamp[0] + side * (hop.stamp.length * 5.4 + 9))} ${one(label.stamp[1])}) rotate(-5)`}>
      <rect x={one(-hop.stamp.length * 5.4 - 9)} y="-1" width={one(hop.stamp.length * 10.8 + 18)} height="24" rx="5" />
      <text textAnchor="middle" y="16.5">
        {hop.stamp}
      </text>
    </g>
  );
  return (
    <g className="bd-hop" style={{ "--d": `${wait}ms` } as CSSProperties}>
      <path d={shaft(rand, shape.cubic)} pathLength={1} className="bl p bd-shaft" />
      <path d={head(rand, shape.cubic.p3, arrives(shape.cubic), 14)} className="bl p bd-head" />
      <Badge at={shape.badge} n={n} />
      {label.lines.length > 0 && (
        <g className="bd-words">
          <Say words={{ x: label.x, y: label.y, lines: label.lines, c: "wsay", a: label.a }} lead={lead + 1} />
          {!label.free && stamp}
        </g>
      )}
      {label.free && stamp}
    </g>
  );
}

/** Left, top, right, bottom. */
type Room = [number, number, number, number];

// The room that the number, the words and the stamp of one hop take on the board.
function roomOf(shape: HopShape, hop: BoardHop, lead: number, size: number): Room[] {
  const { badge, label } = shape;
  const rooms: Room[] = [[badge[0] - 13, badge[1] - 13, badge[0] + 13, badge[1] + 13]];
  if (label.lines.length) {
    const wide = widest(label.lines, size, 600);
    const left = label.a === "middle" ? label.x - wide / 2 : label.a === "end" ? label.x - wide : label.x;
    rooms.push([left, label.y - size, left + wide, label.y + (label.lines.length - 1) * (lead + 1) + 5]);
  }
  if (hop.stamp && label.stamp) {
    const half = hop.stamp.length * 5.4 + 9;
    const side = label.free || label.a === "middle" ? 0 : label.a === "end" ? -1 : 1;
    const middle = label.stamp[0] + side * half;
    rooms.push([middle - half, label.stamp[1] - 3, middle + half, label.stamp[1] + 25]);
  }
  return rooms;
}

// The room that a part's own words take, counted from its place.
function wordRooms(art: Art, type: Plan["type"]): Room[] {
  return art.words.map((words) => {
    const size = words.c.startsWith("wt") ? type.title : type.text;
    const wide = widest(words.lines, size, 600);
    const left = words.a === "middle" ? words.x - wide / 2 : words.a === "end" ? words.x - wide : words.x;
    return [left, words.y - size, left + wide, words.y + (words.lines.length - 1) * type.lead + 5];
  });
}

// A part that does not work during a journey: a cross in the red pen over it, or a small mark of ice at a corner.
// The mark of ice takes the first corner where no words, no stamp and no number stand: `avoid`, counted from the part's place.
function OutMark({ is, box, seed, avoid = [] }: { is: "gone" | "frozen"; box: Art["box"]; seed: string; avoid?: Room[] }) {
  const rand = seeded(`out ${seed} ${is}`);
  const [x, y, w, h] = box;
  if (is === "gone") {
    const least = Math.min(w, h) * 0.5;
    const rx = Math.min(w * 0.42, least * 2.6);
    const ry = Math.min(h * 0.46, least * 2.6);
    const cx = x + w / 2;
    const cy = y + h / 2;
    return (
      <g className="bd-out" aria-hidden="true">
        <path d={line(rand, [cx - rx, cy - ry], [cx + rx, cy + ry], { rough: 1.3 }) + line(rand, [cx + rx, cy - ry], [cx - rx, cy + ry], { rough: 1.3 })} className="bl r bd-cross" />
      </g>
    );
  }
  // A snowflake: three strokes through one point, and two short twigs near each end.
  const reach = 15;
  const room = reach + 7;
  const corners: Pt[] = [
    [x + w - 5, y + 5],
    [x + 5, y + 5],
    [x + w - 5, y + h - 5],
    [x + 5, y + h - 5],
  ];
  const [cx, cy] = corners.find(([px, py]) => !avoid.some(([left, top, right, bottom]) => px + room > left && px - room < right && py + room > top && py - room < bottom)) ?? corners[0];
  let d = "";
  for (let arm = 0; arm < 3; arm++) {
    const angle = (arm * TAU) / 6 + 0.26;
    const ax = cos(angle) * reach;
    const ay = sin(angle) * reach;
    d += line(rand, [cx - ax, cy - ay], [cx + ax, cy + ay], { rough: 0.4 });
    for (const end of [-1, 1]) {
      const bx = cx + ax * end * 0.6;
      const by = cy + ay * end * 0.6;
      for (const turn of [-0.8, 0.8]) {
        const twig = angle + (end < 0 ? TAU / 2 : 0) + turn;
        d += line(rand, [bx, by], [bx + cos(twig) * 5.6, by + sin(twig) * 5.6], { rough: 0.3, once: true });
      }
    }
  }
  return (
    <g className="bd-out" aria-hidden="true">
      <circle cx={one(cx)} cy={one(cy)} r={reach + 5} className="bg" />
      <path d={d} className="bl b bd-ice" />
    </g>
  );
}

// A second person's pointer, as on a shared whiteboard: it runs along the arrow and says what travels.
function Pointer({ name }: { name: string }) {
  const wide = name.length * 8.2 + 18;
  return (
    <g className="bd-ptr" aria-hidden="true">
      <path d="M0 0 0 17.5 4.6 13.4 8 20.6 10.8 19.3 7.5 12.3 13.6 12Z" />
      <rect x="11" y="18" width={one(wide)} height="24" rx="8" />
      <text x="20" y="35">
        {name}
      </text>
    </g>
  );
}

interface SceneProps {
  board: BoardData;
  plan: Plan;
  places: Places;
  journey: BoardJourney;
  uid: string;
  /** still: everything is there. wait: the journey is not drawn yet. play: it is being drawn. */
  state: "still" | "wait" | "play";
  run: number;
  onThingDown?: (event: ReactPointerEvent<SVGGElement>, id: string) => void;
}

// Everything that is drawn on the board, in the board's own units.
function Scene({ board, plan, places, journey, uid, state, run, onThingDown }: SceneProps) {
  const lead = plan.type.lead;
  const onPath = new Set<string>(journey.hops.flatMap((hop) => [hop.from, hop.to]));
  const used = new Set(journey.hops.map((hop) => [hop.from, hop.to].sort().join("+")));
  const shapes = journey.hops.map((_, at) => hopShape(plan, places, journey, at));
  const onThread = new Set(shapes.map((shape) => shape.thread));

  // Where the words, stamps and numbers of this journey stand: the mark of ice keeps away from them.
  const busy = journey.out?.is === "frozen" ? shapes.flatMap((shape, at) => roomOf(shape, journey.hops[at], lead, plan.type.text + 1)) : [];

  // The things themselves never change, so they are drawn once.
  const things = useMemo(() => plan.things.map((thing) => <Drawn key={thing.id} art={thing.art} lead={lead} uid={uid} />), [plan, lead, uid]);
  const asides = useMemo(
    () =>
      plan.asides.map((thing) => (
        <g key={thing.id} className="bd-aside" transform={`translate(${thing.x} ${thing.y})`}>
          <Drawn art={thing.art} lead={lead} uid={uid} />
        </g>
      )),
    [plan, lead, uid]
  );

  return (
    <>
      {plan.frames.length > 0 && (
        <g className="bd-frames">
          {plan.frames.map((frame, at) => (
            <g key={at} className="bd-frame">
              <path d={frame.d} className={`bl thin${frame.pen || " n"}`} />
              {frame.text && (
                <text x={one(frame.x)} y={one(frame.y)} className={`wf${frame.pen}`}>
                  {frame.text}
                </text>
              )}
            </g>
          ))}
        </g>
      )}

      <g className="bd-links">
        {plan.links.map((key) => (
          <path key={key} d={dashes(seeded(`link ${key}`), linkCurve(plan, key, places), 2.5, 8)[0]} className="bl n bd-link" data-on={!used.has(key)} />
        ))}
      </g>

      {plan.threads.map((thread, at) =>
        onThread.has(at) ? null : (
          <g key={at} className="bd-sound" data-on="false">
            <ThreadLine thread={thread} cubic={threadCurve(thread, places)} lead={lead} />
          </g>
        )
      )}

      {asides}

      {plan.things.map((thing, at) => {
        // A part that is out is pale and carries its mark. While the journey is drawn it comes back with the hop that `until` names.
        const out = journey.out?.id === thing.id ? journey.out : undefined;
        return (
          <g
            key={out ? `${thing.id}-${journey.id}-${run}` : thing.id}
            className="bd-thing"
            data-node={thing.id}
            data-on={onPath.has(thing.id)}
            data-out={out?.is}
            data-back={out?.until && state === "play" ? "play" : undefined}
            style={out?.until ? ({ "--back": `${(out.until - 1) * STEP}ms` } as CSSProperties) : undefined}
            transform={`translate(${one(places[thing.id][0])} ${one(places[thing.id][1])})`}
            onPointerDown={onThingDown ? (event) => onThingDown(event, thing.id) : undefined}
          >
            <rect className="bd-hold" x={one(thing.art.box[0])} y={one(thing.art.box[1])} width={one(thing.art.box[2])} height={one(thing.art.box[3])} />
            {things[at]}
            {out && (
              <OutMark
                is={out.is}
                box={thing.art.box}
                seed={thing.id}
                avoid={[...busy.map(([left, top, right, bottom]): Room => [left - places[thing.id][0], top - places[thing.id][1], right - places[thing.id][0], bottom - places[thing.id][1]]), ...wordRooms(thing.art, plan.type)]}
              />
            )}
          </g>
        );
      })}

      <g key={`${journey.id}-${run}`} className="bd-run" data-state={state}>
        {shapes.map((shape, at) =>
          shape.thread !== undefined ? (
            <g key={at} className="bd-hop bd-sound" style={{ "--d": `${at * STEP}ms` } as CSSProperties}>
              <ThreadLine thread={plan.threads[shape.thread]} cubic={shape.cubic} lead={lead} />
              <Badge at={shape.badge} n={at + 1} />
            </g>
          ) : (
            <Hop key={at} shape={shape} hop={journey.hops[at]} n={at + 1} journeyId={journey.id} lead={lead} wait={at * STEP} mood={journey.hops[at].stamp ? moodOf(board, journey.hops[at].stamp!) : ""} />
          )
        )}
        {state === "play" && journey.hops.map((hop, at) => <Pointer key={at} name={hop.carries} />)}
      </g>
    </>
  );
}

/** A board that only stands there: one arrangement and one journey, all drawn. Nothing to press, nothing that moves. */
export function StillBoard({ board, kind = "mini", journey, name = "" }: { board: BoardData; kind?: Kind; journey?: BoardJourney; /** Tells two drawings of one board on the same page apart. */ name?: string }) {
  const uid = idOf(`still ${name} ${kind} ${journey?.id ?? ""} ${board.title}`);
  const id = uid;
  const plan = useMemo(() => arrange(board, kind), [board, kind]);
  const places = useMemo(() => placesOf(plan, {}), [plan]);
  return (
    <div className={`bd bd-still ${boardHand.variable}`} data-kind={plan.kind}>
      <svg className="bd-svg" data-kind={plan.kind} viewBox={`0 0 ${plan.w} ${plan.h}`} role="img" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`}>
        <title id={`${id}-t`}>{board.title}</title>
        <desc id={`${id}-d`}>{board.describes}</desc>
        <defs>
          <Shapes plan={plan} uid={uid} />
        </defs>
        <Scene board={board} plan={plan} places={places} journey={journey ?? board.journeys[0]} uid={uid} state="still" run={0} />
      </svg>
    </div>
  );
}

/** The small board for another page: the same drawing, calm, with the first journey on it. */
export function MiniBoard({ board }: { board: BoardData }) {
  return <StillBoard board={board} kind="mini" />;
}

interface View {
  z: number;
  x: number;
  y: number;
}

const HOME: View = { z: 1, x: 0, y: 0 };

// Keep the drawing over the board: zoomed in it may not leave a gap at an edge, zoomed out it stays in the middle.
function held(view: View, plan: Plan): View {
  const z = clamp(view.z, MIN_ZOOM, MAX_ZOOM);
  const fit = (offset: number, size: number) => (z <= 1 ? (size - size * z) / 2 : clamp(offset, size - size * z, 0));
  return { z, x: fit(view.x, plan.w), y: fit(view.y, plan.h) };
}

type Grab =
  | { kind: "thing"; id: string; pointer: number; sx: number; sy: number; base: Pt }
  | { kind: "pan"; pointer: number; sx: number; sy: number; base: View }
  | { kind: "pinch"; span: number; mx: number; my: number; base: View };

/** The whiteboard: the parts of a system, drawn by hand, and the journeys through them that the board draws on request. */
export function Board({ board, journey, onChoose, name = "" }: { board: BoardData; journey: BoardJourney; onChoose: (id: string) => void; /** Tells two boards with the same title on one page apart. */ name?: string }) {
  const uid = idOf(`board ${name} ${board.title}`);
  const id = uid;
  const ready = useReady();
  const boardRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [run, setRun] = useState(0);
  const [state, setState] = useState<SceneProps["state"]>("still");
  const [kind, setKind] = useState<Kind>("wide");
  const [view, setView] = useState<View>(HOME);
  const [moved, setMoved] = useState<Partial<Record<string, Pt>>>({});
  const [grabbing, setGrabbing] = useState<Grab["kind"] | null>(null);
  const grab = useRef<Grab | null>(null);
  const touches = useRef(new Map<number, Pt>());
  const calm = useRef(false);
  const slideRef = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState("");

  const plan = useMemo(() => arrange(board, kind), [board, kind]);
  const places = useMemo(() => placesOf(plan, moved), [plan, moved]);
  const zoomed = view.z > 1.001;
  const anyMoved = Object.keys(moved).length > 0;

  // Which arrangement fits: the board measures its own width.
  useEffect(() => {
    const box = boardRef.current;
    if (!box) return;
    const read = () => {
      const now = Math.round(box.clientWidth);
      if (now) setKind(now >= WIDE_FROM ? "wide" : "tall");
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // The names of the journeys stand in one row. If the row is longer than the board is wide, it slides sideways,
  // and a soft edge shows on which side there is more.
  useEffect(() => {
    const slide = slideRef.current;
    if (!slide) return;
    const read = () => {
      const left = slide.scrollLeft;
      const rest = slide.scrollWidth - slide.clientWidth - left;
      setMore([left > 2 ? "start" : "", rest > 2 ? "end" : ""].filter(Boolean).join(" "));
    };
    read();
    slide.addEventListener("scroll", read, { passive: true });
    const observer = new ResizeObserver(read);
    observer.observe(slide);
    for (const child of Array.from(slide.children)) observer.observe(child);
    return () => {
      slide.removeEventListener("scroll", read);
      observer.disconnect();
    };
  }, [ready, board]);

  // The chosen journey always stands in view, with a look at its neighbours.
  useEffect(() => {
    const slide = slideRef.current;
    const chosen = slide?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!slide || !chosen) return;
    const peek = 46;
    const left = slide.scrollLeft;
    const from = chosen.offsetLeft - peek;
    const to = chosen.offsetLeft + chosen.offsetWidth + peek - slide.clientWidth;
    const next = left > from ? from : left < to ? to : left;
    if (Math.abs(next - left) > 1) slide.scrollTo({ left: Math.max(0, next), behavior: calm.current ? "auto" : "smooth" });
  }, [ready, journey.id, kind]);

  // Another arrangement is another drawing: start from its own places.
  useEffect(() => {
    setMoved({});
    setView(HOME);
  }, [kind]);

  // The first journey is drawn when the board comes into view. With reduced motion nothing is drawn stroke by stroke.
  useEffect(() => {
    const box = boardRef.current;
    const query = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => {
      calm.current = query.matches;
      if (query.matches) setState("still");
    };
    read();
    query.addEventListener("change", read);
    let observer: IntersectionObserver | undefined;
    if (box && !query.matches) {
      setState("wait");
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          setState(calm.current ? "still" : "play");
          observer?.disconnect();
        },
        { threshold: 0.3 }
      );
      observer.observe(box);
    }
    return () => {
      query.removeEventListener("change", read);
      observer?.disconnect();
    };
  }, []);

  const draw = useCallback(
    (next: string) => {
      onChoose(next);
      setRun((value) => value + 1);
      setState(calm.current ? "still" : "play");
    },
    [onChoose]
  );

  // The pointers run along their arrows. Each one is moved by its own animation of transform and opacity.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || state !== "play") return;
    const pointers = Array.from(svg.querySelectorAll<SVGGElement>(".bd-ptr"));
    const now = placesOf(plan, moved);
    const running = pointers.flatMap((pointer, at) => {
      const { cubic } = hopShape(plan, now, journey, at);
      const frames = Array.from({ length: 15 }, (_, k) => {
        const [x, y] = pointOn(cubic, k / 14);
        return { transform: `translate(${one(x)}px, ${one(y)}px)` };
      });
      const timing = { delay: at * STEP + 40, duration: STEP - 190, easing: "cubic-bezier(0.45, 0, 0.3, 1)", fill: "both" as const };
      return [
        pointer.animate(frames, timing),
        pointer.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }], { ...timing, easing: "linear", duration: STEP + 260 }),
      ];
    });
    return () => running.forEach((each) => each.cancel());
    // A journey is animated from the places the things had when it started.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, run, journey, plan]);

  // From a place on the screen to a place on the board.
  const toBoard = useCallback(
    (clientX: number, clientY: number): Pt => {
      const box = svgRef.current?.getBoundingClientRect();
      if (!box || !box.width) return [0, 0];
      return [((clientX - box.left) / box.width) * plan.w, ((clientY - box.top) / box.height) * plan.h];
    },
    [plan]
  );

  const zoomAt = useCallback(
    (factor: number, at?: Pt) => {
      setView((now) => {
        const z = clamp(now.z * factor, MIN_ZOOM, MAX_ZOOM);
        const [px, py] = at ?? [plan.w / 2, plan.h / 2];
        const share = z / now.z;
        return held({ z, x: px - (px - now.x) * share, y: py - (py - now.y) * share }, plan);
      });
    },
    [plan]
  );

  // Ctrl and the wheel, or a pinch on a trackpad, zoom the board. The wheel alone belongs to the page.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const lines = event.deltaMode === 1 ? 16 : 1;
      zoomAt(Math.exp(-clamp(event.deltaY * lines, -120, 120) * 0.0024), toBoard(event.clientX, event.clientY));
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
    // `ready`: when the page's code starts, the drawing is mounted again inside the live board. The listener must move to the new one.
  }, [zoomAt, toBoard, ready]);

  const release = () => {
    grab.current = null;
    setGrabbing(null);
  };

  const startPinch = () => {
    const [a, b] = Array.from(touches.current.values());
    const pa = toBoard(a[0], a[1]);
    const pb = toBoard(b[0], b[1]);
    grab.current = { kind: "pinch", span: Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) || 1, mx: (pa[0] + pb[0]) / 2, my: (pa[1] + pb[1]) / 2, base: view };
    setGrabbing("pinch");
  };

  const onGroundDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.pointerType === "touch") {
      touches.current.set(event.pointerId, [event.clientX, event.clientY]);
      event.currentTarget.setPointerCapture(event.pointerId);
      if (touches.current.size === 2) startPinch();
      else if (touches.current.size === 1 && zoomed) {
        grab.current = { kind: "pan", pointer: event.pointerId, sx: event.clientX, sy: event.clientY, base: view };
        setGrabbing("pan");
      }
      return;
    }
    if (event.button !== 0 || grab.current || !zoomed) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grab.current = { kind: "pan", pointer: event.pointerId, sx: event.clientX, sy: event.clientY, base: view };
    setGrabbing("pan");
  };

  // A part is taken with the mouse or a pen, never with a finger: a finger scrolls the page.
  const onThingDown = (event: ReactPointerEvent<SVGGElement>, thing: string) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    event.preventDefault();
    svgRef.current?.setPointerCapture(event.pointerId);
    grab.current = { kind: "thing", id: thing, pointer: event.pointerId, sx: event.clientX, sy: event.clientY, base: moved[thing] ?? [0, 0] };
    setGrabbing("thing");
  };

  const onMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (touches.current.has(event.pointerId)) touches.current.set(event.pointerId, [event.clientX, event.clientY]);
    const now = grab.current;
    if (!now) return;
    const box = event.currentTarget.getBoundingClientRect();
    const unit = plan.w / (box.width || plan.w);

    if (now.kind === "pinch") {
      if (touches.current.size < 2) return;
      const [a, b] = Array.from(touches.current.values());
      const pa = toBoard(a[0], a[1]);
      const pb = toBoard(b[0], b[1]);
      const z = clamp((now.base.z * Math.hypot(pa[0] - pb[0], pa[1] - pb[1])) / now.span, MIN_ZOOM, MAX_ZOOM);
      const share = z / now.base.z;
      const mx = (pa[0] + pb[0]) / 2;
      const my = (pa[1] + pb[1]) / 2;
      setView(held({ z, x: mx - (now.mx - now.base.x) * share, y: my - (now.my - now.base.y) * share }, plan));
      return;
    }
    if (now.pointer !== event.pointerId) return;
    const dx = (event.clientX - now.sx) * unit;
    const dy = (event.clientY - now.sy) * unit;
    if (now.kind === "pan") {
      setView(held({ z: now.base.z, x: now.base.x + dx, y: now.base.y + dy }, plan));
      return;
    }
    const thing = plan.things.find((each) => each.id === now.id);
    if (!thing) return;
    // A part stays on the board.
    const [hx, hy, hw, hh] = thing.art.box;
    const x = clamp(thing.x + now.base[0] + dx / view.z, 8 - hx, plan.w - 8 - hx - hw) - thing.x;
    const y = clamp(thing.y + now.base[1] + dy / view.z, 64 - hy, plan.h - 8 - hy - hh) - thing.y;
    setMoved((before) => ({ ...before, [now.id]: [one(x), one(y)] }));
  };

  const onUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    touches.current.delete(event.pointerId);
    const now = grab.current;
    if (!now) return;
    if (now.kind === "pinch" || now.pointer === event.pointerId) release();
  };

  const onKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const n = Number(event.key);
    if (n >= 1 && n <= board.journeys.length) {
      event.preventDefault();
      draw(board.journeys[n - 1].id);
      return;
    }
    // Zoomed in, the arrow keys move the ground.
    const step = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[event.key];
    if (step && zoomed) {
      event.preventDefault();
      setView((now) => held({ z: now.z, x: now.x + step[0], y: now.y + step[1] }, plan));
    }
  };

  const scene = (
    <svg
      ref={svgRef}
      className="bd-svg"
      data-kind={plan.kind}
      data-zoomed={zoomed}
      data-grab={grabbing ?? undefined}
      viewBox={`0 0 ${plan.w} ${plan.h}`}
      role="img"
      aria-labelledby={`${id}-t`}
      aria-describedby={`${id}-d`}
      onPointerDown={ready ? onGroundDown : undefined}
      onPointerMove={ready ? onMove : undefined}
      onPointerUp={ready ? onUp : undefined}
      onPointerCancel={ready ? onUp : undefined}
    >
      <title id={`${id}-t`}>{`${board.title}: ${journey.label}`}</title>
      <desc id={`${id}-d`}>{board.describes}</desc>
      <defs>
        <Shapes plan={plan} uid={uid} />
        <pattern id={`${id}-g`} className="bd-grid" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.15" />
        </pattern>
      </defs>
      <g className="bd-world" style={{ transform: `translate(${one(view.x)}px, ${one(view.y)}px) scale(${Math.round(view.z * 1000) / 1000})` }}>
        <rect x={-plan.w} y={-plan.h} width={plan.w * 3} height={plan.h * 3} fill={`url(#${id}-g)`} />
        <Scene board={board} plan={plan} places={places} journey={journey} uid={uid} state={state} run={run} onThingDown={ready && plan.kind === "wide" ? onThingDown : undefined} />
      </g>
    </svg>
  );

  // A narrow board keeps room for its tall arrangement, so the page does not jump when it arrives.
  const tallShape = board.tall ? ({ "--bd-tall": `${board.tall.w} / ${board.tall.h}`, "--bd-tall-w": `${Math.round(board.tall.w * 1.2)}px` } as CSSProperties) : undefined;

  if (!ready) {
    return (
      <div ref={boardRef} className={`bd ${boardHand.variable}`} data-kind={plan.kind}>
        <div className="bd-view" data-tall={board.tall ? "" : undefined} style={tallShape}>
          {scene}
        </div>
      </div>
    );
  }

  return (
    <div ref={boardRef} className={`bd ${boardHand.variable}`} data-kind={plan.kind} data-live="true" onKeyDown={onKeys}>
      <div className="bd-tools" role="toolbar" aria-label="Which journey the board draws">
        <div ref={slideRef} className="bd-slide" data-more={more || undefined}>
          {board.journeys.map((each, at) => (
            <button key={each.id} type="button" className="bd-tool" aria-pressed={each.id === journey.id} aria-keyshortcuts={String(at + 1)} onClick={() => draw(each.id)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={ICONS[each.icon]} />
              </svg>
              <span>{each.label}</span>
              <kbd aria-hidden="true">{at + 1}</kbd>
            </button>
          ))}
        </div>
        <span className="bd-rule" aria-hidden="true" />
        <button type="button" className="bd-tool bd-again" onClick={() => draw(journey.id)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={ICONS.again} />
          </svg>
          <span>draw it again</span>
        </button>
      </div>

      <div className="bd-view" data-tall={board.tall ? "" : undefined} style={tallShape}>
        {scene}
      </div>

      <div className="bd-zoom" role="group" aria-label="Zoom">
        <button type="button" aria-label="Zoom out" disabled={view.z <= MIN_ZOOM + 0.001} onClick={() => zoomAt(1 / 1.25)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={ICONS.minus} />
          </svg>
        </button>
        <output aria-label="Zoom">{Math.round(view.z * 100)}%</output>
        <button type="button" aria-label="Zoom in" disabled={view.z >= MAX_ZOOM - 0.001} onClick={() => zoomAt(1.25)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={ICONS.plus} />
          </svg>
        </button>
        <span className="bd-rule" aria-hidden="true" />
        <button type="button" className="bd-fit" disabled={view.z === 1 && view.x === 0 && view.y === 0} onClick={() => setView(HOME)}>
          fit
        </button>
      </div>

      {plan.kind === "wide" && (
        <p className="bd-hint">
          <span>{board.drag ?? "you can drag the parts"}</span>
          {anyMoved && (
            <button type="button" className="bd-tidy" onClick={() => setMoved({})}>
              tidy up
            </button>
          )}
        </p>
      )}
    </div>
  );
}
