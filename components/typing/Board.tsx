"use client";

import { useEffect, useRef, useState } from "react";
import { notify } from "@/components/feedback/notify";
import { playSound } from "@/components/feedback/sound";
import { Avatar, avatarLabel } from "@/components/recs/avatars";
import { readProfile, saveProfile, type Profile } from "@/components/recs/profile";
import { trackEvent } from "@/lib/analytics";
import { AVATAR_IDS, REC_LIMITS } from "@/lib/recs-shared";
import { BOARD_SIZE, type Duration, type TypingBoard, type TypingEntry, type TypingRun } from "@/lib/typing-shared";
import { VIPIN_BEST_WPM } from "./best";

// The test's finished result, if there is one: its score and what it would send to the board.
export interface BoardResult {
  wpm: number;
  run: TypingRun;
}

type Load = "loading" | "ready" | "error";

// The board appears once on a page, so its ids are fixed (see the note in SongRecs).
const ids = "typing-board";

// Puts a new score in its place. A score outside the top still shows to the person who set it.
function place(list: TypingEntry[], entry: TypingEntry) {
  const sorted = [...list.filter((item) => item.id !== entry.id), entry].sort(
    (a, b) => b.wpm - a.wpm || a.at.localeCompare(b.at)
  );
  const top = sorted.slice(0, BOARD_SIZE);
  return top.some((item) => item.id === entry.id) ? top : [...top, entry];
}

// Everyone who typed faster than Vipin, for the length of test that is chosen. After a run that
// beats the number, a form on paper (the colour of "You" in the race) puts the visitor on it, with
// the face and name the song picks use.
export function Board({ duration, result }: { duration: Duration; result: BoardResult | null }) {
  const root = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [board, setBoard] = useState<TypingBoard>({ 15: [], 30: [] });
  const [load, setLoad] = useState<Load>("loading");
  const [mine, setMine] = useState<number[]>([]);
  const [posted, setPosted] = useState<TypingRun | null>(null);

  const [profile, setProfile] = useState<Profile>({ name: "", avatar: AVATAR_IDS[0], tagline: "" });
  const [editing, setEditing] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = readProfile();
    if (saved) {
      setProfile(saved);
      setEditing(false);
    } else {
      const pick = AVATAR_IDS[Math.floor(Math.random() * AVATAR_IDS.length)];
      setProfile((current) => ({ ...current, avatar: pick }));
    }
  }, []);

  // The board is asked for when the card is close to the screen, not with the page.
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        fetch("/api/recs/typing")
          .then((res) => (res.ok ? (res.json() as Promise<TypingBoard>) : Promise.reject()))
          .then((data) => {
            if (cancelled) return;
            setBoard({ 15: data[15] ?? [], 30: data[30] ?? [] });
            setLoad("ready");
          })
          .catch(() => {
            if (!cancelled) setLoad("error");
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

  useEffect(() => setError(null), [result]);
  useEffect(() => {
    if (error) playSound("error");
  }, [error]);

  const joining = result !== null && result.wpm > VIPIN_BEST_WPM && result.run !== posted;
  const entries = board[duration];

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!result || sending) return;
    const name = profile.name.trim();
    if (!name) {
      setEditing(true);
      setError("Add your name.");
      requestAnimationFrame(() => nameRef.current?.focus());
      return;
    }

    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/recs/typing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: { name, avatar: profile.avatar, tagline: profile.tagline.trim() || undefined },
          ...result.run,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { entry?: TypingEntry | null; best?: number | null; error?: string };
      if (!res.ok || data.entry === undefined) {
        setError(data.error ?? "That didn’t go through. Try again.");
        return;
      }

      const kept = { ...profile, name };
      saveProfile(kept);
      setProfile(kept);
      setEditing(false);
      setPosted(result.run);

      const entry = data.entry;
      if (entry) {
        setBoard((current) => ({ ...current, [entry.seconds]: place(current[entry.seconds], entry) }));
        setMine((current) => [...current, entry.id]);
        trackEvent("typing_score_posted", { seconds: entry.seconds, wpm: entry.wpm, pending: Boolean(entry.pending) });
        notify(
          entry.pending ? "Got it" : "You’re on the board",
          entry.pending ? "It shows for everyone once it’s approved." : "Enjoy it while it lasts.",
          "success"
        );
      } else {
        notify(
          "Your faster score stays",
          data.best ? `Your best at ${result.run.seconds} seconds is ${data.best}.` : undefined
        );
      }
    } catch {
      setError("That didn’t go through. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div ref={root} className="tt-board">
      <div className="tt-board-head">
        <h3 className="tt-board-title">They beat me</h3>
        <p className="tt-board-sub">At {duration} seconds, fastest first.</p>
      </div>

      <div className="tt-board-main">
        {joining && result && (
          <form className="tt-join" onSubmit={submit} noValidate aria-labelledby={`${ids}-join`}>
            <p id={`${ids}-join`} className="tt-join-title">
              Put your {result.wpm} on the board
            </p>

            {editing ? (
              <>
                <fieldset className="tt-join-field">
                  <legend className="tt-join-label">Pick a face</legend>
                  <div className="tt-faces">
                    {AVATAR_IDS.map((id) => (
                      <label key={id} className="tt-face">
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
                <div className="tt-join-field">
                  <label className="tt-join-label" htmlFor={`${ids}-name`}>
                    Your name
                  </label>
                  <input
                    ref={nameRef}
                    id={`${ids}-name`}
                    className="tt-name"
                    value={profile.name}
                    onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))}
                    maxLength={REC_LIMITS.name}
                    autoComplete="nickname"
                    required
                  />
                </div>
              </>
            ) : (
              <div className="tt-me">
                <Avatar id={profile.avatar} />
                <span className="tt-me-name">{profile.name}</span>
                <button type="button" className="tt-link" onClick={() => setEditing(true)}>
                  Change
                </button>
              </div>
            )}

            <div className="tt-join-go">
              <button type="submit" className="tt-solid" disabled={sending} data-press>
                {sending ? "Adding…" : "Add me"}
              </button>
              <p className="tt-join-fine">Your face, name and score show here for everyone.</p>
            </div>
            {error && (
              <p className="tt-join-error" role="alert">
                {error}
              </p>
            )}
          </form>
        )}

        {load === "loading" && (
          <div className="tt-list" aria-hidden="true">
            {[0, 1, 2].map((key) => (
              <span key={key} className="tt-entry tt-entry-wait" />
            ))}
          </div>
        )}
        {load === "error" && <p className="tt-board-note">The board didn’t load. It’ll be back.</p>}
        {load === "ready" && entries.length === 0 && (
          <p className="tt-board-note">Nobody has beaten me at {duration} seconds yet.</p>
        )}
        {entries.length > 0 && (
          <ol className="tt-list" aria-label={`Faster than ${VIPIN_BEST_WPM} at ${duration} seconds`}>
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="tt-entry"
                data-mine={mine.includes(entry.id) || undefined}
              >
                <Avatar id={entry.avatar} />
                <span className="tt-entry-name">{entry.name}</span>
                <span className="tt-entry-wpm">
                  {entry.wpm}
                  <span className="sr-only"> words a minute</span>
                </span>
                {entry.pending && <span className="tt-entry-note">waiting for approval, only you can see it</span>}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
