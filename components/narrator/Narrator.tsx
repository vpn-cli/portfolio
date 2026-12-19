"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "motion/react";
import { ArrowDown, ArrowRight, Volume2, VolumeX, X } from "lucide-react";
import { ASKS, MASCOT, PAT_REPLIES, REPLIES, TYPING_REACTIONS, storyFor } from "@/content/story";
import { TYPING_RESULT_EVENT, tierOf, type ResultTier, type TypingResultDetail } from "@/components/typing/best";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { LENIS_EXPO_EASING, useLenisInstance } from "@/components/motion/SmoothScrollProvider";
import type { MascotReaction } from "@/components/three/MascotScene";
import { trackEvent } from "@/lib/analytics";
import { whenPageRevealed } from "@/lib/page-reveal";
import { GlassBubble } from "./GlassBubble";
import { MascotFigure } from "./MascotFigure";
import { GIGGLE, playSound, speak, unlockVoice, warmSound, warmVoice } from "./voice";
import "./narrator.css";

const QUIET_KEY = "portfolio-story";
const WORD_MS = 95;
// Left alone with nothing to say, she asks for a pat: after a while, then less often, a few times a page.
const FIRST_ASK_MS = 40_000;
const NEXT_ASK_MS = 90_000;
const ASKS_PER_PAGE = 3;

// Something said outside the story: a reply to a poke, or a request for a pat.
interface Aside {
  text: string;
  // What the voice says. A pat reply shows "Hehe" and the pat count, which the voice leaves to the giggle.
  voice: string;
  // A sound played before the words.
  lead?: string;
  blush?: boolean;
  // How long it stays after it has been said.
  linger: number;
  // Whether the story line it interrupted comes back afterwards.
  resume: boolean;
}

// The mascot stands in the corner of every page that has a story and tells it as its sections scroll by.
export function Narrator() {
  const pathname = usePathname();
  const { lenis } = useLenisInstance();
  const chapters = useMemo(() => storyFor(pathname), [pathname]);

  const [present, setPresent] = useState(false);
  const [at, setAt] = useState<{ chapter: number; line: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [aside, setAside] = useState<Aside | null>(null);
  // She blushes each time this goes up.
  const [blush, setBlush] = useState(0);
  const [talking, setTalking] = useState(false);
  const [held, setHeld] = useState(false);
  const [aloud, setAloud] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [wave, setWave] = useState(0);

  const heard = useRef(new Set<string>());
  const current = useRef<number | null>(null);
  const quietRef = useRef(false);
  const patTurn = useRef(0);
  const askTurn = useRef(0);
  const asksHere = useRef(0);
  const reactionTurns = useRef<Partial<Record<ResultTier, number>>>({});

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
    asksHere.current = 0;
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
          if (missing.length) console.warn(`The story has chapters without a section: ${missing.join(", ")}`);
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
  const said = open && !quiet ? aside?.text ?? (touch ? line?.touch : undefined) ?? line?.text ?? null : null;
  const voiced = said && aside ? aside.voice : said;
  const lead = said && aside ? aside.lead : undefined;
  const blushing = Boolean(said && (aside ? aside.blush : line?.blush));
  const words = useMemo(() => said?.split(" ") ?? [], [said]);
  const hasMoreLines = Boolean(at && chapter && at.line < chapter.lines.length - 1);

  // The mascot's mouth moves for as long as the line takes: the voice if it's on, else the words appearing.
  useEffect(() => {
    if (!said) {
      setTalking(false);
      setHeld(false);
      return;
    }
    setTalking(true);
    if (aloud) return speak(voiced ?? said, () => setTalking(false), lead);
    // A pat always gets its giggle, with the voice off and the site's sounds off too: the visitor asked for it by patting.
    if (lead) playSound(lead);
    const done = setTimeout(() => setTalking(false), said.split(" ").length * WORD_MS + 200);
    return () => clearTimeout(done);
  }, [said, voiced, lead, aloud]);

  useEffect(() => {
    if (blushing) setBlush((count) => count + 1);
  }, [blushing, said]);

  useEffect(() => {
    if (present && chapters.length > 0) warmSound(GIGGLE);
  }, [present, chapters.length]);

  // With the voice on, fetch the lines that come next so each starts without a gap.
  useEffect(() => {
    if (!aloud || !at) return;
    const upcoming = [chapters[at.chapter]?.lines[at.line + 1], chapters[at.chapter + 1]?.lines[0]];
    for (const next of upcoming) {
      if (next) warmVoice((touch ? next.touch : undefined) ?? next.text);
    }
  }, [aloud, at, chapters, touch]);

  // Leave time to read, then go on to the next line or step back. Pointing at the bubble holds it.
  useEffect(() => {
    if (!said || talking || held) return;
    const pause = (aside ? aside.linger : hasMoreLines ? 700 : 4200) + (aloud ? 0 : said.length * 34);
    const timer = setTimeout(() => {
      if (aside) {
        setAside(null);
        if (!aside.resume) setOpen(false);
      } else if (hasMoreLines) setAt((now) => now && { ...now, line: now.line + 1 });
      else setOpen(false);
    }, pause);
    return () => clearTimeout(timer);
  }, [said, talking, held, aside, hasMoreLines, aloud]);

  // While the bubble is closed, wait a while and then ask for a pat. Not in a tab nobody is looking at.
  useEffect(() => {
    if (!present || quiet || said || !chapters.length || asksHere.current >= ASKS_PER_PAGE) return;
    let timer: ReturnType<typeof setTimeout>;
    const wait = (ms: number) => {
      timer = setTimeout(() => {
        if (document.visibilityState !== "visible") return wait(15_000);
        const ask = ASKS[askTurn.current++ % ASKS.length];
        const text = (touch ? ask.touch : undefined) ?? ask.text;
        asksHere.current++;
        setAside({ text, voice: text, blush: ask.blush, linger: 2600, resume: false });
        setOpen(true);
      }, ms);
    };
    wait(asksHere.current === 0 ? FIRST_ASK_MS : NEXT_ASK_MS);
    return () => clearTimeout(timer);
  }, [present, quiet, said, chapters.length, touch]);

  // When a typing test on the page ends, she has a word about the result. It takes the place of
  // whatever she was saying, and the story line it replaced doesn't come back after it.
  useEffect(() => {
    if (!present || !chapters.length) return;
    const onResult = (event: Event) => {
      if (quietRef.current) return;
      const tier = tierOf((event as CustomEvent<TypingResultDetail>).detail.wpm);
      const turn = reactionTurns.current[tier] ?? 0;
      reactionTurns.current[tier] = turn + 1;
      const reaction = TYPING_REACTIONS[tier][turn % TYPING_REACTIONS[tier].length];
      const text = (touch ? reaction.touch : undefined) ?? reaction.text;
      setAside({ text, voice: text, blush: reaction.blush, linger: 2600, resume: false });
      setOpen(true);
    };
    window.addEventListener(TYPING_RESULT_EVENT, onResult);
    return () => window.removeEventListener(TYPING_RESULT_EVENT, onResult);
  }, [present, chapters.length, touch]);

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
    trackEvent("story_step", { action: "next", chapter: keyOf(at.chapter) });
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
    if (at) trackEvent("story_step", { action: value ? "quiet" : "resume", chapter: keyOf(at.chapter) });
    try {
      if (value) localStorage.setItem(QUIET_KEY, "quiet");
      else localStorage.removeItem(QUIET_KEY);
    } catch {}
  };

  const react = (reaction: MascotReaction, pats: number | null) => {
    if (quiet) {
      if (reaction === "pat") playSound(GIGGLE);
      setQuietMode(false);
      setAt((now) => now && { ...now, line: 0 });
      setOpen(true);
      return;
    }
    // A reply to a reply doesn't bring back a line the first one had already replaced.
    const resume = aside ? aside.resume : Boolean(said);
    if (reaction === "pat") {
      const reply = PAT_REPLIES[patTurn.current++ % PAT_REPLIES.length];
      const count = pats ? `Pat number ${pats.toLocaleString("en-US")}. ` : "";
      setAside({ text: `Hehe. ${count}${reply}`, voice: reply, lead: GIGGLE, blush: true, linger: 900, resume });
    } else {
      setAside({ text: REPLIES[reaction], voice: REPLIES[reaction], linger: 900, resume });
    }
    setOpen(true);
  };

  const toggleAloud = () => {
    if (at) trackEvent("story_step", { action: aloud ? "voice_off" : "voice_on", chapter: keyOf(at.chapter) });
    if (!aloud) unlockVoice();
    setAloud((value) => !value);
  };

  return (
    <AnimatePresence>
      {present && chapters.length > 0 && (
        <m.aside
          key="narrator"
          aria-label={`${MASCOT}, who tells the story of this page`}
          className={pathname === "/projects" ? "narrator narrator-under-demo" : "narrator"}
          initial={{ y: 180 }}
          animate={{ y: 0 }}
          exit={{ y: 180 }}
          transition={{ type: "spring", stiffness: 190, damping: 19 }}
        >
          <AnimatePresence>
            {said && (
              <GlassBubble
                key="bubble"
                initial={{ opacity: 0, scale: 0.8, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 8, transition: { duration: 0.16 } }}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
                onPointerLeave={() => setHeld(false)}
                onFocus={(event) => event.target.matches(":focus-visible") && setHeld(true)}
                onBlur={() => setHeld(false)}
              >
                <p key={said} className="story-text">
                  {words.map((word, index) => (
                    <span key={index}>
                      <span className="story-word" style={{ animationDelay: `${index * WORD_MS}ms` }}>
                        {word}
                      </span>{" "}
                    </span>
                  ))}
                </p>
                <div className="story-actions">
                  {!hasMoreLines && chapter?.link ? (
                    <TransitionLink
                      href={chapter.link.href}
                      trackLocation="story"
                      trackLabel={chapter.link.label}
                      className="story-next"
                      data-press
                    >
                      {chapter.link.label}
                      <ArrowRight aria-hidden="true" />
                    </TransitionLink>
                  ) : (
                    <button type="button" className="story-next" data-press data-sound="next" onClick={goOn}>
                      Next
                      <ArrowDown aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    className="story-icon ml-auto"
                    aria-pressed={aloud}
                    aria-label="Read the story aloud"
                    title={aloud ? "Stop reading aloud" : "Read aloud"}
                    onClick={toggleAloud}
                  >
                    {aloud ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
                  </button>
                  <button
                    type="button"
                    className="story-icon"
                    data-sound="close"
                    aria-label="Stop the story"
                    title="Stop the story"
                    onClick={() => setQuietMode(true)}
                  >
                    <X aria-hidden="true" />
                  </button>
                </div>
              </GlassBubble>
            )}
          </AnimatePresence>

          <div className="mascot">
            <MascotFigure talking={talking} wave={wave} blush={blush} onReact={react} />
          </div>
        </m.aside>
      )}
    </AnimatePresence>
  );
}
