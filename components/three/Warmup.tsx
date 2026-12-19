"use client";

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import type * as THREE from "three";

// Readies a scene before anyone sees it, for a canvas held at frameloop="never" until `onWarm`.
// three.js compiles the shaders of every object, the hidden ones too, without holding up the page
// (`onBuilt` says the page is free again); then one unseen frame with everything showing builds the
// shadow and lighting passes and uploads the shapes. Shown cold, a scene does all of that in its first
// frame and freezes the page meanwhile.
export function Warmup({ onBuilt, onWarm }: { onBuilt?: () => void; onWarm: () => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const handlers = useRef({ onBuilt, onWarm });
  handlers.current = { onBuilt, onWarm };

  useEffect(() => {
    let live = true;
    const compiled = gl.compileAsync(scene, camera);
    handlers.current.onBuilt?.();
    compiled.then(() => {
      if (!live) return;
      const hidden: THREE.Object3D[] = [];
      scene.traverse((object) => {
        if (object.visible) return;
        hidden.push(object);
        object.visible = true;
      });
      gl.render(scene, camera);
      hidden.forEach((object) => (object.visible = false));
      gl.clear();
      handlers.current.onWarm();
    });
    return () => {
      live = false;
    };
  }, [gl, scene, camera]);

  return null;
}
