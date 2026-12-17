"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { Toaster } from "sonner";
import { MediaCursor } from "./MediaCursor";
import { SOUND_STORAGE_KEY, playSound, setSoundEnabled } from "./sound";
import "./feedback.css";

interface SoundContextValue {
  soundOn: boolean;
  toggleSound: () => void;
}

const SoundContext = createContext<SoundContextValue>({
  soundOn: false,
  toggleSound: () => {},
});

export const useSound = () => useContext(SoundContext);

const TAPPABLE =
  "a[href], button:not(:disabled), [role='button'], summary, label[for]";

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(SOUND_STORAGE_KEY) === "on") {
        setSoundEnabled(true);
        setSoundOn(true);
      }
    } catch {}
  }, []);

  // One quiet tap for every press on something clickable, when sounds are on.
  useEffect(() => {
    const handlePress = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const target = (event.target as Element | null)?.closest?.(TAPPABLE);
      if (!target || target.closest("[data-sound='custom']")) return;
      playSound("tap");
    };
    document.addEventListener("pointerdown", handlePress, {
      capture: true,
      passive: true,
    });
    return () =>
      document.removeEventListener("pointerdown", handlePress, {
        capture: true,
      });
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((previous) => {
      const next = !previous;
      if (next) {
        setSoundEnabled(true);
        playSound("toggle-on");
      } else {
        playSound("toggle-off");
        setSoundEnabled(false);
      }
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, next ? "on" : "off");
      } catch {}
      return next;
    });
  }, []);

  return (
    <SoundContext.Provider value={{ soundOn, toggleSound }}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          {children}
          <MediaCursor />
          <Toaster
            position="bottom-center"
            offset={28}
            gap={10}
            visibleToasts={3}
            duration={2200}
            toastOptions={{
              unstyled: true,
              classNames: {
                toast: "fb-toast",
                title: "fb-toast-title",
                description: "fb-toast-description",
              },
            }}
          />
        </MotionConfig>
      </LazyMotion>
    </SoundContext.Provider>
  );
}
