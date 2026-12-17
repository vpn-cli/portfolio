"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "motion/react";
import { ArrowDown, ArrowRight, Volume2, VolumeX, X } from "lucide-react";
import { storyFor } from "@/content/byte-story";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { LENIS_EXPO_EASING, useLenisInstance } from "@/components/motion/SmoothScrollProvider";
import type { ByteReaction } from "@/components/three/ByteScene";
import { trackEvent } from "@/lib/analytics";
import { whenPageRevealed } from "@/lib/page-reveal";
import { ByteFigure } from "./ByteFigure";
import "./byte.css";

const QUIET_KEY = "portfolio-byte";
const WORD_MS = 95;

const REACTIONS: Record<Exclude<ByteReaction, "pat">, string> = {
  wave: "Hi!",
  dance: "Yay!",
  dizzy: "Whoa. Everything is spinning.",
};

// Byte stands in the corner of every page that has a story and tells it as its sections scroll by.
export function ByteNarrator() {
  const pathname = usePathname();
  const { lenis } = useLenisInstance();
  const chapters = useMemo(() => storyFor(pathname), [pathname]);

  const [present, setPresent] = useState(false);
  const [at, setAt] = useState<{ chapter: number; line: number } | null>(null);
  const [open, setOpen] = useState(false);
  // A short reply to being patted, said before the story goes on.
  const [aside, setAside] = useState<string | null>(null);
  const [talking, setTalking] = useState(false);
  const [held, setHeld] = useState(false);
  const [aloud, setAloud] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [wave, setWave] = useState(0);

  const heard = useRef(new Set<string>());
  const current = useRef<number | null>(null);
  const quietRef = useRef(false);

  const keyOf = useCallback((index: number) => `${pathname}#${chapters[index].id}`, [pathname, chapters]);

  useEffect(() => {
    try {
      if (localStorage.getItem(QUIET_KEY) === "quiet") {
        quietRef.current = true;
        setQuiet(true);
      }
    } catch {}
  }, []);

  // Wait for the page to be uncovered, then follow whichever section is in the middle of the screen.
  useEffect(() => {
    setAt(null);
    setOpen(false);
    setAside(null);
    current.current = null;
    if (!chapters.length) return;

    let observer: IntersectionObserver | undefined;
    let arrive: ReturnType<typeof setTimeout> | undefined;
    let settle: ReturnType<typeof setTimeout> | undefined;

    const enter = (index: number) => {
      if (current.current === index) return;
      if (current.current === null) setWave((count) => count + 1);
      current.current = index;
      setAside(null);
      if (heard.current.has(keyOf(index))) {
        setAt({ chapter: index, line: chapters[index].lines.length - 1 });
        setOpen(false);
        return;
      }
      if (!quietRef.current) heard.current.add(keyOf(index));
      setAt({ chapter: index, line: 0 });
      setOpen(true);
    };

    const stop = whenPageRevealed(() => {
      arrive = setTimeout(() => {
        setPresent(true);
        const targets = chapters.map((chapter) => document.querySelector(chapter.target));
        if (process.env.NODE_ENV === "development") {
          const missing = chapters.filter((_, index) => !targets[index]).map((chapter) => chapter.target);
          if (missing.length) console.warn(`Byte has no section to stand in for: ${missing.join(", ")}`);
        }
        observer = new IntersectionObserver(
          (entries) => {
            const arrived = entries.find((entry) => entry.isIntersecting);
            if (!arrived) return;
            clearTimeout(settle);
            settle = setTimeout(() => enter(targets.indexOf(arrived.target)), 300);
          },
          { rootMargin: "-45% 0px -45% 0px" }
        );
        targets.forEach((target) => target && observer!.observe(target));
      }, 1100);
    });

    return () => {
      stop();
      clearTimeout(arrive);
      clearTimeout(settle);
      observer?.disconnect();
    };
  }, [chapters, keyOf]);

  const chapter = at ? chapters[at.chapter] : undefined;
  const line = at && chapter ? chapter.lines[at.line] : undefined;
  const touch = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
  const said = open && !quiet ? aside ?? (touch ? line?.touch : undefined) ?? line?.text ?? null : null;
  const words = useMemo(() => said?.split(" ") ?? [], [said]);
  const hasMoreLines = Boolean(at && chapter && at.line < chapter.lines.length - 1);

  // Byte's mouth moves for as long as the line takes: the voice if it's on, else the words appearing.
  useEffect(() => {
    if (!said) {
      setTalking(false);
      setHeld(false);
      return;
    }
    setTalking(true);
    if (aloud && "speechSynthesis" in window) {
      const speech = new SpeechSynthesisUtterance(said);
      speech.lang = "en";
      speech.pitch = 1.35;
      speech.rate = 1.04;
      speech.onend = () => setTalking(false);
      speech.onerror = () => setTalking(false);
      window.speechSynthesis.speak(speech);
      return () => {
        speech.onend = null;
        speech.onerror = null;
        window.speechSynthesis.cancel();
      };
    }
    const done = setTimeout(() => setTalking(false), said.split(" ").length * WORD_MS + 200);
    return () => clearTimeout(done);
  }, [said, aloud]);

  // Leave time to read, then go on to the next line or step back. Pointing at the bubble holds it.
  useEffect(() => {
    if (!said || talking || held) return;
    const pause = (aside ? 900 : hasMoreLines ? 700 : 4200) + (aloud ? 0 : said.length * 34);
    const timer = setTimeout(() => {
      if (aside) setAside(null);
      else if (hasMoreLines) setAt((now) => now && { ...now, line: now.line + 1 });
      else setOpen(false);
    }, pause);
    return () => clearTimeout(timer);
  }, [said, talking, held, aside, hasMoreLines, aloud]);

  const nextTarget = () => {
    if (!at) return null;
    for (let index = at.chapter + 1; index < chapters.length; index++) {
      const element = document.querySelector<HTMLElement>(chapters[index].target);
      if (element) return { index, element };
    }
    return null;
  };

  const goOn = () => {
    if (!at || !chapter) return;
    trackEvent("byte_story", { action: "next", chapter: keyOf(at.chapter) });
    setAside(null);
    if (hasMoreLines) {
      setAt({ ...at, line: at.line + 1 });
      return;
    }
    const next = nextTarget();
    if (!next) return;
    // Asked for, so it is told even if it was told before.
    heard.current.delete(keyOf(next.index));
    if (lenis) lenis.scrollTo(next.element, { offset: -16, duration: 1.6, easing: LENIS_EXPO_EASING });
    else next.element.scrollIntoView();
  };

  const setQuietMode = (value: boolean) => {
    quietRef.current = value;
    setQuiet(value);
    if (at) trackEvent("byte_story", { action: value ? "quiet" : "resume", chapter: keyOf(at.chapter) });
    try {
      if (value) localStorage.setItem(QUIET_KEY, "quiet");
      else localStorage.removeItem(QUIET_KEY);
    } catch {}
  };

  const react = (reaction: ByteReaction, pats: number | null) => {
    if (quiet) {
      setQuietMode(false);
      setAt((now) => now && { ...now, line: 0 });
      setOpen(true);
      return;
    }
    if (reaction === "pat") {
      setAside(pats ? `That’s pat number ${pats.toLocaleString("en-US")}. Thank you.` : "Hehe. Thank you.");
    } else {
      setAside(REACTIONS[reaction]);
    }
    setOpen(true);
  };

  const toggleAloud = () => {
    if (at) trackEvent("byte_story", { action: aloud ? "voice_off" : "voice_on", chapter: keyOf(at.chapter) });
    setAloud((value) => !value);
  };

  return (
    <AnimatePresence>
      {present && chapters.length > 0 && (
        <m.aside
          key="byte"
          aria-label="Byte, who tells the story of this page"
          className={pathname === "/projects" ? "byte byte-under-demo" : "byte"}
          initial={{ y: 180 }}
          animate={{ y: 0 }}
          exit={{ y: 180 }}
          transition={{ type: "spring", stiffness: 190, damping: 19 }}
        >
          <AnimatePresence>
            {said && (
              <m.div
                key="bubble"
                className="byte-bubble"
                initial={{ opacity: 0, scale: 0.8, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 8, transition: { duration: 0.16 } }}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
                onPointerLeave={() => setHeld(false)}
                onFocus={(event) => event.target.matches(":focus-visible") && setHeld(true)}
                onBlur={() => setHeld(false)}
              >
                <p key={said} className="byte-text">
                  {words.map((word, index) => (
                    <span key={index}>
                      <span className="byte-word" style={{ animationDelay: `${index * WORD_MS}ms` }}>
                        {word}
                      </span>{" "}
                    </span>
                  ))}
                </p>
                <div className="byte-actions">
                  {!hasMoreLines && chapter?.link ? (
                    <TransitionLink
                      href={chapter.link.href}
                      trackLocation="byte_story"
                      trackLabel={chapter.link.label}
                      className="byte-next"
                      data-press
                    >
                      {chapter.link.label}
                      <ArrowRight aria-hidden="true" />
                    </TransitionLink>
                  ) : (
                    <button type="button" className="byte-next" data-press onClick={goOn}>
                      Next
                      <ArrowDown aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    className="byte-icon ml-auto"
                    aria-pressed={aloud}
                    aria-label="Read the story aloud"
                    title={aloud ? "Stop reading aloud" : "Read aloud"}
                    onClick={toggleAloud}
                  >
                    {aloud ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
                  </button>
                  <button
                    type="button"
                    className="byte-icon"
                    aria-label="Stop the story"
                    title="Stop the story"
                    onClick={() => setQuietMode(true)}
                  >
                    <X aria-hidden="true" />
                  </button>
                </div>
              </m.div>
            )}
          </AnimatePresence>

          <div className="byte-figure">
            <ByteFigure talking={talking} wave={wave} onReact={react} />
          </div>
        </m.aside>
      )}
    </AnimatePresence>
  );
}
