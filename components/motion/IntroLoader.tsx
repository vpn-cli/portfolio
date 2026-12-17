"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import type Lenis from "lenis";
import { markPageRevealed } from "@/lib/page-reveal";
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

const SEEN_KEY = "portfolio-intro-seen";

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
    () => {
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
      };

      const finish = () => {
        reveal();
        root.style.display = "none";
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finish();
        return;
      }

      let seen = false;
      try {
        seen = sessionStorage.getItem(SEEN_KEY) === "1";
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}

      const tl = gsap.timeline({ onComplete: finish });

      if (seen) {
        // A reload in the same visit: just the greeting, then away.
        tl.to({}, { duration: 0.32 });
      } else {
        tl.to({}, { duration: 0.42 });
        GREETINGS.slice(1).forEach((greeting, i) => {
          const last = i === GREETINGS.length - 2;
          tl.call(() => {
            word.textContent = greeting.text;
            word.lang = greeting.lang;
          });
          tl.to({}, { duration: last ? 0.52 : 0.14 });
        });
      }

      tl.addLabel("exit");
      tl.to(line, { yPercent: -70, autoAlpha: 0, duration: 0.42, ease: "power2.in" }, "exit");
      tl.to(panel, { yPercent: -100, duration: 0.95, ease: "power4.inOut" }, "exit");
      tl.fromTo(cap, { scaleY: 1 }, { scaleY: 0, duration: 0.95, ease: "power2.inOut" }, "exit");
      tl.call(reveal, [], "exit+=0.32");

      skipRef.current = () => {
        tl.kill();
        finish();
      };

      return () => {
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
