"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Clay, MARIGOLD, easeOut, isFinished, progress, useAge } from "./kit";
import { sculpt, seeded, strand, type Section } from "./sculpt";

const SKIN = "#e8b591";
const HAIR = "#1d1819";
const FRAME = "#151417";
const JACKET = "#1f2947";
const KNIT = "#f7f0e3";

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

// A small body under it: the jacket, neck to hem, narrower than the face.
const JACKET_BODY: Section[] = [
  [-0.96, 0.3, 0.25, 0.3, 2],
  [-1.03, 0.46, 0.29, 0.33, 2.1],
  [-1.12, 0.6, 0.34, 0.36, 2.2],
  [-1.26, 0.68, 0.39, 0.39, 2.3],
  [-1.55, 0.72, 0.44, 0.42, 2.4],
  [-2, 0.72, 0.46, 0.43, 2.4],
  [-2.6, 0.74, 0.46, 0.43, 2.4],
  [-3.6, 0.76, 0.46, 0.43, 2.4],
];

// The knit under it: as deep as the jacket, but narrow, since only its middle shows.
const KNIT_BODY = JACKET_BODY.map(
  ([y, width, front, back, square]): Section => [
    y,
    Math.min(width * 0.8 - 0.02, 0.2 - (y + 0.96) * 0.9),
    front - 0.035,
    back - 0.035,
    square,
  ]
);

const EYE_X = 0.36;
const EYE_Y = -0.1;

const CROWN = v(0.1, 1, -0.2).normalize();

// Rings of curls around the crown: how far down each ring sits, and how many curls it holds.
const CURL_RINGS: [polar: number, count: number][] = [
  [0, 1],
  [0.36, 6],
  [0.72, 11],
  [1.08, 15],
  [1.4, 17],
  [1.72, 17],
];

// A full mop of curls. Each curl is one thick lock wound into a coil over a soft ball.
function buildHair() {
  const random = seeded(11);
  const parts: THREE.BufferGeometry[] = [];
  const side = new THREE.Vector3();

  // A direction on the head, by its angle from the crown and its turn around it.
  const aim = (polar: number, turn: number) => {
    side.set(Math.cos(turn), 0, Math.sin(turn));
    side.addScaledVector(CROWN, -side.dot(CROWN)).normalize();
    return CROWN.clone().multiplyScalar(Math.cos(polar)).addScaledVector(side, Math.sin(polar));
  };
  const onScalp = (direction: THREE.Vector3, lift: number) =>
    v(direction.x * (0.9 + lift), direction.y * (1.04 + lift) + 0.02, direction.z * (0.93 + lift) - 0.03);

  const curl = (polar: number, turn: number, size: number, lift: number) => {
    const outward = aim(polar, turn);
    const centre = onScalp(outward, lift);
    const ball = new THREE.SphereGeometry(size * 0.8, 20, 14);
    ball.deleteAttribute("uv");
    ball.translate(centre.x, centre.y, centre.z);
    parts.push(ball);

    // The coil faces outward, tipped a little so no two curls sit alike.
    const normal = outward
      .clone()
      .add(v(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(0.7))
      .normalize();
    const across = new THREE.Vector3().crossVectors(normal, Math.abs(normal.y) > 0.9 ? v(1, 0, 0) : v(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(normal, across);
    const coils = 1.5 + random() * 0.45;
    const phase = random() * Math.PI * 2;
    const hand = random() < 0.5 ? -1 : 1;
    const dome = size * 0.86;
    const samples = 34;
    const points = Array.from({ length: samples + 1 }, (_, k) => {
      const t = k / samples;
      const reach = dome * (0.12 + 0.84 * t);
      const angle = phase + hand * t * coils * Math.PI * 2;
      return centre
        .clone()
        .addScaledVector(normal, Math.sqrt(dome * dome - reach * reach))
        .addScaledVector(across, Math.cos(angle) * reach)
        .addScaledVector(up, Math.sin(angle) * reach);
    });
    const thick = size * 0.215;
    parts.push(
      strand(points, (t) => thick * Math.pow(Math.sin(Math.PI * (0.16 + t * 0.76)), 0.5), { steps: 80, sides: 12 })
    );
  };

  for (const [ring, count] of CURL_RINGS) {
    const offset = random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const turn = offset + ((i + (random() - 0.5) * 0.3) / count) * Math.PI * 2;
      // How far down the curls sit: over the ears at the sides, the nape behind.
      const z = Math.sin(turn);
      if (ring > (z > 0.35 ? 1.1 : z > -0.6 ? 1.42 : 1.74)) continue;
      const top = THREE.MathUtils.smoothstep(aim(ring, turn).y, 0.1, 0.9);
      // Bigger curls on top.
      curl(ring + (random() - 0.5) * 0.06, turn, (0.25 + random() * 0.05) * (0.94 + 0.16 * top), 0.03 + 0.09 * top);
    }
  }
  // A small curl in front of each ear.
  for (const turn of [0.22, Math.PI - 0.22]) curl(1.52, turn, 0.17, 0.01);
  // A fringe of smaller curls that falls over the forehead.
  for (let i = 0; i < 5; i++) {
    const turn = Math.PI / 2 + (i - 2) * 0.33 + (random() - 0.5) * 0.08;
    curl(1.3 + (random() - 0.5) * 0.08 - Math.abs(i - 2) * 0.03, turn, 0.18 + random() * 0.035, 0.07);
  }
  return mergeGeometries(parts);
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

// The outline of one lens: round, a little flatter along the brow.
const LENS: [number, number][] = [
  [-0.25, 0.05],
  [-0.19, 0.18],
  [0, 0.222],
  [0.19, 0.19],
  [0.262, 0.06],
  [0.25, -0.08],
  [0.17, -0.19],
  [0, -0.225],
  [-0.16, -0.19],
  [-0.24, -0.08],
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

// Where the jacket closes, and how far its opening spreads at each height above that.
const CLOSURE = -1.78;
const openingAt = (y: number) => 0.24 * THREE.MathUtils.clamp((y - CLOSURE) / (-0.98 - CLOSURE), 0, 1);

// Cuts the V at the front of the jacket. The lapels cover the cut edge.
function openFront(geometry: THREE.BufferGeometry) {
  const position = geometry.getAttribute("position");
  const index = geometry.getIndex()!;
  const kept: number[] = [];
  for (let i = 0; i < index.count; i += 3) {
    const corners = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    const x = corners.reduce((sum, corner) => sum + position.getX(corner), 0) / 3;
    const y = corners.reduce((sum, corner) => sum + position.getY(corner), 0) / 3;
    const z = corners.reduce((sum, corner) => sum + position.getZ(corner), 0) / 3;
    const gap = openingAt(y) + 0.05 * THREE.MathUtils.smoothstep(y, CLOSURE, CLOSURE + 0.2);
    // Above the lapels the whole front is open, up to the collar.
    if (z > 0 && y > CLOSURE && (y > -1.06 || Math.abs(x) < gap)) continue;
    kept.push(...corners);
  }
  geometry.setIndex(kept);
  return geometry;
}

// The right lapel and its half of the collar, with a notch between them. The left is its mirror.
// Every edge bows a little, so each has enough points to follow the chest.
function buildLapel(surface: Surface) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.01, CLOSURE);
  shape.quadraticCurveTo(0.17, -1.6, 0.35, -1.39);
  shape.quadraticCurveTo(0.315, -1.355, 0.275, -1.325);
  shape.quadraticCurveTo(0.33, -1.295, 0.385, -1.25);
  shape.quadraticCurveTo(0.4, -1.13, 0.33, -1.06);
  shape.quadraticCurveTo(0.29, -1.04, 0.25, -1.03);
  shape.quadraticCurveTo(0.13, -1.4, -0.01, CLOSURE);
  return pressed(shape, surface, 0.032, 0, { ...SOFT_EDGE, bevelSize: 0.016, bevelThickness: 0.016 });
}

// A pocket square in a flat fold, and the pocket's edge under it.
function buildPocketSquare(surface: Surface) {
  const shape = new THREE.Shape();
  shape.moveTo(0.412, -1.565);
  shape.lineTo(0.416, -1.512);
  shape.lineTo(0.556, -1.497);
  shape.lineTo(0.56, -1.565);
  return pressed(shape, surface, 0.016, 0.004);
}

function buildPocket(surface: Surface) {
  const shape = new THREE.Shape();
  shape.moveTo(0.395, -1.59);
  shape.quadraticCurveTo(0.485, -1.592, 0.575, -1.59);
  shape.lineTo(0.575, -1.565);
  shape.quadraticCurveTo(0.485, -1.563, 0.395, -1.565);
  return pressed(shape, surface, 0.01, 0.002);
}

// The jacket's collar, rolled around the back of the neck from one lapel to the other.
function buildCollarRoll() {
  const points = Array.from({ length: 13 }, (_, i) => {
    const angle = THREE.MathUtils.degToRad(40 - (i * 260) / 12);
    return v(Math.cos(angle) * 0.34, -1.02 + 0.04 * Math.max(0, -Math.sin(angle)), Math.sin(angle) * 0.31 - 0.02);
  });
  return strand(points, (t) => 0.07 * Math.pow(Math.sin(Math.PI * (0.2 + t * 0.6)), 0.3), { steps: 60, sides: 12 });
}

// A round form turned from its outline, which runs from bottom to top.
const turned = (points: [number, number][]) =>
  new THREE.LatheGeometry(new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(72), 48);

function buildModel() {
  const head = sculpt(HEAD, { closed: true });
  const knit = sculpt(KNIT_BODY);
  const jacket = sculpt(JACKET_BODY);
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

  return {
    frontAt: head.frontAt,
    jacketFront: jacket.frontAt,
    frameFront,
    head: paintScalp(head.geometry),
    knit: knit.geometry,
    jacket: openFront(jacket.geometry),
    hair: buildHair(),
    brow,
    frame: buildFrame(),
    lens: buildLens(),
    // The arm of the glasses, from the frame back over the ear.
    temple: strand(
      [v(0.6, EYE_Y + 0.05, frameFront - 0.075), v(0.85, EYE_Y + 0.05, 0.42), v(0.91, EYE_Y + 0.02, 0)],
      () => 0.019
    ),
    blush: buildBlush(head.frontAt),
    lips: pressed(smileShape(0.158, -0.462, 0.02, 0.137), head.frontAt, 0.008, -0.002),
    mouth: pressed(smileShape(0.142, -0.47, 0.02, 0.118), head.frontAt, 0.01, 0.002),
    teeth: pressed(smileShape(0.13, -0.476, 0.02, 0.048), head.frontAt, 0.012, 0.007),
    tongue: pressed(tongue, head.frontAt, 0.008, 0.005),
    lapel: buildLapel(jacket.frontAt),
    collarRoll: buildCollarRoll(),
    pocket: buildPocket(jacket.frontAt),
    pocketSquare: buildPocketSquare(jacket.frontAt),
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

// The knit's fine ribs, running down the chest.
function buildRib(repeat: number) {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const shade = ctx.createLinearGradient(0, 0, size, 0);
  shade.addColorStop(0, "#e6dbc8");
  shade.addColorStop(0.5, "#fdf8ee");
  shade.addColorStop(1, "#e6dbc8");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, 1);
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

// Brushed wool: matte, with a soft light along its edges.
function Wool({ color = JACKET }: { color?: string }) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.86}
      sheen={0.4}
      sheenRoughness={0.45}
      sheenColor="#7c89bf"
      side={THREE.DoubleSide}
    />
  );
}

export function MiniVipin({ active }: { active: boolean }) {
  const age = useAge(active);
  const model = useMemo(buildModel, []);
  const rib = useMemo(() => buildRib(60), []);
  const fade = useMemo(buildFade, []);
  useEffect(
    () => () => {
      rib.dispose();
      fade.dispose();
    },
    [rib, fade]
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
    // Cropped below the jacket's button by the bottom of the stage.
    <group scale={0.88} position={[0, -0.72, 0]} rotation={[0, 0.08, 0]}>
      <group ref={head}>
        <mesh castShadow receiveShadow geometry={model.head}>
          <meshPhysicalMaterial vertexColors roughness={0.55} clearcoat={0.12} clearcoatRoughness={0.35} />
        </mesh>
        <mesh castShadow geometry={model.hair}>
          <Clay color={HAIR} roughness={0.5} clearcoat={0.3} />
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

        {/* Big dark eyes, each with two points of light */}
        <group ref={eyes} position={[0, EYE_Y, 0]}>
          {SIDES.map((side) => (
            <group key={side} position={[side * EYE_X, 0, eyeFront - 0.014]} rotation={[0, side * 0.24, 0]}>
              <mesh scale={[0.112, 0.15, 0.048]}>
                <sphereGeometry args={[1, 32, 32]} />
                <Clay color="#2a1912" roughness={0.18} clearcoat={1} />
              </mesh>
              <mesh position={[0.032, 0.058, 0.038]}>
                <sphereGeometry args={[0.032, 16, 16]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[-0.034, -0.05, 0.038]}>
                <sphereGeometry args={[0.015, 12, 12]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>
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

        {/* Round black glasses */}
        {SIDES.map((side) => (
          <group
            key={side}
            position={[side * 0.355, EYE_Y, model.frameFront]}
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
          <capsuleGeometry args={[0.019, 0.16, 8, 16]} />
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

        {/* A fine cream knit with a crew neck */}
        <mesh receiveShadow geometry={model.knit}>
          <meshStandardMaterial map={rib} bumpMap={rib} bumpScale={0.6} roughness={0.9} />
        </mesh>
        <mesh receiveShadow position={[0, -0.99, -0.03]} rotation={[Math.PI / 2 + 0.25, 0, 0]}>
          <torusGeometry args={[0.285, 0.038, 16, 64]} />
          <Clay color={KNIT} roughness={0.9} clearcoat={0} />
        </mesh>

        {/* A navy jacket, open over the knit, with a marigold pocket square */}
        <mesh castShadow receiveShadow geometry={model.jacket}>
          <Wool />
        </mesh>
        <mesh castShadow geometry={model.collarRoll}>
          <Wool />
        </mesh>
        {SIDES.map((side) => (
          <mesh key={side} castShadow receiveShadow geometry={model.lapel} scale={[side, 1, 1]}>
            <Wool />
          </mesh>
        ))}
        <mesh geometry={model.pocket}>
          <Wool color="#161d33" />
        </mesh>
        <mesh castShadow geometry={model.pocketSquare}>
          <Clay color={MARIGOLD} roughness={0.7} clearcoat={0} />
        </mesh>
        <mesh
          position={[0, CLOSURE - 0.05, model.jacketFront(0, CLOSURE - 0.05) + 0.024]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.045, 0.045, 0.026, 28]} />
          <Clay color="#12172a" roughness={0.3} clearcoat={0.8} />
        </mesh>

        {/* One arm relaxed, one raised to wave */}
        {SIDES.map((side) => (
          <group
            key={side}
            ref={side > 0 ? arm : undefined}
            position={[side * 0.66, -1.25, 0]}
            rotation={[0, 0, side * 0.14]}
          >
            <mesh castShadow geometry={model.upperSleeve}>
              <Wool />
            </mesh>
            <group ref={side > 0 ? forearm : undefined} position={[0, -0.5, 0]} rotation={[0, 0, side * -0.2]}>
              <mesh castShadow geometry={model.foreSleeve}>
                <Wool />
              </mesh>
              <mesh geometry={model.cuff}>
                <Clay color={KNIT} roughness={0.9} clearcoat={0} />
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
