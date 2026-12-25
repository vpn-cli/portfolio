"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Shot } from "@/data/punkrose";
import { picture } from "./pictures";

interface CompareProps {
  before: Shot;
  after: Shot;
  beforeLabel: string;
  afterLabel: string;
  sizes: string;
  shape: "phone" | "screen";
  /** What is compared, for a screen reader: "Player". */
  name: string;
  /** The two labels lie on strips of tape (in a coloured sheet), not in handwriting. */
  tape?: boolean;
}

// Two pictures of the same screen, one over the other, with a line between them. A mouse drags from
// anywhere on the picture. A finger drags the line's handle, so a swipe over the picture still scrolls
// the page. The arrow keys move the line through a range input that is there but not drawn.
// The input carries its own name (aria-label). An id from useId came out different on the server and
// in the browser on this page, which React reports as a hydration error.
export function Compare({ before, after, beforeLabel, afterLabel, sizes, shape, name, tape = false }: CompareProps) {
  const [at, setAt] = useState(50);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const was = picture(before.name);
  const now = picture(after.name);
  if (!was || !now) return null;

  const moveTo = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const box = stage.getBoundingClientRect();
    setAt(Math.round(Math.min(100, Math.max(0, ((clientX - box.left) / box.width) * 100))));
  };

  const handleDown = (event: PointerEvent<HTMLDivElement>) => {
    const onHandle = Boolean((event.target as HTMLElement).closest(".ds-compare-line"));
    if (event.pointerType !== "mouse" && !onHandle) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTo(event.clientX);
  };

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(event.clientX);
  };

  const handleUp = () => {
    dragging.current = false;
  };

  return (
    <div className={`ds-compare ds-compare-${shape}`} style={{ "--at": at } as CSSProperties}>
      <div className="ds-compare-labels" aria-hidden="true">
        <span className={tape ? "dp-tape" : "cs-hand"} data-on={at > 12}>
          {beforeLabel}
        </span>
        <span className={tape ? "dp-tape" : "cs-hand"} data-on={at < 88}>
          {afterLabel}
        </span>
      </div>

      <div
        ref={stageRef}
        className={`ds-pic ds-pic-${shape} ds-compare-stage`}
        style={{ aspectRatio: `${now.width} / ${now.height}` }}
        data-cursor-label="Drag"
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="ds-compare-now"
          src={now.src}
          srcSet={now.srcSet}
          sizes={sizes}
          width={now.width}
          height={now.height}
          alt={after.alt}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="ds-compare-was"
          src={was.src}
          srcSet={was.srcSet}
          sizes={sizes}
          width={was.width}
          height={was.height}
          alt={before.alt}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        <input
          aria-label={`${name}: how much of the picture shows ${beforeLabel}. The rest shows ${afterLabel}.`}
          className="ds-compare-range sr-only"
          type="range"
          min={0}
          max={100}
          step={4}
          value={at}
          onChange={(event) => setAt(Number(event.target.value))}
          aria-valuetext={`${at}% ${beforeLabel}, ${100 - at}% ${afterLabel}`}
        />
        <span className="ds-compare-line" aria-hidden="true">
          <span className="ds-compare-knob">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 6.5 3.5 12 9 17.5" />
              <path d="M15 6.5 20.5 12 15 17.5" />
            </svg>
          </span>
        </span>
      </div>
    </div>
  );
}
