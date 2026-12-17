"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Clay, easeOut, isFinished, progress, useAge } from "./kit";
import { sculpt, seeded, strand, type Section } from "./sculpt";

const SKIN = "#e8b591";
const HAIR = "#1c1819";
const LIP = "#bd7a62";
const SLATE = "#2c3347";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// Head, crown to chin: high cheekbones, a defined jaw corner and a square chin.
const HEAD: Section[] = [
  [1.04, 0.76, 0.78, 0.88, 2.1],
  [0.84, 0.79, 0.8, 0.9, 2.1],
  [0.5, 0.83, 0.83, 0.93, 2.2],
  [0.18, 0.85, 0.84, 0.9, 2.4],
  [-0.15, 0.83, 0.83, 0.78, 2.5],
  [-0.42, 0.785, 0.83, 0.6, 2.8],
  [-0.64, 0.735, 0.85, 0.5, 3.1],
  [-0.84, 0.64, 0.91, 0.4, 3],
  [-1.0, 0.53, 0.98, 0.34, 2.6],
  [-1.08, 0.48, 1, 0.3, 2.4],
];

// Shirt, neck to waist: broad shoulders tapering to a lean waist.
const TORSO: Section[] = [
  [-1.3, 0.42, 0.32, 0.38, 2],
  [-1.42, 0.68, 0.37, 0.44, 2.1],
  [-1.54, 1.0, 0.44, 0.5, 2.4],
  [-1.7, 1.24, 0.53, 0.54, 2.7],
  [-2.0, 1.27, 0.64, 0.57, 2.8],
  [-2.4, 1.14, 0.62, 0.54, 2.7],
  [-2.9, 0.95, 0.54, 0.5, 2.6],
  [-3.4, 0.86, 0.5, 0.48, 2.5],
  [-4.1, 0.86, 0.5, 0.48, 2.5],
];

const CROWN = v(0.12, 1, -0.18).normalize();

// Rings of locks around the crown: how far down they start, how many, and how long.
const HAIR_RINGS: [angle: number, count: number, length: number][] = [
  [0.1, 7, 0.62],
  [0.36, 13, 0.6],
  [0.62, 19, 0.56],
  [0.88, 24, 0.5],
  [1.14, 24, 0.42],
  [1.42, 20, 0.36],
];

// Wavy locks that fall away from the crown: longer over the forehead, short above the ears.
function buildHair() {
  const random = seeded(20);
  const locks: THREE.BufferGeometry[] = [];
  const side = new THREE.Vector3();
  const around = new THREE.Vector3();

  const onScalp = (direction: THREE.Vector3, lift: number) =>
    v(direction.x * (0.84 + lift), direction.y * (1.03 + lift) + 0.02, direction.z * (0.9 + lift) - 0.03);

  for (const [angle, count, length] of HAIR_RINGS) {
    for (let i = 0; i < count; i++) {
      const turn = ((i + random() * 0.7) / count) * Math.PI * 2;
      side.set(Math.cos(turn), 0, Math.sin(turn));
      side.addScaledVector(CROWN, -side.dot(CROWN)).normalize();
      around.crossVectors(CROWN, side).normalize();
      // How far the hair may reach: a soft fringe in front, above the ears at the sides.
      const reach = side.z > 0.45 ? 1.2 + random() * 0.13 : side.z > -0.3 ? 1.52 : 2.05;
      if (angle > reach - 0.22) continue;

      const wave = 0.1 + random() * 0.06;
      const phase = random() * Math.PI * 2;
      const volume = 0.06 + random() * 0.05;
      const points = Array.from({ length: 7 }, (_, step) => {
        const t = step / 6;
        const polar = Math.min(reach, angle + t * length * (0.85 + random() * 0.1));
        const direction = CROWN.clone()
          .multiplyScalar(Math.cos(polar))
          .addScaledVector(side, Math.sin(polar))
          .addScaledVector(around, Math.sin(phase + t * 5.2) * wave)
          .normalize();
        // Full on top and over the forehead, close at the sides.
        const top = THREE.MathUtils.smoothstep(direction.y, 0.25, 0.85);
        return onScalp(direction, volume * (0.35 + top) + top * 0.15 + Math.sin(t * Math.PI) * (0.02 + top * 0.07));
      });
      const thick = 0.096 + random() * 0.032;
      locks.push(
        strand(points, (t) => thick * Math.pow(Math.sin(Math.PI * Math.min(0.96, 0.12 + t * 0.86)), 0.62), {
          steps: 22,
          sides: 10,
        })
      );
    }
  }
  return mergeGeometries(locks);
}

// Paints the scalp in the hair's colour, so no skin shows between the locks.
function paintScalp(geometry: THREE.BufferGeometry) {
  const position = geometry.getAttribute("position");
  const skin = new THREE.Color(SKIN);
  const hair = new THREE.Color(HAIR);
  const colors: number[] = [];
  for (let i = 0; i < position.count; i++) {
    const z = position.getZ(i);
    const hairline = z > 0.4 ? 0.64 : z > -0.1 ? 0.3 : -0.4;
    const color = position.getY(i) > hairline ? hair : skin;
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

// The strip of cloth that holds the buttons.
function buildPlacket(frontAt: (x: number, y: number) => number) {
  const geometry = new THREE.PlaneGeometry(0.2, 2.4, 6, 60);
  geometry.translate(0, -2.7, 0);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    position.setZ(i, frontAt(position.getX(i), position.getY(i)) + 0.014);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// The soft square outline of one lens, a little wider at the top.
const LENS: [number, number][] = [
  [-0.27, 0.13],
  [-0.2, 0.205],
  [0, 0.222],
  [0.22, 0.205],
  [0.302, 0.13],
  [0.285, -0.06],
  [0.205, -0.2],
  [0.02, -0.235],
  [-0.165, -0.2],
  [-0.252, -0.06],
];

// Frames that fade from dark slate on top to clear below.
function buildFrame() {
  const geometry = strand(
    LENS.map(([x, y]) => v(x, y, 0)),
    () => 0.03,
    { steps: 90, sides: 14, loop: true }
  );
  const position = geometry.getAttribute("position");
  const top = new THREE.Color(SLATE);
  const bottom = new THREE.Color("#c9d6e6");
  const colors: number[] = [];
  const color = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    color.copy(bottom).lerp(top, THREE.MathUtils.smoothstep(position.getY(i), -0.17, 0.1));
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

function buildLens() {
  const outline = new THREE.CatmullRomCurve3(
    LENS.map(([x, y]) => v(x * 0.96, y * 0.96, 0)),
    true
  ).getPoints(60);
  return new THREE.ShapeGeometry(new THREE.Shape(outline.map((p) => new THREE.Vector2(p.x, p.y))));
}

const SOFT_EDGE = { bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4, curveSegments: 40 };

// An open smile: corners at the top, a shallow upper line and a full lower curve.
function smileShape(width: number, top: number, drop: number, depth: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-width, top);
  shape.quadraticCurveTo(0, top - drop, width, top);
  shape.bezierCurveTo(width * 0.74, top - depth * 0.95, width * 0.36, top - depth, 0, top - depth);
  shape.bezierCurveTo(-width * 0.36, top - depth, -width * 0.74, top - depth * 0.95, -width, top);
  return shape;
}

// Presses a flat shape onto the curve of the face.
function onFace(shape: THREE.Shape, frontAt: (x: number, y: number) => number, depth: number, lift: number) {
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, ...SOFT_EDGE });
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    position.setZ(i, position.getZ(i) + frontAt(position.getX(i), position.getY(i)) + lift);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// The right half of an open collar, wrapped back around the neck. The left is its mirror.
function buildCollar() {
  const flap = new THREE.Shape();
  flap.moveTo(0.03, 0.02);
  flap.quadraticCurveTo(0.26, 0.2, 0.47, 0.24);
  flap.lineTo(0.56, 0.02);
  flap.quadraticCurveTo(0.44, -0.16, 0.36, -0.28);
  flap.quadraticCurveTo(0.16, -0.16, 0.03, 0.02);
  const geometry = new THREE.ExtrudeGeometry(flap, { ...SOFT_EDGE, depth: 0.03, bevelSize: 0.022, bevelThickness: 0.022 });
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    position.setZ(i, position.getZ(i) - x * x * 0.85);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// A round form turned from its outline, which runs from bottom to top.
const turned = (points: [number, number][]) =>
  new THREE.LatheGeometry(new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(72), 48);

function buildModel() {
  const head = sculpt(HEAD, { closed: true });
  const torso = sculpt(TORSO, {
    bumps: [-1, 1].map((side) => ({ x: side * 0.5, y: -2.0, size: 0.4, push: 0.19 })),
  });
  const brow = strand(
    [
      [0.14, 0.365],
      [0.28, 0.4],
      [0.43, 0.39],
      [0.59, 0.315],
    ].map(([x, y]) => v(x, y, head.frontAt(x, y) + 0.012)),
    (t) => 0.047 * Math.pow(Math.sin(Math.PI * (0.16 + t * 0.78)), 0.55)
  );

  return {
    frontAt: head.frontAt,
    torsoFront: torso.frontAt,
    head: paintScalp(head.geometry),
    torso: torso.geometry,
    hair: buildHair(),
    brow,
    frame: buildFrame(),
    lens: buildLens(),
    lips: onFace(smileShape(0.325, -0.425, 0.05, 0.235), head.frontAt, 0.01, -0.002),
    teeth: onFace(smileShape(0.3, -0.437, 0.05, 0.19), head.frontAt, 0.014, 0.01),
    collar: buildCollar(),
    placket: buildPlacket(torso.frontAt),
    neck: turned([
      [0.48, -0.72],
      [0.43, -0.5],
      [0.42, -0.25],
      [0.42, 0.1],
    ]),
    // Limbs hang from their own joint, at y = 0.
    upperArm: turned([
      [0, -1.235],
      [0.12, -1.2],
      [0.205, -1.11],
      [0.235, -1.0],
      [0.285, -0.8],
      [0.345, -0.55],
      [0.32, -0.28],
      [0.31, 0],
      [0.2, 0.24],
      [0, 0.3],
    ]),
    forearm: turned([
      [0, -1.12],
      [0.145, -1.02],
      [0.175, -0.86],
      [0.25, -0.54],
      [0.285, -0.24],
      [0.235, 0],
      [0.205, 0.11],
      [0.12, 0.2],
      [0, 0.235],
    ]),
    sleeve: turned([
      [0.33, -0.45],
      [0.35, -0.575],
      [0.385, -0.59],
      [0.395, -0.56],
      [0.385, -0.34],
      [0.38, -0.06],
      [0.335, 0.14],
      [0.2, 0.265],
      [0, 0.3],
    ]),
  };
}

// The shirt's openwork knit: rows of small slanted marks.
function buildKnit(repeatX: number, repeatY: number) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fffdf8";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "#ddd2c2";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (const [x, y, lean] of [
    [32, 32, 1],
    [96, 32, -1],
    [32, 96, -1],
    [96, 96, 1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 11 * lean);
    ctx.lineTo(x + 8, y + 11 * lean);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// x, y, length and lean of each finger, then the thumb.
const FINGERS = [
  [-0.145, 0.23, 0.17, 0.2],
  [-0.05, 0.275, 0.21, 0.06],
  [0.05, 0.27, 0.2, -0.08],
  [0.145, 0.215, 0.15, -0.24],
  [-0.22, 0.03, 0.15, 0.85],
];

const SIDES = [-1, 1];

function Skin() {
  return <Clay color={SKIN} roughness={0.55} clearcoat={0.12} />;
}

export function MiniVipin({ active }: { active: boolean }) {
  const age = useAge(active);
  const model = useMemo(buildModel, []);
  const knit = useMemo(() => buildKnit(34, 15), []);
  const sleeveKnit = useMemo(() => buildKnit(12, 7), []);
  useEffect(
    () => () => {
      knit.dispose();
      sleeveKnit.dispose();
    },
    [knit, sleeveKnit]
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
      arm.current.rotation.z = 0.16 + raised * 0.8;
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

  const eyeFront = model.frontAt(0.33, 0.03);

  return (
    // Cropped at the waist by the bottom of the stage.
    <group scale={0.78} position={[0, -0.2, 0]} rotation={[0, 0.08, 0]}>
      <group ref={head} position={[0, 0.06, 0.02]}>
        <mesh castShadow receiveShadow geometry={model.head}>
          <meshPhysicalMaterial vertexColors roughness={0.55} clearcoat={0.12} clearcoatRoughness={0.35} />
        </mesh>
        <mesh castShadow geometry={model.hair}>
          <Clay color={HAIR} roughness={0.62} clearcoat={0.16} />
        </mesh>
        {/* Short hair around the ears */}
        {SIDES.map((side) => (
          <mesh key={side} position={[side * 0.72, 0.22, -0.2]} scale={[0.15, 0.34, 0.44]}>
            <sphereGeometry args={[1, 28, 28]} />
            <meshStandardMaterial color={HAIR} roughness={0.85} />
          </mesh>
        ))}
        {SIDES.map((side) => (
          <mesh
            key={side}
            castShadow
            position={[side * 0.86, -0.05, -0.08]}
            rotation={[0, side * 0.35, side * -0.1]}
            scale={[0.36, 1, 0.72]}
          >
            <sphereGeometry args={[0.2, 28, 28]} />
            <Skin />
          </mesh>
        ))}

        <group ref={eyes} position={[0, 0.03, 0]}>
          {SIDES.map((side) => (
            <group key={side} position={[side * 0.33, 0, eyeFront - 0.05]} rotation={[0, side * 0.06, 0]}>
              <mesh scale={[1.12, 0.86, 0.6]}>
                <sphereGeometry args={[0.135, 32, 32]} />
                <Clay color="#fffdf9" roughness={0.25} clearcoat={0.8} />
              </mesh>
              <mesh position={[side * -0.012, 0.004, 0.062]} scale={[1, 1, 0.42]}>
                <sphereGeometry args={[0.092, 32, 32]} />
                <Clay color="#3b2218" roughness={0.2} clearcoat={1} />
              </mesh>
              <mesh position={[side * -0.012, 0.004, 0.084]} scale={[1, 1, 0.4]}>
                <sphereGeometry args={[0.05, 24, 24]} />
                <meshBasicMaterial color="#120b08" />
              </mesh>
              <mesh position={[0.026, 0.036, 0.1]}>
                <sphereGeometry args={[0.018, 16, 16]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              {/* Upper lid, for a smile in the eyes */}
              <mesh position={[0, 0.012, -0.004]} rotation={[-0.42, 0, 0]} scale={[1.2, 0.98, 0.74]}>
                <sphereGeometry args={[0.135, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.36]} />
                <Skin />
              </mesh>
            </group>
          ))}
        </group>
        {SIDES.map((side) => (
          <mesh key={side} geometry={model.brow} scale={[side, 1, 1]}>
            <meshStandardMaterial color={HAIR} roughness={0.7} side={THREE.DoubleSide} />
          </mesh>
        ))}

        {/* Nose: bridge, tip and wings */}
        <mesh position={[0, -0.05, 0.86]} rotation={[-0.26, 0, 0]} scale={[0.36, 1.05, 0.56]}>
          <sphereGeometry args={[0.2, 28, 28]} />
          <Skin />
        </mesh>
        <mesh position={[0, -0.19, 0.95]} scale={[1, 0.86, 0.95]}>
          <sphereGeometry args={[0.112, 28, 28]} />
          <Skin />
        </mesh>
        {SIDES.map((side) => (
          <mesh key={side} position={[side * 0.092, -0.215, 0.885]} scale={[1, 0.84, 1]}>
            <sphereGeometry args={[0.066, 24, 24]} />
            <Skin />
          </mesh>
        ))}

        <mesh geometry={model.lips}>
          <Clay color={LIP} roughness={0.45} />
        </mesh>
        <mesh geometry={model.teeth}>
          <Clay color="#fffaf2" roughness={0.22} clearcoat={0.8} />
        </mesh>

        {/* Soft square glasses, dark on top and clear below */}
        {SIDES.map((side) => (
          <group
            key={side}
            position={[side * 0.335, 0.03, eyeFront + 0.1]}
            rotation={[0, side * 0.17, 0]}
            scale={[side, 1, 1]}
          >
            <mesh castShadow geometry={model.frame}>
              <meshPhysicalMaterial vertexColors roughness={0.16} clearcoat={1} side={THREE.DoubleSide} />
            </mesh>
            <mesh geometry={model.lens}>
              <meshPhysicalMaterial
                color="#ffffff"
                transparent
                opacity={0.08}
                roughness={0.04}
                clearcoat={1}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.115, eyeFront + 0.115]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.026, 0.09, 8, 16]} />
          <Clay color={SLATE} roughness={0.16} clearcoat={1} />
        </mesh>
        {SIDES.map((side) => (
          <mesh key={side} position={[side * 0.79, 0.13, 0.42]} rotation={[Math.PI / 2, 0, side * 0.28]}>
            <capsuleGeometry args={[0.026, 0.82, 8, 16]} />
            <Clay color={SLATE} roughness={0.16} clearcoat={1} />
          </mesh>
        ))}
      </group>

      <group ref={body} position={[0, 0.09, 0]}>
        <mesh castShadow receiveShadow geometry={model.neck} position={[0, -0.75, -0.14]}>
          <Skin />
        </mesh>
        <mesh castShadow receiveShadow geometry={model.torso}>
          <meshStandardMaterial map={knit} bumpMap={knit} bumpScale={0.8} roughness={0.85} />
        </mesh>
        <mesh receiveShadow geometry={model.placket}>
          <meshStandardMaterial color="#fffaf0" roughness={0.75} />
        </mesh>
        {SIDES.map((side) => (
          <mesh
            key={side}
            castShadow
            geometry={model.collar}
            position={[0, -1.42, 0.5]}
            rotation={[-0.5, 0, 0]}
            scale={[side, 1, 1]}
          >
            <meshStandardMaterial color="#fffdf8" roughness={0.8} side={THREE.DoubleSide} />
          </mesh>
        ))}
        {[-1.84, -2.3, -2.76].map((y) => (
          <mesh key={y} position={[0, y, model.torsoFront(0, y) + 0.026]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.03, 24]} />
            <Clay color="#e9dfcf" roughness={0.3} clearcoat={0.8} />
          </mesh>
        ))}

        {/* One arm relaxed, one raised to wave */}
        {SIDES.map((side) => (
          <group
            key={side}
            ref={side > 0 ? arm : undefined}
            position={[side * 1.14, -1.8, 0]}
            rotation={[0, 0, side * 0.16]}
          >
            <mesh castShadow geometry={model.sleeve} scale={[1, 1, 0.94]}>
              <meshStandardMaterial map={sleeveKnit} roughness={0.85} side={THREE.DoubleSide} />
            </mesh>
            <mesh castShadow geometry={model.upperArm} position={[0, -0.04, 0]}>
              <Skin />
            </mesh>
            <group ref={side > 0 ? forearm : undefined} position={[0, -1.04, 0]} rotation={[0, 0, side * -0.1]}>
              <mesh castShadow geometry={model.forearm}>
                <Skin />
              </mesh>
              <group position={[0, -1.26, 0]} rotation={[0, 0, Math.PI]}>
                <mesh castShadow scale={[1, 1.12, 0.46]}>
                  <sphereGeometry args={[0.205, 32, 32]} />
                  <Skin />
                </mesh>
                {FINGERS.map(([x, y, length, lean]) => (
                  <mesh key={lean} castShadow position={[x, y, 0]} rotation={[0, 0, lean]}>
                    <capsuleGeometry args={[0.052, length, 10, 18]} />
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
