"use client";

import { useEffect, useRef, useState } from "react";

// "150+", "~50%": the number in the middle counts up the first time it comes on screen.
const PARTS = /^(\D*)(\d+)(\D*)$/;
const COUNT_MS = 1100;

/** A figure that counts up once when scrolled to. The sentence beside it says the same number, so
    screen readers skip this one rather than hear it count. */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    const parts = value.match(PARTS);
    if (!el || !parts) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Already on screen when the page opens: leave the real number where it is.
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) return;

    const [, before, digits, after] = parts;
    const target = Number(digits);
    setShown(`${before}0${after}`);

    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / COUNT_MS);
          const eased = 1 - Math.pow(1 - t, 3);
          setShown(`${before}${Math.round(target * eased)}${after}`);
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className={className} aria-hidden="true">
      {shown}
    </span>
  );
}
