"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowUpRight, GraduationCap, MapPin } from "lucide-react";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { Magnetic } from "@/components/feedback/Magnetic";
import { SoundToggle } from "@/components/feedback/SoundToggle";
import { registerGSAPPlugins } from "@/lib/motion";
import { ResumeDownloadButton } from "./ResumeDownloadButton";

interface AboutHeroProps {
  status: string;
}

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function AboutHero({ status }: AboutHeroProps) {
  const frameRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  // "Graduating April 2027, looking for SDE roles" reads as two facts.
  const [graduating, seeking] = status.split(", ").map(capitalise);

  useGSAP(
    () => {
      registerGSAPPlugins();
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!portraitRef.current || !frameRef.current) return;
        gsap.fromTo(
          portraitRef.current,
          { yPercent: -4 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: frameRef.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
      return () => mm.revert();
    },
    { scope: frameRef }
  );

  return (
    <section
      ref={frameRef}
      aria-labelledby="about-intro-heading"
      className="paper-grain overflow-hidden rounded-[28px] sm:rounded-[36px] lg:rounded-[44px]"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 pb-10 sm:px-8 sm:pb-14 lg:px-12 lg:pb-16">
        <header
          data-reveal
          data-reveal-order="1"
          className="flex items-center justify-between gap-4 py-4 sm:py-5"
        >
          <TransitionLink
            href="/"
            trackLocation="back_link"
            trackLabel="Back to Home"
            className="group inline-flex min-h-[44px] items-center gap-3 text-[15px] font-medium text-[var(--text-primary)]"
          >
            <span className="fb-round-btn" aria-hidden="true">
              <ArrowLeft className="h-[18px] w-[18px] transition-transform duration-[var(--m-t-ui)] ease-[var(--m-ease-out)] group-hover:-translate-x-0.5" />
            </span>
            <span>Home</span>
          </TransitionLink>

          <div className="flex items-center gap-2 sm:gap-3">
            <TransitionLink
              href="/projects"
              trackLocation="about_header"
              trackLabel="Work"
              className="about-link px-2"
            >
              Work
            </TransitionLink>
            <SoundToggle />
          </div>
        </header>

        <div className="grid items-end gap-x-12 gap-y-12 pt-10 sm:pt-14 lg:grid-cols-12 lg:pt-16">
          <div className="lg:col-span-7">
            <h1
              id="about-intro-heading"
              data-reveal
              data-reveal-order="2"
              className="font-display text-[clamp(3.5rem,15vw,7rem)] font-normal leading-[0.86] tracking-[-0.06em] text-[var(--text-primary)] lg:text-[clamp(6.5rem,10.4vw,10.25rem)]"
            >
              <span className="block">Vipin</span>
              <span className="block">Kaushik</span>
            </h1>

            <p
              data-reveal
              data-reveal-order="3"
              className="mt-8 max-w-[23ch]! text-[clamp(1.3125rem,2.3vw,2.125rem)] leading-[1.16]! tracking-[-0.022em] text-[var(--text-primary)] sm:mt-10"
            >
              Software engineer building event-driven backends and real-time systems.
            </p>

            <ul
              data-reveal
              data-reveal-order="4"
              aria-label="At a glance"
              className="mt-8 flex flex-wrap gap-2"
            >
              <li className="pill">
                <span className="pill-dot" aria-hidden="true" />
                {graduating}
              </li>
              {seeking && <li className="pill">{seeking}</li>}
              <li className="pill">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                IIT Kharagpur dual degree, 2022 to 2027
              </li>
              <li className="pill">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                Kharagpur and New Delhi
              </li>
            </ul>

            <div
              data-reveal
              data-reveal-order="5"
              className="mt-10 flex flex-wrap items-center gap-3"
            >
              <Magnetic>
                <ResumeDownloadButton className="about-cta" />
              </Magnetic>
              <Magnetic>
                <TransitionLink
                  href="/projects"
                  trackLocation="about_hero"
                  trackLabel="Case studies"
                  data-cta="secondary"
                  className="btn-secondary about-cta"
                >
                  <span>Case studies</span>
                  <ArrowUpRight className="h-[18px] w-[18px]" aria-hidden="true" />
                </TransitionLink>
              </Magnetic>
            </div>
          </div>

          <figure
            data-reveal
            data-reveal-order="3"
            className="relative mx-auto w-full max-w-[520px] lg:col-span-5 lg:max-w-none"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-[var(--paper-deep)] sm:rounded-[30px]">
              <div ref={portraitRef} className="absolute inset-0 will-change-transform">
                <Image
                  src="/images/moi-original.jpeg"
                  alt="Vipin Kaushik smiling on a beach, in a white shirt and glasses"
                  fill
                  priority
                  sizes="(min-width: 1024px) 40vw, (min-width: 640px) 520px, 92vw"
                  className="about-portrait-img object-cover object-[50%_30%]"
                />
              </div>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}

// The longer story, set large under the hero.
export function AboutIntro() {
  return (
    <section
      aria-labelledby="about-background-heading"
      className="about-section pt-[clamp(5rem,9vw,8.5rem)]"
    >
      <h2
        id="about-background-heading"
        data-sr="rise"
        className="font-display text-[clamp(2.25rem,6vw,5.75rem)] font-normal leading-[0.95] tracking-[-0.055em] text-[var(--text-primary)]"
      >
        <span>Backend first, design on the side</span>
      </h2>

      <div className="mt-10 grid gap-x-12 gap-y-7 sm:mt-12 lg:grid-cols-12 lg:items-start">
        <p
          data-sr
          className="max-w-[46ch]! text-[clamp(1.3125rem,2.3vw,2.125rem)] leading-[1.2]! tracking-[-0.02em] text-[var(--text-primary)] lg:col-span-8"
        >
          I&apos;m finishing a dual degree at IIT Kharagpur and spend most of my time building
          backend systems with Kafka, WebSockets and Postgres.
        </p>
        <p data-sr className="max-w-[48ch]! text-[18px] leading-[1.6]! text-[var(--text-primary)] lg:col-span-4">
          I also do design work on the side. Recent projects include StreamMart, an e-commerce
          backend that uses a transactional outbox to get order events into Kafka, and Sportz, a
          WebSocket server that pushes live match scores. Away from code, I&apos;ve led design for
          campus groups like the Manga &amp; Anime Society and Illumination Magazine.
        </p>
      </div>
    </section>
  );
}
