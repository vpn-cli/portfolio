"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Clay, easeOut, isFinished, progress, useAge } from "./kit";
import {
  BUTTONS,
  EYE_X,
  EYE_Y,
  FLOOR,
  FRAME,
  HAIR,
  HAIR_DEEP,
  KHAKI,
  SHOE,
  SKIN,
  TEE,
  side,
} from "./miniVipinModel";
import { useShapes } from "./useShapes";

// Gingham: two crossing sets of navy bands on off-white, darkest where they cross.
function buildGingham(repeatX: number, repeatY: number) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#efece4";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "rgba(45, 62, 112, 0.52)";
  ctx.fillRect(0, 0, size / 2, size);
  ctx.fillRect(0, 0, size, size / 2);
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
  return (
    <meshPhysicalMaterial
      color={SKIN}
      roughness={0.56}
      clearcoat={0.1}
      clearcoatRoughness={0.5}
      sheen={0.35}
      sheenColor="#ff9c78"
      sheenRoughness={0.5}
    />
  );
}

// The shirt's cloth, with the gingham laid on it.
function Gingham({ map }: { map: THREE.Texture }) {
  return <meshStandardMaterial map={map} roughness={0.9} side={THREE.DoubleSide} />;
}

function Khaki() {
  return <meshStandardMaterial color={KHAKI} roughness={0.88} side={THREE.DoubleSide} />;
}

export function MiniVipin({ active }: { active: boolean }) {
  const age = useAge(active);
  // Built by a worker (see useShapes.ts).
  const model = useShapes().figure;
  const fade = useMemo(buildFade, []);
  // The same gingham at the right size for each piece of the shirt.
  const cloth = useMemo(
    () => ({
      body: buildGingham(12, 5),
      sleeve: buildGingham(5, 2),
      flat: buildGingham(3.45, 3.45),
      band: buildGingham(8, 1.6),
    }),
    []
  );
  useEffect(
    () => () => {
      fade.dispose();
      Object.values(cloth).forEach((texture) => texture.dispose());
    },
    [fade, cloth]
  );

  const head = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  const forearm = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);

  useFrame(() => {
    const t = age.current;
    const moving = !isFinished(t);
    const raised = easeOut(progress(t, 0.3, 0.85));
    const waving = moving ? raised * (1 - progress(t, 3.5, 4.1)) : 0;
    if (arm.current && forearm.current) {
      arm.current.rotation.z = 0.15 + raised * 0.44;
      forearm.current.rotation.z = 0.1 + raised * 1.96 + Math.sin(t * 9) * 0.26 * waving;
    }
    if (head.current) {
      head.current.rotation.z = 0.03 + (moving ? Math.sin(t * 2) * 0.025 : 0);
      head.current.rotation.y = -0.04 + (moving ? Math.sin(t * 0.9) * 0.07 : 0);
    }
    if (eyes.current) {
      const blink = moving && t % 2.6 > 2.47 ? 0.08 : 1;
      eyes.current.scale.y += (blink - eyes.current.scale.y) * 0.55;
    }
  });

  return (
    // Head to toe on a round base, which stands just above the bottom edge of the stage.
    <group scale={0.54} position={[0, -0.13, 0]} rotation={[0, 0.06, 0]}>
      {/* The head is big for the body, as a figure's is. It grows from the chin. */}
      <group position={[0, 0.063, 0]} scale={1.07}>
      <group ref={head}>
        <mesh castShadow receiveShadow geometry={model.head}>
          <meshPhysicalMaterial
            vertexColors
            roughness={0.56}
            clearcoat={0.1}
            clearcoatRoughness={0.5}
            sheen={0.35}
            sheenColor="#ff9c78"
            sheenRoughness={0.5}
          />
        </mesh>
        <mesh geometry={model.hair.mass}>
          <meshStandardMaterial color={HAIR_DEEP} roughness={0.95} />
        </mesh>
        <mesh castShadow geometry={model.hair.locks}>
          <Clay color={HAIR} roughness={0.48} clearcoat={0.32} />
        </mesh>

        {/* Round ears that stand out from the head */}
        {SIDES.map((side) => (
          <group key={side} position={[side * 0.92, 0.02, -0.06]} rotation={[0, side * 0.6, side * -0.06]}>
            <mesh castShadow scale={[0.5, 1, 0.8]}>
              <sphereGeometry args={[0.29, 28, 28]} />
              <Skin />
            </mesh>
            <mesh position={[side * 0.05, -0.01, 0.08]} scale={[0.32, 0.62, 0.46]}>
              <sphereGeometry args={[0.29, 24, 24]} />
              <meshStandardMaterial color="#d2906c" roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* Big round eyes. They close around their own middle to blink. */}
        <group ref={eyes} position={[0, EYE_Y, 0]}>
          <group position={[0, -EYE_Y, 0]}>
            {SIDES.map((side) => (
              <group key={side} scale={[side, 1, 1]}>
                <mesh geometry={model.eye.white}>
                  <Clay color="#fbf8f2" roughness={0.35} clearcoat={0.4} />
                </mesh>
                <mesh geometry={model.eye.iris}>
                  <meshPhysicalMaterial vertexColors roughness={0.25} clearcoat={0.8} clearcoatRoughness={0.15} />
                </mesh>
                <mesh geometry={model.eye.pupil}>
                  <Clay color="#0c0706" roughness={0.25} clearcoat={0.8} />
                </mesh>
              </group>
            ))}
            <mesh geometry={model.glints}>
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        </group>
        {SIDES.map((side) => (
          <mesh key={side} geometry={model.eye.lid} scale={[side, 1, 1]}>
            <meshStandardMaterial color="#231612" roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
        ))}
        {SIDES.map((side) => (
          <mesh key={side} geometry={model.brow} scale={[side, 1, 1]}>
            <meshStandardMaterial color="#1a1718" roughness={0.75} side={THREE.DoubleSide} />
          </mesh>
        ))}

        {/* A small round nose */}
        <mesh position={[0, -0.13, model.nose - 0.035]} scale={[1.15, 0.85, 0.8]}>
          <sphereGeometry args={[0.1, 28, 28]} />
          <Skin />
        </mesh>

        {SIDES.map((side) => (
          <mesh key={side} geometry={model.blush} scale={[side, 1, 1]}>
            <meshStandardMaterial
              color="#ec7f66"
              alphaMap={fade}
              transparent
              opacity={0.34}
              roughness={0.7}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}

        {/* A wide, open smile */}
        <mesh geometry={model.mouth}>
          <Clay color="#74292a" roughness={0.6} clearcoat={0} />
        </mesh>
        <mesh geometry={model.tongue}>
          <Clay color="#e58a80" roughness={0.45} />
        </mesh>
        <mesh geometry={model.teeth}>
          <Clay color="#fffaf2" roughness={0.3} clearcoat={0.5} />
        </mesh>

        {/* Black glasses */}
        {SIDES.map((side) => (
          <group
            key={side}
            position={[side * (EYE_X + 0.035), EYE_Y, model.frameFront]}
            rotation={[0, side * 0.2, 0]}
            scale={[side * 1.08, 1.04, 1]}
          >
            <mesh castShadow geometry={model.frame}>
              <Clay color={FRAME} roughness={0.2} clearcoat={1} />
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
        <mesh position={[0, EYE_Y + 0.1, model.frameFront + 0.065]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.026, 0.17, 8, 16]} />
          <Clay color={FRAME} roughness={0.2} clearcoat={1} />
        </mesh>
        {SIDES.map((side) => (
          <mesh key={side} geometry={model.temple} scale={[side, 1, 1]}>
            <Clay color={FRAME} roughness={0.2} clearcoat={1} />
          </mesh>
        ))}
      </group>
      </group>

      <mesh receiveShadow geometry={model.neck} position={[0, -0.72, -0.04]}>
        <Skin />
      </mesh>

      {/* The neck of a white T-shirt */}
      <mesh position={[0, -0.985, -0.01]} rotation={[Math.PI / 2 + 0.2, 0, Math.PI / 2 - 1.05]}>
        <torusGeometry args={[0.258, 0.04, 16, 48, 2.1]} />
        <Clay color={TEE} roughness={0.92} clearcoat={0} />
      </mesh>
      <mesh geometry={model.teeFront}>
        <Clay color={TEE} roughness={0.92} clearcoat={0} />
      </mesh>

      {/* A short-sleeved gingham shirt, buttoned */}
      <mesh castShadow receiveShadow geometry={model.shirt}>
        <Gingham map={cloth.body} />
      </mesh>
      {/* The collar's band, around the back of the neck */}
      <group position={[0, -0.99, -0.03]} rotation={[0, -0.63, 0]} scale={[1, 1, 0.95]}>
        <mesh castShadow rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.3, 0.055, 14, 48, 4.4]} />
          <Gingham map={cloth.band} />
        </mesh>
      </group>
      {SIDES.map((side) => (
        <mesh key={side} castShadow receiveShadow geometry={model.collar} scale={[side, 1, 1]}>
          <Gingham map={cloth.flat} />
        </mesh>
      ))}
      <mesh receiveShadow geometry={model.placket}>
        <Gingham map={cloth.flat} />
      </mesh>
      <mesh receiveShadow geometry={model.pocket}>
        <Gingham map={cloth.flat} />
      </mesh>
      {BUTTONS.map((y, index) => (
        <mesh key={y} position={[0, y, model.buttons[index] + 0.026]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.016, 24]} />
          <Clay color="#f7f4ee" roughness={0.3} clearcoat={0.6} />
        </mesh>
      ))}

      {/* One arm waves; the other hand is in a pocket */}
      {SIDES.map((side) => (
        <group
          key={side}
          ref={side > 0 ? arm : undefined}
          position={[side * 0.61, -1.35, 0]}
          rotation={[0, 0, side > 0 ? 0.15 : -0.22]}
        >
          <mesh castShadow geometry={model.sleeve}>
            <Gingham map={cloth.sleeve} />
          </mesh>
          <mesh castShadow geometry={model.upperArm}>
            <Skin />
          </mesh>
          {side > 0 ? (
            <group ref={forearm} position={[0, -0.6, 0]} rotation={[0, 0, 0.1]}>
              <mesh castShadow geometry={model.foreArm}>
                <Skin />
              </mesh>
              <group position={[0, -0.66, 0]} rotation={[0, 0, Math.PI]} scale={0.98}>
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
          ) : (
            <group position={[0, -0.6, 0]} rotation={[-0.25, 0, 0.43]}>
              <mesh castShadow geometry={model.pocketArm}>
                <Skin />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Khaki shorts */}
      <mesh castShadow geometry={model.hips}>
        <Khaki />
      </mesh>
      {SIDES.map((side) => (
        <group key={side} position={[side * 0.34, 0, 0]}>
          <mesh castShadow geometry={model.shortsLeg} position={[0, -2.72, 0]} scale={[1, 1, 1.2]}>
            <Khaki />
          </mesh>
          <mesh castShadow geometry={model.leg} position={[0, -3.1, 0]}>
            <Skin />
          </mesh>

          {/* A white trainer */}
          <group position={[side * 0.02, FLOOR, -0.03]} rotation={[0, side * 0.22, 0]}>
            <mesh castShadow geometry={model.sole}>
              <Clay color="#e6e1d8" roughness={0.7} clearcoat={0} />
            </mesh>
            <mesh castShadow geometry={model.trainer}>
              <Clay color={SHOE} roughness={0.5} clearcoat={0.15} />
            </mesh>
            {[
              [0.3, 0.27],
              [0.268, 0.34],
              [0.236, 0.41],
            ].map(([y, z]) => (
              <mesh key={z} position={[0, y, z]} rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.014, 0.2, 6, 12]} />
                <Clay color="#d9d5cd" roughness={0.6} clearcoat={0} />
              </mesh>
            ))}
          </group>
        </group>
      ))}

      {/* The base */}
      <mesh receiveShadow geometry={model.base} position={[0, FLOOR, 0.1]}>
        <Clay color="#f3f0e9" roughness={0.45} clearcoat={0.2} />
      </mesh>
    </group>
  );
}
