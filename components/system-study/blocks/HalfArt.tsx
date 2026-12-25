import { arc, box, ellipse, ellipsePoints, hatch, head, line, seeded, shaft, TAU, type Cubic, type Pt } from "../board/rough";

// A small drawing beside the heading of each half, with the pen of the board and without words.
// High level: three parts seen from far away. Low level: a magnifying glass over a key.
// Both are decoration: the heading beside them says what the half is.

const PI = TAU / 2;
const CALM = { rough: 0.6, bow: 0.5 };
const FINE = { rough: 0.4, bow: 0.3 };

const straight = (from: Pt, to: Pt, lift: number): Cubic => ({
  p0: from,
  c1: [from[0] + (to[0] - from[0]) * 0.33, from[1] - lift],
  c2: [from[0] + (to[0] - from[0]) * 0.67, to[1] - lift],
  p3: to,
});

function far() {
  const rand = seeded("half art: far away");
  // A window, a machine and a drum, and two arrows between them.
  const pane = box(rand, 14, 44, 76, 58, 8, CALM) + line(rand, [16, 58], [88, 58], CALM);
  const dots = ellipse(rand, 24, 51, 2.4, 2.4, { rough: 0.3, once: true }) + ellipse(rand, 32, 51, 2.4, 2.4, { rough: 0.3, once: true });
  const screen: Pt[] = [
    [24, 66],
    [80, 66],
    [80, 94],
    [24, 94],
  ];
  const machine = box(rand, 124, 36, 64, 72, 8, CALM) + line(rand, [126, 50], [186, 50], CALM);
  const lamps = ellipse(rand, 134, 43, 2.4, 2.4, { rough: 0.3, once: true }) + ellipse(rand, 142, 43, 2.4, 2.4, { rough: 0.3, once: true });
  const doorPoints: Pt[] = [[136, 106], ...ellipsePoints(147, 82, 11, 11, PI, TAU, 8), [158, 106]];
  const door = line(rand, [136, 107], [136, 82], CALM) + arc(rand, 147, 82, 11, 11, PI, TAU, CALM) + line(rand, [158, 82], [158, 107], CALM);
  const drumBody: Pt[] = [...ellipsePoints(250, 54, 28, 9, 0, PI, 10).reverse(), ...ellipsePoints(250, 96, 28, 9, PI, 0, 10).reverse()];
  const drum = ellipse(rand, 250, 54, 28, 9, CALM) + line(rand, [222, 54], [222, 96], CALM) + line(rand, [278, 54], [278, 96], CALM) + arc(rand, 250, 96, 28, 9, 0, PI, CALM);
  const one = straight([94, 70], [120, 70], 5);
  const two = straight([192, 70], [218, 72], 5);
  const arrows = shaft(rand, one, FINE) + head(rand, one.p3, [1, 0.12], 7, FINE) + shaft(rand, two, FINE) + head(rand, two.p3, [1, 0.14], 7, FINE);
  return (
    <g transform="translate(0 18)">
      <path d={hatch(rand, screen, 6, -41, CALM)} className="soft v" />
      <path d={hatch(rand, doorPoints, 5, -41, CALM)} className="soft p" />
      <path d={hatch(rand, drumBody, 6, -41, CALM)} className="soft b" />
      <path d={pane + dots + machine + lamps} />
      <path d={door} className="p" />
      <path d={drum} className="b" />
      <path d={arrows} className="p" />
    </g>
  );
}

function near() {
  const rand = seeded("half art: up close");
  // A key that lies flat, and a glass over its bit. In the glass the bit is larger.
  const ring = ellipsePoints(52, 84, 22, 22);
  const key = ellipse(rand, 52, 84, 22, 22, CALM) + ellipse(rand, 46, 84, 6, 6, FINE) + line(rand, [74, 84], [150, 84], CALM);
  const large =
    line(rand, [156, 72], [246, 72], CALM) +
    line(rand, [156, 86], [190, 86], CALM) +
    line(rand, [190, 86], [190, 110], CALM) +
    line(rand, [190, 110], [204, 110], CALM) +
    line(rand, [204, 110], [204, 86], CALM) +
    line(rand, [204, 86], [218, 86], CALM) +
    line(rand, [218, 86], [218, 102], CALM) +
    line(rand, [218, 102], [232, 102], CALM) +
    line(rand, [232, 102], [232, 86], CALM) +
    line(rand, [232, 86], [245, 86], CALM) +
    line(rand, [246, 72], [245, 86], CALM);
  const glass = ellipse(rand, 200, 80, 52, 52, CALM);
  const glint = arc(rand, 200, 80, 41, 41, PI + 0.35, PI + 1.05, { rough: 0.4, once: true });
  const handle = line(rand, [238, 117], [270, 147], CALM) + line(rand, [244, 111], [276, 141], CALM) + line(rand, [270, 147], [276, 141], CALM);
  return (
    <>
      <path d={hatch(rand, ring, 6, -41, CALM)} className="soft y" />
      <path d={key} className="y" />
      <circle cx="200" cy="80" r="51" className="ground" />
      <path d={large} className="y" />
      <path d={glass + handle} />
      <path d={glint} className="thin" />
    </>
  );
}

/** The drawing beside the heading of a half. It shows only where the paper has room for it. */
export function HalfArt({ name }: { name: "high" | "low" }) {
  return (
    <svg viewBox="0 0 300 160" className="bk sy-half-art" aria-hidden="true">
      {name === "high" ? far() : near()}
    </svg>
  );
}
