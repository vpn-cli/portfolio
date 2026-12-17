"use client";

import { m } from "motion/react";
import { VolumeX } from "lucide-react";
import { useSound } from "./FeedbackProvider";

const BARS = [0.55, 1, 0.7, 0.9];

// A muted speaker when sounds are off, four moving bars when they are on.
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
      {soundOn ? (
        <span className="flex h-4 items-center gap-[3px]" aria-hidden="true">
          {BARS.map((peak, i) => (
            <m.span
              key={i}
              className="block h-4 w-[2.5px] rounded-full bg-current"
              initial={{ scaleY: 0.2 }}
              animate={{ scaleY: [0.25, peak, 0.35, peak * 0.8, 0.25] }}
              transition={{ duration: 1.1 + i * 0.17, repeat: Infinity, ease: "easeInOut", delay: i * 0.08 }}
            />
          ))}
        </span>
      ) : (
        <VolumeX className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}
