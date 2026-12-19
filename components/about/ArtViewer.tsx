"use client";

import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { gsap } from "gsap";
import type { Artwork } from "@/content/artworks";
import { useLenisInstance } from "@/components/motion/SmoothScrollProvider";
import { trackEvent } from "@/lib/analytics";
import { MOTION, registerGSAPPlugins } from "@/lib/motion";
import { playSound } from "@/components/feedback/sound";
import { hand } from "@/components/surfaces/hand";

export interface ViewerPiece {
  key: string;
  src: string;
  alt: string;
  /** Width over height. The picture on the page has to have the same shape. */
  ratio: number;
  title: string;
  tags: string[];
  note?: string;
  blurDataURL?: string;
  /** The slug reported to analytics. Left out for pictures that are not artworks. */
  artwork?: string;
}

export function artworkPiece(art: Artwork): ViewerPiece {
  return {
    key: art.slug,
    artwork: art.slug,
    src: `/art/${art.file}`,
    alt: art.alt,
    ratio: art.width / art.height,
    title: art.title,
    tags: [art.medium, art.year],
    note: art.note,
    blurDataURL: art.blurDataURL,
  };
}

interface ViewerSet {
  pieces: ViewerPiece[];
  index: number;
  /** The picture on the page that a piece lifts off from and settles back onto. */
  originOf: (index: number) => HTMLElement | null;
  /** The control that gets the focus back after closing. */
  triggerOf: (index: number) => HTMLElement | null;
}

const ViewerContext = createContext<(set: ViewerSet) => void>(() => {});

/** Opens the full view of a picture. */
export const useArtViewer = () => useContext(ViewerContext);

export function ArtViewerProvider({ children }: { children: React.ReactNode }) {
  const [set, setSet] = useState<ViewerSet | null>(null);
  // One artwork_view per piece per visit to the page, wherever it was opened from.
  const viewed = useRef(new Set<string>());

  const open = useCallback((next: ViewerSet) => setSet((now) => now ?? next), []);
  const show = useCallback((index: number) => setSet((now) => now && { ...now, index }), []);
  const closed = useCallback(() => setSet(null), []);

  return (
    <ViewerContext.Provider value={open}>
      {children}
      {set && createPortal(<ViewerDialog set={set} onIndex={show} onClosed={closed} viewed={viewed.current} />, document.body)}
    </ViewerContext.Provider>
  );
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ── Where everything goes ────────────────────────────────────────────────────
// The picture takes all the room the screen has. The note takes whatever is left over, and where
// nothing is left it sits on the picture's corner.

interface Frame {
  vw: number;
  vh: number;
  pad: number;
  /** How much of the picture before and the picture after shows at the edges. */
  peek: number;
  phone: boolean;
}

interface Plan {
  x: number;
  y: number;
  width: number;
  height: number;
  note: "side" | "below" | "inside";
  noteX: number;
  noteY: number;
  noteW: number;
  /** How far a picture wider than the screen can be pulled to either side. */
  pan: number;
}

const TAPE = 16; // the tape stands this far above a print
const LAP = 22; // the note laps this far onto its print
const NOTE_GUESS = 150;

function frameOf(many: boolean): Frame {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const phone = vw < 640;
  const short = vh < 520;
  const pad = phone ? 12 : short || vw < 1024 ? 18 : 34;
  const peek = many && !phone ? Math.round(short ? 44 : Math.min(104, Math.max(56, vw * 0.058))) : 0;
  return { vw, vh, pad, peek, phone };
}

function planFor(ratio: number, frame: Frame, noteH: number): Plan {
  const { vw, vh, pad, peek, phone } = frame;
  const gutter = peek ? peek + 26 : pad;
  const maxW = vw - 2 * gutter;
  const maxH = vh - 2 * pad - TAPE;
  const noteW = phone ? Math.max(150, Math.min(250, vw - 2 * pad - 128)) : 232;
  const hang = noteH - LAP;
  const top = pad + TAPE;

  const fit = (w: number, h: number) => {
    const width = Math.max(0, Math.min(w, h * ratio));
    return { width, height: width / ratio };
  };
  const area = (box: { width: number; height: number }) => box.width * box.height;

  // A wide picture on an upright phone would be a sliver. It is shown taller than the screen is wide
  // and pulled sideways instead.
  if (phone && vh > vw && ratio > 1.6) {
    const height = Math.min(vh * 0.46, maxH - hang);
    const width = height * ratio;
    if (width > maxW) {
      const y = top + (maxH - hang - height) / 2;
      return { x: (vw - width) / 2, y, width, height, note: "below", noteX: pad + 6, noteY: y + height - LAP, noteW, pan: (width - vw) / 2 + pad };
    }
  }

  const free = fit(maxW, maxH);
  const side = fit(Math.min(maxW, vw - 2 * (noteW - LAP + pad)), maxH);
  const below = fit(maxW, maxH - hang);
  const beside = area(side) >= area(below);
  const chosen = beside ? side : below;

  // Making room for the note must not cost the picture much. On a small screen it costs too much.
  if (area(chosen) < (vh < 480 ? 0.9 : 0.7) * area(free)) {
    const x = (vw - free.width) / 2;
    const y = top + (maxH - free.height) / 2;
    return { x, y, ...free, note: "inside", noteX: x + 12, noteY: y + free.height - 12, noteW, pan: 0 };
  }
  if (beside) {
    const x = (vw - side.width) / 2;
    const y = top + (maxH - side.height) / 2;
    const noteX = Math.max(pad - 4, x - (noteW - LAP));
    return { x, y, ...side, note: "side", noteX, noteY: y + side.height - noteH - Math.min(56, side.height * 0.09), noteW, pan: 0 };
  }
  const x = (vw - below.width) / 2;
  const y = top + (maxH - hang - below.height) / 2;
  const noteX = Math.max(pad, x) + (phone ? 6 : Math.min(30, below.width * 0.04));
  return { x, y, ...below, note: "below", noteX, noteY: y + below.height - LAP, noteW, pan: 0 };
}

type Role = "current" | "prev" | "next" | "far-prev" | "far-next";

/** A print's place for its part: in the middle, peeking in from an edge, or waiting off the screen. */
function placeFor(role: Role, plan: Plan, frame: Frame, nudged: boolean) {
  if (role === "current") return "translate3d(0px, 0px, 0) rotate(0deg) scale(1)";
  const left = role === "prev" || role === "far-prev";
  const near = role === "prev" || role === "next";
  const scale = frame.peek ? Math.min(0.7, Math.min(420, Math.max(140, frame.vh * 0.4)) / plan.height) : 0.86;
  const width = plan.width * scale;
  const shown = frame.peek ? (near ? frame.peek + (nudged ? 24 : 0) : -70) : near ? -34 : -110;
  const cx = left ? shown - width / 2 : frame.vw - shown + width / 2;
  const cy = frame.vh * (left ? 0.47 : 0.535);
  const tilt = (near ? (nudged ? 3 : 7) : 15) * (left ? -1 : 1);
  return `translate3d(${cx - (plan.x + plan.width / 2)}px, ${cy - (plan.y + plan.height / 2)}px, 0) rotate(${tilt}deg) scale(${scale})`;
}

/** Where the big picture has to start, or end, to lie exactly on the one on the page. */
function flight(print: HTMLElement, origin: HTMLElement | null) {
  if (!origin) return null;
  const from = origin.getBoundingClientRect();
  const offScreen = from.bottom < 0 || from.top > window.innerHeight || from.right < 0 || from.left > window.innerWidth;
  if (from.width < 2 || offScreen) return null;

  // Its resting box, whatever it is doing right now.
  const moving = print.style.transform;
  print.style.transform = "none";
  const rest = print.getBoundingClientRect();
  print.style.transform = moving;

  // The picture on the page can be leaning, by its own style or by a tween on a parent.
  let angle = 0;
  for (let node: HTMLElement | null = origin; node && node !== document.documentElement; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.rotate && style.rotate !== "none") angle += parseFloat(style.rotate) || 0;
    if (style.transform && style.transform !== "none") {
      const matrix = new DOMMatrixReadOnly(style.transform);
      angle += (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI;
    }
  }

  // A leaning box measures wider than it is: work its real width out of the shape both pictures share.
  const lean = (angle * Math.PI) / 180;
  const width = from.width / (Math.abs(Math.cos(lean)) + Math.abs(Math.sin(lean)) / (rest.width / rest.height));
  const scale = width / rest.width;
  const corner = parseFloat(getComputedStyle(origin).borderTopLeftRadius) || 0;

  return {
    path: {
      x: from.left + from.width / 2 - (rest.left + rest.width / 2),
      y: from.top + from.height / 2 - (rest.top + rest.height / 2),
      scale,
      rotation: angle,
    },
    corner: `${corner / scale}px`,
  };
}

// Drawn a little unevenly on purpose, like the note.
function Scribble({ kind }: { kind: "back" | "on" | "close" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={kind === "back" ? { transform: "scaleX(-1)" } : undefined}
    >
      {kind === "close" ? (
        <>
          <path d="M6.4 6.2c3.6 3.7 7.3 7.5 11.4 11.6" />
          <path d="M17.9 6c-3.9 3.8-7.8 7.8-11.6 12.1" />
        </>
      ) : (
        <>
          <path d="M4.5 12.4c4.6-.9 9.3-.9 14.6-.3" />
          <path d="M13.6 6.6c1.9 1.6 3.9 3.5 5.7 5.5-2 1.6-3.9 3.6-5.3 5.7" />
        </>
      )}
    </svg>
  );
}

interface ViewerDialogProps {
  set: ViewerSet;
  onIndex: (index: number) => void;
  onClosed: () => void;
  viewed: Set<string>;
}

function ViewerDialog({ set, onIndex, onClosed, viewed }: ViewerDialogProps) {
  const { pieces, index } = set;
  const piece = pieces[index];
  const count = pieces.length;
  const titleId = useId();
  const { lenis } = useLenisInstance();

  const rootRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const prints = useRef(new Map<string, HTMLDivElement>());

  const [frame, setFrame] = useState(() => frameOf(count > 1));
  const [heights, setHeights] = useState<Record<string, number>>({});
  const [ready, setReady] = useState(false);
  const [settled, setSettled] = useState(false);
  const [stepped, setStepped] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [nudge, setNudge] = useState(0);
  const [loaded, setLoaded] = useState<Record<string, true>>({});

  // Until a large file arrives, the copy the page has already loaded stands in for it.
  const [underlays] = useState(() =>
    pieces.map((each, at) => {
      const picture = set.originOf(at)?.querySelector("img");
      return picture?.complete && picture.currentSrc ? picture.currentSrc : (each.blurDataURL ?? null);
    })
  );

  const plans = useMemo(
    () => pieces.map((each) => planFor(each.ratio, frame, heights[each.key] ?? NOTE_GUESS)),
    [pieces, frame, heights]
  );
  const plan = plans[index];

  const live = useRef({
    set,
    plan,
    closing: false,
    opened: false,
    opening: null as gsap.core.Timeline | null,
    leaving: null as gsap.core.Timeline | null,
    away: null as HTMLElement | null,
    pull: null as { id: number; from: number; x: number; past: number; at: number; speed: number } | null,
  });
  live.current.set = set;
  live.current.plan = plan;

  // The picture on the page leaves its place while its big copy is on show.
  const take = useCallback((from: number | null) => {
    const state = live.current;
    if (state.away) state.away.style.visibility = "";
    const picture = from === null ? null : (state.set.originOf(from)?.querySelector("img") ?? null);
    if (picture) picture.style.visibility = "hidden";
    state.away = picture;
  }, []);

  // The note's real height decides how much room it needs. A note lying on the picture is a
  // shortened one, so it is not measured: its full height would be lost.
  useLayoutEffect(() => {
    const note = noteRef.current;
    if (note && plan.note !== "inside") {
      const height = note.offsetHeight;
      if (Math.abs((heights[piece.key] ?? 0) - height) > 0.5) setHeights((now) => ({ ...now, [piece.key]: height }));
    }
    setReady(true);
  });

  // Opening: the picture lifts off the page, once everything has its final place.
  useLayoutEffect(() => {
    const state = live.current;
    const root = rootRef.current;
    const print = prints.current.get(state.set.pieces[state.set.index].key);
    if (!ready || state.opened || !root || !print) return;
    state.opened = true;
    playSound("open");

    registerGSAPPlugins();
    take(state.set.index);

    if (reducedMotion()) {
      gsap.from(root, { autoAlpha: 0, duration: 0.2, ease: "none" });
    } else {
      const start = flight(print, state.set.originOf(state.set.index));
      const opening = gsap.timeline();
      opening.from(scrimRef.current, { autoAlpha: 0, duration: 0.5, ease: "power2.out" }, 0);
      if (start) {
        // It leaves its place from rest and takes its time to settle, so it reads as being lifted.
        const lift = { duration: 0.8, ease: MOTION.eases.snappy };
        opening
          .from(print, { ...start.path, ...lift, clearProps: "transform" }, 0)
          .from(print.querySelector(".viewer-art"), { borderRadius: start.corner, ...lift, clearProps: "borderRadius" }, 0);
      } else {
        opening.from(print, { autoAlpha: 0, scale: 0.94, y: 24, duration: 0.6, ease: "expo.out", clearProps: "transform,opacity,visibility" }, 0);
      }
      state.opening = opening;
    }
    closeRef.current?.focus({ preventScroll: true });
  }, [ready, take]);

  useEffect(() => {
    const state = live.current;
    const held = prints.current;
    const root = rootRef.current;
    return () => {
      state.opening?.kill();
      state.leaving?.kill();
      gsap.killTweensOf([root, ...held.values()]);
      take(null);
    };
  }, [take]);

  // The pictures before and after slide in from the edges once the first one has landed.
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => setSettled(true), reducedMotion() ? 0 : 380);
    return () => window.clearTimeout(timer);
  }, [ready]);

  // Stepping to another piece: whatever was pulled aside goes back to its own middle.
  const firstPiece = useRef(true);
  useLayoutEffect(() => {
    if (firstPiece.current) {
      firstPiece.current = false;
      return;
    }
    take(index);
    prints.current.forEach((print) => gsap.to(print, { x: 0, rotation: 0, duration: 0.55, ease: MOTION.eases.snappy, overwrite: true }));
  }, [index, take]);

  useEffect(() => {
    if (!piece.artwork || viewed.has(piece.artwork)) return;
    viewed.add(piece.artwork);
    trackEvent("artwork_view", { artwork: piece.artwork });
  }, [piece, viewed]);

  const close = useCallback(() => {
    const state = live.current;
    const root = rootRef.current;
    const { index: last, pieces: all, originOf, triggerOf } = state.set;
    const print = prints.current.get(all[last].key);
    if (state.closing || !root || !print) return;
    state.closing = true;
    playSound("close");
    state.opening?.kill();
    setLeaving(true);
    setSettled(false);

    const finish = () => {
      take(null);
      onClosed();
      triggerOf(last)?.focus({ preventScroll: true });
    };

    if (reducedMotion()) {
      state.leaving = gsap.timeline({ onComplete: finish }).to(root, { autoAlpha: 0, duration: 0.15, ease: "none" });
      return;
    }

    const end = flight(print, originOf(last));
    const going = gsap.timeline({ onComplete: finish });
    going.to(scrimRef.current, { autoAlpha: 0, duration: 0.5, ease: "power2.inOut" }, 0.05);
    if (end) {
      const settle = { duration: 0.6, ease: MOTION.eases.snappy };
      going.to(print, { ...end.path, ...settle }, 0).to(print.querySelector(".viewer-art"), { borderRadius: end.corner, ...settle }, 0);
    } else {
      going.to(print, { autoAlpha: 0, scale: 0.95, y: 20, duration: 0.3, ease: "power2.out" }, 0);
    }
    state.leaving = going;
  }, [onClosed, take]);

  const go = useCallback(
    (step: 1 | -1) => {
      const state = live.current;
      const total = state.set.pieces.length;
      if (state.closing || total < 2) return;
      playSound(step > 0 ? "next" : "prev");
      state.opening?.progress(1);
      setStepped(true);
      setNudge(0);
      onIndex((state.set.index + step + total) % total);
    },
    [onIndex]
  );

  // The page behind stays where it is, and the keyboard stays inside the viewer.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    lenis?.stop();

    const holdStill = (event: Event) => event.preventDefault();
    root.addEventListener("wheel", holdStill, { passive: false });
    root.addEventListener("touchmove", holdStill, { passive: false });

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        go(event.key === "ArrowLeft" ? -1 : 1);
      } else if (event.key === "Tab") {
        const stops = Array.from(root.querySelectorAll<HTMLElement>("button:not([disabled])"));
        if (!stops.length) return;
        const first = stops[0];
        const last = stops[stops.length - 1];
        const inside = root.contains(document.activeElement);
        if (event.shiftKey ? !inside || document.activeElement === first : !inside || document.activeElement === last) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      } else if (["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
      } else if (event.key === " " && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault();
      }
    };
    window.addEventListener("keydown", handleKey);

    const handleResize = () => setFrame(frameOf(count > 1));
    window.addEventListener("resize", handleResize);

    return () => {
      lenis?.start();
      root.removeEventListener("wheel", holdStill);
      root.removeEventListener("touchmove", holdStill);
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("resize", handleResize);
    };
  }, [close, go, lenis, count]);

  // The picture in the middle can be pulled: sideways to flick to the next one, or, when it is wider
  // than the screen, to look along it.
  const handlePullStart = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = live.current;
    if (state.closing || state.opening?.isActive() || event.button !== 0) return;
    if (count < 2 && !state.plan.pan) return;
    const print = event.currentTarget;
    print.setPointerCapture(event.pointerId);
    gsap.killTweensOf(print);
    const x = Number(gsap.getProperty(print, "x")) || 0;
    state.pull = { id: event.pointerId, from: event.clientX - x, x, past: 0, at: event.timeStamp, speed: 0 };
  };

  const handlePull = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = live.current;
    const pull = state.pull;
    if (!pull || pull.id !== event.pointerId) return;
    let x = event.clientX - pull.from;
    const reach = state.plan.pan;
    // Past its ends a wide picture gives, but less and less.
    pull.past = reach ? Math.sign(x) * Math.max(0, Math.abs(x) - reach) : 0;
    if (pull.past) x = Math.sign(x) * (reach + Math.abs(pull.past) * 0.25);
    const elapsed = Math.max(1, event.timeStamp - pull.at);
    pull.speed = (x - pull.x) / elapsed;
    pull.x = x;
    pull.at = event.timeStamp;
    gsap.set(event.currentTarget, { x, rotation: reach ? 0 : x * 0.012 });
  };

  const handlePullEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = live.current;
    const pull = state.pull;
    if (!pull || pull.id !== event.pointerId) return;
    state.pull = null;
    const print = event.currentTarget;
    const reach = state.plan.pan;
    if (reach) {
      // Pulled well past its end, it makes way for the next picture.
      if (count > 1 && Math.abs(pull.past) > 90) go(pull.past < 0 ? 1 : -1);
      else gsap.to(print, { x: Math.max(-reach, Math.min(reach, pull.x)), duration: 0.45, ease: "power3.out" });
      return;
    }
    const far = Math.abs(pull.x) > Math.min(150, frame.vw * 0.2);
    const flicked = Math.abs(pull.speed) > 0.55 && Math.abs(pull.x) > 28;
    if (count > 1 && (far || flicked)) go(pull.x < 0 ? 1 : -1);
    else gsap.to(print, { x: 0, rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.6)" });
  };

  // Each print's part: in the middle, at an edge, or waiting just off the screen.
  const half = Math.floor(count / 2);
  const slots = pieces
    .map((each, at) => ({ each, at, offset: ((at - index + count + half) % count) - half }))
    .filter(({ offset }) => Math.abs(offset) <= 2);

  // The arrows ride on the peeking prints. With no room for those, they go under the picture, or
  // onto its sides.
  const below = !frame.peek && plan.note === "below";
  const edge = frame.pad - 4;
  const nextLeft = frame.peek
    ? frame.vw - Math.max(8, frame.peek - 34) - 52
    : below
      ? Math.min(frame.vw - frame.pad - 48, Math.max(frame.pad + 56, plan.x + plan.width - 50))
      : Math.min(frame.vw - edge - 48, plan.x + plan.width - 28);
  const prevLeft = frame.peek ? Math.max(8, frame.peek - 34) : below ? nextLeft - 58 : Math.max(edge, plan.x - 20);
  const navTop = (side: -1 | 1) =>
    frame.peek ? frame.vh * (side < 0 ? 0.47 : 0.535) - 26 : below ? plan.y + plan.height + 14 : plan.y + plan.height / 2 - 24;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className={`art-viewer warm-scope ${hand.variable}`}
      data-state={leaving ? "leaving" : "open"}
      style={{ "--viewer-wait": stepped ? "140ms" : "480ms" } as React.CSSProperties}
    >
      <div ref={scrimRef} className="viewer-scrim" onClick={close} />

      {slots.map(({ each, at, offset }) => {
        const side = offset < 0 ? -1 : 1;
        const near = Math.abs(offset) === 1 && settled;
        const role: Role = offset === 0 ? "current" : near ? (side < 0 ? "prev" : "next") : side < 0 ? "far-prev" : "far-next";
        const spot = plans[at];
        const middle = offset === 0;
        return (
          <div
            key={each.key}
            className="viewer-slot"
            data-role={role}
            aria-hidden={!middle}
            style={{
              left: spot.x,
              top: spot.y,
              width: spot.width,
              height: spot.height,
              zIndex: middle ? 3 : near ? 2 : 1,
              transform: placeFor(role, spot, frame, near && nudge === side),
            }}
            onClick={near ? () => go(side) : undefined}
            onPointerEnter={near ? () => setNudge(side) : undefined}
            onPointerLeave={near ? () => setNudge(0) : undefined}
          >
            <div
              ref={(el) => {
                if (el) prints.current.set(each.key, el);
                else prints.current.delete(each.key);
              }}
              className="viewer-print"
              data-pull={middle && (count > 1 || spot.pan > 0) ? "" : undefined}
              onPointerDown={middle ? handlePullStart : undefined}
              onPointerMove={middle ? handlePull : undefined}
              onPointerUp={middle ? handlePullEnd : undefined}
              onPointerCancel={middle ? handlePullEnd : undefined}
            >
              <div className="viewer-art" style={underlays[at] ? { backgroundImage: `url("${underlays[at]}")` } : undefined}>
                <Image
                  src={each.src}
                  alt={middle ? each.alt : ""}
                  fill
                  sizes={`${Math.ceil(spot.width)}px`}
                  quality={85}
                  loading={Math.abs(offset) <= 1 ? "eager" : "lazy"}
                  draggable={false}
                  data-loaded={Boolean(loaded[each.key])}
                  onLoad={() => setLoaded((now) => (now[each.key] ? now : { ...now, [each.key]: true }))}
                />
              </div>
              <span className="viewer-tape" aria-hidden="true" />
            </div>
          </div>
        );
      })}

      <div aria-live="polite">
        <div
          key={piece.key}
          ref={noteRef}
          className="viewer-note"
          data-place={plan.note}
          data-brief={plan.note === "inside" || frame.vh < 520 ? "" : undefined}
          style={{
            left: plan.noteX,
            width: plan.note === "inside" ? undefined : plan.noteW,
            ...(plan.note === "inside" ? { bottom: frame.vh - plan.noteY } : { top: plan.noteY }),
          }}
        >
          <h2 id={titleId} className="viewer-note-title">
            {piece.title}
          </h2>
          <svg className="viewer-note-squiggle" viewBox="0 0 120 8" preserveAspectRatio="none" aria-hidden="true">
            <path d="M2 5c9-4 15 3 24 0s15-4 24-1 14 3 23 0 16-3 24 0 13 2 21-1" />
          </svg>
          {piece.note && <p className="viewer-note-line">{piece.note}</p>}
          {plan.pan > 0 && <p className="viewer-note-line">Drag it sideways to see the rest.</p>}
          <p className="viewer-note-meta">
            <span>{piece.tags.join(" · ")}</span>
            {count > 1 && (
              <span aria-label={`Picture ${index + 1} of ${count}`}>
                {index + 1} / {count}
              </span>
            )}
          </p>
        </div>
      </div>

      <button
        ref={closeRef}
        type="button"
        className="viewer-sticker"
        data-sound="custom"
        aria-label="Close"
        style={{ top: frame.pad, right: frame.pad, "--tilt": "8deg", "--order": 0 } as React.CSSProperties}
        onClick={close}
      >
        <Scribble kind="close" />
      </button>

      {count > 1 && (
        <>
          <button
            type="button"
            className="viewer-sticker"
            data-sound="custom"
            aria-label="Previous picture"
            style={{ left: prevLeft, top: navTop(-1), "--tilt": "-7deg", "--order": 1 } as React.CSSProperties}
            onClick={() => go(-1)}
            onPointerEnter={() => setNudge(-1)}
            onPointerLeave={() => setNudge(0)}
            onFocus={() => setNudge(-1)}
            onBlur={() => setNudge(0)}
          >
            <Scribble kind="back" />
          </button>
          <button
            type="button"
            className="viewer-sticker"
            data-sound="custom"
            aria-label="Next picture"
            style={{ left: nextLeft, top: navTop(1), "--tilt": "6deg", "--order": 2 } as React.CSSProperties}
            onClick={() => go(1)}
            onPointerEnter={() => setNudge(1)}
            onPointerLeave={() => setNudge(0)}
            onFocus={() => setNudge(1)}
            onBlur={() => setNudge(0)}
          >
            <Scribble kind="on" />
          </button>
        </>
      )}
    </div>
  );
}
