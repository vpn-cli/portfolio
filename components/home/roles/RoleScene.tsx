"use client";

import { memo, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { Warmup } from "@/components/three/Warmup";
import type { RoleId, Typed } from "./roles";
import { Pop, StillContext, TypedContext } from "./kit";
import { ShapesProvider, useBuildShapes } from "./useShapes";
import { MiniVipin } from "./MiniVipin";
import { Computer } from "./Computer";
import { Easel } from "./Easel";
import { DesignKit } from "./DesignKit";

// Each prop's place on the stage. The computer sits lower and further right, under its long headline.
// The design blocks stand level with their word, so they give way to it: `reach` is how far they
// extend to the left of their place.
const PROPS: {
  id: RoleId;
  Prop: (props: { active: boolean }) => React.ReactNode;
  position: [number, number, number];
  scale: number;
  reach?: number;
}[] = [
  { id: "vipin", Prop: MiniVipin, position: [-0.72, 0, 0], scale: 1 },
  { id: "developer", Prop: Computer, position: [-0.04, -0.7, 0], scale: 0.97 },
  { id: "artist", Prop: Easel, position: [-0.42, -0.12, 0], scale: 1 },
  { id: "designer", Prop: DesignKit, position: [-0.72, -0.05, 0], scale: 1.1, reach: 1.46 },
];

// The air left between a word and its prop, the furthest right a prop may move before the stage's
// edge would cut it, and how far it may shrink once it is there.
const AIR = 0.28;
const FURTHEST = 0.24;
const SMALLEST = 0.75;

// Puts a prop in its place. A prop with a reach moves right, then shrinks, to stay clear of its word,
// which ends at `wordEnd` (0 to 1 across the stage).
function Place({
  position,
  scale,
  reach,
  wordEnd,
  children,
}: {
  position: [number, number, number];
  scale: number;
  reach?: number;
  wordEnd?: number;
  children: React.ReactNode;
}) {
  const width = useThree((state) => state.viewport.width);
  let x = position[0];
  let fit = 1;
  if (reach && wordEnd !== undefined) {
    const edge = (wordEnd - 0.5) * width + AIR;
    x = Math.min(FURTHEST, Math.max(x, edge + reach));
    fit = THREE.MathUtils.clamp((x - edge) / reach, SMALLEST, 1);
  }
  return (
    <group position={[x, position[1], position[2]]} scale={scale * fit}>
      {children}
    </group>
  );
}

// The whole stage leans a little toward the pointer.
function Lean({ still, children }: { still: boolean; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (still) return;
    const handleMove = (event: PointerEvent) => {
      pointer.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
      };
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [still]);

  useFrame((_, delta) => {
    if (!group.current || still) return;
    const follow = 1 - Math.exp(-delta * 4);
    group.current.rotation.y += (pointer.current.x * 0.26 - group.current.rotation.y) * follow;
    group.current.rotation.x += (pointer.current.y * 0.12 - group.current.rotation.x) * follow;
  });

  return <group ref={group}>{children}</group>;
}

// A soft studio built from light panels, so no image has to be downloaded. Kept apart so that the
// stage re-rendering at each change of role doesn't hand drei new panels, which it would draw again
// and three.js would blur into the lighting again.
const Studio = memo(function Studio() {
  return (
    <Environment resolution={256} environmentIntensity={1.15}>
      <Lightformer intensity={2.4} position={[0, 5, 3]} scale={[8, 4, 1]} color="#fff6e8" />
      <Lightformer intensity={1.5} position={[-5, 1, 3]} scale={[3, 6, 1]} color="#ffffff" />
      <Lightformer intensity={1.1} position={[5, 0, 2]} scale={[3, 6, 1]} color="#ffe9d6" />
      <Lightformer intensity={1.3} position={[0, -5, 3]} scale={[9, 4, 1]} color="#fff0dc" />
      <Lightformer intensity={1} position={[0, 0.5, 8]} scale={[8, 5, 1]} color="#ffffff" />
    </Environment>
  );
});

export default function RoleScene({
  role,
  still,
  running,
  wordEnds,
  typed,
  onBuilt,
  onReady,
}: {
  role: RoleId;
  still: boolean;
  running: boolean;
  wordEnds: Partial<Record<RoleId, number>>;
  typed: { current: Typed };
  onBuilt?: () => void;
  onReady?: () => void;
}) {
  const [visible, setVisible] = useState(true);
  const [warm, setWarm] = useState(false);
  const shapes = useBuildShapes();

  useEffect(() => {
    const handleVisibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.35, 11.2], fov: 28 }}
      frameloop={!warm ? "never" : still ? "demand" : running && visible ? "always" : "never"}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.NeutralToneMapping,
      }}
      style={{ pointerEvents: "none" }}
    >
      <Studio />
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[3, 5.5, 6]}
        intensity={1.9}
        color="#fff4e4"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-radius={6}
      >
        <orthographicCamera attach="shadow-camera" args={[-3.4, 3.4, 3.4, -3.4, 0.1, 20]} />
      </directionalLight>

      <ShapesProvider value={shapes}>
        <StillContext.Provider value={still}>
          <TypedContext.Provider value={typed}>
            <Lean still={still}>
              {/* The props are shown once a worker has built their shapes (see useShapes.ts). */}
              {shapes &&
                PROPS.map(({ id, Prop, position, scale, reach }) => (
                  <Place key={id} position={position} scale={scale} reach={reach} wordEnd={wordEnds[id]}>
                    <Pop active={id === role}>
                      <Prop active={id === role} />
                    </Pop>
                  </Place>
                ))}
            </Lean>
          </TypedContext.Provider>
        </StillContext.Provider>
      </ShapesProvider>

      {/* Waits for the props, so that they are readied with the rest of the stage. */}
      {shapes && (
        <Warmup
          onBuilt={onBuilt}
          onWarm={() => {
            setWarm(true);
            onReady?.();
          }}
        />
      )}
    </Canvas>
  );
}
