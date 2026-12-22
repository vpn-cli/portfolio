"use client";

import { createContext, useContext, useEffect } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { Toaster } from "sonner";
import { playSound, renderSound } from "./sound";
import { useSoundCues, useSoundEnabled } from "woodnote/react";
import { MediaCursor } from "./MediaCursor";
import "./feedback.css";

interface SoundContextValue {
  soundOn: boolean;
  toggleSound: () => void;
}

const SoundContext = createContext<SoundContextValue>({
  soundOn: true,
  toggleSound: () => {},
});

export const useSound = () => useContext(SoundContext);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  // Sounds are on for everyone until a visitor turns them off; that choice is remembered.
  const [soundOn, toggleSound] = useSoundEnabled();

  // Every press makes a sound that fits it, when sounds are on. It is heard on the press, from
  // the side of the screen it happened on.
  useSoundCues();

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      (window as unknown as { __uiSound?: object }).__uiSound = { playSound, renderSound };
    }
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
