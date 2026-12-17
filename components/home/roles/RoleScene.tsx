"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { RoleId } from "./roles";
import { Pop, StillContext } from "./kit";
import { MiniVipin } from "./MiniVipin";
import { Computer } from "./Computer";
import { Easel } from "./Easel";
import { DesignKit } from "./DesignKit";

// Each prop's place on the stage. The computer sits lower and further right, under its long headline.
const PROPS: {
  id: RoleId;
  Prop: (props: { active: boolean }) => React.ReactNode;
  position: [number, number, number];
  scale: number;
}[] = [
  { id: "vipin", Prop: MiniVipin, position: [-0.72, 0, 0], scale: 1 },
  { id: "developer", Prop: Computer, position: [-0.04, -0.7, 0], scale: 0.97 },
  { id: "artist", Prop: Easel, position: [-0.42, -0.12, 0], scale: 1 },
  { id: "designer", Prop: DesignKit, position: [-0.72, -0.05, 0], scale: 1.1 },
];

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

export default function RoleScene({
  role,
  still,
  running,
}: {
  role: RoleId;
  still: boolean;
  running: boolean;
}) {
  const [visible, setVisible] = useState(true);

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
      frameloop={still ? "demand" : running && visible ? "always" : "never"}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.NeutralToneMapping,
      }}
      style={{ pointerEvents: "none" }}
    >
      {/* A soft studio built from light panels, so no image has to be downloaded. */}
      <Environment resolution={256} environmentIntensity={1.15}>
        <Lightformer intensity={2.4} position={[0, 5, 3]} scale={[8, 4, 1]} color="#fff6e8" />
        <Lightformer intensity={1.5} position={[-5, 1, 3]} scale={[3, 6, 1]} color="#ffffff" />
        <Lightformer intensity={1.1} position={[5, 0, 2]} scale={[3, 6, 1]} color="#ffe9d6" />
        <Lightformer intensity={1.3} position={[0, -5, 3]} scale={[9, 4, 1]} color="#fff0dc" />
        <Lightformer intensity={1} position={[0, 0.5, 8]} scale={[8, 5, 1]} color="#ffffff" />
      </Environment>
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

      <StillContext.Provider value={still}>
        <Lean still={still}>
          {PROPS.map(({ id, Prop, position, scale }) => (
            <group key={id} position={position} scale={scale}>
              <Pop active={id === role}>
                <Prop active={id === role} />
              </Pop>
            </group>
          ))}
        </Lean>
      </StillContext.Provider>
    </Canvas>
  );
}
