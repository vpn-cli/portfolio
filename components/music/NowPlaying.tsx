"use client";

import { useEffect, useState } from "react";
import { SiSpotify } from "react-icons/si";
import type { NowPlaying as NowPlayingData } from "@/lib/spotify";
import "./now-playing.css";

const POLL_MS = 30_000;

function useNowPlaying() {
  const [data, setData] = useState<NowPlayingData | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/now-playing");
        if (res.ok && !cancelled) setData(await res.json());
      } catch {}
    };
    void load();
    const timer = setInterval(load, POLL_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);

  return data;
}

// The card takes its colour from the artwork: the average of its more saturated pixels.
function useArtworkColor(url: string | null) {
  const [color, setColor] = useState<string | null>(null);

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (cancelled) return;
      const size = 24;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(image, 0, 0, size, size);
      try {
        const { data } = ctx.getImageData(0, 0, size, size);
        let r = 0;
        let g = 0;
        let b = 0;
        let total = 0;
        for (let i = 0; i < data.length; i += 4) {
          const weight = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) + 4;
          r += data[i] * weight;
          g += data[i + 1] * weight;
          b += data[i + 2] * weight;
          total += weight;
        }
        setColor(`rgb(${Math.round(r / total)} ${Math.round(g / total)} ${Math.round(b / total)})`);
      } catch {}
    };
    image.src = url;
    return () => {
      cancelled = true;
    };
  }, [url]);

  return color;
}

const clock = (ms: number) => {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

function playedAgo(iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (minutes < 60) return format.format(-Math.max(1, minutes), "minute");
  if (minutes < 60 * 24) return format.format(-Math.round(minutes / 60), "hour");
  return format.format(-Math.round(minutes / (60 * 24)), "day");
}

function Progress({ progressMs, fetchedAt, durationMs }: { progressMs: number; fetchedAt: number; durationMs: number }) {
  const [elapsed, setElapsed] = useState(progressMs);

  useEffect(() => {
    const update = () => setElapsed(Math.min(durationMs, progressMs + Date.now() - fetchedAt));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [progressMs, fetchedAt, durationMs]);

  return (
    <span className="np-progress">
      <span className="np-track" aria-hidden="true">
        <span className="np-fill" style={{ transform: `scaleX(${elapsed / durationMs})` }} />
      </span>
      <span className="np-times">
        <span>{clock(elapsed)}</span>
        <span>{clock(durationMs)}</span>
      </span>
    </span>
  );
}

interface NowPlayingProps {
  className?: string;
  // "feature" is the band on the home page. Its children make a second column beside the song.
  variant?: "card" | "feature";
  children?: React.ReactNode;
}

function Bars() {
  return (
    <span className="np-bars" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

// A record with a label in the artwork's colour. The dot on the label shows that it turns.
function Disc() {
  return (
    <svg className="np-disc" viewBox="0 0 100 100" aria-hidden="true">
      <circle className="np-disc-vinyl" cx="50" cy="50" r="50" />
      <circle className="np-disc-groove" cx="50" cy="50" r="41" />
      <circle className="np-disc-groove" cx="50" cy="50" r="32" />
      <circle className="np-disc-label" cx="50" cy="50" r="17" />
      <circle className="np-disc-dot" cx="50" cy="39.5" r="2.4" />
      <circle className="np-disc-vinyl" cx="50" cy="50" r="2.6" />
    </svg>
  );
}

export function NowPlaying({ className = "", variant = "card", children }: NowPlayingProps) {
  const data = useNowPlaying();
  const track = data?.status === "playing" || data?.status === "recent" ? data.track : null;
  const color = useArtworkColor(track?.artwork ?? null);
  const setup = data?.status === "unconfigured" && process.env.NODE_ENV === "development";
  const playing = data?.status === "playing";
  const heading = data?.status === "recent" ? `Last played ${playedAgo(data.playedAt)}` : "Playing now";
  const field = color ? ({ "--np-art": color } as React.CSSProperties) : undefined;

  if (variant === "feature") {
    return (
      // The class never changes, so the scroll reveal's own classes on this element survive a new song.
      <article data-sr data-state={data?.status ?? "loading"} className={`np-card np-feature ${className}`} style={field}>
        <div className="np-now">
          <div className="np-top">
            <h3 className="np-name">
              <SiSpotify aria-hidden="true" />
              Spotify
            </h3>
            {track && (
              <p className="np-head">
                {heading}
                {playing && <Bars />}
              </p>
            )}
          </div>

          {track && (
            <div className="np-body">
              <span className="np-sleeve" aria-hidden="true">
                <Disc />
                {track.artwork && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="np-art" src={track.artwork} alt="" width={300} height={300} />
                )}
              </span>
              <p className="np-text">
                <a
                  className="np-title np-cover"
                  href={track.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="Open in Spotify"
                  aria-label={`${track.title} by ${track.artists}, opens in Spotify`}
                >
                  {track.title}
                </a>
                <span className="np-artist">{track.artists}</span>
              </p>
            </div>
          )}
          {data && !track && (
            <p className="np-quiet">
              {setup
                ? "Spotify isn’t connected yet. Add the keys to .env.local, then run npm run spotify:connect. Visitors don’t see this note."
                : "Nothing is playing right now."}
            </p>
          )}

          {data?.status === "playing" && (
            <Progress progressMs={data.progressMs} fetchedAt={data.fetchedAt} durationMs={data.track.durationMs} />
          )}
        </div>
        {children}
      </article>
    );
  }

  if (setup) {
    return (
      <div className={`np-card ${className}`} data-state="setup">
        <span className="np-head">
          <SiSpotify aria-hidden="true" />
          Spotify isn’t connected yet
        </span>
        <span className="np-setup">
          Add your Spotify keys to .env.local, then run npm run spotify:connect. Visitors don’t see this note.
        </span>
      </div>
    );
  }
  // The card holds its place while the song loads and when there is none, so the cards after it never move.
  if (!data || !track) {
    return (
      <div className={`np-card ${className}`} data-state={data?.status ?? "loading"}>
        <span className="np-head">
          <SiSpotify aria-hidden="true" />
          Spotify
        </span>
        {data && <p className="np-quiet">Nothing is playing right now.</p>}
      </div>
    );
  }

  return (
    <a
      href={track.url}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor-label="Open in Spotify"
      data-state={data.status}
      className={`np-card ${className}`}
      style={field}
    >
      <span className="np-head">
        <SiSpotify aria-hidden="true" />
        {data.status === "recent" ? heading : "Playing on my Spotify"}
        {playing && <Bars />}
      </span>
      <span className="np-body">
        {track.artwork && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="np-art" src={track.artwork} alt={`Cover of ${track.album}`} width={300} height={300} />
        )}
        <span className="np-text">
          <span className="np-title">{track.title}</span>
          <span className="np-artist">{track.artists}</span>
        </span>
      </span>
      {data.status === "playing" && (
        <Progress progressMs={data.progressMs} fetchedAt={data.fetchedAt} durationMs={track.durationMs} />
      )}
    </a>
  );
}
