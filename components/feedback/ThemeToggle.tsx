"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/motion/ThemeProvider";
import { notify } from "./notify";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && theme === "dark";

  const handleClick = () => {
    // The theme change makes its own sound, so the toast stays quiet.
    toggleTheme();
    notify(isDark ? "Light theme" : "Dark theme", undefined, "none");
  };

  return (
    <button
      type="button"
      data-sound="custom"
      data-press
      onClick={handleClick}
      suppressHydrationWarning
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={`fb-round-btn overflow-hidden ${className}`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span
          key={isDark ? "sun" : "moon"}
          className="flex"
          initial={{ y: 18, rotate: -60, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -18, rotate: 60, opacity: 0 }}
          transition={{ type: "spring", visualDuration: 0.32, bounce: 0.3 }}
        >
          {isDark ? (
            <Sun className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Moon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
          )}
        </m.span>
      </AnimatePresence>
    </button>
  );
}
