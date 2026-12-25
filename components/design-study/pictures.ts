import list from "@/data/punkrose-pictures.json";

// Every picture of the punkrose case study is saved at up to three widths (scripts/punkrose-pictures.mjs),
// and data/punkrose-pictures.json keeps their sizes. A picture is asked for by name.

interface Entry {
  w: number;
  h: number;
  widths: number[];
  tint?: [number, number];
}

interface FilmEntry {
  w: number;
  h: number;
  mp4: string;
  webm?: string;
  poster: string;
  tint?: [number, number];
}

const BASE = "/projects/punkrose";
const pictures = list as unknown as Record<string, Entry> & {
  stickers?: Record<string, [number, number]>;
  films?: Record<string, FilmEntry>;
};

export interface Picture {
  /** The largest copy. */
  src: string;
  /** The smallest copy, for a tile on a wall. */
  small: string;
  srcSet: string;
  width: number;
  height: number;
  /** A whole phone screen: the colour it is mostly made of, as OKLCH chroma and hue. */
  tint?: [number, number];
}

export function picture(name: string): Picture | null {
  const entry = pictures[name];
  if (!entry || !("widths" in entry)) return null;
  return {
    src: `${BASE}/${name}-${entry.w}.webp`,
    small: `${BASE}/${name}-${Math.min(...entry.widths)}.webp`,
    srcSet: entry.widths.map((width) => `${BASE}/${name}-${width}.webp ${width}w`).join(", "),
    width: entry.w,
    height: entry.h,
    tint: entry.tint,
  };
}

/** A cut sticker, at the size it was cut. */
export function sticker(name: string) {
  const size = pictures.stickers?.[name];
  if (!size) return null;
  return { src: `${BASE}/stickers/${name}.webp`, width: size[0], height: size[1] };
}

export function film(name: string) {
  const entry = pictures.films?.[name];
  if (!entry) return null;
  return {
    mp4: `${BASE}/${entry.mp4}`,
    webm: entry.webm ? `${BASE}/${entry.webm}` : undefined,
    poster: `${BASE}/${entry.poster}`,
    width: entry.w,
    height: entry.h,
    tint: entry.tint,
  };
}
