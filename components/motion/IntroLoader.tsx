"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import type Lenis from "lenis";
import { markPageRevealed, whenRevealIs } from "@/lib/page-reveal";
import { playOnArrival, prepareSound } from "@/components/feedback/sound";
import "./loader.css";

gsap.registerPlugin(useGSAP);

// Hello in a few languages, landing on Namaste.
const GREETINGS = [
  { text: "Hello", lang: "en" },
  { text: "Bonjour", lang: "fr" },
  { text: "Ciao", lang: "it" },
  { text: "Olá", lang: "pt" },
  { text: "こんにちは", lang: "ja" },
  { text: "Hallo", lang: "de" },
  { text: "नमस्ते", lang: "hi" },
];
const WORD_S = 0.14;
const LAST_WORD_S = 0.52;
const GREETINGS_MS = ((GREETINGS.length - 2) * WORD_S + LAST_WORD_S) * 1000;

// How long the intro may wait for the page underneath, the latest it may start to leave, and when it
// leaves whatever it is doing (ms after the page began to load).
const MAX_HOLD_MS = 2000;
const LATEST_EXIT_MS = 5000;
const FAILSAFE_MS = 9000;

const SEEN_KEY = "portfolio-intro-seen";

// When the browser holds the arrival sound back, it plays with the visitor's first press if that
// comes within this long (ms); later than that it would no longer belong to the page arriving.
const ARRIVAL_WAIT_MS = 10000;

export function IntroLoader({
  lenis,
  onReveal,
  skipRef,
}: {
  lenis: Lenis | null;
  onReveal: () => void;
  skipRef: React.MutableRefObject<(() => void) | null>;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const runningRef = useRef(true);
  const lenisRef = useRef<Lenis | null>(lenis);
  const onRevealRef = useRef(onReveal);
  onRevealRef.current = onReveal;

  // Lenis is created after this mounts; hold it still until the intro lifts.
  useEffect(() => {
    lenisRef.current = lenis;
    if (lenis && runningRef.current) lenis.stop();
  }, [lenis]);

  useGSAP(
    (_, contextSafe) => {
      const root = rootRef.current;
      const panel = panelRef.current;
      const cap = capRef.current;
      const line = lineRef.current;
      const word = wordRef.current;
      if (!root || !panel || !cap || !line || !word) return;

      let revealed = false;
      const reveal = () => {
        if (revealed) return;
        revealed = true;
        runningRef.current = false;
        root.style.pointerEvents = "none";
        window.scrollTo(0, 0);
        const activeLenis = lenisRef.current;
        if (activeLenis) {
          activeLenis.scrollTo(0, { immediate: true, force: true });
          activeLenis.start();
        }
        onRevealRef.current();
        markPageRevealed();
        playOnArrival("landing", ARRIVAL_WAIT_MS);
      };

      const finish = () => {
        reveal();
        root.style.display = "none";
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finish();
        return;
      }

      // The failsafe in loader.css is for when scripts never run. If it has hidden the intro already,
      // the page is on show: reveal it now. Otherwise this script takes over, with a failsafe of its own.
      if (getComputedStyle(root).visibility === "hidden") {
        finish();
        return;
      }
      root.style.animation = "none";

      let seen = false;
      try {
        seen = sessionStorage.getItem(SEEN_KEY) === "1";
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}

      // The first word stays up while the page underneath builds what it needs (the home stage, in 3D)
      // and the last until all of it is ready, so the words change and the panel lifts with nothing
      // heavy running. Each wait ends by `latest`.
      let current: gsap.core.Animation | undefined;
      let frame = 0;
      let stopWaiting = () => {};
      // A step starts on a fresh frame: after a long task GSAP's clock is behind, and a step started
      // then would jump ahead by the time lost.
      const after = (stage: "built" | "ready", latest: number, next: () => void) => () => {
        const wait = Math.min(MAX_HOLD_MS, latest - performance.now());
        stopWaiting = whenRevealIs(stage, () => (frame = requestAnimationFrame(() => next())), wait);
      };

      let leaving = false;
      const leave = contextSafe!(() => {
        if (leaving) return;
        leaving = true;
        clearTimeout(failsafe);
        const exit = gsap.timeline({ onComplete: finish });
        exit.to(line, { yPercent: -70, autoAlpha: 0, duration: 0.42, ease: "power2.in" }, 0);
        exit.to(panel, { yPercent: -100, duration: 0.95, ease: "power4.inOut" }, 0);
        exit.fromTo(cap, { scaleY: 1 }, { scaleY: 0, duration: 0.95, ease: "power2.inOut" }, 0);
        exit.call(reveal, [], 0.32);
        current = exit;
      });

      // Each word gets its full time even if the page stalls: a stall holds a word longer instead of
      // skipping the ones that were due.
      // The sound of the page arriving is made ready while the last word holds still.
      const greet = contextSafe!((index: number) => {
        word.textContent = GREETINGS[index].text;
        word.lang = GREETINGS[index].lang;
        const last = index === GREETINGS.length - 1;
        if (last) prepareSound();
        current = last
          ? gsap.delayedCall(LAST_WORD_S, after("ready", LATEST_EXIT_MS, leave))
          : gsap.delayedCall(WORD_S, () => greet(index + 1));
      });

      // A reload in the same visit: just the first word, then away.
      if (seen) prepareSound();
      current = seen
        ? gsap.delayedCall(0.32, after("ready", LATEST_EXIT_MS, leave))
        : gsap.delayedCall(0.42, after("built", LATEST_EXIT_MS - GREETINGS_MS, () => greet(1)));

      const stop = () => {
        current?.kill();
        cancelAnimationFrame(frame);
        stopWaiting();
      };
      const failsafe = setTimeout(() => {
        stop();
        leave();
      }, Math.max(0, FAILSAFE_MS - performance.now()));

      skipRef.current = () => {
        stop();
        clearTimeout(failsafe);
        finish();
      };

      return () => {
        cancelAnimationFrame(frame);
        stopWaiting();
        clearTimeout(failsafe);
        skipRef.current = null;
      };
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} id="initial-loader" aria-hidden="true" className="intro-root">
      <div ref={panelRef} className="intro-panel">
        <p ref={lineRef} className="intro-line">
          <span className="intro-greet">
            <span className="intro-dot" />
            <span ref={wordRef} lang="en">
              Hello
            </span>
          </span>
        </p>
        <div ref={capRef} className="intro-cap" />
      </div>
    </div>
  );
}
