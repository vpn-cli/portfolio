"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { MapHop, MapJourney, MapNode, MapNodeId, SystemStudy } from "@/data/punkrose-system";
import { Sources, Stamp, Tape } from "./bits";
import { useReady } from "./useReady";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Wire {
  d: string;
  /** The place on the line where its number stands. */
  mark: [number, number];
}

type Point = [number, number];

/** A point on a cubic curve, `t` of the way from its start to its end. */
function along(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const at = (k: 0 | 1) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
  return [at(0), at(1)];
}

// The lines that are always on the map, drawn thin: who talks to whom at all.
const LINKS: [MapNodeId, MapNodeId][] = [
  ["browser", "server"],
  ["server", "spotify"],
  ["server", "lrclib"],
  ["server", "redis"],
  ["server", "postgres"],
  ["spotify", "browser"],
];

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

// A line from the edge of one part to the edge of another. Two parts that stand side by side are
// joined at one height, two that stand above each other at one place across. `shift` moves the line
// aside, so a question and its answer do not lie on top of each other. `t` says how far along the
// line its number stands.
function route(a: Box, b: Box, shift: number, t = 0.5): Wire {
  const ax = a.x + a.w / 2;
  const ay = a.y + a.h / 2;
  const bx = b.x + b.w / 2;
  const by = b.y + b.h / 2;
  const gapX = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w));
  const gapY = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h));
  const inset = 5;

  if (gapX > 0 && gapX >= gapY) {
    const toRight = bx > ax;
    const x1 = toRight ? a.x + a.w + inset : a.x - inset;
    const x2 = toRight ? b.x - inset : b.x + b.w + inset;
    const top = Math.max(a.y, b.y);
    const bottom = Math.min(a.y + a.h, b.y + b.h);
    let y1 = ay;
    let y2 = by;
    if (bottom - top > 44) y1 = y2 = clamp(a.h < b.h ? ay : by, top + 22, bottom - 22);
    y1 += shift;
    y2 += shift;
    const pull = (x2 - x1) / 2;
    return {
      d: `M${x1} ${y1}C${x1 + pull} ${y1} ${x2 - pull} ${y2} ${x2} ${y2}`,
      mark: along([x1, y1], [x1 + pull, y1], [x2 - pull, y2], [x2, y2], t),
    };
  }

  const down = by > ay;
  const y1 = down ? a.y + a.h + inset : a.y - inset;
  const y2 = down ? b.y - inset : b.y + b.h + inset;
  const left = Math.max(a.x, b.x);
  const right = Math.min(a.x + a.w, b.x + b.w);
  let x1 = ax;
  let x2 = bx;
  if (right - left > 44) x1 = x2 = clamp(a.w < b.w ? ax : bx, left + 22, right - 22);
  x1 += shift;
  x2 += shift;
  const pull = (y2 - y1) / 2;
  return {
    d: `M${x1} ${y1}C${x1} ${y1 + pull} ${x2} ${y2 - pull} ${x2} ${y2}`,
    mark: along([x1, y1], [x1, y1 + pull], [x2, y2 - pull], [x2, y2], t),
  };
}

const pair = (hop: { from: MapNodeId; to: MapNodeId }) => [hop.from, hop.to].sort().join("+");

/**
 * Where each hop of a journey lies when two or more of them join the same two parts: how far aside
 * from the middle (`shift`), and how far along the line its number stands (`t`). The numbers are spread
 * along the line as seen from one of the two parts, so a question and its answer never share a place.
 */
function places(hops: MapHop[], step: number) {
  const groups = new Map<string, number[]>();
  hops.forEach((hop, at) => groups.set(pair(hop), [...(groups.get(pair(hop)) ?? []), at]));
  const out: { shift: number; t: number }[] = [];
  for (const group of groups.values()) {
    group.forEach((at, place) => {
      const share = (place + 1) / (group.length + 1);
      out[at] = {
        shift: (place - (group.length - 1) / 2) * step,
        t: hops[at].from < hops[at].to ? share : 1 - share,
      };
    });
  }
  return out;
}

interface SystemMapProps {
  map: SystemStudy["situation"]["map"];
  /** The small map on the design page: the names only, and one journey that does not change. */
  mini?: boolean;
}

// The six parts of the system as paper tiles, and the lines between them. A journey is a row of hops:
// each hop is drawn from its part to the next, with its number in the middle. The places of the lines
// are read from the tiles on the page, so they stay right at every width. Where the page is too narrow
// for lines, the journey is the numbered list under the map, which is there at every width. Until
// the page's code runs, all the journeys are written out under the map, one after the other.
export function SystemMap({ map, mini = false }: SystemMapProps) {
  const [journeyId, setJourneyId] = useState(map.journeys[0].id);
  const journey: MapJourney = map.journeys.find((each) => each.id === journeyId) ?? map.journeys[0];
  const stageRef = useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = useState<Partial<Record<MapNodeId, Box>>>({});
  const headId = useId();
  const tabsId = useId();
  const ready = useReady();

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const read = () => {
      const next: Partial<Record<MapNodeId, Box>> = {};
      stage.querySelectorAll<HTMLElement>("[data-node]").forEach((el) => {
        next[el.dataset.node as MapNodeId] = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
      });
      setBoxes(next);
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(stage);
    // The handwriting font changes the tiles' heights when it arrives.
    void document.fonts?.ready.then(read);
    return () => observer.disconnect();
    // The map moves into its panel when the page's code is ready: measure that one then.
  }, [ready]);

  const wire = (from: MapNodeId, to: MapNodeId, shift: number, t?: number) => {
    const a = boxes[from];
    const b = boxes[to];
    return a && b ? route(a, b, shift, t) : null;
  };

  const place = places(journey.hops, mini ? 14 : 18);
  const onPath = new Set<MapNodeId>(journey.hops.flatMap((hop) => [hop.from, hop.to]));

  // Left and right go from journey to journey, as in any tab list.
  const handleKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const at = map.journeys.findIndex((each) => each.id === journey.id);
    const next = map.journeys[(at + step + map.journeys.length) % map.journeys.length];
    setJourneyId(next.id);
    document.getElementById(`${tabsId}-${next.id}`)?.focus();
  };

  const stage = (
    <div ref={stageRef} className="sy-map-stage" data-mini={mini}>
      <svg className="sy-map-wires" aria-hidden="true">
        <defs>
          <marker id={headId} viewBox="0 0 12 12" refX="9.5" refY="6" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto">
            <path d="M2 2.2 9.8 6 2 9.8" className="sy-wire-head" />
          </marker>
        </defs>
        {LINKS.map(([from, to]) => {
          const line = wire(from, to, 0);
          return line && <path key={`${from}-${to}`} d={line.d} className="sy-wire-rest" />;
        })}
        <g key={journey.id}>
          {journey.hops.map((hop, at) => {
            const line = wire(hop.from, hop.to, place[at].shift);
            return (
              line && (
                <path
                  key={at}
                  d={line.d}
                  className="sy-wire"
                  markerEnd={`url(#${headId})`}
                  style={{ "--i": at } as CSSProperties}
                />
              )
            );
          })}
        </g>
      </svg>

      {map.nodes.map((node: MapNode) => (
        <div key={node.id} className="sy-node" data-node={node.id} data-on={onPath.has(node.id)} data-outside={Boolean(node.outside)}>
          <Tape>{node.name}</Tape>
          {!mini && (
            <>
              <p className="sy-node-sub">{node.sub}</p>
              <ul className="sy-node-holds">
                {node.holds.map((each) => (
                  <li key={each}>{each}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      ))}

      <div key={journey.id} className="sy-map-marks" aria-hidden="true">
        {journey.hops.map((hop, at) => {
          const line = wire(hop.from, hop.to, place[at].shift, place[at].t);
          return (
            line && (
              <span
                key={at}
                className="sy-hop-mark"
                style={{ left: line.mark[0], top: line.mark[1], "--i": at } as CSSProperties}
              >
                <span className="sy-hop-n">{at + 1}</span>
                {hop.stamp && <Stamp name={hop.stamp} />}
              </span>
            )
          );
        })}
      </div>
    </div>
  );

  if (mini) return stage;

  const nameOf = (id: MapNodeId) => map.nodes.find((node) => node.id === id)?.name ?? id;

  const written = (each: MapJourney) => (
    <>
      <ol key={each.id} className="sy-hops">
        {each.hops.map((hop, at) => (
          <li key={at} className="sy-hop" style={{ "--i": at } as CSSProperties}>
            <span className="sy-hop-n" aria-hidden="true">
              {at + 1}
            </span>
            <p className="sy-hop-way">
              <b>{nameOf(hop.from)}</b> <span aria-hidden="true">→</span>
              <span className="sr-only"> to </span> <b>{nameOf(hop.to)}</b>
              {hop.stamp && <Stamp name={hop.stamp} />}
            </p>
            <p className="sy-hop-text">{hop.text}</p>
          </li>
        ))}
      </ol>
      <p className="sy-map-end">{each.end}</p>
    </>
  );

  if (!ready) {
    return (
      <figure className="sy-map cs-rise" data-watch>
        <div className="sy-map-head">
          <h3 className="cs-h3">{map.title}</h3>
        </div>
        {stage}
        <div className="sy-map-all">
          {map.journeys.map((each) => (
            <section key={each.id} className="sy-map-one" aria-label={each.label}>
              <h4 className="cs-hand">{each.label}</h4>
              {written(each)}
            </section>
          ))}
        </div>
        <figcaption>
          <Sources files={map.sources} />
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className="sy-map cs-rise" data-watch>
      <div className="sy-map-head">
        <h3 className="cs-h3">{map.title}</h3>
        <p className="cs-hand sy-map-hint">{map.hint}</p>
      </div>

      <div role="tablist" aria-label="Which journey to follow" className="cs-seg sy-map-tabs" onKeyDown={handleKeys}>
        {map.journeys.map((each) => (
          <button
            key={each.id}
            type="button"
            role="tab"
            id={`${tabsId}-${each.id}`}
            aria-selected={each.id === journey.id}
            aria-controls={`${tabsId}-panel`}
            tabIndex={each.id === journey.id ? 0 : -1}
            onClick={() => setJourneyId(each.id)}
            className="cs-seg-btn"
          >
            {each.label}
          </button>
        ))}
      </div>

      <div id={`${tabsId}-panel`} role="tabpanel" aria-labelledby={`${tabsId}-${journey.id}`} className="sy-map-panel">
        {stage}
        {written(journey)}
      </div>

      <figcaption>
        <Sources files={map.sources} />
      </figcaption>
    </figure>
  );
}
