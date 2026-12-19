"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SiSpotify } from "react-icons/si";
import { Check } from "lucide-react";
import { notify } from "@/components/feedback/notify";
import { playSound, primeSound } from "@/components/feedback/sound";
import { LENIS_EXPO_EASING, useLenisInstance } from "@/components/motion/SmoothScrollProvider";
import { trackEvent } from "@/lib/analytics";
import {
  AVATAR_IDS,
  REC_LIMITS,
  normalizeQuery,
  type Rec,
  type RecFeed,
  type TrackResult,
} from "@/lib/recs-shared";
import { Avatar, avatarLabel } from "./avatars";
import { fly, readSource, type FlightSource } from "./flight";
import { readProfile, saveProfile, type Profile } from "./profile";
import "./recs.css";

const MINE_KEY = "recs:mine";
// A visitor keeps seeing what they just posted while the shared list is still cached.
const MINE_TTL_MS = 60 * 60 * 1000;
const SEARCH_WAIT_MS = 280;
// The form appears once on a page, so its ids are fixed. Ids from useId came out different on
// the server and in the browser on the About page, which React reports as a hydration error.
const ids = "song-pick";

type Feed = { status: "idle" | "loading" | "ready" | "error"; items: Rec[]; next: number | null; search: boolean };

// A new entry lands in three steps: it waits until the list is on screen, opens its row while the
// record flies in, then celebrates. The "added" marimba is written to the same clock.
type Phase = "wait" | "open" | "party";
type Landing = { id: number; key: number; phase: Phase; flying: boolean };
const LAND_MS = 650;
const PARTY_MS = 3200;
const ADDED_MS = 1600;

function readMine(): Rec[] {
  try {
    const saved = JSON.parse(localStorage.getItem(MINE_KEY) ?? "[]") as { rec: Rec; savedAt: number }[];
    return saved.filter((entry) => Date.now() - entry.savedAt < MINE_TTL_MS).map((entry) => entry.rec);
  } catch {
    return [];
  }
}

function saveMine(rec: Rec) {
  try {
    const saved = JSON.parse(localStorage.getItem(MINE_KEY) ?? "[]") as { rec: Rec; savedAt: number }[];
    const fresh = saved.filter((entry) => Date.now() - entry.savedAt < MINE_TTL_MS).slice(0, 4);
    localStorage.setItem(MINE_KEY, JSON.stringify([{ rec, savedAt: Date.now() }, ...fresh]));
  } catch {}
}

function ago(iso: string) {
  const then = new Date(iso);
  const minutes = Math.round((Date.now() - then.getTime()) / 60_000);
  if (minutes < 1) return "just now";
  const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (minutes < 60) return format.format(-minutes, "minute");
  if (minutes < 60 * 24) return format.format(-Math.round(minutes / 60), "hour");
  if (minutes < 60 * 24 * 30) return format.format(-Math.round(minutes / (60 * 24)), "day");
  return then.toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
}

// The list loads when the section is close to the screen, not with the page.
function useFeed(anchor: React.RefObject<HTMLElement | null>) {
  const [feed, setFeed] = useState<Feed>({ status: "idle", items: [], next: null, search: false });
  const [loadingMore, setLoadingMore] = useState(false);

  const load = useCallback(async () => {
    setFeed((current) => ({ ...current, status: "loading" }));
    try {
      const res = await fetch("/api/recs");
      if (!res.ok) throw new Error();
      const data = (await res.json()) as RecFeed;
      setFeed({ status: "ready", ...data });
    } catch {
      setFeed((current) => ({ ...current, status: "error" }));
    }
  }, []);

  useEffect(() => {
    const node = anchor.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void load();
        }
      },
      { rootMargin: "800px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [anchor, load]);

  const more = useCallback(async () => {
    if (feed.next === null || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await fetch(`/api/recs?before=${feed.next}`);
      if (!res.ok) throw new Error();
      const data = (await res.json()) as RecFeed;
      setFeed((current) => ({ ...current, items: [...current.items, ...data.items], next: data.next }));
    } catch {
      notify("Couldn’t load more", "Try again in a moment.", "error");
    } finally {
      setLoadingMore(false);
    }
  }, [feed.next, loadingMore]);

  return { feed, load, more, loadingMore };
}

// Asks for songs once the visitor pauses typing, drops answers to anything they typed past,
// and remembers what it has already asked.
function useSongSearch(query: string) {
  const [results, setResults] = useState<TrackResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const seen = useRef(new Map<string, TrackResult[]>());

  useEffect(() => {
    const key = normalizeQuery(query);
    setProblem(null);
    if (key.length < REC_LIMITS.queryMin) {
      setResults(null);
      setSearching(false);
      return;
    }
    const known = seen.current.get(key);
    if (known) {
      setResults(known);
      setSearching(false);
      return;
    }

    setSearching(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      let message = "Search didn’t work. Check your connection and try again.";
      try {
        const res = await fetch(`/api/recs/search?q=${encodeURIComponent(key)}`, { signal: controller.signal });
        const data = (await res.json().catch(() => ({}))) as { tracks?: TrackResult[]; error?: string };
        if (!res.ok || !data.tracks) {
          if (data.error) message = data.error;
          throw new Error();
        }
        seen.current.set(key, data.tracks);
        setResults(data.tracks);
        setSearching(false);
      } catch {
        if (controller.signal.aborted) return;
        setResults(null);
        setProblem(message);
        setSearching(false);
      }
    }, SEARCH_WAIT_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return { results, searching, problem };
}

function Cover({ src, size }: { src: string | null; size: number }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="rec-cover" src={src} alt="" width={size} height={size} loading="lazy" decoding="async" />
  ) : (
    <span className="rec-cover" data-empty="" style={{ width: size, height: size }} aria-hidden="true" />
  );
}

// Three hand-drawn quavers that drift up off a record, or off the face of a note with no song.
function Notes() {
  return (
    <span className="rec-notes" aria-hidden="true">
      {[0, 1, 2].map((n) => (
        <svg key={n} viewBox="0 0 20 28">
          <path className="rec-notes-head" d="M3.2 22.6c0-2.3 2.6-4 5-3.6 1.7.3 2.6 1.5 2.3 3-.4 2.2-3.1 3.6-5.3 3.1-1.3-.3-2-1.3-2-2.5Z" />
          <path d="M10.4 21.6c.1-5.8-.2-11.6.2-17.4 2.2 1.6 5.6 3.2 6.1 6.6" />
        </svg>
      ))}
    </span>
  );
}

function Stamp({ pending }: { pending: boolean }) {
  return (
    <span className="rec-stamp" aria-hidden="true">
      <span className="rec-stamp-text">{pending ? "sent for approval" : "on the list!"}</span>
      <svg viewBox="0 0 120 10" preserveAspectRatio="none">
        <path pathLength={1} d="M2 6.5C20 2.5 38 8.8 58 5.2S94 1.6 118 5.8" />
      </svg>
    </span>
  );
}

function Entry({ rec, phase, flying }: { rec: Rec; phase?: Phase; flying?: boolean }) {
  const party = phase === "party";
  return (
    <li className="rec-slot" data-rec-id={rec.id} data-phase={phase} data-flying={flying || undefined}>
      <div className="rec">
        <span className="rec-face-slot">
          <Avatar id={rec.avatar} className="rec-face-sm" />
          {party && !rec.track && <Notes />}
        </span>
        <div className="rec-body">
          {party && <Stamp pending={Boolean(rec.pending)} />}
          <p className="rec-by">
            <span className="rec-name">{rec.name}</span>
            {rec.tagline && <span className="rec-tag">{rec.tagline}</span>}
          </p>
          {rec.track && (
            <a
              className="rec-track"
              href={rec.track.url}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-label="Open in Spotify"
              aria-label={`${rec.track.title} by ${rec.track.artists}, opens in Spotify`}
            >
              <span className="rec-sleeve">
                <svg className="rec-disc" viewBox="0 0 56 56" aria-hidden="true">
                  <circle cx="28" cy="28" r="27" />
                  <circle cx="28" cy="28" r="9" />
                  <circle cx="28" cy="28" r="1.8" />
                  <path className="rec-disc-shine" d="M28 7.5A20.5 20.5 0 0 1 48.5 28" />
                </svg>
                <Cover src={rec.track.artwork} size={56} />
                {party && <Notes />}
              </span>
              <span className="rec-track-text">
                <span className="rec-title">{rec.track.title}</span>
                <span className="rec-artists">{rec.track.artists}</span>
              </span>
              <SiSpotify className="rec-spotify" aria-hidden="true" />
            </a>
          )}
          {rec.note && <p className="rec-note">{rec.note}</p>}
          <p className="rec-when">
            <time dateTime={rec.at}>{ago(rec.at)}</time>
            {rec.pending && <span> · waiting for approval, only you can see it</span>}
          </p>
        </div>
      </div>
    </li>
  );
}

// The list scrolls inside its own frame, so it can hold any number of picks without pushing the
// rest of the page down. The edges fade only where there is more to see. Lenis leaves wheel
// scrolling inside it alone (data-lenis-prevent); once it reaches an end, the page carries on.
function ListPane({
  paneRef,
  labelledBy,
  count,
  children,
}: {
  paneRef: React.RefObject<HTMLDivElement | null>;
  labelledBy: string;
  count: number;
  children: React.ReactNode;
}) {
  const [atTop, setAtTop] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const measure = useCallback(() => {
    const pane = paneRef.current;
    if (!pane) return;
    setAtTop(pane.scrollTop <= 2);
    setAtEnd(pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 2);
  }, [paneRef]);

  useEffect(() => {
    const pane = paneRef.current;
    if (!pane) return;
    measure();
    // Entries open, load and change height after mount; the fades follow.
    const resize = new ResizeObserver(measure);
    resize.observe(pane);
    if (pane.firstElementChild) resize.observe(pane.firstElementChild);
    return () => resize.disconnect();
  }, [paneRef, measure, count]);

  return (
    <div className="rec-pane-frame">
      <div
        ref={paneRef}
        className="rec-pane"
        role="region"
        aria-labelledby={labelledBy}
        tabIndex={0}
        data-lenis-prevent
        data-top={atTop}
        data-end={atEnd}
        onScroll={measure}
      >
        {children}
      </div>
    </div>
  );
}

export function SongRecs() {
  const root = useRef<HTMLDivElement>(null);
  const { feed, load, more, loadingMore } = useFeed(root);

  const [profile, setProfile] = useState<Profile>({ name: "", avatar: AVATAR_IDS[0], tagline: "" });
  const [editingProfile, setEditingProfile] = useState(true);
  const [mine, setMine] = useState<Rec[]>([]);
  const [landing, setLanding] = useState<Landing | null>(null);
  const [added, setAdded] = useState(false);
  const flightFrom = useRef<FlightSource | null>(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [track, setTrack] = useState<TrackResult | null>(null);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (error) playSound("error");
  }, [error]);

  const { results, searching, problem } = useSongSearch(query);
  const searchRef = useRef<HTMLInputElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // The page scrolls through Lenis, which takes over a plain scrollIntoView.
  const { lenis } = useLenisInstance();
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), ADDED_MS);
    return () => clearTimeout(timer);
  }, [added]);

  // The new entry's moment. It starts once the list is on screen (on a phone the list is below the
  // form, so the page scrolls there first), and the record only flies when nothing had to scroll.
  const landingKey = landing?.key;
  const landingId = landing?.id;
  useEffect(() => {
    if (landingKey === undefined || landingId === undefined) return;
    const list = listRef.current;
    const slot = list?.querySelector<HTMLElement>(`[data-rec-id="${landingId}"]`);
    if (!list || !slot) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let cancelFlight: (() => void) | undefined;
    let observer: IntersectionObserver | undefined;
    let started = false;
    const update = (next: Partial<Landing> | null) =>
      setLanding((current) => (current?.key === landingKey ? (next ? { ...current, ...next } : null) : current));

    const start = (scrolled: boolean) => {
      if (started) return;
      started = true;
      observer?.disconnect();
      playSound("added", { force: true });

      const source = scrolled ? null : flightFrom.current;
      flightFrom.current = null;
      const landOn = slot.querySelector<HTMLElement>(source?.kind === "record" ? ".rec-sleeve .rec-cover" : ".rec-note");
      const box = landOn?.getBoundingClientRect();
      const target = box && (source?.kind === "note" ? new DOMRect(box.left, box.top, 44, 44) : box);
      const canFly =
        !reduce &&
        source &&
        target &&
        window.matchMedia("(min-width: 1024px)").matches &&
        target.top >= 0 &&
        target.bottom <= window.innerHeight;

      update({ phase: "open", flying: Boolean(canFly) });
      if (canFly) cancelFlight = fly(source, target, LAND_MS, () => update({ flying: false }));
      timers.push(setTimeout(() => update({ phase: "party", flying: false }), LAND_MS));
      timers.push(setTimeout(() => update(null), LAND_MS + PARTY_MS));
    };

    // The new entry goes in at the top of the list's own scroll, so a visitor who had scrolled
    // down it is brought back up first. Anything that had to scroll means no flight.
    const pane = paneRef.current;
    const paneMoved = Boolean(pane && pane.scrollTop > 4);
    if (pane && paneMoved) pane.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });

    const settle = () => {
      const top = slot.getBoundingClientRect().top;
      if (top >= 0 && top < window.innerHeight - 160) {
        start(paneMoved);
        return;
      }
      const smooth = lenisRef.current;
      if (smooth) smooth.scrollTo(list, { offset: -24, duration: reduce ? 0 : 0.9, easing: LENIS_EXPO_EASING, immediate: reduce });
      else list.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && start(true), {
        rootMargin: "0px 0px -35% 0px",
      });
      observer.observe(slot);
      timers.push(setTimeout(() => start(true), 1500));
    };
    if (paneMoved && !reduce) timers.push(setTimeout(settle, 450));
    else settle();

    return () => {
      timers.forEach(clearTimeout);
      observer?.disconnect();
      cancelFlight?.();
    };
  }, [landingKey, landingId]);

  // What this browser remembers: the visitor's profile and anything they posted in the last hour.
  useEffect(() => {
    const saved = readProfile();
    if (saved) {
      setProfile(saved);
      setEditingProfile(false);
    } else {
      const pick = AVATAR_IDS[Math.floor(Math.random() * AVATAR_IDS.length)];
      setProfile((current) => ({ ...current, avatar: pick }));
    }
    setMine(readMine());
  }, []);

  useEffect(() => setActive(-1), [results]);

  const canSearch = feed.search;
  const showResults = open && !track && (results !== null || searching || problem !== null);
  const optionId = (index: number) => `${ids}-option-${index}`;

  const choose = (result: TrackResult) => {
    setTrack(result);
    setQuery("");
    setOpen(false);
    setError(null);
    requestAnimationFrame(() => noteRef.current?.focus());
  };

  const onSearchKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const count = results?.length ?? 0;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!count) return;
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = active < 0 && step < 0 ? count - 1 : (active + step + count) % count;
      setActive(next);
      document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      // Enter in the search box picks a song. It never sends the form.
      event.preventDefault();
      const picked = results?.[active < 0 ? 0 : active];
      if (picked && showResults) choose(picked);
    } else if (event.key === "Escape" && (open || query)) {
      event.preventDefault();
      if (showResults) setOpen(false);
      else setQuery("");
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    // Inside the press, so the browser lets the "added" sound play after the network wait.
    primeSound(true);
    const name = profile.name.trim();
    const text = note.trim();
    if (!name) {
      setEditingProfile(true);
      setError("Add your name.");
      requestAnimationFrame(() => nameRef.current?.focus());
      return;
    }
    if (!track && !text) {
      setError(canSearch ? "Pick a song or write a note." : "Write your note first.");
      (canSearch ? searchRef : noteRef).current?.focus();
      return;
    }

    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/recs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: { name, avatar: profile.avatar, tagline: profile.tagline.trim() || undefined },
          trackId: track?.id,
          note: text || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { rec?: Rec; error?: string };
      if (!res.ok || !data.rec) {
        setError(data.error ?? "That didn’t go through. Try again.");
        return;
      }

      const rec = data.rec;
      // Read where the cover sits before the form lets go of it.
      flightFrom.current = readSource(formRef.current, rec.track?.artwork ?? null, Boolean(rec.track && track));
      const kept = { name: rec.name, avatar: rec.avatar, tagline: rec.tagline ?? "" };
      saveProfile(kept);
      saveMine(rec);
      setProfile(kept);
      setEditingProfile(false);
      setMine((current) => [rec, ...current]);
      setLanding({ id: rec.id, key: Date.now(), phase: "wait", flying: false });
      setAdded(true);
      setTrack(null);
      setNote("");
      trackEvent("song_rec_posted", { with_song: Boolean(rec.track), with_note: Boolean(rec.note) });
      notify(
        rec.pending ? "Got it" : "It’s on the list",
        rec.pending ? "It shows for everyone once it’s approved." : rec.track ? "Thanks for the song." : "Thanks for the note.",
        // The marimba is the sound of this moment.
        "none"
      );
    } catch {
      setError("That didn’t go through. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const loaded = new Set(feed.items.map((item) => item.id));
  const shown = [...mine.filter((item) => !loaded.has(item.id)), ...feed.items];
  const left = REC_LIMITS.note - [...note].length;

  return (
    <div className="recs" ref={root}>
      <form ref={formRef} className="rec-form" onSubmit={submit} noValidate aria-labelledby={`${ids}-form-title`}>
        <h3 id={`${ids}-form-title`} className="rec-heading">
          Add yours
        </h3>

        {editingProfile ? (
          <>
            <fieldset className="rec-field">
              <legend className="rec-label">Pick a face</legend>
              <div className="rec-faces">
                {AVATAR_IDS.map((id) => (
                  <label key={id} className="rec-face">
                    <input
                      type="radio"
                      name={`${ids}-avatar`}
                      value={id}
                      checked={profile.avatar === id}
                      onChange={() => setProfile((current) => ({ ...current, avatar: id }))}
                    />
                    <Avatar id={id} />
                    <span className="sr-only">{avatarLabel(id)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="rec-field">
              <label className="rec-label" htmlFor={`${ids}-name`}>
                Your name
              </label>
              <input
                ref={nameRef}
                id={`${ids}-name`}
                className="rec-input"
                value={profile.name}
                onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))}
                maxLength={REC_LIMITS.name}
                autoComplete="nickname"
                required
              />
            </div>

            <div className="rec-field">
              <label className="rec-label" htmlFor={`${ids}-tagline`}>
                A line about you <span className="rec-optional">(optional)</span>
              </label>
              <input
                id={`${ids}-tagline`}
                className="rec-input"
                value={profile.tagline}
                onChange={(event) => setProfile((current) => ({ ...current, tagline: event.target.value }))}
                maxLength={REC_LIMITS.tagline}
                placeholder="Backend dev, lo-fi while debugging"
                autoComplete="off"
              />
            </div>
          </>
        ) : (
          <div className="rec-me">
            <Avatar id={profile.avatar} className="rec-face-sm" />
            <p className="rec-me-text">
              <span className="rec-name">{profile.name}</span>
              {profile.tagline && <span className="rec-tag">{profile.tagline}</span>}
            </p>
            <button type="button" className="btn-secondary rec-small-btn" onClick={() => setEditingProfile(true)}>
              Edit
            </button>
          </div>
        )}

        {canSearch && (
          <div className="rec-field">
            {track ? (
              <p className="rec-label" id={`${ids}-picked`}>
                The song
              </p>
            ) : (
              <label className="rec-label" htmlFor={`${ids}-search`}>
                The song
              </label>
            )}
            {track ? (
              <div className="rec-picked" role="group" aria-labelledby={`${ids}-picked`}>
                <Cover src={track.artwork} size={56} />
                <p className="rec-track-text">
                  <span className="rec-title">{track.title}</span>
                  <span className="rec-artists">{track.artists}</span>
                </p>
                <button
                  type="button"
                  className="btn-secondary rec-small-btn"
                  onClick={() => {
                    setTrack(null);
                    requestAnimationFrame(() => searchRef.current?.focus());
                  }}
                >
                  Change
                </button>
              </div>
            ) : (
              <>
                <input
                  ref={searchRef}
                  id={`${ids}-search`}
                  className="rec-input"
                  type="text"
                  inputMode="search"
                  role="combobox"
                  aria-expanded={showResults}
                  aria-controls={`${ids}-results`}
                  aria-autocomplete="list"
                  aria-activedescendant={showResults && active >= 0 ? optionId(active) : undefined}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setOpen(true);
                  }}
                  onFocus={() => setOpen(true)}
                  onBlur={() => setOpen(false)}
                  onKeyDown={onSearchKey}
                  maxLength={REC_LIMITS.queryMax}
                  placeholder="Search a song or an artist"
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="search"
                />
                <div className="rec-results" hidden={!showResults}>
                  <ul id={`${ids}-results`} role="listbox" aria-label="Songs found">
                    {(results ?? []).map((result, index) => (
                      <li
                        key={result.id}
                        id={optionId(index)}
                        role="option"
                        aria-selected={index === active}
                        className="rec-option"
                        // Keep the focus in the search box, so the list doesn't close before the click lands.
                        onPointerDown={(event) => event.preventDefault()}
                        onClick={() => choose(result)}
                        onPointerMove={() => index !== active && setActive(index)}
                      >
                        <Cover src={result.thumb} size={40} />
                        <span className="rec-track-text">
                          <span className="rec-option-title">{result.title}</span>
                          <span className="rec-artists">{result.artists}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  {searching && !results?.length && <p className="rec-results-note">Searching…</p>}
                  {!searching && results?.length === 0 && (
                    <p className="rec-results-note">Nothing found for that. Try the artist’s name too.</p>
                  )}
                  {problem && <p className="rec-results-note">{problem}</p>}
                </div>
                <p className="sr-only" role="status">
                  {showResults && results ? `${results.length} songs found. Use the arrow keys to choose.` : ""}
                </p>
                <p className="rec-fine rec-by-spotify">
                  <SiSpotify aria-hidden="true" />
                  Search by Spotify
                </p>
              </>
            )}
          </div>
        )}

        {!canSearch && feed.status === "ready" && process.env.NODE_ENV === "development" && (
          <p className="rec-setup">
            Song search turns on once your Spotify keys are in .env.local (npm run spotify:connect). Until then
            visitors can leave a note. They don’t see this message.
          </p>
        )}

        <div className="rec-field">
          <label className="rec-label" htmlFor={`${ids}-note`}>
            {canSearch ? "Why this one" : "Your note"} {canSearch && <span className="rec-optional">(optional)</span>}
          </label>
          <textarea
            ref={noteRef}
            id={`${ids}-note`}
            className="rec-input"
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={REC_LIMITS.note}
            aria-describedby={`${ids}-note-left`}
            placeholder={canSearch ? "The bridge alone is worth it" : "A song I should hear, and why"}
          />
          <p id={`${ids}-note-left`} className="rec-fine" hidden={left > 40}>
            {left} characters left
          </p>
        </div>

        <div className="rec-send">
          <button
            type="submit"
            className="btn-primary about-cta rec-submit"
            disabled={sending}
            data-state={sending ? "sending" : added ? "added" : undefined}
          >
            {sending ? (
              <>
                <svg className="rec-submit-disc" viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="8" cy="8" r="6.6" />
                  <circle cx="8" cy="8" r="2.2" />
                  <path d="M8 3.4A4.6 4.6 0 0 1 12.6 8" />
                </svg>
                Adding…
              </>
            ) : added ? (
              <>
                <Check aria-hidden="true" />
                Added
              </>
            ) : (
              "Add it to the list"
            )}
          </button>
          <p className="rec-fine">Shows publicly with your name and face. No sign-up.</p>
        </div>
        <p className="rec-error" role="alert">
          {error}
        </p>
      </form>

      <div className="rec-wall" ref={listRef}>
        <h3 id={`${ids}-list-title`} className="rec-heading">
          The list so far
        </h3>

        {(feed.status === "idle" || feed.status === "loading") && shown.length === 0 && (
          <div className="rec-list" aria-busy="true">
            <span className="sr-only">Loading the list</span>
            {[0, 1, 2].map((row) => (
              <div key={row} className="rec rec-skeleton" aria-hidden="true">
                <span className="rec-skel rec-skel-face" />
                <span className="rec-body">
                  <span className="rec-skel rec-skel-line" />
                  <span className="rec-skel rec-skel-block" />
                </span>
              </div>
            ))}
          </div>
        )}

        {feed.status === "error" && shown.length === 0 && (
          <div className="rec-empty">
            <p className="rec-empty-text">The list didn’t load.</p>
            <button type="button" className="btn-secondary" onClick={() => void load()}>
              Try again
            </button>
          </div>
        )}

        {feed.status === "ready" && shown.length === 0 && (
          <div className="rec-empty">
            <svg className="rec-empty-art" viewBox="0 0 120 84" aria-hidden="true">
              <path d="M22 16h62a6 6 0 0 1 6 6v46a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6Z" />
              <circle cx="82" cy="45" r="27" />
              <circle cx="82" cy="45" r="8.500" />
              <path d="M33 34h22M33 44h14" />
            </svg>
            <p className="rec-empty-hand">Nothing here yet. Go first.</p>
          </div>
        )}

        {shown.length > 0 && (
          <ListPane paneRef={paneRef} labelledBy={`${ids}-list-title`} count={shown.length}>
            <ol className="rec-list">
              {shown.map((rec) => (
                <Entry
                  key={rec.id}
                  rec={rec}
                  phase={landing?.id === rec.id ? landing.phase : undefined}
                  flying={landing?.id === rec.id && landing.flying}
                />
              ))}
            </ol>

            {feed.next !== null && (
              <button type="button" className="btn-secondary rec-more" onClick={() => void more()} disabled={loadingMore}>
                {loadingMore ? "Loading…" : "Show more"}
              </button>
            )}
          </ListPane>
        )}
      </div>
    </div>
  );
}
