import type { CSSProperties, ReactNode } from "react";
import { TYPED_BY, type RoleId } from "./roles";

// Each headline word is finished with a mark from its own craft: a pen under the name, a typed line
// of code, a brush stroke, a selection box. One unit is a hundredth of an em and the word's baseline
// is at y = 82, so the marks are set to Inter's letters and scale with the headline. home.css plays them.
const at = (delay: number, duration?: number) =>
  ({ "--d": `${delay}ms`, ...(duration ? { "--t": `${duration}ms` } : null) }) as CSSProperties;

// `startsAt` (seconds) is for a word that takes longer to land than the rest.
function Mark({
  role,
  width,
  startsAt,
  children,
}: {
  role: RoleId;
  width: number;
  startsAt?: number;
  children: ReactNode;
}) {
  return (
    <svg
      className="home-mark"
      data-mark={role}
      viewBox={`0 0 ${width} 92`}
      style={
        {
          width: `${width / 100}em`,
          ...(startsAt ? { "--mark-at": `${Math.round(startsAt * 1000)}ms` } : null),
        } as CSSProperties
      }
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

// A quick double underline, then three ticks off the last letter.
function PenMark() {
  return (
    <Mark role="vipin" width={229}>
      <path
        className="mark-line"
        pathLength={1}
        style={at(0, 760)}
        d="M-4 98.5C38 92.5 96 91 150 92.5S222 95.5 236 93.5C241.5 92.7 242 97.8 233.5 98.8 186 104 118 102.5 58 106"
      />
      <path className="mark-line" pathLength={1} style={at(600, 220)} d="M218 15 221.5 3" />
      <path className="mark-line" pathLength={1} style={at(670, 240)} d="M227 20 239 8.5" />
      <path className="mark-line" pathLength={1} style={at(740, 220)} d="M231.5 29.5 246 27.5" />
    </Mark>
  );
}

// A line of code typed out under the word, a token at a time. It leaves a gap for the p, and it
// waits for the word above, which is typed a key at a time (HomeHero).
const TOKENS = [
  { x: 2, width: 40, tone: "coral" },
  { x: 52, width: 90, tone: "role" },
  { x: 152, width: 15, tone: "ink" },
  { x: 177, width: 95, tone: "amber" },
  { x: 312, width: 65, tone: "role" },
];

function CodeMark() {
  return (
    <Mark role="developer" width={442} startsAt={TYPED_BY}>
      {TOKENS.map((token, index) => (
        <rect
          key={token.x}
          className="mark-token"
          data-tone={token.tone}
          x={token.x}
          y={93}
          width={token.width}
          height={6.4}
          rx={3.2}
          style={at(index * 130)}
        />
      ))}
      <rect className="mark-caret" x={383} y={87.2} width={4.2} height={18} rx={1.4} />
    </Mark>
  );
}

// One loaded stroke that runs dry. Three bristle bands follow the same path, each laid down three
// times: solid, then broken by the same bristle noise cut at two depths, each pass reaching further.
// So the paint thins out gradually and the bands stop at different lengths. Then the drops it flicks off.
const STROKE = "M-3 101C40 95.5 108 93.6 164 95S214 97.6 233 96.4";
const STROKE_MS = 620;
const BANDS = [
  { shift: -4.6, width: 6.4, reach: [0.42, 0.74, 0.93] },
  { shift: 0, width: 7.6, reach: [0.56, 0.68, 1] },
  { shift: 4.6, width: 6.4, reach: [0.49, 0.82, 0.88] },
];
const PASSES = [
  { id: "home-mark-wet" },
  { id: "home-mark-damp", cut: 0.39 },
  { id: "home-mark-dry", cut: 0.49 },
];

function BrushFilter({ id, cut }: { id: string; cut?: number }) {
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x={-26} y={72} width={296} height={52}>
      {cut !== undefined && (
        <>
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.34" numOctaves={2} seed={11} result="streaks" />
          <feColorMatrix
            in="streaks"
            type="matrix"
            values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 12 ${-12 * cut}`}
            result="gaps"
          />
          <feComposite in="SourceGraphic" in2="gaps" operator="in" result="paint" />
        </>
      )}
      <feTurbulence type="fractalNoise" baseFrequency="0.03 0.09" numOctaves={2} seed={5} result="edge" />
      <feDisplacementMap
        in={cut === undefined ? "SourceGraphic" : "paint"}
        in2="edge"
        scale={6.5}
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  );
}

function BrushMark() {
  return (
    <Mark role="artist" width={222}>
      <defs>
        {PASSES.map((pass) => (
          <BrushFilter key={pass.id} {...pass} />
        ))}
      </defs>
      {PASSES.map((pass, depth) => (
        <g key={pass.id} filter={`url(#${pass.id})`}>
          {BANDS.map((band) => (
            <path
              key={band.shift}
              className="mark-line"
              pathLength={1}
              d={STROKE}
              transform={`translate(0 ${band.shift})`}
              style={
                {
                  ...at(0, Math.round(STROKE_MS * band.reach[depth])),
                  "--reach": band.reach[depth],
                  "--thick": band.width,
                } as CSSProperties
              }
            />
          ))}
        </g>
      ))}
      <circle className="mark-pop" cx={243.5} cy={88} r={2.6} style={at(560)} />
      <circle className="mark-pop" cx={251} cy={94.5} r={1.4} style={at(640)} />
    </Mark>
  );
}

// Dragged out from its top corner like a selection, then the handles land on the corners.
const BOX = { x: -2.5, y: 2.5, width: 393, height: 105 };
const HANDLE = 8;
const CORNERS = [
  [BOX.x, BOX.y],
  [BOX.x + BOX.width, BOX.y],
  [BOX.x + BOX.width, BOX.y + BOX.height],
  [BOX.x, BOX.y + BOX.height],
];

function SelectionMark() {
  return (
    <Mark role="designer" width={386}>
      <rect className="mark-box" {...BOX} />
      {CORNERS.map(([x, y], index) => (
        <rect
          key={index}
          className="mark-pop mark-handle"
          x={x - HANDLE / 2}
          y={y - HANDLE / 2}
          width={HANDLE}
          height={HANDLE}
          style={at(400 + index * 50)}
        />
      ))}
    </Mark>
  );
}

const MARKS: Record<RoleId, () => ReactNode> = {
  vipin: PenMark,
  developer: CodeMark,
  artist: BrushMark,
  designer: SelectionMark,
};

export function RoleMark({ role }: { role: RoleId }) {
  const Drawn = MARKS[role];
  return <Drawn />;
}
