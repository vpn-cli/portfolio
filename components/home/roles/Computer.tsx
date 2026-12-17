"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Clay, COBALT, CORAL, CREAM, INK, MARIGOLD, progress, useAge } from "./kit";

const WIDTH = 640;
const HEIGHT = 460;
const PINK = "#ff8f7a";
const BLUE = "#8fb4ff";
const YELLOW = "#ffd27a";
const GREY = "#7d86a3";
const WHITE = "#e9edf8";

// The screen's story, in seconds: look up, write code, smile at the result.
const CODE_FROM = 0.95;
const CODE_TO = 3.5;

// Lines of code as coloured strokes: indent, then [width, colour] runs.
const CODE: [number, [number, string][]][] = [
  [0, [[74, PINK], [118, WHITE], [34, GREY], [92, BLUE]]],
  [1, [[96, BLUE], [58, WHITE], [128, YELLOW]]],
  [1, [[66, PINK], [146, WHITE]]],
  [2, [[112, BLUE], [86, YELLOW], [40, GREY]]],
  [2, [[152, WHITE], [62, PINK]]],
  [1, [[48, GREY], [104, YELLOW]]],
  [0, [[40, GREY]]],
];
const CODE_LENGTH = CODE.reduce((sum, [, runs]) => sum + runs.reduce((s, [w]) => s + w, 0), 0);

function drawFace(ctx: CanvasRenderingContext2D, time: number) {
  const happy = time >= CODE_TO;
  ctx.strokeStyle = WHITE;
  ctx.fillStyle = WHITE;
  ctx.lineWidth = 26;
  for (const x of [WIDTH * 0.32, WIDTH * 0.68]) {
    ctx.beginPath();
    if (happy) {
      ctx.arc(x, 208, 40, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      const open = time > 0.62 && time < 0.74 ? 0.12 : 1;
      ctx.ellipse(x, 186, 27, 41 * open, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(WIDTH / 2, 258, happy ? 70 : 50, Math.PI * 0.14, Math.PI * 0.86);
  ctx.stroke();
}

function drawCode(ctx: CanvasRenderingContext2D, time: number) {
  let remaining = progress(time, CODE_FROM + 0.1, CODE_TO - 0.3) * CODE_LENGTH;
  let caret: [number, number] = [52, 62];
  ctx.lineWidth = 22;
  CODE.forEach(([indent, runs], row) => {
    const y = 62 + row * 56;
    let x = 52 + indent * 54;
    for (const [width, color] of runs) {
      if (remaining <= 0) return;
      const drawn = Math.min(width, remaining);
      remaining -= width;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.max(1, drawn - 22), y);
      ctx.stroke();
      caret = [x + drawn + 6, y];
      x += width + 20;
    }
  });
  ctx.fillStyle = WHITE;
  ctx.fillRect(caret[0], caret[1] - 18, 13, 36);
}

function drawScreen(ctx: CanvasRenderingContext2D, time: number) {
  ctx.fillStyle = "#151b2e";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.lineCap = "round";
  if (time > CODE_FROM && time < CODE_TO) drawCode(ctx, time);
  else drawFace(ctx, time);
}

const KEYS = (() => {
  const keys: { x: number; z: number; color: string; width: number }[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 10; col++) {
      const color =
        row === 0 && col === 0 ? CORAL : row === 1 && col === 9 ? COBALT : row === 2 && col === 9 ? MARIGOLD : "#fffaf0";
      keys.push({ x: -0.945 + col * 0.21, z: -0.26 + row * 0.2, color, width: 0.165 });
    }
  }
  keys.push({ x: 0, z: 0.34, color: "#fffaf0", width: 0.95 });
  return keys;
})();

function Keyboard({ age }: { age: React.RefObject<number> }) {
  const keys = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(() => {
    const t = age.current;
    const typing = t > CODE_FROM && t < CODE_TO;
    const pressed = (Math.floor(t * 13) * 17) % KEYS.length;
    keys.current.forEach((key, index) => {
      if (!key) return;
      const height = typing && pressed === index ? 0.075 : 0.125;
      key.position.y += (height - key.position.y) * 0.5;
    });
  });

  return (
    <group position={[0, -1.14, 1.05]} rotation={[0.16, 0, 0]}>
      <RoundedBox args={[2.36, 0.17, 1.02]} radius={0.08} smoothness={6} castShadow receiveShadow>
        <Clay color={CREAM} />
      </RoundedBox>
      {KEYS.map((key, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            keys.current[index] = mesh;
          }}
          position={[key.x, 0.125, key.z]}
          castShadow
        >
          <boxGeometry args={[key.width, 0.09, 0.155]} />
          <Clay color={key.color} roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

export function Computer({ active }: { active: boolean }) {
  const age = useAge(active);
  const body = useRef<THREE.Group>(null);

  const screen = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return { ctx: canvas.getContext("2d")!, texture };
  }, []);
  useEffect(() => () => screen.texture.dispose(), [screen]);

  useFrame(() => {
    if (!active) return;
    const t = age.current;
    drawScreen(screen.ctx, t);
    screen.texture.needsUpdate = true;
    if (body.current) {
      // A small rock while typing, and one hop when the code is done.
      const typing = t > CODE_FROM && t < CODE_TO;
      body.current.position.y = 0.2 + Math.sin(progress(t, CODE_TO, CODE_TO + 0.5) * Math.PI) * 0.22;
      body.current.rotation.z = typing ? Math.sin(t * 26) * 0.008 : 0;
    }
  });

  return (
    <group rotation={[0.1, 0.36, 0]} scale={0.96}>
      <group ref={body}>
        <RoundedBox args={[2.24, 1.86, 1.3]} radius={0.26} smoothness={10} castShadow>
          <Clay color={CREAM} />
        </RoundedBox>
        <RoundedBox args={[1.66, 1.46, 0.9]} radius={0.22} smoothness={8} position={[0, 0.02, -0.5]} castShadow>
          <Clay color="#ecd9b8" />
        </RoundedBox>
        <RoundedBox args={[1.84, 1.34, 0.14]} radius={0.065} smoothness={8} position={[0, 0.13, 0.62]}>
          <Clay color={INK} roughness={0.35} clearcoat={0.6} />
        </RoundedBox>
        <mesh position={[0, 0.13, 0.696]}>
          <planeGeometry args={[1.64, 1.16]} />
          <meshBasicMaterial map={screen.texture} toneMapped={false} />
        </mesh>
        <RoundedBox args={[0.5, 0.05, 0.05]} radius={0.02} smoothness={4} position={[0.52, -0.73, 0.645]}>
          <Clay color={INK} />
        </RoundedBox>
        {[CORAL, MARIGOLD, COBALT].map((color, index) => (
          <mesh key={color} position={[-0.8 + index * 0.17, -0.73, 0.645]} scale={[1, 1, 0.5]}>
            <sphereGeometry args={[0.055, 20, 20]} />
            <Clay color={color} clearcoat={1} roughness={0.2} />
          </mesh>
        ))}
        <RoundedBox args={[1.3, 0.22, 0.98]} radius={0.09} smoothness={6} position={[0, -1, -0.05]} castShadow>
          <Clay color="#ecd9b8" />
        </RoundedBox>
      </group>
      <Keyboard age={age} />
    </group>
  );
}
