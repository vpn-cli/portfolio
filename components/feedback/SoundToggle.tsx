"use client";

import { m } from "motion/react";
import { useSound } from "./FeedbackProvider";

const BARS = [0.45, 0.9, 0.6, 1];

// Four small bars: flat when sounds are off, gently moving when they are on.
export function SoundToggle({ className = "" }: { className?: string }) {
  const { soundOn, toggleSound } = useSound();

  return (
    <button
      type="button"
      data-sound="custom"
      data-press
      onClick={toggleSound}
      aria-pressed={soundOn}
      aria-label={soundOn ? "Turn interface sounds off" : "Turn interface sounds on"}
      title={soundOn ? "Sounds on" : "Sounds off"}
      className={`fb-round-btn ${className}`}
    >
      <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
        {BARS.map((peak, i) => (
          <m.span
            key={i}
            className="block w-[2.5px] rounded-full bg-current"
            style={{ height: 16, originY: 1 }}
            initial={false}
            animate={
              soundOn
                ? { scaleY: [0.25, peak, 0.35, peak * 0.8, 0.25] }
                : { scaleY: peak * 0.42 }
            }
            transition={
              soundOn
                ? { duration: 1.1 + i * 0.17, repeat: Infinity, ease: "easeInOut", delay: i * 0.08 }
                : { type: "spring", visualDuration: 0.3, bounce: 0.2 }
            }
          />
        ))}
      </span>
    </button>
  );
}
