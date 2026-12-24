"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { SystemStudy } from "@/data/punkrose-system";
import { Stamp } from "./bits";
import { useReady } from "./useReady";

interface Entry {
  id: number;
  at: number;
  row: number;
}

const ROWS = 5;

// The limiter's sliding window, to try out. A request is a dot that enters at "now" and moves to the
// left. When it is as old as the window is long, it leaves, and only then is there room for a new one.
// The clock runs faster than the real one (the page says how much). With reduced motion, and until
// the page's code runs, nothing moves: the window is drawn full, with the words that explain it.
export function Window({ window: win }: { window: SystemStudy["limits"]["window"] }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [refused, setRefused] = useState<{ wait: number; key: number } | null>(null);
  const [calm, setCalm] = useState(false);
  const nextId = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const live = useRef<Entry[]>([]);
  const lifeMs = (win.seconds * 1000) / win.speed;
  const ready = useReady();

  useEffect(() => {
    const query = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setCalm(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => globalThis.clearTimeout(timer));
  }, []);

  // As the script in Redis does it: drop what is older than the window, count, and add only if there is room.
  const sendOne = () => {
    const now = Date.now();
    live.current = live.current.filter((entry) => now - entry.at < lifeMs);
    if (live.current.length >= win.budget) {
      const oldest = live.current[0].at;
      const wait = Math.max(1, Math.ceil(((oldest + lifeMs - now) / 1000) * win.speed));
      setRefused({ wait, key: now });
      return;
    }
    const entry = { id: nextId.current++, at: now, row: nextId.current % ROWS };
    live.current = [...live.current, entry];
    setEntries(live.current);
    setRefused(null);
  };

  const send = (count: number) => {
    for (let at = 0; at < count; at++) {
      timers.current.push(globalThis.setTimeout(sendOne, at * 70));
    }
  };

  const leave = (id: number) => {
    live.current = live.current.filter((entry) => entry.id !== id);
    setEntries(live.current);
  };

  if (calm || !ready) {
    return (
      <figure className="cs-tile sy-window" data-calm="true">
        <div className="sy-window-head">
          <h3 className="cs-h3">{win.title}</h3>
          <p className="sy-window-count">
            <b>{win.budget}</b> of {win.budget} in the window
          </p>
        </div>
        <div className="sy-window-track" aria-hidden="true">
          {Array.from({ length: win.budget }, (_, at) => (
            <span
              key={at}
              className="sy-window-dot"
              style={{ "--row": at % ROWS, left: `${3 + (at / (win.budget - 1)) * 92}%` } as CSSProperties}
            />
          ))}
        </div>
        <div className="sy-window-scale" aria-hidden="true">
          <span>{win.seconds} seconds ago</span>
          <span>now</span>
        </div>
        <figcaption className="cs-text">{win.still}</figcaption>
      </figure>
    );
  }

  return (
    <figure className="cs-tile sy-window">
      <div className="sy-window-head">
        <div className="ds-part-words">
          <h3 className="cs-h3">{win.title}</h3>
          <p className="cs-text">{win.text}</p>
        </div>
        <p className="sy-window-count" aria-live="polite">
          <b>{entries.length}</b> of {win.budget} in the window
        </p>
      </div>

      <div className="sy-window-track" style={{ "--life": `${lifeMs}ms` } as CSSProperties}>
        {entries.map((entry) => (
          <span
            key={entry.id}
            className="sy-window-dot"
            data-moving="true"
            style={{ "--row": entry.row } as CSSProperties}
            onAnimationEnd={() => leave(entry.id)}
          />
        ))}
        {refused && (
          <p key={refused.key} className="sy-window-no" role="status">
            <Stamp name="429" />
            <span>
              no room. Try again in {refused.wait} {refused.wait === 1 ? "second" : "seconds"}.
            </span>
          </p>
        )}
      </div>
      <div className="sy-window-scale" aria-hidden="true">
        <span>{win.seconds} seconds ago</span>
        <span>now</span>
      </div>

      <div className="sy-window-go">
        <button type="button" className="btn-primary cs-cta" onClick={() => send(1)}>
          Send 1 request
        </button>
        <button type="button" className="btn-secondary cs-cta" onClick={() => send(10)}>
          Send 10
        </button>
        <p className="cs-small">Here the clock runs {win.speed} times faster than the real one.</p>
      </div>
    </figure>
  );
}
