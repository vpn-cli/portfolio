"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FUN_PROJECTS } from "@/content/fun";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { PhoneBody, phoneTint } from "@/components/design-study/Phone";
import { film, picture } from "@/components/design-study/pictures";
import { trackEvent, getOutboundDestination } from "@/lib/analytics";
import { useOnShow } from "@/lib/use-on-show";
import "@/components/projects/project-themes.css";
import "./fun-room.css";

interface FunRoomProps {
  /** Where the room stands: the home page, or the page of all work. */
  place: "home" | "projects";
}

// "Made for fun": a room of its own after the engineering projects, with the pictures first.
// The whole panel opens the design case study. The live demo keeps a button of its own.
export function FunRoom({ place }: FunRoomProps) {
  const project = FUN_PROJECTS[0];
  const videoRef = useRef<HTMLVideoElement>(null);
  const onShow = useOnShow(videoRef);
  const clip = film("film");
  const location = place === "home" ? "home_fun" : "projects_fun";

  // As on the work cards: the film plays only while a mouse rests on the panel. Touch shows the still.
  const play = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    void videoRef.current?.play().catch(() => {});
  };
  const pause = () => videoRef.current?.pause();

  return (
    <section
      id="made-for-fun"
      aria-labelledby="fun-title"
      data-story={place === "home" ? "home-fun" : undefined}
      className={place === "home" ? "home-section fun-room" : "fun-room fun-room-projects"}
    >
      <div className="fun-head">
        <h2 id="fun-title" data-sr="rise" className="fun-h2">
          Made for fun
        </h2>
        <p data-sr className="fun-say">
          No brief and no client. I built this one for the joy of it, and I tell it from the design side: the choices,
          the pictures and the mistakes.
        </p>
      </div>

      <div data-project-theme={project.slug} data-sr className="fun-panel" onPointerEnter={play} onPointerLeave={pause}>
        <div className="fun-top">
          <div className="fun-words">
            <p className="fun-pills">
              <span className="pt-pill">
                <span className="pt-pill-dot" aria-hidden="true" />
                {project.role}
              </span>
              <span className="pt-pill">{project.year}</span>
              <span className="pt-pill">Design case study</span>
            </p>

            <h3 className="fun-title">
              <TransitionLink
                href={`/work/${project.slug}`}
                trackLocation={location}
                trackLabel={project.title}
                data-cursor-label="Open case study"
                className="fun-link"
              >
                {project.title}
                <span className="sr-only">: read the design case study</span>
              </TransitionLink>
            </h3>

            <p className="fun-lead">{project.lead}</p>

            <div className="fun-go">
              {/* Drawn as a button, pressed as part of the panel: the link above covers the whole panel. */}
              <span className="btn-primary fun-cta" aria-hidden="true">
                <span>Read the design study</span>
                <ArrowRight strokeWidth={2.2} />
              </span>
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                data-ph-capture-attribute-location={location}
                onClick={() =>
                  trackEvent("outbound_click", {
                    destination: getOutboundDestination(project.demo, "project_live"),
                    url: project.demo,
                    location,
                    label: "Live demo",
                  })
                }
                className="btn-secondary fun-cta fun-demo"
              >
                <span>Live demo</span>
                <ArrowUpRight strokeWidth={2.2} />
              </a>
            </div>
          </div>

          {clip && (
            <div className="fun-film">
              <video
                ref={videoRef}
                muted
                loop
                playsInline
                preload="none"
                poster={onShow ? clip.poster : undefined}
                width={clip.width}
                height={clip.height}
                aria-hidden="true"
                tabIndex={-1}
              >
                {clip.webm && <source src={clip.webm} type="video/webm" />}
                <source src={clip.mp4} type="video/mp4" />
              </video>
            </div>
          )}
        </div>

        <div className="fun-row">
          <div className="fun-lights" aria-hidden="true">
            {project.wall.map((shot) => (
              <span key={shot.name} className="iph" style={phoneTint(picture(shot.name)?.tint)} />
            ))}
          </div>
          <ul className="fun-wall">
            {project.wall.map((shot, at) => {
              const pic = picture(shot.name);
              if (!pic) return null;
              return (
                <li key={shot.name} className="iph" style={{ "--i": at, ...phoneTint(pic.tint) } as CSSProperties}>
                  <PhoneBody>
                    {/* eslint-disable-next-line @next/next/no-img-element -- the copies are made ahead by scripts/punkrose-pictures.mjs */}
                    <img
                      src={pic.src}
                      srcSet={pic.srcSet}
                      sizes="(min-width: 1600px) 290px, (min-width: 720px) 18vw, 30vw"
                      width={pic.width}
                      height={pic.height}
                      alt={shot.alt}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </PhoneBody>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
