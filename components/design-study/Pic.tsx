"use client";

import { createContext, useContext, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import { useArtViewer, type ViewerPiece } from "@/components/about/ArtViewer";
import type { Shot } from "@/data/punkrose";
import { PhoneBody, phoneTint } from "./Phone";
import { picture } from "./pictures";

// What the large view says under a picture, so nobody takes invented songs for my own.
const DATA_NOTE: Record<NonNullable<Shot["data"]>, string | undefined> = {
  own: "My own playlists, 25 Dec 2026",
  ownText: "My own playlists. Lyrics and notes are sample text",
  sample: "Sample songs, not a real account",
  none: undefined,
};

function toPiece(shot: Shot): ViewerPiece | null {
  const pic = picture(shot.name);
  if (!pic) return null;
  return {
    key: shot.name,
    src: pic.src,
    alt: shot.alt,
    ratio: pic.width / pic.height,
    title: shot.title,
    tags: ["punkrose", DATA_NOTE[shot.data ?? "sample"]].filter((tag): tag is string => Boolean(tag)),
    note: shot.note,
  };
}

interface PicSetValue {
  shots: Shot[];
  frames: Map<string, HTMLElement>;
}

const PicSetContext = createContext<PicSetValue | null>(null);

/** Pictures that belong together: opened large, the arrows go from one to the next. */
export function PicSet({ shots, children }: { shots: Shot[]; children: ReactNode }) {
  const frames = useRef(new Map<string, HTMLElement>());
  const value = useMemo(
    () => ({ shots: shots.filter((shot) => picture(shot.name)), frames: frames.current }),
    [shots]
  );
  return <PicSetContext.Provider value={value}>{children}</PicSetContext.Provider>;
}

interface PicProps {
  shot: Shot;
  /** How wide the picture is drawn, as the browser's sizes attribute: it picks the copy to download. */
  sizes: string;
  /**
   * iphone: a whole phone screen, inside the phone. phone: a whole screen without the phone, for a
   * before / after pair. crop: a part of a screen. screen: a computer.
   */
  shape?: "iphone" | "phone" | "crop" | "screen" | "bare";
  /** Above the fold: load at once. Everything else waits until it is near. */
  eager?: boolean;
  /** A press opens the picture large. */
  zoom?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function Pic({ shot, sizes, shape = "crop", eager = false, zoom = true, className, style }: PicProps) {
  const pic = picture(shot.name);
  const openViewer = useArtViewer();
  const set = useContext(PicSetContext);
  const frameRef = useRef<HTMLElement | null>(null);

  if (!pic) return null;

  const inPhone = shape === "iphone";
  const frame = `${inPhone ? "iph" : `ds-pic ds-pic-${shape}`}${className ? ` ${className}` : ""}`;
  const frameStyle = inPhone ? { ...phoneTint(pic.tint), ...style } : style;
  const img = (
    // eslint-disable-next-line @next/next/no-img-element -- the copies are made ahead by scripts/punkrose-pictures.mjs
    <img
      src={pic.src}
      srcSet={pic.srcSet}
      sizes={sizes}
      width={pic.width}
      height={pic.height}
      alt={shot.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : undefined}
      draggable={false}
    />
  );
  const image = inPhone ? <PhoneBody>{img}</PhoneBody> : img;

  if (!zoom) {
    return (
      <span className={frame} style={frameStyle}>
        {image}
      </span>
    );
  }

  const open = () => {
    const shots = set && set.shots.some((each) => each.name === shot.name) ? set.shots : [shot];
    const pieces = shots.map(toPiece).filter((piece): piece is ViewerPiece => piece !== null);
    const index = Math.max(0, shots.findIndex((each) => each.name === shot.name));
    const frameOf = (at: number) => (set?.frames.get(shots[at]?.name) ?? (at === index ? frameRef.current : null)) || null;
    openViewer({ pieces, index, originOf: frameOf, triggerOf: frameOf });
  };

  return (
    <button
      ref={(el) => {
        frameRef.current = el;
        if (!set) return;
        if (el) set.frames.set(shot.name, el);
        else set.frames.delete(shot.name);
      }}
      type="button"
      className={`${frame} ds-zoom`}
      style={frameStyle}
      data-cursor-label="View"
      data-sound="custom"
      onClick={open}
    >
      {image}
      <span className="sr-only">. Press to view it larger.</span>
    </button>
  );
}
