"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { m, type HTMLMotionProps } from "motion/react";
import { BEND, brightnessBehind, canBendBackdrop, lensMap } from "./glass";

const RADIUS = 28;

// A speech bubble in the manner of Apple's Liquid Glass: it takes its colour from what is behind it,
// bends it at the rim, and turns its own text dark or light to stay readable.
export function GlassBubble({ children, ...props }: Omit<HTMLMotionProps<"div">, "children"> & { children: ReactNode }) {
  const filterId = `glass-${useId().replace(/\W/g, "")}`;
  const [bubble, setBubble] = useState<HTMLDivElement | null>(null);
  const [lens, setLens] = useState<{ width: number; height: number; map: string } | null>(null);
  const [tone, setTone] = useState<"light" | "dark">("light");

  // The rim's map has to match the bubble, which grows and shrinks with each line.
  useEffect(() => {
    if (!bubble || !canBendBackdrop()) return;
    const observer = new ResizeObserver(() => {
      const width = bubble.offsetWidth;
      const height = bubble.offsetHeight;
      const map = width && height ? lensMap(width, height, RADIUS) : null;
      if (map) setLens({ width, height, map });
    });
    observer.observe(bubble);
    return () => observer.disconnect();
  }, [bubble]);

  // The page scrolls, videos play and project colours fade behind it, so keep looking.
  useEffect(() => {
    if (!bubble) return;
    const own = bubble.parentElement ?? bubble;
    const look = () => {
      // Only what is behind the words counts: the buttons below may sit on something else entirely.
      const words = bubble.querySelector("p") ?? bubble;
      const brightness = brightnessBehind(words.getBoundingClientRect(), own);
      if (brightness === null) return;
      // Dark glass is for backgrounds that are really dark: a recording that dims behind its own dialog
      // stays on light glass. The gap between the two thresholds keeps it from flickering.
      setTone((now) => (brightness > (now === "light" ? 0.34 : 0.48) ? "light" : "dark"));
    };
    look();
    const timer = setInterval(look, 350);
    return () => clearInterval(timer);
  }, [bubble]);

  return (
    <m.div
      {...props}
      ref={setBubble}
      data-tone={tone}
      className="glass-bubble"
      style={lens ? { backdropFilter: `blur(5px) url(#${filterId}) saturate(1.7)` } : undefined}
    >
      {lens && (
        <svg aria-hidden="true" width="0" height="0" className="absolute">
          <filter
            id={filterId}
            x="0"
            y="0"
            width={lens.width}
            height={lens.height}
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage href={lens.map} x="0" y="0" width={lens.width} height={lens.height} result="lens" />
            <feDisplacementMap in="SourceGraphic" in2="lens" scale={BEND * 2} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      {children}
    </m.div>
  );
}
