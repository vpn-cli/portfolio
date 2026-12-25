"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { DesignStudy, Film as FilmRef } from "@/data/punkrose";
import list from "@/data/punkrose-share.json";
import { HandArrow } from "@/components/case-study/CaseStudyBits";
import { Commit } from "./ActionBlocks";
import { Band } from "./Panels";
import { PhoneBody, phoneTint } from "./Phone";
import { Pic } from "./Pic";
import { film, picture } from "./pictures";
import "./share.css";

// ━━━ Someone picked this song for you ━━━
// The page behind a shared link, in a computer window with the phone in front of it. Beside the headline
// is what a chat shows for the link. Under the window are 30 small pages, one for each of 30 songs, sorted
// by colour. A press on one puts that song on the big page and on the phone, and the whole sheet takes
// the colours of its page.

/** One shared song: its number in the app's test mode, its names, and three colours read from its page. */
interface Song {
  number: string;
  title: string;
  artist: string;
  page: string;
  deep: string;
  ink: string;
  /** The ink as "r g b", for shadows. */
  shade: string;
}

const SONGS = list as Song[];

type Kind = "pc" | "phone";
const pageOf = (kind: Kind, song: Song) => picture(`share-${kind}-${song.number}`);

/** Loads a picture ahead and has it ready to draw, so a change of song is one clean fade. */
const ready = (src: string) =>
  new Promise<void>((done) => {
    const image = new Image();
    image.src = src;
    image.decode().then(done, done);
  });

/** One song's page as a layer of the window or of the phone. */
function Page({ song, kind, fresh, first }: { song: Song; kind: Kind; fresh?: boolean; first?: boolean }) {
  const pic = pageOf(kind, song);
  if (!pic) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the copies are made ahead by scripts/punkrose-pictures.mjs
    <img
      className="dp-share-page"
      data-new={fresh || undefined}
      src={pic.src}
      width={pic.width}
      height={pic.height}
      alt=""
      loading={first ? "lazy" : undefined}
      decoding={first ? "async" : "sync"}
      draggable={false}
    />
  );
}

// The page's own entrance as a film over the still page: the record lands, the arm comes down, the words
// come up. It plays once when half of it is in view, then fades and leaves the still page. With reduced
// motion there is no film. If it cannot play, it leaves at once, so the still page is never hidden.
function Entrance({ clip }: { clip: FilmRef }) {
  const source = film(clip.name);
  const boxRef = useRef<HTMLSpanElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [over, setOver] = useState(false);
  const [gone, setGone] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGone(true);
      return;
    }
    const load = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        load.disconnect();
      },
      { rootMargin: "600px 0px" }
    );
    const run = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        run.disconnect();
      },
      { threshold: 0.5 }
    );
    load.observe(box);
    run.observe(box);
    return () => {
      load.disconnect();
      run.disconnect();
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!near || !inView || !video || started.current) return;
    started.current = true;
    void video.play().catch(() => setGone(true));
    // A film that has not ended in time (a slow line) must not keep the page behind it hidden.
    const late = window.setTimeout(() => setOver(true), 9000);
    return () => window.clearTimeout(late);
  }, [near, inView]);

  if (!source || gone) return null;

  return (
    <span
      ref={boxRef}
      className="dp-share-film"
      data-over={over || undefined}
      onTransitionEnd={() => over && setGone(true)}
      aria-hidden="true"
    >
      {near && (
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          poster={source.poster}
          width={source.width}
          height={source.height}
          tabIndex={-1}
          onEnded={() => setOver(true)}
          onError={() => setGone(true)}
        >
          {source.webm && <source src={source.webm} type="video/webm" />}
          <source src={source.mp4} type="video/mp4" />
        </video>
      )}
    </span>
  );
}

export function SharePanel({ slug, panel }: { slug: string; panel: DesignStudy["panels"]["share"] }) {
  const first = Math.max(
    0,
    SONGS.findIndex((song) => song.number === panel.first)
  );
  // The song on the big page, and the one before it: the new page fades in over the old one.
  const [show, setShow] = useState({ now: first, was: first, turn: 0 });
  // The song that was pressed and whose two large pictures are still on their way.
  const [busy, setBusy] = useState<string | null>(null);
  const asked = useRef<string | null>(null);

  const now = SONGS[show.now];
  const was = SONGS[show.was];
  if (!now) return null;

  const pick = (at: number) => {
    const song = SONGS[at];
    if (at === show.now) {
      asked.current = null;
      setBusy(null);
      return;
    }
    asked.current = song.number;
    setBusy(song.number);
    const pictures = (["pc", "phone"] as const).flatMap((kind) => pageOf(kind, song)?.src ?? []);
    void Promise.all(pictures.map(ready)).then(() => {
      if (asked.current !== song.number) return;
      asked.current = null;
      setBusy(null);
      setShow((last) => (last.now === at ? last : { now: at, was: last.now, turn: last.turn + 1 }));
    });
  };

  // The entrance was filmed for one song. It shows only while that song is the first and nothing was
  // pressed: after a press the film is taken away, because it belongs to the first song.
  const entrance = SONGS[first].number === panel.entrance.song && show.turn === 0 && busy === null;
  const words = `${now.title} by ${now.artist}`;

  return (
    <Band
      id="share"
      slug={slug}
      labelledBy="dp-share-h"
      className="dp-share"
      style={
        {
          "--dp-page": now.page,
          "--dp-deep": now.deep,
          "--dp-ink": now.ink,
          "--dp-shade": now.shade,
          backgroundColor: was.page,
        } as CSSProperties
      }
    >
      <i key={show.turn} className="dp-share-ground" style={{ backgroundColor: now.page }} aria-hidden="true" />
      <div className="cs-wrap dp-wrap">
        <div className="dp-hero dp-share-hero">
          <div className="dp-share-top">
            <h2 id="dp-share-h" className="dp-h">
              {panel.heading}
            </h2>
            <p className="dp-sub">{panel.text}</p>
          </div>

          <div className="dp-share-stage">
            <div
              className="dp-screen dp-share-screen"
              role="img"
              aria-label={`The page behind the link of ${words}, in a computer window: a record with the cover on the left, and beside it the line “Someone picked this song for you”, the title, the artist and the buttons Listen on Spotify and Open punkrose.`}
            >
              <Page song={was} kind="pc" first={show.turn === 0} />
              {show.turn > 0 && <Page key={show.turn} song={now} kind="pc" fresh />}
              {entrance && <Entrance clip={panel.entrance.computer} />}
            </div>

            <div
              className="iph dp-share-phone"
              style={phoneTint(pageOf("phone", now)?.tint)}
              role="img"
              aria-label={`The same page of ${words} on a phone: the record on top, the words and the two buttons under it.`}
            >
              <PhoneBody ratio="402 / 874">
                <Page song={was} kind="phone" first={show.turn === 0} />
                {show.turn > 0 && <Page key={show.turn} song={now} kind="phone" fresh />}
                {entrance && <Entrance clip={panel.entrance.phone} />}
              </PhoneBody>
            </div>

            <ul className="dp-share-notes">
              {panel.notes.map((note) => (
                <li key={note} className="cs-hand">
                  <HandArrow />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          <figure className="dp-share-chat">
            <div className="dp-share-bubble">
              <Pic shot={panel.card.shot} shape="bare" sizes="(min-width: 1100px) 300px, (min-width: 700px) 320px, 76vw" />
              <p className="dp-share-link">
                <b>{panel.card.title}</b>
                <span>{panel.card.text}</span>
                <small>{panel.card.site}</small>
              </p>
            </div>
            <figcaption className="cs-hand">
              <HandArrow />
              <span>{panel.card.hand}</span>
            </figcaption>
          </figure>

          <div className="dp-share-pick">
            <p className="cs-hand dp-share-wall-note">
              <span>{panel.wall}</span>
              <HandArrow />
            </p>
            <ul className="dp-share-wall" aria-label="The same page with 30 songs. A press shows a song on the large page.">
              {SONGS.map((song, at) => {
                const pic = pageOf("pc", song);
                if (!pic) return null;
                return (
                  <li key={song.number}>
                    <button
                      type="button"
                      aria-pressed={at === show.now}
                      aria-busy={busy === song.number || undefined}
                      aria-label={`Show ${song.title} by ${song.artist}`}
                      onClick={() => pick(at)}
                      style={{ backgroundColor: song.page }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- the copies are made ahead by scripts/punkrose-pictures.mjs */}
                      <img src={pic.small} width={320} height={200} alt="" loading="lazy" decoding="async" draggable={false} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <section className="dp-more dp-share-more" aria-label="How the link works">
          <ul className="dp-share-facts">
            {panel.facts.map((fact) => (
              <li key={fact.title} className="cs-tile cs-rise" data-watch>
                <h3 className="cs-h3">{fact.title}</h3>
                <p className="cs-text">{fact.text}</p>
                <p className="dp-share-file">{fact.file}</p>
              </li>
            ))}
          </ul>
          <div className="dp-share-source">
            <p className="cs-small">{panel.source}</p>
            <div className="cs-bug-actions">
              <Commit hash={panel.commitHash} url={panel.commitUrl} />
            </div>
          </div>
        </section>
      </div>
    </Band>
  );
}
