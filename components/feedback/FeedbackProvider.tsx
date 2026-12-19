"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { Toaster } from "sonner";
import { MediaCursor } from "./MediaCursor";
import { PRESSABLE, cueFor, isSilenced, radioStep } from "./cues";
import {
  SOUND_STORAGE_KEY,
  playSound,
  primeSound,
  renderSound,
  setSoundEnabled,
} from "./sound";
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

/** Where an element sits across the screen, from 0 at the left edge to 1 at the right. */
function across(el: Element) {
  const box = el.getBoundingClientRect();
  return (box.left + box.width / 2) / window.innerWidth;
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  // Sounds are on for everyone until a visitor turns them off; that choice is remembered.
  const [soundOn, setSoundOn] = useState(true);
  const soundOnRef = useRef(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(SOUND_STORAGE_KEY) === "off") {
        setSoundEnabled(false);
        soundOnRef.current = false;
        setSoundOn(false);
      }
    } catch {}
  }, []);

  // Every press makes a sound that fits it, when sounds are on. It is heard on the press, from
  // the side of the screen it happened on.
  useEffect(() => {
    const press = (target: EventTarget | null, x?: number) => {
      const el = (target as Element | null)?.closest?.(PRESSABLE);
      if (!el) return;
      const cue = cueFor(el);
      if (cue) playSound(cue.name, { x: x ?? across(el), step: cue.step });
    };

    const handlePointer = (event: PointerEvent) => {
      if (event.button !== 0) return;
      press(event.target, event.clientX / window.innerWidth);
    };

    // Enter or Space on a button or link arrives as a click with no pointer behind it.
    const handleClick = (event: MouseEvent) => {
      if (event.isTrusted && event.detail === 0) press(event.target);
    };

    // Radio buttons and checkboxes are heard when they change, by click or by arrow key.
    const handleChange = (event: Event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || isSilenced(input)) return;
      const x = across(input.closest("label") ?? input);
      if (input.type === "radio") playSound("select", { x, step: radioStep(input) });
      else if (input.type === "checkbox") playSound(input.checked ? "select" : "deselect", { x, step: 2 });
    };

    // A phone lets audio start only once a touch ends, so every gesture also wakes it.
    const wake = () => primeSound();

    const options = { capture: true, passive: true };
    document.addEventListener("pointerdown", handlePointer, options);
    document.addEventListener("click", handleClick, options);
    document.addEventListener("change", handleChange, options);
    document.addEventListener("pointerup", wake, options);
    document.addEventListener("keydown", wake, options);

    if (process.env.NODE_ENV === "development") {
      (window as unknown as { __uiSound?: object }).__uiSound = { playSound, renderSound };
    }

    return () => {
      document.removeEventListener("pointerdown", handlePointer, options);
      document.removeEventListener("click", handleClick, options);
      document.removeEventListener("change", handleChange, options);
      document.removeEventListener("pointerup", wake, options);
      document.removeEventListener("keydown", wake, options);
    };
  }, []);

  const toggleSound = useCallback(() => {
    const next = !soundOnRef.current;
    soundOnRef.current = next;
    if (next) {
      setSoundEnabled(true);
      playSound("sound-on");
    } else {
      // The goodbye is heard before the sound goes off.
      playSound("sound-off");
      setSoundEnabled(false);
    }
    setSoundOn(next);
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, next ? "on" : "off");
    } catch {}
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
