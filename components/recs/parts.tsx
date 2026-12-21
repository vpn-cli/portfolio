// Pieces of a song pick that the list on the About page and the owner's page at /admin both use.
import { useEffect, useRef, useState } from "react";
import { REC_LIMITS, normalizeQuery, type TrackResult } from "@/lib/recs-shared";

const SEARCH_WAIT_MS = 280;

export function ago(iso: string) {
  const then = new Date(iso);
  const minutes = Math.round((Date.now() - then.getTime()) / 60_000);
  if (minutes < 1) return "just now";
  const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (minutes < 60) return format.format(-minutes, "minute");
  if (minutes < 60 * 24) return format.format(-Math.round(minutes / 60), "hour");
  if (minutes < 60 * 24 * 30) return format.format(-Math.round(minutes / (60 * 24)), "day");
  return then.toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
}

// Asks for songs once the visitor pauses typing, drops answers to anything they typed past,
// and remembers what it has already asked.
export function useSongSearch(query: string) {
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

export function Cover({ src, size }: { src: string | null; size: number }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="rec-cover" src={src} alt="" width={size} height={size} loading="lazy" decoding="async" />
  ) : (
    <span className="rec-cover" data-empty="" style={{ width: size, height: size }} aria-hidden="true" />
  );
}
