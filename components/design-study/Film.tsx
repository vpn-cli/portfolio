"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { Film as FilmRef } from "@/data/punkrose";
import { PhoneBody, phoneTint } from "./Phone";
import { film } from "./pictures";

interface FilmProps {
  clip: FilmRef;
  className?: string;
  /** Seconds at which something changes in the film, in rising order. */
  moments?: readonly number[];
  /** Hears which of the moments is on the screen now: the last one whose time has passed. */
  onMoment?: (at: number) => void;
}

// A short film of one phone screen, inside the phone: no sound, a loop. Its files are not asked for
// until it is near the screen. It plays while it is in view and stops when it leaves. With reduced
// motion it stands still on its first picture, and the button starts it.
export function Film({ clip, className, moments, onMoment }: FilmProps) {
  const source = film(clip.name);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [calm, setCalm] = useState(false);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);
  // Stopped by hand: scrolling it back into view must not start it again.
  const held = useRef(false);
  const inView = useRef(false);
  // Asked for by hand before its files were there.
  const wanted = useRef(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setCalm(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const load = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        load.disconnect();
      },
      { rootMargin: "600px 0px" }
    );
    load.observe(frame);

    const run = new IntersectionObserver(
      ([entry]) => {
        inView.current = entry.isIntersecting;
        const video = videoRef.current;
        if (!video) return;
        if (entry.isIntersecting && !held.current && !calm) void video.play().catch(() => {});
        else if (!entry.isIntersecting) video.pause();
      },
      { threshold: 0.4 }
    );
    run.observe(frame);

    return () => {
      load.disconnect();
      run.disconnect();
    };
  }, [calm]);

  // The film was already on screen when its files were allowed to load, or the button asked for it: start it now.
  useEffect(() => {
    if (!near) return;
    if (wanted.current || (!calm && inView.current && !held.current)) void videoRef.current?.play().catch(() => {});
    wanted.current = false;
  }, [near, calm]);

  // Which moment of the film is on the screen. A browser that can say when a frame is shown is asked
  // for each frame, so the page changes with the very frame. The others are asked on each repaint.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !moments || !onMoment) return;
    let last = -1;
    let stopped = false;
    let frameId = 0;
    const read = (seconds: number) => {
      let at = 0;
      for (let each = 0; each < moments.length; each++) if (seconds >= moments[each]) at = each;
      if (at === last) return;
      last = at;
      onMoment(at);
    };
    const byFrame = typeof video.requestVideoFrameCallback === "function";
    const loop = () => {
      if (stopped) return;
      if (byFrame) {
        video.requestVideoFrameCallback((_now, frame) => {
          read(frame.mediaTime);
          loop();
        });
      } else {
        frameId = requestAnimationFrame(() => {
          if (!video.paused) read(video.currentTime);
          loop();
        });
      }
    };
    const now = () => read(video.currentTime);
    video.addEventListener("seeked", now);
    loop();
    return () => {
      stopped = true;
      cancelAnimationFrame(frameId);
      video.removeEventListener("seeked", now);
    };
  }, [moments, onMoment]);

  if (!source) return null;

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      held.current = false;
      if (!near) {
        wanted.current = true;
        setNear(true);
        return;
      }
      void video.play().catch(() => {});
    } else {
      held.current = true;
      video.pause();
    }
  };

  return (
    <div
      ref={frameRef}
      className={className ? `iph ds-film ${className}` : "iph ds-film"}
      data-calm={calm || undefined}
      style={phoneTint(source.tint)}
    >
      <PhoneBody ratio={`${source.width} / ${source.height}`}>
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          poster={near ? source.poster : undefined}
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
          className="ds-film-play"
          aria-label={playing ? "Pause the film" : "Play the film"}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
      </PhoneBody>
    </div>
  );
}
