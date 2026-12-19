"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ArrowLeft } from "lucide-react";
import { artworks } from "@/content/artworks";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { Magnetic } from "@/components/feedback/Magnetic";
import { SoundToggle } from "@/components/feedback/SoundToggle";
import { ThemeToggle } from "@/components/feedback/ThemeToggle";
import { playSound } from "@/components/feedback/sound";
import { registerGSAPPlugins } from "@/lib/motion";
import { whenPageRevealed } from "@/lib/page-reveal";
import { artworkPiece, useArtViewer, type ViewerPiece } from "./ArtViewer";
import { ResumeDownloadButton } from "./ResumeDownloadButton";

gsap.registerPlugin(useGSAP, SplitText, Draggable, InertiaPlugin);

// Where a print lies on a wide screen: left and top, width, and lean.
interface Place {
  x: string;
  y: string;
  w: string;
  lean: number;
}

type Print = ViewerPiece & Place;

function drawing(slug: string, place: Place): Print {
  return { ...artworkPiece(artworks.find((artwork) => artwork.slug === slug)!), ...place };
}

const PRINTS: Print[] = [
  {
    key: "portrait",
    src: "/images/moi-original.jpeg",
    alt: "Vipin Kaushik smiling on a beach, in a white shirt and glasses",
    ratio: 963 / 1280,
    title: "Vipin Kaushik",
    tags: ["Photo"],
    note: "Well, it’s just me.",
    x: "78%",
    y: "9%",
    w: "16%",
    lean: 5,
  },
  {
    key: "cat-photo",
    src: "/images/vipin-cat.jpg",
    alt: "Vipin Kaushik at night, smiling down at an orange tabby cat he is holding against his shoulder",
    ratio: 768 / 1364,
    title: "Vipin and a cat",
    tags: ["Photo"],
    note: "Me, and a cat that didn’t mind.",
    x: "68%",
    y: "5%",
    w: "8.5%",
    lean: -5,
  },
  drawing("edward-elric", { x: "3%", y: "12%", w: "23%", lean: -5 }),
  drawing("kobeni-chainsaw-man", { x: "18%", y: "52%", w: "11.5%", lean: 6 }),
  drawing("cat-nom", { x: "3.5%", y: "62%", w: "13%", lean: -7 }),
  drawing("clove-valorant", { x: "70%", y: "52%", w: "11.5%", lean: -6 }),
  drawing("cosmic-frog-wizard", { x: "76.5%", y: "66%", w: "20%", lean: 4 }),
];

export function AboutDesk() {
  const deskRef = useRef<HTMLElement>(null);
  const hitRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pressedAt = useRef<{ x: number; y: number } | null>(null);
  const openViewer = useArtViewer();

  const open = (index: number, event: React.MouseEvent) => {
    const from = pressedAt.current;
    pressedAt.current = null;
    // Letting go after a drag is a click as well. Only a press that stayed where it began opens the
    // picture; a click from the keyboard has no press and no travel.
    if (from && event.detail > 0 && Math.hypot(event.clientX - from.x, event.clientY - from.y) > 6) return;
    openViewer({
      pieces: PRINTS,
      index,
      originOf: (at) => hitRefs.current[at]?.querySelector<HTMLElement>(".desk-print-card") ?? null,
      triggerOf: (at) => hitRefs.current[at] ?? null,
    });
  };

  useGSAP(
    () => {
      registerGSAPPlugins();
      const desk = deskRef.current;
      if (!desk) return;
      const mm = gsap.matchMedia();
      const prints = gsap.utils.toArray<HTMLElement>(".desk-print", desk);

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const title = SplitText.create(".desk-title", { type: "words", wordsClass: "desk-word", mask: "words" });
        gsap.set(title.words, { yPercent: 110 });
        const stop = whenPageRevealed(() => {
          gsap.to(title.words, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.07 });
        });
        return () => {
          stop();
          title.revert();
        };
      });

      // The prints are dealt out from the middle of the desk, then drift at their own pace on scroll.
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const bounds = desk.getBoundingClientRect();
        const fromMiddle = (axis: "x" | "y") => (_: number, print: HTMLElement) => {
          const rect = print.getBoundingClientRect();
          return axis === "x"
            ? bounds.left + bounds.width / 2 - (rect.left + rect.width / 2)
            : bounds.top + bounds.height / 2 - (rect.top + rect.height / 2);
        };
        const inners = prints.map((print) => print.firstElementChild as HTMLElement);
        const offsets = prints.map((print, index) => ({ x: fromMiddle("x")(index, print), y: fromMiddle("y")(index, print) }));
        gsap.set(inners, {
          x: (index) => offsets[index].x * 0.8,
          y: (index) => offsets[index].y * 0.8,
          rotation: (index) => (index % 2 ? 24 : -24),
          scale: 0.5,
          autoAlpha: 0,
        });
        const stop = whenPageRevealed(() => {
          gsap.to(inners, {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 1.25,
            ease: "expo.out",
            stagger: 0.07,
            delay: 0.15,
          });
        });
        prints.forEach((print, index) => {
          gsap.to(print, {
            yPercent: index % 2 ? -26 : -12,
            ease: "none",
            scrollTrigger: { trigger: desk, start: "top top", end: "bottom top", scrub: 0.4 },
          });
        });
        return stop;
      });

      mm.add("(min-width: 1024px) and (pointer: fine)", () => {
        const draggables = prints.flatMap((print) =>
          Draggable.create(print.firstElementChild, {
            type: "x,y",
            bounds: desk,
            edgeResistance: 0.75,
            inertia: true,
            // A hard throw stops at the edge of the desk instead of leaving the screen.
            overshootTolerance: 0,
            cursor: "grab",
            activeCursor: "grabbing",
            onPress() {
              gsap.killTweensOf(this.target, "rotation,scale");
              gsap.to(this.target, { scale: 1.05, duration: 0.25, ease: "power3.out" });
              // Draggable raises the inner card; its print has to come up with it.
              prints.forEach((other) => gsap.set(other, { zIndex: other === print ? 2 : 1 }));
              playSound("grab");
            },
            onRelease() {
              gsap.to(this.target, { scale: 1, duration: 0.5, ease: "back.out(2.4)" });
            },
            onDragEnd() {
              playSound("drop");
            },
          })
        );
        return () => draggables.forEach((draggable) => draggable.kill());
      });

      return () => mm.revert();
    },
    { scope: deskRef }
  );

  return (
    <section ref={deskRef} aria-labelledby="about-title" data-story="about-desk" className="desk">
      <header data-reveal data-reveal-order="1" className="desk-bar">
        <TransitionLink
          href="/"
          trackLocation="back_link"
          trackLabel="Back to Home"
          className="group inline-flex min-h-[44px] items-center gap-3 text-[15px] font-medium"
        >
          <span className="fb-round-btn" aria-hidden="true">
            <ArrowLeft className="h-[18px] w-[18px] transition-transform duration-[var(--m-t-ui)] ease-[var(--m-ease-out)] group-hover:-translate-x-0.5" />
          </span>
          Home
        </TransitionLink>
        <div className="flex items-center gap-2">
          <TransitionLink href="/projects" trackLocation="about_header" trackLabel="Work" className="about-link px-2">
            Work
          </TransitionLink>
          <SoundToggle />
          <ThemeToggle />
        </div>
      </header>

      <div className="desk-copy">
        <h1 id="about-title" className="desk-title">
          I build backends and I draw.
        </h1>
        <p data-reveal data-reveal-order="3" className="desk-lead">
          I’m Vipin Kaushik, finishing a dual degree at IIT Kharagpur. Most of my time goes into backend systems. The
          rest goes into drawings like these.
        </p>
        <div data-reveal data-reveal-order="4" className="desk-ctas">
          <Magnetic>
            <ResumeDownloadButton className="about-cta" />
          </Magnetic>
        </div>
      </div>

      <div className="desk-prints">
        {PRINTS.map((print, index) => (
          <figure
            key={print.key}
            className="desk-print"
            style={
              {
                "--ratio": print.ratio,
                "--x": print.x,
                "--y": print.y,
                "--w": print.w,
                "--lean": `${print.lean}deg`,
              } as React.CSSProperties
            }
          >
            {/* GSAP moves the outer layer, so the lean sits on the card inside it. */}
            <button
              ref={(el) => {
                hitRefs.current[index] = el;
              }}
              type="button"
              className="desk-print-hit"
              data-sound="custom"
              data-cursor-label="Drag or click"
              aria-label={`View ${print.title} larger`}
              onPointerDown={(event) => {
                pressedAt.current = { x: event.clientX, y: event.clientY };
              }}
              onClick={(event) => open(index, event)}
            >
              <div className="desk-print-card">
                <Image
                  src={print.src}
                  alt={print.alt}
                  width={800}
                  height={Math.round(800 / print.ratio)}
                  sizes="(min-width: 1024px) 24vw, 70vw"
                  priority
                  draggable={false}
                />
              </div>
            </button>
          </figure>
        ))}
      </div>
    </section>
  );
}
