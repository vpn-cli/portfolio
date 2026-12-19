import * as THREE from "three";
import { TessellateModifier } from "three/examples/jsm/modifiers/TessellateModifier.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { sculpt, seeded, strand, type Section } from "./sculpt";

// MiniVipin's shapes, worked out in code. Nothing here touches the page, so a worker can build them
// away from it (see useShapes.ts).

export const SKIN = "#e7b08b";
export const HAIR = "#1d1819";
// The hair deep between the curls, and on the scalp under them.
export const HAIR_DEEP = "#151112";
export const FRAME = "#17161a";
export const TEE = "#f6f2ea";
export const KHAKI = "#cdbd9d";
export const SHOE = "#f6f4ef";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// The head, crown to chin: a tall forehead, full cheeks and a small round chin.
const HEAD: Section[] = [
  [1.3, 0.8, 0.78, 0.88, 2.1],
  [1.1, 0.8, 0.78, 0.88, 2.1],
  [0.9, 0.84, 0.775, 0.92, 2.15],
  [0.6, 0.864, 0.81, 0.95, 2.2],
  [0.2, 0.88, 0.85, 0.93, 2.25],
  [-0.2, 0.93, 0.875, 0.82, 2.3],
  [-0.5, 0.93, 0.885, 0.68, 2.4],
  [-0.7, 0.84, 0.83, 0.52, 2.5],
  [-0.8, 0.76, 0.8, 0.45, 2.4],
  [-0.9, 0.66, 0.8, 0.4, 2.3],
];

// The shirt, collar to hem.
const SHIRT: Section[] = [
  [-0.98, 0.3, 0.26, 0.3, 2],
  [-1.05, 0.46, 0.31, 0.34, 2.1],
  [-1.14, 0.57, 0.35, 0.37, 2.2],
  [-1.3, 0.62, 0.39, 0.4, 2.3],
  [-1.6, 0.63, 0.42, 0.41, 2.4],
  [-2, 0.63, 0.43, 0.41, 2.4],
  [-2.5, 0.65, 0.44, 0.42, 2.4],
];

// The seat of the shorts, waist to where the legs part.
const HIPS: Section[] = [
  [-2.36, 0.6, 0.4, 0.4, 2.4],
  [-2.6, 0.66, 0.43, 0.42, 2.4],
  [-2.8, 0.69, 0.43, 0.42, 2.4],
  [-2.95, 0.69, 0.42, 0.41, 2.4],
];

// A trainer, from its opening down to the sole: short behind the ankle, long and low over the toes.
const TRAINER: Section[] = [
  [0.37, 0.2, 0.2, 0.21, 2.2],
  [0.3, 0.215, 0.25, 0.225, 2.2],
  [0.22, 0.24, 0.42, 0.245, 2.3],
  [0.14, 0.255, 0.52, 0.255, 2.4],
  [0.05, 0.26, 0.55, 0.26, 2.5],
];
const SOLE: Section[] = [
  [0.08, 0.262, 0.552, 0.262, 2.5],
  [0.07, 0.274, 0.568, 0.274, 2.6],
  [0, 0.274, 0.568, 0.274, 2.6],
];

// Where the soles stand.
export const FLOOR = -3.98;

export const EYE_X = 0.44;
export const EYE_Y = 0.08;

// The top of the head, set a little back, and its middle.
const CROWN = v(0.05, 1, -0.15).normalize();
const HEAD_CENTRE = v(0, 0.2, -0.04);

// Tables that run around the head, from straight ahead (0) to the back (π).
type Table = [facing: number, value: number][];
// How far down the hair comes, as an angle from the crown: a short fringe high on the forehead,
// down to the top of the ears at the sides, and to the nape behind.
const REACH: Table = [
  [0, 1.15],
  [0.5, 1.18],
  [0.9, 1.4],
  [1.25, 1.53],
  [1.57, 1.47],
  [2, 1.58],
  [2.5, 1.83],
  [Math.PI, 1.83],
];
// How far the hair stands off the head at its lower edge.
const EDGE: Table = [
  [0, 0.24],
  [0.6, 0.26],
  [1, 0.3],
  [1.57, 0.32],
  [Math.PI, 0.3],
];
// How far it stands off the head on top.
const TOP = 0.48;
// Roughly how far the hair's surface is from the middle of the head.
const RADIUS = 1.3;

function read(table: Table, facing: number) {
  for (let i = 1; i < table.length; i++) {
    if (facing <= table[i][0]) {
      return THREE.MathUtils.mapLinear(facing, table[i - 1][0], table[i][0], table[i - 1][1], table[i][1]);
    }
  }
  return table[table.length - 1][1];
}

export const side = new THREE.Vector3();
// A direction on the head, by its angle from the crown and its turn around it.
function aim(polar: number, turn: number) {
  side.set(Math.cos(turn), 0, Math.sin(turn));
  side.addScaledVector(CROWN, -side.dot(CROWN)).normalize();
  return CROWN.clone().multiplyScalar(Math.cos(polar)).addScaledVector(side, Math.sin(polar));
}
// The point that far off the scalp in a direction.
const onScalp = (direction: THREE.Vector3, lift: number) =>
  v(
    HEAD_CENTRE.x + direction.x * (0.88 + lift),
    HEAD_CENTRE.y + direction.y * (1.1 + lift),
    HEAD_CENTRE.z + direction.z * (0.9 + lift)
  );
// A turn around the head, as an angle from straight ahead.
const facing = (turn: number) => Math.acos(THREE.MathUtils.clamp(Math.sin(turn), -1, 1));
const reachAt = (turn: number) => read(REACH, facing(turn));
// How far the hair stands off the head: most on top, easing to its edge.
const fullness = (polar: number, turn: number) =>
  THREE.MathUtils.lerp(
    TOP,
    read(EDGE, facing(turn)),
    THREE.MathUtils.smoothstep(polar / reachAt(turn), 0.55, 1)
  );

// One curl: a fat round lock swept along a path, rounded at the root and drawn out to a point.
function lockOf(points: THREE.Vector3[], half: (t: number) => number, steps = 44, sides = 10) {
  const curve = new THREE.CatmullRomCurve3(points);
  const positions: number[] = [];
  const indices: number[] = [];
  const tangent = new THREE.Vector3();
  const across = new THREE.Vector3();
  const inward = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const centre = curve.getPointAt(t);
    curve.getTangentAt(t, tangent);
    // The width starts along the scalp and is carried down the lock, so it never flips in a curl.
    if (i === 0) across.crossVectors(tangent, centre.clone().sub(HEAD_CENTRE)).normalize();
    else across.addScaledVector(tangent, -across.dot(tangent)).normalize();
    inward.crossVectors(tangent, across);
    const width = half(t);
    const depth = width * 0.86;
    for (let j = 0; j < sides; j++) {
      const angle = (j / sides) * Math.PI * 2;
      const x = Math.cos(angle) * width;
      const y = Math.sin(angle) * depth;
      positions.push(
        centre.x + across.x * x + inward.x * y,
        centre.y + across.y * x + inward.y * y,
        centre.z + across.z * x + inward.z * y
      );
      if (i < steps) {
        const a = i * sides + j;
        const b = i * sides + ((j + 1) % sides);
        indices.push(a, a + sides, b, b, a + sides, b + sides);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// How sharply a lock turns: straight at first, then round into its curl.
const BEND = 3.1;
// How far down the head a lock gets for its length, given how far it turns in all.
function fall(turned: number) {
  let lowest = 0;
  let sum = 0;
  for (let i = 0; i < 32; i++) {
    sum += Math.cos(turned * Math.pow((i + 0.5) / 32, BEND)) / 32;
    lowest = Math.max(lowest, sum);
  }
  return lowest;
}

// Hair sculpted like a figure's: a dark mass for volume, covered in rows of fat curls laid like shingles.
// Each curl runs down the head, then hooks round to a point that stands a little proud.
function buildHair() {
  const random = seeded(47);
  const mass: THREE.BufferGeometry[] = [];
  const locks: THREE.BufferGeometry[] = [];

  // The mass sits a little under the curls, so it reads as the shadow between them.
  for (let polar = 0; polar < 2; polar += 0.19) {
    const count = Math.max(1, Math.round(Math.sin(polar) * 26));
    for (let i = 0; i < count; i++) {
      const turn = ((i + random() * 0.5) / count) * Math.PI * 2;
      if (polar > reachAt(turn) - 0.17) continue;
      const radius = 0.22;
      const ball = new THREE.SphereGeometry(radius, 18, 12);
      const centre = onScalp(aim(polar, turn), fullness(polar, turn) - 0.1 - radius);
      ball.translate(centre.x, centre.y, centre.z);
      mass.push(ball);
    }
  }

  const STEPS = 22;
  let row = 0;
  for (let start = 0.04; start < 1.72; start += 0.21, row++) {
    const count = Math.round(19 * Math.sin(start + 0.25) + 3);
    const offset = random() * Math.PI * 2;
    // Each row curls the other way from the one above, with a few strays.
    const way = row % 2 ? -1 : 1;
    for (let i = 0; i < count; i++) {
      const turn = offset + ((i + (random() - 0.5) * 0.5) / count) * Math.PI * 2;
      const end = Math.min(start + 0.5, reachAt(turn) + (random() - 0.5) * 0.06);
      const wide = (0.178 - row * 0.003) * (0.86 + random() * 0.28);
      const turned = (random() < 0.3 ? -way : way) * (3.4 + random() * 1.4);
      const lean = (random() - 0.5) * 1.1;
      // The curls on the crown lie closer, so the top stays round.
      const flick = (0.1 + random() * 0.17) * Math.min(1, 0.55 + row * 0.15);
      if (end - start < 0.24) continue;

      const length = ((end - start) * RADIUS) / fall(Math.abs(turned));
      const points: THREE.Vector3[] = [];
      let polar = start;
      let heading = turn;
      for (let j = 0; j <= STEPS; j++) {
        const u = j / STEPS;
        const lift =
          fullness(polar, heading) - wide * 0.45 + (0.09 - row * 0.011) + flick * THREE.MathUtils.smoothstep(u, 0.35, 1);
        points.push(onScalp(aim(polar, heading), lift));
        const angle = lean * Math.cos(u * Math.PI) + turned * Math.pow((j + 0.5) / STEPS, BEND);
        const step = length / STEPS / RADIUS;
        polar += Math.cos(angle) * step;
        heading += (Math.sin(angle) * step) / Math.max(0.4, Math.sin(polar));
      }
      locks.push(
        lockOf(points, (t) => {
          const root = Math.sqrt(Math.min(1, t / 0.1));
          const point = Math.pow(1 - t, 0.5);
          return wide * Math.max(0.03, root * point);
        })
      );
    }
  }

  return { mass: mergeGeometries(mass), locks: mergeGeometries(locks) };
}

// Paints the scalp in the hair's colour, so no skin shows between the curls.
function paintScalp(geometry: THREE.BufferGeometry) {
  const position = geometry.getAttribute("position");
  const skin = new THREE.Color(SKIN);
  const hair = new THREE.Color(HAIR_DEEP);
  const direction = new THREE.Vector3();
  const colors: number[] = [];
  for (let i = 0; i < position.count; i++) {
    direction
      .set(
        (position.getX(i) - HEAD_CENTRE.x) / 0.88,
        (position.getY(i) - HEAD_CENTRE.y) / 1.1,
        (position.getZ(i) - HEAD_CENTRE.z) / 0.9
      )
      .normalize();
    const polar = Math.acos(THREE.MathUtils.clamp(direction.dot(CROWN), -1, 1));
    direction.addScaledVector(CROWN, -direction.dot(CROWN));
    const haired = polar < reachAt(Math.atan2(direction.z, direction.x)) - 0.13;
    const color = haired ? hair : skin;
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

// The outline of one lens: a soft rectangle, a little narrower along the bottom.
const LENS: [number, number][] = [
  [-0.335, 0.09],
  [-0.3, 0.215],
  [-0.12, 0.258],
  [0.12, 0.258],
  [0.31, 0.215],
  [0.352, 0.08],
  [0.338, -0.09],
  [0.262, -0.222],
  [0.06, -0.262],
  [-0.16, -0.248],
  [-0.298, -0.15],
];

function buildFrame() {
  return strand(
    LENS.map(([x, y]) => v(x, y, 0)),
    () => 0.03,
    { steps: 96, sides: 14, loop: true }
  );
}

function buildLens() {
  const rim = new THREE.CatmullRomCurve3(
    LENS.map(([x, y]) => v(x * 0.97, y * 0.97, 0)),
    true
  ).getPoints(64);
  return new THREE.ShapeGeometry(new THREE.Shape(rim.map((p) => new THREE.Vector2(p.x, p.y))));
}

const SOFT_EDGE = { bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 4, curveSegments: 40 };
// For shapes that should read as painted on.
const FLAT_EDGE = { bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 48 };

// An open smile: corners at the top, the upper line dipping between them, and a full lower curve.
function smileShape(width: number, top: number, drop: number, depth: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-width, top);
  shape.quadraticCurveTo(0, top - drop, width, top);
  shape.bezierCurveTo(width * 0.8, top - depth * 0.9, width * 0.4, top - depth, 0, top - depth);
  shape.bezierCurveTo(-width * 0.4, top - depth, -width * 0.8, top - depth * 0.9, -width, top);
  return shape;
}

function oval(x: number, y: number, width: number, height: number) {
  const shape = new THREE.Shape();
  shape.absellipse(x, y, width, height, 0, Math.PI * 2);
  return shape;
}

// A closed outline through a run of points, each edge bowed a little so it has enough points to bend.
function outline(points: [x: number, y: number, bowX: number, bowY: number][]) {
  const shape = new THREE.Shape();
  const last = points[points.length - 1];
  shape.moveTo(last[0], last[1]);
  for (const [x, y, bowX, bowY] of points) shape.quadraticCurveTo(bowX, bowY, x, y);
  return shape;
}

type Surface = (x: number, y: number) => number;

// Cuts a shape's flat faces into small pieces, so that it can bend.
const fine = new TessellateModifier(0.045, 12);

// Presses a flat shape onto a curved surface, such as the face or the chest.
function pressed(shape: THREE.Shape, surface: Surface, depth: number, lift: number, edge = SOFT_EDGE) {
  const geometry = fine.modify(new THREE.ExtrudeGeometry(shape, { ...edge, depth }));
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    position.setZ(i, position.getZ(i) + surface(position.getX(i), position.getY(i)) + lift);
  }
  // Any pattern is laid on from the front, so it runs unbroken over the edges.
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i), position.getY(i));
  geometry.computeVertexNormals();
  return geometry;
}

// The right eye: a round white, a big dark iris that lightens toward the bottom, and the line of the lid.
// The left eye is its mirror.
function buildEye(surface: Surface) {
  const iris = pressed(oval(EYE_X, EYE_Y - 0.006, 0.152, 0.152), surface, 0.004, 0.006, FLAT_EDGE);
  const position = iris.getAttribute("position");
  const dark = new THREE.Color("#150b08");
  const light = new THREE.Color("#54311e");
  const colors: number[] = [];
  const color = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    color.copy(light).lerp(dark, THREE.MathUtils.smoothstep(position.getY(i), EYE_Y - 0.15, EYE_Y + 0.03));
    colors.push(color.r, color.g, color.b);
  }
  iris.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

  const lid = new THREE.Shape();
  const arc = (width: number, height: number, degrees: number) => {
    const angle = THREE.MathUtils.degToRad(degrees);
    return [EYE_X + Math.cos(angle) * width, EYE_Y + Math.sin(angle) * height] as const;
  };
  // Over the top of the eye, then back along its underside.
  lid.moveTo(...arc(0.214, 0.202, 6));
  for (let degrees = 12; degrees <= 174; degrees += 6) lid.lineTo(...arc(0.214, 0.202, degrees));
  for (let degrees = 174; degrees >= 6; degrees -= 6) lid.lineTo(...arc(0.202, 0.172, degrees));

  return {
    white: pressed(oval(EYE_X, EYE_Y, 0.202, 0.186), surface, 0.004, 0, FLAT_EDGE),
    iris,
    pupil: pressed(oval(EYE_X, EYE_Y - 0.004, 0.078, 0.078), surface, 0.004, 0.012, FLAT_EDGE),
    lid: pressed(lid, surface, 0.005, 0.014, FLAT_EDGE),
  };
}

// The points of light in an eye. Both eyes catch the light on the same side.
function buildGlints(surface: Surface, x: number) {
  return mergeGeometries([
    pressed(oval(x - 0.052, EYE_Y + 0.058, 0.042, 0.042), surface, 0.003, 0.02, FLAT_EDGE),
    pressed(oval(x + 0.058, EYE_Y - 0.064, 0.017, 0.017), surface, 0.003, 0.02, FLAT_EDGE),
  ]);
}

// A bold brow: blunt toward the nose, arched, and tapering to its outer end. It lies flat against the face.
function buildBrow(surface: Surface) {
  const geometry = strand(
    [
      [0.215, 0.492],
      [0.37, 0.566],
      [0.55, 0.572],
      [0.73, 0.485],
    ].map(([x, y]) => v(x, y, surface(x, y))),
    (t) => 0.056 * Math.sqrt(Math.min(1, t / 0.07)) * (1 - 0.82 * THREE.MathUtils.smoothstep(t, 0.4, 1)),
    { steps: 40, sides: 14 }
  );
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const skin = surface(position.getX(i), position.getY(i));
    position.setZ(i, skin + 0.004 + Math.max(0, position.getZ(i) - skin) * 0.3);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// A soft round patch of colour on one cheek.
function buildBlush(surface: Surface) {
  const geometry = new THREE.CircleGeometry(0.16, 40);
  geometry.translate(0.55, -0.31, 0);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    position.setZ(i, surface(position.getX(i), position.getY(i)) + 0.006);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// A round form turned from its outline, which runs from bottom to top.
const turned = (points: [number, number][]) =>
  new THREE.LatheGeometry(new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(72), 48);

function buildModel() {
  const head = sculpt(HEAD, { closed: true });
  const shirt = sculpt(SHIRT);
  const hips = sculpt(HIPS);
  const face = head.frontAt;
  const chest = shirt.frontAt;
  const frameFront = face(EYE_X, EYE_Y) + 0.1;

  return {
    face,
    chest,
    frameFront,
    head: paintScalp(head.geometry),
    hair: buildHair(),
    // A bold brow: blunt toward the nose, arched, and tapering to its outer end.
    brow: buildBrow(face),
    eye: buildEye(face),
    glints: mergeGeometries([buildGlints(face, EYE_X), buildGlints(face, -EYE_X)]),
    frame: buildFrame(),
    lens: buildLens(),
    // The arm of the glasses, from the hinge back to the ear.
    temple: strand(
      [v(0.86, EYE_Y + 0.12, frameFront - 0.085), v(0.875, EYE_Y + 0.12, 0.5), v(0.885, EYE_Y + 0.1, 0.08)],
      () => 0.02
    ),
    blush: buildBlush(face),
    mouth: pressed(smileShape(0.3, -0.43, 0.075, 0.27), face, 0.006, 0, FLAT_EDGE),
    teeth: pressed(smileShape(0.268, -0.447, 0.07, 0.115), face, 0.006, 0.006, FLAT_EDGE),
    tongue: pressed(oval(0, -0.632, 0.13, 0.048), face, 0.006, 0.005, FLAT_EDGE),

    shirt: shirt.geometry,
    hips: hips.geometry,
    trainer: sculpt(TRAINER).geometry,
    sole: sculpt(SOLE).geometry,
    // The T-shirt shows in the open neck of the shirt.
    teeFront: pressed(
      outline([
        [0.2, -0.972, 0, -0.964],
        [0, -1.215, 0.11, -1.1],
        [-0.2, -0.972, -0.11, -1.1],
      ]),
      chest,
      0.008,
      0.003,
      FLAT_EDGE
    ),
    // The right half of the collar, folded down to a point. The left is its mirror.
    collar: pressed(
      outline([
        [0.27, -1, 0.17, -0.975],
        [0.37, -1.16, 0.35, -1.07],
        [0.3, -1.36, 0.35, -1.27],
        [0.07, -0.985, 0.16, -1.2],
      ]),
      chest,
      0.028,
      0.01,
      { ...SOFT_EDGE, bevelSize: 0.012, bevelThickness: 0.012 }
    ),
    placket: pressed(
      outline([
        [0.056, -1.2, 0, -1.195],
        [0.056, -2.5, 0.06, -1.85],
        [-0.056, -2.5, 0, -2.505],
        [-0.056, -1.2, -0.06, -1.85],
      ]),
      chest,
      0.012,
      0
    ),
    pocket: pressed(
      outline([
        [0.48, -1.46, 0.34, -1.455],
        [0.48, -1.7, 0.486, -1.58],
        [0.34, -1.78, 0.41, -1.75],
        [0.2, -1.7, 0.27, -1.75],
        [0.2, -1.46, 0.194, -1.58],
      ]),
      chest,
      0.012,
      0.002
    ),
    neck: turned([
      [0.25, -0.4],
      [0.235, -0.2],
      [0.235, 0.05],
    ]),
    // Limbs hang from their own joint, at y = 0.
    sleeve: turned([
      [0.238, -0.44],
      [0.236, -0.4],
      [0.225, -0.2],
      [0.215, -0.02],
      [0.2, 0.04],
      [0.16, 0.1],
      [0.09, 0.135],
      [0, 0.145],
    ]),
    upperArm: turned([
      [0, -0.72],
      [0.09, -0.7],
      [0.14, -0.64],
      [0.152, -0.5],
      [0.156, -0.2],
      [0.16, 0],
    ]),
    foreArm: turned([
      [0.105, -0.56],
      [0.115, -0.45],
      [0.13, -0.2],
      [0.14, -0.02],
      [0.13, 0.07],
      [0.08, 0.12],
      [0, 0.13],
    ]),
    // The arm at rest runs on down into the pocket.
    pocketArm: turned([
      [0, -0.82],
      [0.09, -0.8],
      [0.118, -0.72],
      [0.122, -0.45],
      [0.13, -0.2],
      [0.14, -0.02],
      [0.13, 0.07],
      [0.08, 0.12],
      [0, 0.13],
    ]),
    // One leg of the shorts, with a turned-up cuff.
    shortsLeg: turned([
      [0.3, -0.45],
      [0.362, -0.45],
      [0.366, -0.34],
      [0.35, -0.33],
      [0.35, -0.1],
      [0.34, 0.02],
    ]),
    leg: turned([
      [0.165, -0.62],
      [0.175, -0.4],
      [0.2, -0.1],
      [0.21, 0.05],
    ]),
    // The round base the figure stands on.
    base: turned([
      [0, -0.3],
      [1.5, -0.3],
      [1.56, -0.275],
      [1.58, -0.2],
      [1.58, -0.07],
      [1.555, -0.015],
      [1.5, 0],
      [0, 0],
    ]),
  };
}

// The heights of the shirt's buttons.
export const BUTTONS = [-1.34, -1.6, -1.86, -2.12, -2.36];

// What the figure is drawn from, as plain data: its shapes, and the depths of the nose and the buttons,
// which the face and the shirt work out. Plain data can come back from a worker.
export function buildFigure() {
  const { face, chest, ...shapes } = buildModel();
  return { ...shapes, nose: face(0, -0.13), buttons: BUTTONS.map((y) => chest(0, y)) };
}

export type Figure = ReturnType<typeof buildFigure>;
