"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { siteConfig } from "@/content/site";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { Magnetic } from "@/components/feedback/Magnetic";
import { SoundToggle } from "@/components/feedback/SoundToggle";
import { ThemeToggle } from "@/components/feedback/ThemeToggle";
import { registerGSAPPlugins } from "@/lib/motion";
import { holdReveal, whenPageRevealed } from "@/lib/page-reveal";
import { trackEvent } from "@/lib/analytics";
import { KEYSTROKES, ROLES, TYPED_BY, type RoleId, type Typed } from "./roles/roles";
import { RoleMark } from "./roles/RoleMark";

gsap.registerPlugin(useGSAP, SplitText);

const RoleScene = dynamic(() => import("./roles/RoleScene"), { ssr: false });

const MAIL_URL = `mailto:${siteConfig.email}?subject=Opportunity%20Inquiry`;

// Types a word into the headline: each letter appears as its key goes down, and the caret moves on
// past it. `typed` tells the 3D computer what has been typed, so its keys and screen keep up.
function typeWord(letters: Element[], caret: HTMLElement, typed: Typed) {
  const word = caret.parentElement!;
  const moveCaret = (after?: Element) =>
    gsap.set(caret, {
      x: after ? after.getBoundingClientRect().right - word.getBoundingClientRect().left : 0,
      autoAlpha: 1,
    });

  gsap.set(letters, { yPercent: 0, autoAlpha: 0 });
  typed.text = "";
  const timeline = gsap.timeline();
  timeline.call(moveCaret, [], KEYSTROKES[0] - 0.4);
  letters.forEach((letter, index) => {
    timeline.call(
      () => {
        gsap.set(letter, { autoAlpha: 1 });
        typed.text += letter.textContent;
        typed.at = performance.now();
        moveCaret(letter);
      },
      [],
      KEYSTROKES[Math.min(index, KEYSTROKES.length - 1)]
    );
  });
  timeline.set(caret, { autoAlpha: 0 }, TYPED_BY);
  return timeline;
}

export function HomeHero() {
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const splits = useRef<SplitText[]>([]);
  const shownRole = useRef(0);
  const typing = useRef<gsap.core.Timeline | null>(null);
  const typed = useRef<Typed>({ text: "", at: 0 });

  const [role, setRole] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [inView, setInView] = useState(true);
  const [still, setStill] = useState(false);
  const [wordEnds, setWordEnds] = useState<Partial<Record<RoleId, number>>>({});

  // The 3D stage is built while the intro still covers the page, which waits for it.
  const stageHold = useRef({ built: () => {}, ready: () => {} });
  useEffect(() => {
    const hold = holdReveal();
    stageHold.current = hold;
    return hold.ready;
  }, []);

  // The stage's code, about 250 KB, is fetched once the portrait has painted, so that it doesn't hold
  // up the page's main picture on a slow connection. A portrait slower than a second doesn't hold up
  // the stage, and the intro covers the page for longer than either. A hidden page paints nothing, so
  // there it is fetched straight away.
  const [painted, setPainted] = useState(false);
  useEffect(() => {
    if (document.hidden) {
      setPainted(true);
      return;
    }
    let live = true;
    let frame = 0;
    let timer = 0;
    // The frame after the portrait is ready is the one that paints it.
    const afterPaint = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => (timer = window.setTimeout(() => live && setPainted(true))));
    };
    const giveUp = window.setTimeout(afterPaint, 1000);
    const portrait = portraitRef.current?.querySelector("img");
    (portrait ? portrait.decode() : Promise.resolve())
      .catch(() => {})
      .then(() => {
        if (!live) return;
        clearTimeout(giveUp);
        afterPaint();
      });
    const handleVisibility = () => document.hidden && setPainted(true);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      clearTimeout(giveUp);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(query.matches);
    const handleChange = () => setStill(query.matches);
    query.addEventListener("change", handleChange);

    const stopWaiting = whenPageRevealed(() => setRevealed(true));
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    if (heroRef.current) observer.observe(heroRef.current);

    return () => {
      query.removeEventListener("change", handleChange);
      stopWaiting();
      observer.disconnect();
    };
  }, []);

  // Where each role's word ends across the 3D stage beside it, so a prop can stand clear of it.
  useEffect(() => {
    const measure = () => {
      const stage = stageRef.current?.getBoundingClientRect();
      if (!stage?.width) return;
      const next: Partial<Record<RoleId, number>> = {};
      titleRef.current?.querySelectorAll(".home-title-key").forEach((key, index) => {
        const word = key.getBoundingClientRect();
        if (word.bottom > stage.top && word.top < stage.bottom) {
          next[ROLES[index].id] = Math.round(((word.right - stage.left) / stage.width) * 1000) / 1000;
        }
      });
      setWordEnds((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
    };
    const observer = new ResizeObserver(measure);
    if (heroRef.current) observer.observe(heroRef.current);
    document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  // Ends the typing where it is and puts the caret away. The caret is looked up each time, because
  // undoing a split replaces the nodes inside the headline.
  const stopTyping = () => {
    typing.current?.kill();
    typing.current = null;
    const caret = titleRef.current?.querySelector(".home-title-caret");
    if (caret) gsap.set(caret, { clearProps: "all" });
  };

  useGSAP(
    () => {
      registerGSAPPlugins();
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Each word clips its own letters, which rise in and leave upwards.
        splits.current = gsap.utils.toArray<HTMLElement>(".home-title-role", titleRef.current).map((line) =>
          SplitText.create(line, {
            type: "words,chars",
            wordsClass: "home-title-word",
            ignore: ".home-mark, .home-title-caret",
          })
        );
        splits.current.forEach((split) => gsap.set(split.chars, { yPercent: 118 }));
        const stop = whenPageRevealed(() => {
          gsap.to(splits.current[shownRole.current].chars, {
            yPercent: 0,
            duration: 1.15,
            ease: "expo.out",
            stagger: 0.03,
            delay: 0.04,
          });
        });

        // The portrait drifts a little slower than the page as the hero scrolls away.
        gsap.to(portraitRef.current, {
          yPercent: -6,
          ease: "none",
          scrollTrigger: { trigger: heroRef.current, start: "top top", end: "bottom top", scrub: true },
        });

        return () => {
          stop();
          stopTyping();
          splits.current.forEach((split) => split.revert());
          splits.current = [];
        };
      });

      return () => mm.revert();
    },
    { scope: heroRef }
  );

  // Swap the words when the role changes.
  useGSAP(
    () => {
      const previous = shownRole.current;
      shownRole.current = role;
      const leaving = splits.current[previous];
      const entering = splits.current[role];
      if (previous === role || !leaving || !entering) return;
      stopTyping();
      gsap.killTweensOf([...leaving.chars, ...entering.chars]);
      gsap.to(leaving.chars, { yPercent: -118, duration: 0.5, ease: "power3.in", stagger: 0.012 });

      // A word with a caret is typed in a key at a time. Every other letter rises.
      const caret = entering.elements[0]?.querySelector<HTMLElement>(".home-title-caret");
      const typedIn = caret ? entering.chars.filter((char) => caret.parentElement!.contains(char)) : [];
      gsap.fromTo(
        entering.chars.filter((char) => !typedIn.includes(char)),
        { yPercent: 118 },
        { yPercent: 0, duration: 0.95, ease: "expo.out", stagger: 0.022, delay: 0.42 }
      );
      if (caret && typedIn.length) typing.current = typeWord(typedIn, caret, typed.current);
    },
    { dependencies: [role], scope: heroRef }
  );

  const running = revealed && inView;

  return (
    <section
      ref={heroRef}
      aria-labelledby="home-title"
      data-story="home-hero"
      data-role={ROLES[role].id}
      className="home-hero paper-grain"
    >
      <header data-reveal data-reveal-order="1" className="home-hero-bar">
        <TransitionLink href="/" trackLocation="home_header" className="home-wordmark">
          {siteConfig.firstName}
          <span className="max-sm:hidden">&nbsp;{siteConfig.name.split(" ").slice(1).join(" ")}</span>
        </TransitionLink>
        <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-1.5">
          <TransitionLink href="/projects" trackLocation="home_header" className="home-nav-link">
            Work
          </TransitionLink>
          <TransitionLink href="/about" trackLocation="home_header" className="home-nav-link">
            About
          </TransitionLink>
          <TransitionLink href="/resume" trackLocation="home_header" className="home-nav-link max-sm:hidden!">
            Résumé
          </TransitionLink>
          <span className="ml-1 flex items-center gap-1.5 sm:ml-2">
            <Magnetic strength={0.35}>
              <SoundToggle />
            </Magnetic>
            <Magnetic strength={0.35}>
              <ThemeToggle />
            </Magnetic>
          </span>
        </nav>
      </header>

      <div className="home-hero-body">
        <div className="home-hero-copy">
          <ul data-reveal data-reveal-order="2" aria-label="Status" className="flex flex-wrap gap-2">
            <li className="pill pill-strong">IIT Kharagpur</li>
            <li className="pill">
              <span className="pill-dot" aria-hidden="true" />
              Looking for SDE roles
            </li>
            <li className="pill">Graduating April 2027</li>
          </ul>

          <h1 id="home-title" className="home-title">
            <span className="sr-only">
              Hi, I’m {siteConfig.firstName}. I’m a software developer, an artist and a designer.
            </span>
            <span
              ref={titleRef}
              aria-hidden="true"
              className="home-title-roles"
              data-static={still || undefined}
              data-live={revealed || undefined}
            >
              {ROLES.map((item, index) => (
                <span key={item.id} className="home-title-role" data-role={item.id} data-active={index === role}>
                  <span className="block">{item.lines[0]}</span>
                  <span className="block">
                    <span className="home-title-key">
                      {/* In its own element: SplitText moves a mark that follows bare text into the
                          word that clips the letters, which would clip the mark as well. */}
                      <span>{`${item.lines[1]}.`}</span>
                      {item.id === "developer" && <span className="home-title-caret" />}
                      <RoleMark role={item.id} />
                    </span>
                  </span>
                </span>
              ))}
            </span>
          </h1>

          <p data-reveal data-reveal-order="3" className="home-lead">
            {siteConfig.bio}
          </p>

          <div data-reveal data-reveal-order="4" className="home-ctas">
            <Magnetic strength={0.22}>
              <a
                href={MAIL_URL}
                data-cta="primary"
                className="btn-primary home-cta"
                onClick={() =>
                  trackEvent("outbound_click", {
                    destination: "email",
                    url: MAIL_URL,
                    location: "home_hero",
                    label: "Get in touch",
                  })
                }
              >
                Get in touch
                <ArrowUpRight className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
              </a>
            </Magnetic>
            <TransitionLink href="/projects" trackLocation="home_hero" className="home-link">
              <span className="home-link-text">See the work</span>
              <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
            </TransitionLink>
          </div>
        </div>

        {/* The portrait rises in, not the whole figure: a transform on the figure would make it the box
            the 3D stage is placed in, and on wide screens the stage would jump when the rise ended. */}
        <figure className="home-portrait">
          <div ref={portraitRef}>
            <TransitionLink
              data-reveal
              data-reveal-order="3"
              href="/about"
              trackLocation="home_portrait"
              trackLabel="About from portrait"
              aria-label={`About ${siteConfig.firstName}`}
              data-cursor-label="About me"
              className="home-portrait-link"
            >
              <span className="home-portrait-back" aria-hidden="true" />
              <span className="home-portrait-frame">
                <Image
                  src="/images/vipin-hat.jpg"
                  alt={`${siteConfig.name} in a straw hat, grinning and making peace signs with both hands`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 32vw, 88vw"
                  className="object-cover"
                />
              </span>
            </TransitionLink>
          </div>
          <div ref={stageRef} className="home-stage" aria-hidden="true">
            {painted && (
              <RoleScene
                role={ROLES[role].id}
                still={still}
                running={running}
                wordEnds={wordEnds}
                typed={typed}
                onBuilt={() => stageHold.current.built()}
                onReady={() => stageHold.current.ready()}
              />
            )}
          </div>
        </figure>
      </div>

      <footer data-reveal data-reveal-order="5" className="home-hero-foot">
        <div role="group" aria-label="What I do" className="home-roles">
          {ROLES.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={index === role}
              className="home-role-btn"
              onClick={() => {
                setRole(index);
                setPlaying(false);
              }}
            >
              {index === role && !still && (
                <span
                  key={playing ? "playing" : "held"}
                  className="home-role-fill"
                  data-held={!playing || undefined}
                  style={{ animationPlayState: running ? "running" : "paused" }}
                  onAnimationEnd={() => setRole((current) => (current + 1) % ROLES.length)}
                  aria-hidden="true"
                />
              )}
              <span className="relative">{item.label}</span>
            </button>
          ))}
          {!still && (
            <button
              type="button"
              className="home-role-btn home-role-pause"
              data-sound={playing ? "pause" : "play"}
              aria-label={playing ? "Stop changing the headline" : "Keep changing the headline"}
              onClick={() => setPlaying((current) => !current)}
            >
              {playing ? (
                <Pause className="h-4 w-4" fill="currentColor" strokeWidth={0} aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" fill="currentColor" strokeWidth={0} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
        <a href="#work" className="home-link home-link-quiet max-sm:hidden!">
          <span className="home-link-text">Selected work</span>
          <ArrowDown className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
        </a>
      </footer>
    </section>
  );
}
