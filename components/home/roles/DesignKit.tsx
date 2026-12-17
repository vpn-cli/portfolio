"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  Clay,
  clayExtrude,
  easeInOut,
  isFinished,
  progress,
  useAge,
} from "./kit";

const PINK = "#ff86b3";
const TANGERINE = "#ff6a2b";
const FOREST = "#0f8f63";
const SUNSHINE = "#ffc81f";
const ULTRAMARINE = "#2b49ff";

const SIZE = 0.98;
const BEVEL = 0.07;
// Distance from the middle of the composition to the middle of each piece.
const STEP = 0.55;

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

function buildShapes() {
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

function buildLabel() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-inter") || "sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 108px ${family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Vipin", 256, 86);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function DesignKit({ active }: { active: boolean }) {
  const age = useAge(active);
  const shapes = useMemo(buildShapes, []);
  const label = useMemo(buildLabel, []);
  useEffect(() => () => label.dispose(), [label]);

  const piece = useRef<THREE.Group>(null);
  const cursor = useRef<THREE.Group>(null);
  const board = useRef<THREE.Group>(null);

  // The cursor carries the last piece in from the right and drops it into its place.
  useFrame(() => {
    const t = age.current;
    const drag = easeInOut(progress(t, 0.85, 1.85));
    const leave = easeInOut(progress(t, 2.1, 2.7));
    const idle = isFinished(t) ? 0 : Math.sin(t * 2) * 0.03;
    const x = STEP + (1 - drag) * 0.95;
    const y = -STEP - (1 - drag) * 0.35;
    const snap = Math.sin(progress(t, 1.85, 2.15) * Math.PI) * 0.08;
    if (piece.current) {
      piece.current.position.set(x, y, 0.42 * Math.min(1, (1 - drag) * 6));
      piece.current.scale.set(1 + snap, 1 - snap, 1);
    }
    cursor.current?.position.set(x + 0.04 + leave * 0.26, y + 0.02 - leave * 0.1 + idle, 0.5 + leave * 0.12);
    if (board.current) board.current.rotation.z = 0.05 + Math.sin(progress(t, 1.85, 2.6) * Math.PI * 2) * 0.04;
  });

  return (
    <group rotation={[-0.06, -0.3, 0]} position={[-0.3, 0.24, 0]} scale={1.04}>
      <group ref={board}>
        <mesh geometry={shapes.square} position={[-STEP, STEP, 0]} castShadow>
          <Clay color={PINK} roughness={0.35} clearcoat={0.6} />
        </mesh>
        <mesh geometry={shapes.quarter} position={[STEP, STEP, 0]} castShadow>
          <Clay color={TANGERINE} roughness={0.35} clearcoat={0.6} />
        </mesh>
        <mesh geometry={shapes.arch} position={[-STEP, -STEP, 0]} castShadow>
          <Clay color={FOREST} roughness={0.35} clearcoat={0.6} />
        </mesh>
        <group ref={piece}>
          <mesh geometry={shapes.circle} castShadow>
            <Clay color={SUNSHINE} roughness={0.35} clearcoat={0.6} />
          </mesh>
        </group>

        <group ref={cursor}>
          <mesh geometry={shapes.arrow} castShadow>
            <Clay color={ULTRAMARINE} roughness={0.3} clearcoat={0.8} />
          </mesh>
          <group position={[0.98, -1.08, 0]}>
            <mesh geometry={shapes.tag} castShadow>
              <Clay color={ULTRAMARINE} roughness={0.3} clearcoat={0.8} />
            </mesh>
            <mesh position={[0, 0, 0.085]}>
              <planeGeometry args={[1.02, 0.32]} />
              <meshBasicMaterial map={label} transparent toneMapped={false} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
