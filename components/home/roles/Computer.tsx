"use client";

import { useContext, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Clay, COBALT, CORAL, CREAM, INK, MARIGOLD, progress, TypedContext, useAge } from "./kit";
import type { Typed } from "./roles";

const WIDTH = 640;
const HEIGHT = 460;
const PINK = "#ff8f7a";
const WHITE = "#e9edf8";

// The screen's story, in seconds: look up, follow the headline as it is typed, smile at the result.
const CODE_FROM = 0.8;
const CODE_TO = 3.4;

// The headline says which letter was typed and when (TypedContext). Its key goes down for a moment,
// and the keys count as still going for a little longer than that.
const KEY_DOWN = 0.11;
const STILL_TYPING = 0.3;
const sinceKey = (typed: Typed) => (performance.now() - typed.at) / 1000;

// The keyboard's three rows, so a letter can find its key.
const LETTERS = "qwertyuiop" + "asdfghjkl;" + "zxcvbnm,./";

// The typed line: a prompt, then one cell per letter, so it is set the same in any monospace font.
const FONT = '700 80px ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas, monospace';
const LINE = HEIGHT / 2;
const TEXT_FROM = 96;
const CELL = 48;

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

function drawTyped(ctx: CanvasRenderingContext2D, time: number, typed: Typed) {
  ctx.strokeStyle = PINK;
  ctx.lineWidth = 16;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(40, LINE - 28);
  ctx.lineTo(68, LINE);
  ctx.lineTo(40, LINE + 28);
  ctx.stroke();

  ctx.fillStyle = WHITE;
  ctx.font = FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  [...typed.text].forEach((letter, index) => {
    ctx.fillText(letter, TEXT_FROM + (index + 0.5) * CELL, LINE + 22);
  });

  // The caret holds still while the keys are going, and blinks while it waits.
  if (sinceKey(typed) < STILL_TYPING || Math.floor((time - CODE_FROM) / 0.25) % 2 === 0) {
    ctx.fillRect(TEXT_FROM + typed.text.length * CELL + 6, LINE - 40, 22, 72);
  }
}

function drawScreen(ctx: CanvasRenderingContext2D, time: number, typed: Typed) {
  ctx.fillStyle = "#151b2e";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.lineCap = "round";
  if (time > CODE_FROM && time < CODE_TO) drawTyped(ctx, time, typed);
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

function Keyboard() {
  const typed = useContext(TypedContext);
  const keys = useRef<(THREE.Mesh | null)[]>([]);
  // The keys come in two widths and four colours, so they share two shapes and four finishes rather
  // than each having its own, which leaves three.js far less to set up for each frame.
  const parts = useMemo(() => {
    const shapes = new Map<number, THREE.BoxGeometry>();
    const finishes = new Map<string, THREE.MeshPhysicalMaterial>();
    return KEYS.map((key) => {
      if (!shapes.has(key.width)) shapes.set(key.width, new THREE.BoxGeometry(key.width, 0.09, 0.155));
      if (!finishes.has(key.color)) {
        // As <Clay color={key.color} roughness={0.45} />.
        finishes.set(
          key.color,
          new THREE.MeshPhysicalMaterial({ color: key.color, roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.35 })
        );
      }
      return { geometry: shapes.get(key.width)!, material: finishes.get(key.color)! };
    });
  }, []);
  useEffect(
    () => () => {
      new Set(parts.map((part) => part.geometry)).forEach((geometry) => geometry.dispose());
      new Set(parts.map((part) => part.material)).forEach((material) => material.dispose());
    },
    [parts]
  );

  useFrame(() => {
    const { text } = typed.current;
    const pressed = text && sinceKey(typed.current) < KEY_DOWN ? LETTERS.indexOf(text[text.length - 1]) : -1;
    keys.current.forEach((key, index) => {
      if (!key) return;
      const height = pressed === index ? 0.065 : 0.125;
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
          geometry={parts[index].geometry}
          material={parts[index].material}
          castShadow
        />
      ))}
    </group>
  );
}

export function Computer({ active }: { active: boolean }) {
  const age = useAge(active);
  const typed = useContext(TypedContext);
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
    drawScreen(screen.ctx, t, typed.current);
    screen.texture.needsUpdate = true;
    if (body.current) {
      // A small rock while typing, and one hop when the word is done.
      const typing = sinceKey(typed.current) < STILL_TYPING;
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
      <Keyboard />
    </group>
  );
}
