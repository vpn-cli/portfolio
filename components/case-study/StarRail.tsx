"use client";

import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { useLenisInstance, LENIS_EXPO_EASING } from "@/components/motion/SmoothScrollProvider";

const STOPS = [
  { id: "situation", word: "Situation" },
  { id: "task", word: "Task" },
  { id: "action", word: "Action" },
  { id: "result", word: "Result" },
] as const;

// The four chapters as one floating pill. It drops in once the cover has scrolled away, and
// the letter of the chapter being read opens into its whole word.
export function StarRail() {
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const { lenis } = useLenisInstance();

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = window.innerHeight * 0.5;
      let current: string | null = null;
      for (const stop of STOPS) {
        const section = document.getElementById(stop.id);
        if (section && section.getBoundingClientRect().top <= line) current = stop.id;
      }
      setActive(current);
      const cover = document.getElementById("hook");
      setShown(cover ? cover.getBoundingClientRect().bottom < window.innerHeight * 0.55 : false);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  const go = (id: string) => {
    const section = document.getElementById(id);
    if (!section) return;
    // Land on the chapter's giant letter, which sits a little above the section itself.
    const target = section.closest<HTMLElement>(".cs-chapter") ?? section;
    if (lenis) {
      lenis.scrollTo(target, { offset: -84, duration: 1.2, easing: LENIS_EXPO_EASING });
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - 84,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <nav className="cs-rail" data-shown={shown} aria-label="Chapters" inert={!shown}>
      <TransitionLink
        href="/projects"
        trackLocation="case_study_nav"
        trackLabel="All work"
        className="cs-rail-back"
        aria-label="All work"
      >
        <ArrowLeft aria-hidden="true" />
      </TransitionLink>
      <ol>
        {STOPS.map((stop) => (
          <li key={stop.id}>
            <button
              type="button"
              className="cs-rail-stop"
              aria-current={active === stop.id ? "step" : undefined}
              aria-label={stop.word}
              onClick={() => go(stop.id)}
            >
              <span aria-hidden="true">{stop.word[0]}</span>
              <span className="cs-rail-rest" aria-hidden="true">
                <span>{stop.word.slice(1)}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
