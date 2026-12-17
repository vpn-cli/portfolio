"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRight } from "lucide-react";

// A label that trails the pointer over anything marked data-cursor-label="…".
// Mouse and trackpad only; the native cursor stays.
export function MediaCursor() {
  const [active, setActive] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const springX = useSpring(x, { stiffness: 560, damping: 44, mass: 0.6 });
  const springY = useSpring(y, { stiffness: 560, damping: 44, mass: 0.6 });

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reduced.matches) return;
    setActive(true);

    let current: string | null = null;
    let lastX = -1;
    let lastY = -1;
    let frame = 0;

    const resolve = (target: Element | null) => {
      const host = target?.closest?.("[data-cursor-label]");
      const next = host?.getAttribute("data-cursor-label") || null;
      if (next !== current) {
        current = next;
        setLabel(next);
      }
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      lastX = event.clientX;
      lastY = event.clientY;
      x.set(lastX);
      y.set(lastY);
      resolve(event.target as Element | null);
    };

    // Content moves under a still pointer while the page scrolls.
    const handleScroll = () => {
      if (lastX < 0 || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        resolve(document.elementFromPoint(lastX, lastY));
      });
    };

    const handleLeave = () => {
      current = null;
      setLabel(null);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("scroll", handleScroll);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [x, y]);

  if (!active) return null;

  return (
    <m.div aria-hidden="true" className="media-cursor" style={{ x: springX, y: springY }}>
      <AnimatePresence>
        {label && (
          <m.span
            key={label}
            className="media-cursor-label"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0 }}
            transition={{ type: "spring", visualDuration: 0.24, bounce: 0.28 }}
          >
            {label}
            <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
          </m.span>
        )}
      </AnimatePresence>
    </m.div>
  );
}
