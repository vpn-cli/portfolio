"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { TransitionLink } from "@/components/motion/RouteTransition";
import type { Rec, RecFeed } from "@/lib/recs-shared";
import { Avatar } from "./avatars";
import "./play-next.css";

const SHOWN = 3;

type Picks = { status: "loading" | "ready" | "error"; items: Rec[] };

// The newest songs visitors left on the About page, and the way to add one. It sits on the
// home page's Spotify band, so it is drawn for a dark field.
export function PlayNext() {
  const root = useRef<HTMLDivElement>(null);
  const [picks, setPicks] = useState<Picks>({ status: "loading", items: [] });

  // The list is asked for when the band is close to the screen, not with the page.
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        fetch("/api/recs")
          .then((res) => (res.ok ? (res.json() as Promise<RecFeed>) : Promise.reject()))
          .then((feed) => {
            if (!cancelled) setPicks({ status: "ready", items: feed.items.filter((rec) => rec.track).slice(0, SHOWN) });
          })
          .catch(() => {
            if (!cancelled) setPicks({ status: "error", items: [] });
          });
      },
      { rootMargin: "800px 0px" }
    );
    observer.observe(node);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, []);

  return (
    <div className="pn" ref={root}>
      <h4 className="pn-title">What should I play next?</h4>

      {picks.status === "loading" && (
        <div className="pn-list" aria-hidden="true">
          {[0, 1].map((row) => (
            <span key={row} className="pn-pick pn-wait" />
          ))}
        </div>
      )}

      {picks.items.length > 0 && (
        <ol className="pn-list" aria-label="The latest songs from visitors">
          {picks.items.map(
            (rec) =>
              rec.track && (
                <li key={rec.id}>
                  <a
                    className="pn-pick"
                    href={rec.track.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor-label="Open in Spotify"
                    aria-label={`${rec.track.title} by ${rec.track.artists}, picked by ${rec.name}, opens in Spotify`}
                  >
                    {rec.track.artwork ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="pn-cover" src={rec.track.artwork} alt="" width={52} height={52} loading="lazy" decoding="async" />
                    ) : (
                      <span className="pn-cover" aria-hidden="true" />
                    )}
                    <span className="pn-pick-text">
                      <span className="pn-pick-title">{rec.track.title}</span>
                      <span className="pn-pick-by">
                        {rec.track.artists}, from {rec.name}
                      </span>
                    </span>
                    <Avatar id={rec.avatar} className="pn-face" />
                  </a>
                </li>
              )
          )}
        </ol>
      )}

      {picks.status !== "loading" && picks.items.length === 0 && (
        <div className="pn-none">
          <p className="pn-empty">{picks.status === "ready" ? "No songs on the list yet. Go first." : "Leave me a song."}</p>
          {/* The same record and sleeve as the empty list on the About page. */}
          <svg className="pn-empty-art" viewBox="0 0 120 84" aria-hidden="true">
            <path d="M22 16h62a6 6 0 0 1 6 6v46a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6Z" />
            <circle cx="82" cy="45" r="27" />
            <circle cx="82" cy="45" r="8.500" />
            <path d="M33 34h22M33 44h14" />
          </svg>
        </div>
      )}

      <TransitionLink
        href="/about#songs"
        trackLocation="home_music"
        trackLabel="Add your song"
        className="pn-add"
        data-press
      >
        Add your song
        <ArrowRight aria-hidden="true" />
      </TransitionLink>
    </div>
  );
}
