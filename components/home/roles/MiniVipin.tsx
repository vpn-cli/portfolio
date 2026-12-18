"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Clay, easeOut, isFinished, progress, useAge } from "./kit";
import { sculpt, seeded, strand, type Section } from "./sculpt";

const SKIN = "#e8b591";
const HAIR = "#1d1819";
const FRAME = "#151417";
const TEE = "#f6f1e7";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// A big round head, crown to chin: full cheeks that run down to a small, soft chin.
const HEAD: Section[] = [
  [1.04, 0.8, 0.8, 0.9, 2.1],
  [0.84, 0.86, 0.82, 0.92, 2.1],
  [0.5, 0.907, 0.86, 0.95, 2.2],
  [0.15, 0.92, 0.88, 0.93, 2.25],
  [-0.15, 0.924, 0.88, 0.85, 2.3],
  [-0.4, 0.896, 0.87, 0.7, 2.4],
  [-0.58, 0.8, 0.86, 0.58, 2.5],
  [-0.72, 0.69, 0.86, 0.48, 2.5],
  [-0.82, 0.6, 0.88, 0.42, 2.4],
  [-0.9, 0.55, 0.9, 0.38, 2.3],
];

// A small body under it: the shirt, neck to hem, narrower than the face.
const SHIRT_BODY: Section[] = [
  [-0.96, 0.3, 0.25, 0.3, 2],
  [-1.03, 0.46, 0.29, 0.33, 2.1],
  [-1.12, 0.6, 0.34, 0.36, 2.2],
  [-1.26, 0.68, 0.39, 0.39, 2.3],
  [-1.55, 0.72, 0.44, 0.42, 2.4],
  [-2, 0.72, 0.46, 0.43, 2.4],
  [-2.6, 0.74, 0.46, 0.43, 2.4],
  [-3.6, 0.76, 0.46, 0.43, 2.4],
];

// The T-shirt under it: as deep as the shirt, but narrow, since only its middle shows.
const TEE_BODY = SHIRT_BODY.map(
  ([y, width, front, back, square]): Section => [
    y,
    Math.min(width * 0.8 - 0.02, 0.2 - (y + 0.96) * 0.9),
    front - 0.035,
    back - 0.035,
    square,
  ]
);

const EYE_X = 0.345;
const EYE_Y = -0.1;

const CROWN = v(0.1, 1, -0.2).normalize();

// Rings of locks around the crown: how far down each ring starts, and how many locks it holds.
const LOCK_RINGS: [start: number, count: number][] = [
  [0.05, 5],
  [0.3, 9],
  [0.55, 13],
  [0.8, 16],
  [1.05, 16],
  [1.28, 14],
];

// A tousled mop: a soft mass for volume, covered in thick locks that fall away from the crown.
// Each lock sways as it goes and ends in a loose curl.
function buildHair() {
  const random = seeded(23);
  const mass: THREE.BufferGeometry[] = [];
  const locks: THREE.BufferGeometry[] = [];
  const side = new THREE.Vector3();

  // A direction on the head, by its angle from the crown and its turn around it.
  const aim = (polar: number, turn: number) => {
    side.set(Math.cos(turn), 0, Math.sin(turn));
    side.addScaledVector(CROWN, -side.dot(CROWN)).normalize();
    return CROWN.clone().multiplyScalar(Math.cos(polar)).addScaledVector(side, Math.sin(polar));
  };
  const onScalp = (direction: THREE.Vector3, lift: number) =>
    v(direction.x * (0.9 + lift), direction.y * (1.04 + lift) + 0.02, direction.z * (0.93 + lift) - 0.03);
  // How far the hair may reach: a fringe in front, over the ears at the sides, the nape behind.
  const reachAt = (turn: number) => {
    const z = Math.sin(turn);
    return z > 0.35 ? 1.34 : z > -0.6 ? 1.4 : 1.75;
  };
  // Fuller on top than at the sides.
  const fullness = (direction: THREE.Vector3) => 0.13 + 0.13 * THREE.MathUtils.smoothstep(direction.y, 0.1, 0.9);

  for (let polar = 0; polar < 1.7; polar += 0.3) {
    const count = Math.max(1, Math.round(Math.sin(polar) * 19));
    for (let i = 0; i < count; i++) {
      const turn = ((i + random() * 0.5) / count) * Math.PI * 2;
      if (polar > reachAt(turn) - 0.24) continue;
      const direction = aim(polar, turn);
      const radius = 0.2 + random() * 0.04;
      const ball = new THREE.SphereGeometry(radius, 14, 10);
      const centre = onScalp(direction, fullness(direction) - radius);
      ball.translate(centre.x, centre.y, centre.z);
      mass.push(ball);
    }
  }

  const BODY = 8;
  const CURL = 10;
  // One lock: it starts at an angle from the crown, runs downhill for its span, then curls.
  const lock = (start: number, turn: number, span: number) => {
    const drift = (random() - 0.5) * 0.45;
    const sway = 0.04 + random() * 0.05;
    const waves = 0.7 + random() * 0.6;
    const phase = random() * Math.PI * 2;
    const thick = 0.095 + random() * 0.035;
    const sweep = 3.6 + random() * 1.8;
    const curl = 0.11 + random() * 0.06;
    // Most curls lie over to one side; a few stand up off the head.
    const tilt = (random() < 0.5 ? -1 : 1) * (0.45 + random() * 0.9);
    const hand = random() < 0.5 ? -1 : 1;
    if (span < 0.16) return;

    const points: THREE.Vector3[] = [];
    let outward = CROWN;
    for (let j = 0; j <= BODY; j++) {
      const u = j / BODY;
      const polar = start + span * u;
      outward = aim(
        polar,
        turn + (drift * u + sway * Math.sin(u * waves * Math.PI * 2 + phase)) / Math.max(0.45, Math.sin(polar))
      );
      points.push(onScalp(outward, fullness(outward) + thick * 0.45 + 0.05 * u));
    }

    const end = points[BODY];
    const along = end.clone().sub(points[BODY - 1]).normalize();
    const out = outward.clone().addScaledVector(along, -outward.dot(along)).normalize();
    const across = new THREE.Vector3().crossVectors(along, out);
    const axis = out.multiplyScalar(Math.cos(tilt)).addScaledVector(across, Math.sin(tilt));
    const slide = new THREE.Vector3().crossVectors(along, axis).normalize();
    const centre = end.clone().addScaledVector(axis, curl);
    for (let k = 1; k <= CURL; k++) {
      const u = k / CURL;
      const radius = curl * (1 - 0.4 * u);
      points.push(
        centre
          .clone()
          .addScaledVector(axis, -Math.cos(sweep * u) * radius)
          .addScaledVector(along, Math.sin(sweep * u) * radius)
          .addScaledVector(slide, hand * u * 0.07)
      );
    }
    // Thick through the middle, with a soft blunt tip.
    locks.push(
      strand(points, (t) => thick * Math.min(1, 0.5 + t * 2.4) * (1 - 0.7 * THREE.MathUtils.smoothstep(t, 0.5, 1)), {
        steps: 72,
        sides: 10,
      })
    );
  };

  for (const [start, count] of LOCK_RINGS) {
    const offset = random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const turn = offset + ((i + (random() - 0.5) * 0.6) / count) * Math.PI * 2;
      lock(start, turn, Math.min(0.3 + random() * 0.16, reachAt(turn) + (random() - 0.5) * 0.12 - start));
    }
  }
  // A fringe that falls over the forehead.
  for (let i = 0; i < 7; i++) {
    const start = 0.9 + (random() - 0.5) * 0.1;
    lock(start, Math.PI / 2 + (i - 3) * 0.27 + (random() - 0.5) * 0.1, 1.34 + (random() - 0.5) * 0.12 - start);
  }
  return { mass: mergeGeometries(mass), locks: mergeGeometries(locks) };
}

// Paints the scalp in the hair's colour, so no skin shows between the curls.
function paintScalp(geometry: THREE.BufferGeometry) {
  const position = geometry.getAttribute("position");
  const skin = new THREE.Color(SKIN);
  const hair = new THREE.Color(HAIR);
  const colors: number[] = [];
  for (let i = 0; i < position.count; i++) {
    // The hairline: high over the forehead, lower at the temples, down to the nape behind.
    const z = position.getZ(i);
    const hairline = z > -0.2 ? THREE.MathUtils.mapLinear(THREE.MathUtils.clamp(z, 0.05, 0.5), 0.05, 0.5, 0.2, 0.72) : -0.4;
    const color = position.getY(i) > hairline ? hair : skin;
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

// The outline of one lens: a soft square, flatter along the brow.
const LENS: [number, number][] = [
  [-0.255, 0.06],
  [-0.2, 0.17],
  [0, 0.2],
  [0.2, 0.178],
  [0.27, 0.07],
  [0.262, -0.06],
  [0.19, -0.17],
  [0.01, -0.2],
  [-0.165, -0.172],
  [-0.245, -0.06],
];

function buildFrame() {
  return strand(
    LENS.map(([x, y]) => v(x, y, 0)),
    () => 0.021,
    { steps: 90, sides: 14, loop: true }
  );
}

function buildLens() {
  const outline = new THREE.CatmullRomCurve3(
    LENS.map(([x, y]) => v(x * 0.96, y * 0.96, 0)),
    true
  ).getPoints(60);
  return new THREE.ShapeGeometry(new THREE.Shape(outline.map((p) => new THREE.Vector2(p.x, p.y))));
}

const SOFT_EDGE = { bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 4, curveSegments: 40 };

// An open smile: corners at the top, a shallow upper line and a full lower curve.
function smileShape(width: number, top: number, drop: number, depth: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-width, top);
  shape.quadraticCurveTo(0, top - drop, width, top);
  shape.bezierCurveTo(width * 0.74, top - depth * 0.95, width * 0.36, top - depth, 0, top - depth);
  shape.bezierCurveTo(-width * 0.36, top - depth, -width * 0.74, top - depth * 0.95, -width, top);
  return shape;
}

type Surface = (x: number, y: number) => number;

// Presses a flat shape onto a curved surface, such as the face or the chest.
function pressed(shape: THREE.Shape, surface: Surface, depth: number, lift: number, edge = SOFT_EDGE) {
  const geometry = new THREE.ExtrudeGeometry(shape, { ...edge, depth });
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

// A soft round patch of colour on one cheek.
function buildBlush(surface: Surface) {
  const geometry = new THREE.CircleGeometry(0.15, 40);
  geometry.translate(0.6, -0.37, 0);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    position.setZ(i, surface(position.getX(i), position.getY(i)) + 0.006);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// How far the shirt hangs open at each height: wide at the collar, a narrow gap below.
const openingAt = (y: number) => 0.115 + 0.145 * THREE.MathUtils.smoothstep(y, -1.6, -1.04);

// Cuts the opening down the front of the shirt. The collar and the plackets cover the cut.
function openFront(geometry: THREE.BufferGeometry) {
  const position = geometry.getAttribute("position");
  const index = geometry.getIndex()!;
  const kept: number[] = [];
  for (let i = 0; i < index.count; i += 3) {
    const corners = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    const x = corners.reduce((sum, corner) => sum + position.getX(corner), 0) / 3;
    const y = corners.reduce((sum, corner) => sum + position.getY(corner), 0) / 3;
    const z = corners.reduce((sum, corner) => sum + position.getZ(corner), 0) / 3;
    // Above the collar the whole front is open.
    if (z > 0 && (y > -1.05 || Math.abs(x) < openingAt(y) + 0.035)) continue;
    kept.push(...corners);
  }
  geometry.setIndex(kept);
  return geometry;
}

// The right half of the collar, folded down to a point. The left is its mirror.
// Every edge bows a little, so each has enough points to follow the chest.
function buildCollar(surface: Surface) {
  const shape = new THREE.Shape();
  shape.moveTo(0.19, -1.03);
  shape.quadraticCurveTo(0.32, -1.02, 0.43, -1.07);
  shape.quadraticCurveTo(0.475, -1.15, 0.46, -1.22);
  shape.quadraticCurveTo(0.42, -1.33, 0.345, -1.41);
  shape.quadraticCurveTo(0.26, -1.3, 0.2, -1.17);
  shape.quadraticCurveTo(0.185, -1.1, 0.19, -1.03);
  return pressed(shape, surface, 0.034, 0.004, { ...SOFT_EDGE, bevelSize: 0.016, bevelThickness: 0.016 });
}

// The placket down the shirt's right front edge.
function buildPlacket(surface: Surface) {
  const steps = 26;
  const at = (i: number) => -1.12 - (1.6 * i) / steps;
  const bow = (i: number) => 0.005 * Math.sin((Math.PI * i) / steps);
  const shape = new THREE.Shape();
  for (let i = 0; i <= steps; i++) {
    const x = openingAt(at(i)) - 0.012 - bow(i);
    if (i === 0) shape.moveTo(x, at(i));
    else shape.lineTo(x, at(i));
  }
  for (let i = steps; i >= 0; i--) shape.lineTo(openingAt(at(i)) + 0.072 + bow(i), at(i));
  return pressed(shape, surface, 0.02, 0);
}

// A round form turned from its outline, which runs from bottom to top.
const turned = (points: [number, number][]) =>
  new THREE.LatheGeometry(new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(72), 48);

function buildModel() {
  const head = sculpt(HEAD, { closed: true });
  const tee = sculpt(TEE_BODY);
  const shirt = sculpt(SHIRT_BODY);
  const brow = strand(
    [
      [0.2, 0.2],
      [0.33, 0.243],
      [0.46, 0.235],
      [0.56, 0.19],
    ].map(([x, y]) => v(x, y, head.frontAt(x, y) + 0.01)),
    (t) => 0.028 * Math.pow(Math.sin(Math.PI * (0.16 + t * 0.78)), 0.55)
  );
  const tongue = new THREE.Shape();
  tongue.absellipse(0, -0.56, 0.065, 0.032, 0, Math.PI * 2);
  const frameFront = head.frontAt(EYE_X, EYE_Y) + 0.07;
  // The line of the upper lid.
  const lid = strand(
    [
      [-0.092, 0.046],
      [-0.045, 0.092],
      [0.04, 0.094],
      [0.094, 0.052],
    ].map(([x, y]) => v(EYE_X + x, EYE_Y + y, head.frontAt(EYE_X + x, EYE_Y + y) + 0.008)),
    (t) => 0.0125 * Math.pow(Math.sin(Math.PI * (0.15 + t * 0.7)), 0.6)
  );

  return {
    frontAt: head.frontAt,
    shirtFront: shirt.frontAt,
    frameFront,
    head: paintScalp(head.geometry),
    tee: tee.geometry,
    shirt: openFront(shirt.geometry),
    hair: buildHair(),
    brow,
    lid,
    frame: buildFrame(),
    lens: buildLens(),
    // The arm of the glasses: a short run from the hinge back into the hair.
    temple: strand(
      [v(0.6, EYE_Y + 0.05, frameFront - 0.075), v(0.68, EYE_Y + 0.05, 0.6), v(0.74, EYE_Y + 0.04, 0.42)],
      () => 0.019
    ),
    blush: buildBlush(head.frontAt),
    lips: pressed(smileShape(0.158, -0.462, 0.02, 0.137), head.frontAt, 0.008, -0.002),
    mouth: pressed(smileShape(0.142, -0.47, 0.02, 0.118), head.frontAt, 0.01, 0.002),
    teeth: pressed(smileShape(0.13, -0.476, 0.02, 0.048), head.frontAt, 0.012, 0.007),
    tongue: pressed(tongue, head.frontAt, 0.008, 0.005),
    collar: buildCollar(shirt.frontAt),
    placket: buildPlacket(shirt.frontAt),
    neck: turned([
      [0.27, -0.4],
      [0.25, -0.2],
      [0.25, 0.1],
    ]),
    // Limbs hang from their own joint, at y = 0.
    upperSleeve: turned([
      [0, -0.67],
      [0.08, -0.655],
      [0.145, -0.61],
      [0.165, -0.54],
      [0.172, -0.4],
      [0.185, -0.2],
      [0.2, -0.03],
      [0.2, 0.04],
      [0.17, 0.13],
      [0.1, 0.185],
      [0, 0.2],
    ]),
    foreSleeve: turned([
      [0.125, -0.48],
      [0.142, -0.46],
      [0.15, -0.36],
      [0.162, -0.15],
      [0.168, 0],
      [0.15, 0.09],
      [0.09, 0.15],
      [0, 0.17],
    ]),
    cuff: turned([
      [0, -0.56],
      [0.08, -0.558],
      [0.115, -0.535],
      [0.12, -0.46],
      [0.115, -0.42],
    ]),
  };
}

// A woven check: two crossing sets of navy bands on cream, with a fine marigold line between them.
function buildCheck(repeatX: number, repeatY: number) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ece3d0";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "rgba(38, 50, 94, 0.56)";
  ctx.fillRect(0, 0, size * 0.42, size);
  ctx.fillRect(0, 0, size, size * 0.42);
  ctx.fillStyle = "rgba(226, 156, 36, 0.9)";
  ctx.fillRect(size * 0.69, 0, size * 0.045, size);
  ctx.fillRect(0, size * 0.69, size, size * 0.045);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// A round patch that fades out to its edge.
function buildFade() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const fade = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  fade.addColorStop(0, "#ffffff");
  fade.addColorStop(0.45, "#9a9a9a");
  fade.addColorStop(1, "#000000");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

// x, y, length and lean of each finger, then the thumb.
const FINGERS = [
  [-0.145, 0.2, 0.11, 0.2],
  [-0.05, 0.24, 0.14, 0.06],
  [0.05, 0.235, 0.13, -0.08],
  [0.145, 0.19, 0.1, -0.24],
  [-0.21, 0.03, 0.11, 0.85],
];

const SIDES = [-1, 1];

function Skin() {
  return <Clay color={SKIN} roughness={0.55} clearcoat={0.12} />;
}

// The shirt's cloth, with the check laid on it.
function Check({ map }: { map: THREE.Texture }) {
  return <meshStandardMaterial map={map} roughness={0.88} side={THREE.DoubleSide} />;
}

export function MiniVipin({ active }: { active: boolean }) {
  const age = useAge(active);
  const model = useMemo(buildModel, []);
  const fade = useMemo(buildFade, []);
  // The same check at the right size for each piece of the shirt.
  const checks = useMemo(
    () => ({
      body: buildCheck(17, 12),
      upper: buildCheck(5, 4),
      fore: buildCheck(4, 3),
      flat: buildCheck(4.6, 4.6),
      band: buildCheck(7, 2),
    }),
    []
  );
  useEffect(
    () => () => {
      fade.dispose();
      Object.values(checks).forEach((texture) => texture.dispose());
    },
    [fade, checks]
  );

  const head = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  const forearm = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);

  useFrame(() => {
    const t = age.current;
    const moving = !isFinished(t);
    const raised = easeOut(progress(t, 0.3, 0.85));
    const waving = moving ? raised * (1 - progress(t, 3.5, 4.1)) : 0;
    if (arm.current && forearm.current) {
      arm.current.rotation.z = 0.14 + raised * 0.8;
      forearm.current.rotation.z = raised * 1.95 + Math.sin(t * 9) * 0.26 * waving;
    }
    if (head.current) {
      head.current.rotation.z = 0.05 + (moving ? Math.sin(t * 2) * 0.035 : 0);
      head.current.rotation.y = -0.06 + (moving ? Math.sin(t * 0.9) * 0.08 : 0);
    }
    if (body.current) body.current.scale.y = 1 + (moving ? Math.sin(t * 1.8) * 0.005 : 0);
    if (eyes.current) {
      const blink = moving && t % 2.6 > 2.47 ? 0.08 : 1;
      eyes.current.scale.y += (blink - eyes.current.scale.y) * 0.55;
    }
  });

  const eyeFront = model.frontAt(EYE_X, EYE_Y);

  return (
    // Cropped at the waist by the bottom of the stage.
    <group scale={0.88} position={[0, -0.72, 0]} rotation={[0, 0.08, 0]}>
      <group ref={head}>
        <mesh castShadow receiveShadow geometry={model.head}>
          <meshPhysicalMaterial vertexColors roughness={0.55} clearcoat={0.12} clearcoatRoughness={0.35} />
        </mesh>
        <mesh geometry={model.hair.mass}>
          <meshStandardMaterial color="#151112" roughness={0.95} />
        </mesh>
        <mesh castShadow geometry={model.hair.locks}>
          <Clay color={HAIR} roughness={0.48} clearcoat={0.32} />
        </mesh>
        {SIDES.map((side) => (
          <mesh
            key={side}
            castShadow
            position={[side * 0.93, -0.14, -0.05]}
            rotation={[0, side * 0.35, side * -0.1]}
            scale={[0.36, 1, 0.72]}
          >
            <sphereGeometry args={[0.17, 28, 28]} />
            <Skin />
          </mesh>
        ))}

        {/* Small dark eyes under the line of the lid */}
        <group ref={eyes} position={[0, EYE_Y, 0]}>
          {SIDES.map((side) => (
            <group key={side} position={[side * EYE_X, 0, eyeFront - 0.012]} rotation={[0, side * 0.22, 0]}>
              <mesh scale={[0.086, 0.104, 0.04]}>
                <sphereGeometry args={[1, 32, 32]} />
                <Clay color="#2c1b13" roughness={0.22} clearcoat={0.9} />
              </mesh>
              <mesh position={[0.024, 0.034, 0.033]}>
                <sphereGeometry args={[0.019, 16, 16]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>
        {SIDES.map((side) => (
          <mesh key={side} geometry={model.lid} scale={[side, 1, 1]}>
            <meshStandardMaterial color="#2a1a15" roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
        ))}
        {SIDES.map((side) => (
          <mesh key={side} geometry={model.brow} scale={[side, 1, 1]}>
            <meshStandardMaterial color={HAIR} roughness={0.7} side={THREE.DoubleSide} />
          </mesh>
        ))}

        {/* A button nose */}
        <mesh position={[0, -0.3, model.frontAt(0, -0.3) - 0.012]} scale={[1.1, 0.85, 0.9]}>
          <sphereGeometry args={[0.055, 24, 24]} />
          <Skin />
        </mesh>

        {SIDES.map((side) => (
          <mesh key={side} geometry={model.blush} scale={[side, 1, 1]}>
            <meshStandardMaterial
              color="#ea7f68"
              alphaMap={fade}
              transparent
              opacity={0.42}
              roughness={0.7}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}

        <mesh geometry={model.lips}>
          <Clay color="#c98469" roughness={0.5} />
        </mesh>
        <mesh geometry={model.mouth}>
          <Clay color="#6d2b27" roughness={0.6} clearcoat={0} />
        </mesh>
        <mesh geometry={model.tongue}>
          <Clay color="#e2877d" roughness={0.45} />
        </mesh>
        <mesh geometry={model.teeth}>
          <Clay color="#fffaf2" roughness={0.22} clearcoat={0.8} />
        </mesh>

        {/* Black glasses */}
        {SIDES.map((side) => (
          <group
            key={side}
            position={[side * 0.345, EYE_Y, model.frameFront]}
            rotation={[0, side * 0.28, 0]}
            scale={[side, 1, 1]}
          >
            <mesh castShadow geometry={model.frame}>
              <Clay color={FRAME} roughness={0.18} clearcoat={1} />
            </mesh>
            <mesh geometry={model.lens}>
              <meshPhysicalMaterial
                color="#ffffff"
                transparent
                opacity={0.07}
                roughness={0.04}
                clearcoat={1}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
        <mesh position={[0, EYE_Y + 0.07, model.frameFront + 0.028]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.019, 0.13, 8, 16]} />
          <Clay color={FRAME} roughness={0.18} clearcoat={1} />
        </mesh>
        {SIDES.map((side) => (
          <mesh key={side} geometry={model.temple} scale={[side, 1, 1]}>
            <Clay color={FRAME} roughness={0.18} clearcoat={1} />
          </mesh>
        ))}
      </group>

      <group ref={body}>
        <mesh receiveShadow geometry={model.neck} position={[0, -0.72, -0.08]}>
          <Skin />
        </mesh>

        {/* A white T-shirt */}
        <mesh receiveShadow geometry={model.tee}>
          <Clay color={TEE} roughness={0.92} clearcoat={0} />
        </mesh>
        <mesh receiveShadow position={[0, -0.99, -0.03]} rotation={[Math.PI / 2 + 0.25, 0, 0]}>
          <torusGeometry args={[0.285, 0.036, 16, 64]} />
          <Clay color={TEE} roughness={0.92} clearcoat={0} />
        </mesh>

        {/* A check shirt, worn open over it */}
        <mesh castShadow receiveShadow geometry={model.shirt}>
          <Check map={checks.body} />
        </mesh>
        {/* The collar's band, around the back of the neck */}
        <group position={[0, -1.01, -0.02]} rotation={[0, -0.7, 0]} scale={[1, 1, 0.92]}>
          <mesh castShadow rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.335, 0.066, 14, 48, 4.54]} />
            <Check map={checks.band} />
          </mesh>
        </group>
        {SIDES.map((side) => (
          <group key={side} scale={[side, 1, 1]}>
            <mesh castShadow receiveShadow geometry={model.collar}>
              <Check map={checks.flat} />
            </mesh>
            <mesh receiveShadow geometry={model.placket}>
              <Check map={checks.flat} />
            </mesh>
          </group>
        ))}
        {[-1.42, -1.7, -1.98].map((y) => (
          <mesh
            key={y}
            position={[-openingAt(y) - 0.03, y, model.shirtFront(openingAt(y) + 0.03, y) + 0.032]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.027, 0.027, 0.02, 24]} />
            <Clay color="#2b2a33" roughness={0.35} clearcoat={0.6} />
          </mesh>
        ))}

        {/* One arm relaxed, one raised to wave */}
        {SIDES.map((side) => (
          <group
            key={side}
            ref={side > 0 ? arm : undefined}
            position={[side * 0.66, -1.25, 0]}
            rotation={[0, 0, side * 0.14]}
          >
            <mesh castShadow geometry={model.upperSleeve}>
              <Check map={checks.upper} />
            </mesh>
            <group ref={side > 0 ? forearm : undefined} position={[0, -0.5, 0]} rotation={[0, 0, side * -0.2]}>
              <mesh castShadow geometry={model.foreSleeve}>
                <Check map={checks.fore} />
              </mesh>
              {/* The T-shirt's sleeve shows at the wrist */}
              <mesh geometry={model.cuff}>
                <Clay color={TEE} roughness={0.92} clearcoat={0} />
              </mesh>
              <group position={[0, -0.64, 0]} rotation={[0, 0, Math.PI]} scale={0.86}>
                <mesh castShadow scale={[1, 1.08, 0.5]}>
                  <sphereGeometry args={[0.205, 32, 32]} />
                  <Skin />
                </mesh>
                {FINGERS.map(([x, y, length, lean]) => (
                  <mesh key={lean} castShadow position={[x, y, 0]} rotation={[0, 0, lean]}>
                    <capsuleGeometry args={[0.056, length, 10, 18]} />
                    <Skin />
                  </mesh>
                ))}
              </group>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
