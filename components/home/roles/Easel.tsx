"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Clay, clayExtrude, easeInOut, isFinished, progress, useAge } from "./kit";

const ART = "/art/cosmic-frog-wizard-square.webp";
const PIXELS = 640;
const CANVAS_SIZE = 2.5;

const PINK = "#ff4f8b";
const ORANGE = "#ff7a1a";
const YELLOW = "#ffc916";
const TEAL = "#00b8a0";
const VIOLET = "#7a4dff";
const WOOD = "#ffb35c";

// The brush crosses the canvas in five passes, from the top down, in picture coordinates (0 to 1).
const PASSES = 5;
const STROKES: [number, number][] = [];
for (let pass = 0; pass < PASSES; pass++) {
  const y = (pass + 0.5) / PASSES;
  const ends: [number, number][] = [
    [0.02, y - 0.03],
    [0.98, y + 0.03],
  ];
  STROKES.push(...(pass % 2 ? ends.reverse() : ends));
}

function strokePoint(t: number): [number, number] {
  const position = Math.min(0.9999, Math.max(0, t)) * (STROKES.length - 1);
  const index = Math.floor(position);
  const mix = position - index;
  const [ax, ay] = STROKES[index];
  const [bx, by] = STROKES[index + 1];
  return [ax + (bx - ax) * mix, ay + (by - ay) * mix];
}

// The picture appears only where the brush has been.
function usePainting() {
  const invalidate = useThree((state) => state.invalidate);
  const painting = useMemo(() => {
    const make = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = PIXELS;
      return canvas;
    };
    const canvas = make();
    const layer = make();
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    const image = new Image();
    return { canvas, layer, texture, image, drawn: -1 };
  }, []);

  useEffect(() => {
    painting.image.onload = () => {
      painting.drawn = -1;
      invalidate();
    };
    painting.image.src = ART;
    return () => painting.texture.dispose();
  }, [painting, invalidate]);

  const paint = (amount: number) => {
    const { canvas, layer, texture, image } = painting;
    if (amount === painting.drawn) return;
    painting.drawn = amount;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fffaf0";
    ctx.fillRect(0, 0, PIXELS, PIXELS);
    if (amount > 0 && image.complete && image.naturalWidth) {
      if (amount >= 1) {
        ctx.drawImage(image, 0, 0, PIXELS, PIXELS);
      } else {
        const mask = layer.getContext("2d")!;
        mask.globalCompositeOperation = "source-over";
        mask.clearRect(0, 0, PIXELS, PIXELS);
        mask.lineWidth = (PIXELS / PASSES) * 1.5;
        mask.lineCap = mask.lineJoin = "round";
        mask.beginPath();
        const steps = Math.max(1, Math.ceil(amount * 120));
        for (let i = 0; i <= steps; i++) {
          const [x, y] = strokePoint((i / steps) * amount);
          mask.lineTo(x * PIXELS, y * PIXELS);
        }
        mask.stroke();
        mask.globalCompositeOperation = "source-in";
        mask.drawImage(image, 0, 0, PIXELS, PIXELS);
        ctx.drawImage(layer, 0, 0);
      }
    }
    texture.needsUpdate = true;
  };

  return { texture: painting.texture, paint };
}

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

const PAINT: { color: string; position: [number, number]; size: number }[] = [
  { color: PINK, position: [-0.92, 0.02], size: 0.25 },
  { color: ORANGE, position: [-0.68, 0.56], size: 0.27 },
  { color: YELLOW, position: [-0.12, 0.82], size: 0.25 },
  { color: TEAL, position: [0.48, 0.78], size: 0.26 },
  { color: VIOLET, position: [0.94, 0.5], size: 0.2 },
];

const turned = (points: [number, number][]) =>
  new THREE.LatheGeometry(new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48), 40);

// Drops of paint that jump off the canvas when the picture is done: x, y, size, colour, delay.
const DROPS: [number, number, number, string, number][] = [
  [-1.62, 1.28, 0.13, YELLOW, 0],
  [-1.78, 0.62, 0.08, PINK, 0.08],
  [1.6, 1.5, 0.1, TEAL, 0.05],
  [1.72, -0.35, 0.12, ORANGE, 0.12],
  [0.5, 1.72, 0.08, VIOLET, 0.16],
];

export function Easel({ active }: { active: boolean }) {
  const age = useAge(active);
  const { texture, paint } = usePainting();
  const brush = useRef<THREE.Group>(null);
  const canvas = useRef<THREE.Group>(null);
  const palette = useRef<THREE.Group>(null);
  const drops = useRef<(THREE.Mesh | null)[]>([]);

  const geometry = useMemo(
    () => ({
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
    }),
    []
  );

  useFrame(() => {
    if (!active) return;
    const t = age.current;
    const painted = progress(t, 0.75, 2.55);
    paint(painted);
    const moving = !isFinished(t);

    if (brush.current) {
      const arrive = easeInOut(progress(t, 0.35, 0.75));
      const leave = easeInOut(progress(t, 2.55, 3.1));
      const away = Math.max(1 - arrive, leave);
      const [px, py] = strokePoint(painted);
      const sway = moving ? Math.sin(t * 2.1) : 0;
      const onX = (px - 0.5) * CANVAS_SIZE;
      const onY = (0.5 - py) * CANVAS_SIZE;
      // It rests beside the canvas, tip up, after the last pass.
      brush.current.position.set(
        THREE.MathUtils.lerp(onX, 1.62, away),
        THREE.MathUtils.lerp(onY, -0.5 + sway * 0.05, away),
        0.2 + away * 0.5
      );
      brush.current.rotation.z = THREE.MathUtils.lerp(-0.55 + (px - 0.5) * 0.4, -0.2 + sway * 0.04, away);
      brush.current.rotation.x = 0.55 - away * 0.35;
    }
    if (canvas.current) {
      const cheer = progress(t, 2.6, 3.2);
      canvas.current.rotation.z = -0.03 + Math.sin(cheer * Math.PI * 2) * 0.035;
    }
    if (palette.current) {
      const hop = progress(t, 2.7, 3.2);
      palette.current.position.y = -1.3 + Math.sin(hop * Math.PI) * 0.2 + (moving ? Math.sin(t * 1.7) * 0.02 : 0);
      palette.current.rotation.z = 0.14 + Math.sin(hop * Math.PI * 2) * 0.08;
    }
    DROPS.forEach(([x, y, size, , delay], index) => {
      const drop = drops.current[index];
      if (!drop) return;
      const p = progress(t, 2.6 + delay, 3.1 + delay);
      const pop = p < 1 ? Math.sin(p * Math.PI * 0.5) * (1 + Math.sin(p * Math.PI) * 0.35) : 1;
      drop.visible = p > 0;
      drop.position.set(x * (0.7 + 0.3 * pop), 0.5 + (y - 0.5) * (0.7 + 0.3 * pop) + (moving ? Math.sin(t * 1.6 + index) * 0.03 : 0), 0.15);
      drop.scale.setScalar(Math.max(0.001, size * pop));
    });
  });

  return (
    <group rotation={[0, 0.2, 0]} position={[-0.05, -0.1, 0]} scale={0.96}>
      <group ref={canvas} position={[0, 0.5, 0]}>
        <RoundedBox args={[CANVAS_SIZE + 0.1, CANVAS_SIZE + 0.1, 0.2]} radius={0.06} smoothness={6} castShadow receiveShadow>
          <Clay color="#fffaf0" roughness={0.7} clearcoat={0} />
        </RoundedBox>
        <mesh position={[0, 0, 0.103]} receiveShadow>
          <planeGeometry args={[CANVAS_SIZE, CANVAS_SIZE]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
        <group ref={brush} rotation={[0.55, 0, -0.55]}>
          <mesh geometry={geometry.bristles} castShadow>
            <Clay color={PINK} roughness={0.3} clearcoat={0.9} />
          </mesh>
          <mesh position={[0, 0.57, 0]} castShadow>
            <cylinderGeometry args={[0.094, 0.105, 0.26, 40]} />
            <meshPhysicalMaterial color="#fff1d6" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh geometry={geometry.handle} castShadow>
            <Clay color={YELLOW} roughness={0.2} clearcoat={1} />
          </mesh>
        </group>
      </group>
      {DROPS.map(([x, , , color], index) => (
        <mesh
          key={x}
          ref={(mesh) => {
            drops.current[index] = mesh;
          }}
          visible={false}
          castShadow
        >
          <sphereGeometry args={[1, 32, 32]} />
          <Clay color={color} roughness={0.1} clearcoat={1} />
        </mesh>
      ))}

      {/* The easel */}
      <RoundedBox args={[3, 0.16, 0.4]} radius={0.07} smoothness={6} position={[0, -0.9, 0.1]} castShadow>
        <Clay color={WOOD} clearcoat={0.5} />
      </RoundedBox>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 1.0, -0.4, -0.2]} rotation={[0, 0, side * 0.14]} castShadow>
          <capsuleGeometry args={[0.085, 3.9, 12, 24]} />
          <Clay color={WOOD} clearcoat={0.5} />
        </mesh>
      ))}

      {/* A cheerful palette with fresh paint */}
      <group ref={palette} position={[-1.3, -1.3, 0.9]} rotation={[-0.2, 0.1, 0.14]} scale={0.6}>
        <mesh geometry={geometry.palette} castShadow receiveShadow>
          <Clay color="#fff3dc" roughness={0.35} clearcoat={0.7} />
        </mesh>
        {PAINT.map((blob) => (
          <mesh key={blob.color} position={[...blob.position, 0.17]} scale={[1, 0.92, 0.5]} castShadow>
            <sphereGeometry args={[blob.size, 36, 36]} />
            <Clay color={blob.color} roughness={0.1} clearcoat={1} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.22, 0.14, 0.17]} scale={[0.82, 1.15, 0.5]}>
            <sphereGeometry args={[0.1, 32, 32]} />
            <Clay color="#23211f" roughness={0.1} clearcoat={1} />
          </mesh>
        ))}
        <mesh geometry={geometry.smile}>
          <Clay color="#23211f" roughness={0.2} clearcoat={0.8} />
        </mesh>
      </group>
    </group>
  );
}
