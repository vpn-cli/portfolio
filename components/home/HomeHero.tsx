"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/content/site";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { Magnetic } from "@/components/feedback/Magnetic";
import { SoundToggle } from "@/components/feedback/SoundToggle";
import { ThemeToggle } from "@/components/feedback/ThemeToggle";
import { registerGSAPPlugins } from "@/lib/motion";
import { whenPageRevealed } from "@/lib/page-reveal";
import { trackEvent } from "@/lib/analytics";

gsap.registerPlugin(useGSAP, SplitText);

const MAIL_URL = `mailto:${siteConfig.email}?subject=Opportunity%20Inquiry`;

export function HomeHero() {
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGSAPPlugins();
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const title = titleRef.current;
        const portrait = portraitRef.current;
        if (!title || !portrait) return;

        // Each word clips its own letters, which rise as the page is uncovered.
        const split = SplitText.create(title, { type: "words,chars", wordsClass: "home-title-word" });
        gsap.set(split.chars, { yPercent: 115 });
        const stop = whenPageRevealed(() => {
          gsap.to(split.chars, {
            yPercent: 0,
            duration: 1.15,
            ease: "expo.out",
            stagger: 0.03,
            delay: 0.04,
          });
        });

        // The portrait drifts a little slower than the page as the hero scrolls away.
        gsap.to(portrait, {
          yPercent: -7,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });

        return () => {
          stop();
          split.revert();
        };
      });

      return () => mm.revert();
    },
    { scope: heroRef }
  );

  return (
    <section ref={heroRef} aria-labelledby="home-title" className="home-hero paper-grain">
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
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener"
            className="home-nav-link max-sm:hidden"
          >
            Résumé
          </a>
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
        <div className="min-w-0">
          <ul data-reveal data-reveal-order="2" aria-label="Status" className="flex flex-wrap gap-2">
            <li className="pill">
              <span className="pill-dot" aria-hidden="true" />
              Looking for SDE roles
            </li>
            <li className="pill">Graduating April 2027</li>
            <li className="pill">IIT Kharagpur</li>
          </ul>

          <h1 id="home-title" ref={titleRef} className="home-title">
            Hi, I’m {siteConfig.firstName}.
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

        <figure data-reveal data-reveal-order="3" className="home-portrait">
          <div ref={portraitRef}>
            <TransitionLink
              href="/about"
              trackLocation="home_portrait"
              trackLabel="About from portrait"
              aria-label={`About ${siteConfig.firstName}`}
              data-cursor-label="About me"
              className="home-portrait-link"
            >
              <span className="home-portrait-frame">
                <Image
                  src={siteConfig.avatar}
                  alt={`Portrait of ${siteConfig.name}`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 34vw, 80vw"
                  className="object-cover object-[50%_35%]"
                />
              </span>
            </TransitionLink>
          </div>
        </figure>
      </div>

      <footer data-reveal data-reveal-order="5" className="home-hero-foot">
        <span>Kharagpur and New Delhi, India</span>
        <a href="#work" className="home-link home-link-quiet">
          <span className="home-link-text">Selected work</span>
          <ArrowDown className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
        </a>
      </footer>
    </section>
  );
}
