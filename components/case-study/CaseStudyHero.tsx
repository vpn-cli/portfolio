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
  const [streamMartMode, setStreamMartMode] = useState<"video" | "diagram">("video");

  const clip = project.heroClip;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);
    if (motionQuery.matches) {
      setStreamMartMode("diagram");
    }

    const handleMotion = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) {
        setStreamMartMode("diagram");
      }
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

  // StreamMart has no UI: keep Diagram framing explicit while letting visitors switch
  // between the animated architecture changes demo video and the step-by-step diagram.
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
              aria-selected={streamMartMode === "video"}
              onClick={() => setStreamMartMode("video")}
              className="cs-seg-btn"
            >
              Changes demo video
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={streamMartMode === "diagram"}
              onClick={() => setStreamMartMode("diagram")}
              className="cs-seg-btn"
            >
              Interactive diagram
            </button>
          </div>
        </div>

        {streamMartMode === "video" && !reducedMotion && clip?.mp4 ? (
          <div className="cs-frame">
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              poster={clip.poster}
              aria-label="StreamMart refactored outbox and Kafka outage recovery architecture diagram demo"
            >
              {clip.webm && <source src={clip.webm} type="video/webm" />}
              <source src={clip.mp4} type="video/mp4" />
            </video>

            <button
              type="button"
              onClick={togglePlayback}
              className="cs-frame-play"
              aria-label={isPlaying ? "Pause video" : "Play video"}
            >
              {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </button>
          </div>
        ) : (
          <StreamMartDiagram />
        )}

        <p className="cs-caption">
          {clip?.caption ||
            "Diagram: Refactored checkout flow through SKIP LOCKED outbox relays and idempotent eachBatch consumers."}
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
