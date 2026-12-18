"use client";

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import MascotPoster from "@/components/three/MascotPoster";
import type { MascotSceneProps } from "@/components/three/MascotScene";
import { MASCOT } from "@/content/story";
import { deferUntilIdle, trackEvent } from "@/lib/analytics";

// three.js stays in its own chunk; the drawing stands in until it has loaded.
const MascotScene = dynamic(() => import("@/components/three/MascotScene"), {
  ssr: false,
  loading: () => <MascotPoster />,
});

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? <MascotPoster /> : this.props.children;
  }
}

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

// The mascot in 3D, or as a drawing where WebGL is missing or the scene fails.
export function MascotFigure(props: Pick<MascotSceneProps, "talking" | "wave" | "blush" | "onReact">) {
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const startedAt = useRef(0);

  const reportFailure = useCallback((reason: "no_webgl" | "load_error") => {
    setWebgl(false);
    deferUntilIdle(() => trackEvent("byte_scene_failed", { reason }));
  }, []);

  useEffect(() => {
    startedAt.current = performance.now();
    if (hasWebGL()) setWebgl(true);
    else reportFailure("no_webgl");
    const seen = setTimeout(() => deferUntilIdle(() => trackEvent("byte_viewed", {})), 1000);
    return () => clearTimeout(seen);
  }, [reportFailure]);

  if (!webgl) {
    return (
      <button type="button" aria-label={MASCOT} className="mascot-drawing" onClick={() => props.onReact("pat", null)}>
        <MascotPoster />
      </button>
    );
  }

  return (
    <SceneBoundary onError={() => reportFailure("load_error")}>
      <MascotScene {...props} loadStartTime={startedAt.current} onLoadError={() => reportFailure("load_error")} />
    </SceneBoundary>
  );
}
