"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { Film as FilmRef } from "@/data/punkrose";
import { PhoneBody, phoneTint } from "./Phone";
import { film } from "./pictures";

interface FilmProps {
  clip: FilmRef;
  /** phone: a recording of one phone screen, inside the phone. frame: the wide film of the cover, in the casebook's frame. */
  shape?: "phone" | "frame";
  /** On the cover: the still is wanted at once. */
  eager?: boolean;
  className?: string;
}

// A short film of the app: no sound, a loop. Its files are not asked for until it is near the screen.
// It plays while it is in view and stops when it leaves. With reduced motion it is its first picture.
export function Film({ clip, shape = "phone", eager = false, className }: FilmProps) {
  const source = film(clip.name);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [calm, setCalm] = useState(false);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);
  // Stopped by hand: scrolling it back into view must not start it again.
  const held = useRef(false);
  const inView = useRef(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setCalm(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || calm) return;

    const load = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        load.disconnect();
      },
      { rootMargin: "500px 0px" }
    );
    load.observe(frame);

    const run = new IntersectionObserver(
      ([entry]) => {
        inView.current = entry.isIntersecting;
        const video = videoRef.current;
        if (!video) return;
        if (entry.isIntersecting && !held.current) void video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 }
    );
    run.observe(frame);

    return () => {
      load.disconnect();
      run.disconnect();
    };
  }, [calm]);

  // The film was already on screen when its files were allowed to load: start it now.
  useEffect(() => {
    if (!near || calm || !inView.current || held.current) return;
    void videoRef.current?.play().catch(() => {});
  }, [near, calm]);

  if (!source) return null;

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      held.current = false;
      void video.play().catch(() => {});
    } else {
      held.current = true;
      video.pause();
    }
  };

  const wide = shape === "frame";
  const frame = `${wide ? "cs-frame cs-frame-film ds-film-wide" : "iph ds-film"}${className ? ` ${className}` : ""}`;
  const ratio = `${source.width} / ${source.height}`;

  const content = calm ? (
    // eslint-disable-next-line @next/next/no-img-element -- the still is made with the film, at the film's size
    <img
      src={source.poster}
      width={source.width}
      height={source.height}
      alt={clip.label}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  ) : (
    <>
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        poster={eager || near ? source.poster : undefined}
        width={source.width}
        height={source.height}
        aria-label={clip.label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        {near && source.webm && <source src={source.webm} type="video/webm" />}
        {near && <source src={source.mp4} type="video/mp4" />}
      </video>
      <button
        type="button"
        onClick={toggle}
        data-sound={playing ? "pause" : "play"}
        className={shape === "frame" ? "cs-frame-play" : "ds-film-play"}
        aria-label={playing ? "Pause the film" : "Play the film"}
      >
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </button>
    </>
  );

  return wide ? (
    <div ref={frameRef} className={frame} style={{ aspectRatio: ratio }}>
      {content}
    </div>
  ) : (
    <div ref={frameRef} className={frame} style={phoneTint(source.tint)}>
      <PhoneBody ratio={ratio}>{content}</PhoneBody>
    </div>
  );
}
