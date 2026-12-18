"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Typed } from "./roles";

export const INK = "#23211f";
export const CREAM = "#f8ead0";
export const CORAL = "#ef6a4c";
export const MARIGOLD = "#f5b52e";
export const COBALT = "#3f6fe0";

// Reduced motion shows every prop in its finished pose.
export const StillContext = createContext(false);

// What the headline is typing, for the computer to follow.
export const TypedContext = createContext<{ current: Typed }>({ current: { text: "", at: 0 } });

// An age far past every timeline: the prop's finished pose.
const FINISHED = 60;
export const isFinished = (age: number) => age >= FINISHED;

export const progress = (time: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (time - from) / (to - from)));
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

// Seconds since the prop was last shown.
export function useAge(active: boolean) {
  const still = useContext(StillContext);
  const age = useRef(still ? FINISHED : 0);
  useEffect(() => {
    if (still) age.current = FINISHED;
    else if (active) age.current = 0;
  }, [active, still]);
  useFrame((_, delta) => {
    if (!still) age.current += Math.min(delta, 0.05);
  });
  return age;
}

// Pops its prop out with an overshooting spring, and tucks it away quickly.
export function Pop({ active, children }: { active: boolean; children: React.ReactNode }) {
  const still = useContext(StillContext);
  const group = useRef<THREE.Group>(null);
  const spring = useRef({ value: 0, velocity: 0 });
  const invalidate = useThree((state) => state.invalidate);

  // Reduced motion draws a frame only when asked, and a change of role alters nothing three.js sees.
  useEffect(() => {
    invalidate();
  }, [active, still, invalidate]);

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;
    const s = spring.current;
    const target = active ? 1 : 0;
    if (still) {
      s.value = target;
    } else {
      const dt = Math.min(delta, 1 / 30);
      const [stiffness, damping] = active ? [150, 12.5] : [260, 32];
      s.velocity += (stiffness * (target - s.value) - damping * s.velocity) * dt;
      s.value += s.velocity * dt;
    }
    node.visible = s.value > 0.015;
    const scale = Math.max(0.001, s.value);
    const stretch = still ? 0 : THREE.MathUtils.clamp(s.velocity * 0.022, -0.12, 0.16);
    node.scale.set(scale * (1 - stretch * 0.5), scale * (1 + stretch), scale * (1 - stretch * 0.5));
    node.position.y =
      (1 - s.value) * -1.5 + (still ? 0 : Math.sin(state.clock.elapsedTime * 1.5) * 0.035);
    node.rotation.z = (1 - s.value) * -0.5;
  });

  return (
    <group ref={group} visible={false}>
      {children}
    </group>
  );
}

// A flat shape with soft, rounded edges, like cut clay.
export function clayExtrude(shape: THREE.Shape, depth: number, bevel: number) {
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

export function Clay({
  color,
  roughness = 0.5,
  clearcoat = 0.25,
}: {
  color: string;
  roughness?: number;
  clearcoat?: number;
}) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={roughness}
      clearcoat={clearcoat}
      clearcoatRoughness={0.35}
    />
  );
}
