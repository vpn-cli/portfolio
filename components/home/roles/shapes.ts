import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildFigure } from "./miniVipinModel";

// The shapes of every prop on the 3D stage, worked out in code. Nothing here touches the page, so a
// worker builds them away from it while the intro plays (see useShapes.ts).

// A flat shape with soft, rounded edges, like cut clay.
function clayExtrude(shape: THREE.Shape, depth: number, bevel: number) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 8,
    curveSegments: 56,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

// A box with rounded edges, made as drei's <RoundedBox> makes it, so it looks the same: a rounded
// outline pushed out with a rounded bevel, centred, its normals creased where the faces meet sharply.
const EPS = 0.00001;
function roundedBox([width, height, depth]: [number, number, number], radius: number, smoothness: number) {
  const corner = radius - EPS;
  const shape = new THREE.Shape();
  shape.absarc(EPS, EPS, EPS, -Math.PI / 2, -Math.PI, true);
  shape.absarc(EPS, height - corner * 2, EPS, Math.PI, Math.PI / 2, true);
  shape.absarc(width - corner * 2, height - corner * 2, EPS, Math.PI / 2, 0, true);
  shape.absarc(width - corner * 2, EPS, EPS, 0, -Math.PI / 2, true);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: depth - radius * 2,
    bevelEnabled: true,
    bevelSegments: 8,
    steps: 1,
    bevelSize: radius - EPS,
    bevelThickness: radius,
    curveSegments: smoothness,
  });
  geometry.center();
  return toCreasedNormals(geometry, 0.4);
}

// The computer: its case, the back of the tube, the bezel, the disk slot, the stand and the keyboard.
function buildComputer() {
  return {
    shell: roundedBox([2.24, 1.86, 1.3], 0.26, 10),
    back: roundedBox([1.66, 1.46, 0.9], 0.22, 8),
    bezel: roundedBox([1.84, 1.34, 0.14], 0.065, 8),
    slot: roundedBox([0.5, 0.05, 0.05], 0.02, 4),
    stand: roundedBox([1.3, 0.22, 0.98], 0.09, 6),
    keyboard: roundedBox([2.36, 0.17, 1.02], 0.08, 6),
  };
}

export const CANVAS_SIZE = 2.5;

function buildPalette() {
  const shape = new THREE.Shape();
  shape.moveTo(-1.28, 0.02);
  shape.bezierCurveTo(-1.28, 0.78, -0.62, 1.14, 0.12, 1.14);
  shape.bezierCurveTo(0.86, 1.14, 1.36, 0.72, 1.36, 0.12);
  shape.bezierCurveTo(1.36, -0.26, 1.06, -0.34, 0.9, -0.46);
  shape.bezierCurveTo(0.68, -0.64, 0.8, -1.06, 0.18, -1.06);
  shape.bezierCurveTo(-0.66, -1.06, -1.28, -0.66, -1.28, 0.02);
  const hole = new THREE.Path();
  hole.absellipse(0.93, 0.08, 0.2, 0.16, 0, Math.PI * 2, true, 0.3);
  shape.holes.push(hole);
  return clayExtrude(shape, 0.14, 0.085);
}

const turned = (points: [number, number][]) =>
  new THREE.LatheGeometry(new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48), 40);

// The easel: the canvas's frame, the palette and its smile, the brush, and the ledge the canvas sits on.
function buildEasel() {
  return {
    frame: roundedBox([CANVAS_SIZE + 0.1, CANVAS_SIZE + 0.1, 0.2], 0.06, 6),
    ledge: roundedBox([3, 0.16, 0.4], 0.07, 6),
    palette: buildPalette(),
    smile: new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        [
          [-0.34, -0.2],
          [-0.2, -0.38],
          [0, -0.45],
          [0.2, -0.38],
          [0.34, -0.2],
        ].map(([x, y]) => new THREE.Vector3(x, y, 0.17))
      ),
      48,
      0.05,
      14
    ),
    bristles: turned([
      [0, 0],
      [0.05, 0.05],
      [0.15, 0.22],
      [0.14, 0.38],
      [0.1, 0.48],
    ]),
    handle: turned([
      [0.085, 0.68],
      [0.135, 0.9],
      [0.115, 1.25],
      [0.072, 1.75],
      [0.056, 2.1],
      [0, 2.2],
    ]),
  };
}

const SIZE = 0.98;
const BEVEL = 0.07;

function roundedRect(width: number, height: number, radius: number) {
  const x = width / 2 - radius;
  const y = height / 2 - radius;
  const shape = new THREE.Shape();
  shape.absarc(x, y, radius, 0, Math.PI / 2, false);
  shape.absarc(-x, y, radius, Math.PI / 2, Math.PI, false);
  shape.absarc(-x, -y, radius, Math.PI, Math.PI * 1.5, false);
  shape.absarc(x, -y, radius, Math.PI * 1.5, Math.PI * 2, false);
  shape.closePath();
  return shape;
}

// The design kit: four pieces of a composition, a cursor and its name tag.
function buildDesignKit() {
  const inner = SIZE - BEVEL * 2;
  const half = inner / 2;

  const circle = new THREE.Shape(
    Array.from({ length: 96 }, (_, i) => {
      const angle = (i / 96) * Math.PI * 2;
      return new THREE.Vector2(Math.cos(angle) * half, Math.sin(angle) * half);
    })
  );

  const quarter = new THREE.Shape();
  quarter.moveTo(-half, -half);
  quarter.lineTo(half, -half);
  quarter.absarc(-half, -half, inner, 0, Math.PI / 2, false);
  quarter.closePath();

  const arch = new THREE.Shape();
  arch.moveTo(-half, -half);
  arch.lineTo(half, -half);
  arch.absarc(0, 0, half, 0, Math.PI, false);
  arch.closePath();

  const arrow = new THREE.Shape();
  arrow.moveTo(0, 0);
  arrow.lineTo(0.02, -1.02);
  arrow.lineTo(0.28, -0.74);
  arrow.lineTo(0.66, -0.74);
  arrow.closePath();

  return {
    square: clayExtrude(roundedRect(inner, inner, 0.14), 0.26, BEVEL),
    circle: clayExtrude(circle, 0.26, BEVEL),
    quarter: clayExtrude(quarter, 0.26, BEVEL),
    arch: clayExtrude(arch, 0.26, BEVEL),
    arrow: clayExtrude(arrow, 0.1, 0.065),
    tag: clayExtrude(roundedRect(1.04, 0.3, 0.15), 0.06, 0.05),
  };
}

// Everything but MiniVipin, who is built apart (see startShapes.ts).
export function buildProps() {
  return { computer: buildComputer(), easel: buildEasel(), designKit: buildDesignKit() };
}

export function buildShapes() {
  return { figure: buildFigure(), ...buildProps() };
}

export type Shapes = ReturnType<typeof buildShapes>;
