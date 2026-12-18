// Shared by the browser and the server: the shapes and limits of a visitor's song pick.
// Nothing here may import server code.

export const AVATAR_IDS = [
  "cat",
  "fox",
  "frog",
  "panda",
  "owl",
  "rabbit",
  "bear",
  "penguin",
  "koala",
  "dog",
  "robot",
  "ghost",
] as const;

export type AvatarId = (typeof AVATAR_IDS)[number];

export const REC_LIMITS = {
  name: 24,
  tagline: 60,
  note: 240,
  queryMin: 2,
  queryMax: 80,
  page: 12,
} as const;

/** A track as the search returns it and as a pick stores it. */
export interface TrackPick {
  id: string;
  title: string;
  artists: string;
  album: string;
  artwork: string | null;
  url: string;
}

/** A search result: a pick plus the small cover for the result row. */
export interface TrackResult extends TrackPick {
  thumb: string | null;
}

export interface Rec {
  id: number;
  name: string;
  avatar: AvatarId;
  tagline: string | null;
  track: TrackPick | null;
  note: string | null;
  /** ISO time it was posted */
  at: string;
  /** Present only on the reply to the visitor who posted it: waiting for the owner to approve. */
  pending?: boolean;
}

export interface RecFeed {
  items: Rec[];
  /** Pass as ?before= for the next page; null at the end. */
  next: number | null;
  /** False until the owner's Spotify keys are set: visitors can then leave a note but not pick a song. */
  search: boolean;
}

export const isAvatarId = (value: unknown): value is AvatarId =>
  typeof value === "string" && (AVATAR_IDS as readonly string[]).includes(value);

/** The search key: what the visitor typed, without the differences that don't change the results. */
export const normalizeQuery = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
