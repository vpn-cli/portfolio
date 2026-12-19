"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CaseStudy } from "@/data/projects";
import { Play, Pause } from "lucide-react";
import { StreamMartDiagram } from "./StreamMartDiagram";

interface CaseStudyHeroProps {
  project: CaseStudy;
}

export function CaseStudyHero({ project }: CaseStudyHeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [streamMartMode, setStreamMartMode] = useState<"film" | "diagram">("film");

  const clip = project.heroClip;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);

    const handleMotion = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    motionQuery.addEventListener("change", handleMotion);

    // Pause video when offscreen to optimize performance
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!videoRef.current) return;
        if (entry.isIntersecting && !motionQuery.matches) {
          videoRef.current.play().catch(() => { });
          setIsPlaying(true);
        } else {
          videoRef.current.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.25 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      motionQuery.removeEventListener("change", handleMotion);
      observer.disconnect();
    };
  }, []);

  const togglePlayback = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => { });
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  // StreamMart has no UI: the frame says Diagram, and visitors switch between the drawn film of
  // the outage drill and the step-by-step diagram. With reduced motion the film is its closing frame.
  if (project.slug === "stream-mart") {
    return (
      <div ref={containerRef} className="cs-media">
        <div className="cs-media-bar">
          <span className="pt-pill">
            <span className="pt-pill-dot" aria-hidden="true" />
            Diagram · Architecture only
          </span>

          <div role="tablist" aria-label="StreamMart visual view" className="cs-seg">
            <button
              type="button"
              role="tab"
              aria-selected={streamMartMode === "film"}
              onClick={() => setStreamMartMode("film")}
              className="cs-seg-btn"
            >
              Outage drill
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={streamMartMode === "diagram"}
              onClick={() => setStreamMartMode("diagram")}
              className="cs-seg-btn"
            >
              Step by step
            </button>
          </div>
        </div>

        {streamMartMode === "film" && clip?.mp4 ? (
          // The film is drawn at 16:10 edge to edge, so this frame keeps that shape at every width.
          <div className="cs-frame cs-frame-film">
            {reducedMotion ? (
              <Image
                src={clip.poster}
                alt="Diagram of the StreamMart outage drill: 500 checkouts accepted with Kafka off, 0 waiting in Postgres once it is back on, 500 orders created, 0 lost and 0 duplicates."
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 760px"
              />
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  loop
                  playsInline
                  poster={clip.poster}
                  aria-label="Diagram of the StreamMart outage drill: Kafka is switched off, 500 checkouts are accepted and wait in Postgres, then all 500 become orders after Kafka restarts, with 0 lost and 0 duplicates."
                >
                  {clip.webm && <source src={clip.webm} type="video/webm" />}
                  <source src={clip.mp4} type="video/mp4" />
                </video>

                <button
                  type="button"
                  onClick={togglePlayback}
                  data-sound={isPlaying ? "pause" : "play"}
                  className="cs-frame-play"
                  aria-label={isPlaying ? "Pause video" : "Play video"}
                >
                  {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                </button>
              </>
            )}
          </div>
        ) : (
          <StreamMartDiagram />
        )}

        <p className="cs-caption">
          {streamMartMode === "film" && clip?.caption
            ? clip.caption
            : "Diagram: a checkout through the SKIP LOCKED outbox relay and the idempotent eachBatch consumers."}
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="cs-media">
      <div className="cs-frame">
        {reducedMotion ? (
          <Image
            src={clip?.poster || project.image}
            alt={`${project.title} interface preview`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 760px"
          />
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              poster={clip?.poster}
              aria-label={`${project.title} live interface preview`}
            >
              {clip?.webm && <source src={clip.webm} type="video/webm" />}
              {clip?.mp4 && <source src={clip.mp4} type="video/mp4" />}
            </video>

            <button
              type="button"
              onClick={togglePlayback}
              data-sound={isPlaying ? "pause" : "play"}
              className="cs-frame-play"
              aria-label={isPlaying ? "Pause video" : "Play video"}
            >
              {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </button>
          </>
        )}
      </div>

      <p className="cs-caption">{clip?.caption || "Live application state updating in real time."}</p>
    </div>
  );
}
