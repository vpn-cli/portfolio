"use client";

import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { useLenisInstance, LENIS_EXPO_EASING } from "@/components/motion/SmoothScrollProvider";

export interface RailGroup {
  /** The anchor of the half's heading. A group without one has no name over its stops (the result). */
  id?: string;
  /** "High level", "Low level". */
  word?: string;
  stops: { id: string; word: string }[];
}

// The section bar of a system page. It is the casebook's floating pill, with one thing more: the name of each half
// stands over the letters of its chapters, and the half that is being read is marked. It drops in once the cover
// has scrolled away.
export function SystemRail({ groups }: { groups: RailGroup[] }) {
  const [shown, setShown] = useState(false);
  const [stop, setStop] = useState<string | null>(null);
  const [half, setHalf] = useState(-1);
  const { lenis } = useLenisInstance();

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = window.innerHeight * 0.5;
      const passed = (id: string) => {
        const section = document.getElementById(id);
        return section ? section.getBoundingClientRect().top <= line : false;
      };
      let nowStop: string | null = null;
      let nowHalf = -1;
      groups.forEach((group, at) => {
        // A new half begins with its heading: until its first chapter, no letter is open.
        if (group.id && passed(group.id)) {
          nowHalf = at;
          nowStop = null;
        }
        for (const each of group.stops) {
          if (passed(each.id)) {
            nowHalf = at;
            nowStop = each.id;
          }
        }
      });
      setStop(nowStop);
      setHalf(nowHalf);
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
  }, [groups]);

  const go = (id: string) => {
    const section = document.getElementById(id);
    if (!section) return;
    // Land on the chapter's giant letter, which sits a little above the section itself.
    const target = section.closest<HTMLElement>(".cs-chapter") ?? section;
    if (lenis) {
      lenis.scrollTo(target, { offset: -100, duration: 1.2, easing: LENIS_EXPO_EASING });
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 100, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <nav className="cs-rail sy-rail" data-shown={shown} aria-label="The parts of this page" inert={!shown}>
      <TransitionLink href="/projects" trackLocation="case_study_nav" trackLabel="All work" className="cs-rail-back" aria-label="All work">
        <ArrowLeft aria-hidden="true" />
      </TransitionLink>
      <ol>
        {groups.map((group, at) => (
          <li key={group.id ?? at} className="sy-rail-group" data-on={half === at} data-bare={group.stops.length === 0}>
            {group.id && group.word ? (
              <button type="button" className="sy-rail-half" aria-current={half === at ? "true" : undefined} onClick={() => go(group.id!)}>
                {group.word}
              </button>
            ) : (
              <span className="sy-rail-half" aria-hidden="true" />
            )}
            {group.stops.length > 0 && (
              <ol>
                {group.stops.map((each) => (
                  <li key={each.id}>
                    <button
                      type="button"
                      className="cs-rail-stop"
                      aria-current={stop === each.id ? "step" : undefined}
                      aria-label={group.word ? `${group.word}: ${each.word}` : each.word}
                      onClick={() => go(each.id)}
                    >
                      <span aria-hidden="true">{each.word[0]}</span>
                      <span className="cs-rail-rest" aria-hidden="true">
                        <span>{each.word.slice(1)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
