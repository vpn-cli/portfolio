// Shared by the browser and the server: how a typing test is scored, and the shape of the board of
// people who beat Vipin. The server scores a posted result again with these same functions.
// Nothing here may import server code.
import type { AvatarId } from "./recs-shared";

export const DURATIONS = [15, 30] as const;
export type Duration = (typeof DURATIONS)[number];

export const isDuration = (value: unknown): value is Duration => value === 15 || value === 30;

// A word can be over-typed, but not without end.
export const MAX_EXTRA = 8;

// Faster than this is treated as a script, not a person, and refused.
export const MAX_WPM = 300;

// How many names the board shows for each length of test.
export const BOARD_SIZE = 8;

// Characters typed right, counted as most typing tests do: a word counts once it is typed in full
// and followed by a space; the word being typed counts for as far as it is right.
export function correctCharacters(words: string[], typed: string[], current: string) {
  let count = 0;
  typed.forEach((word, index) => {
    if (word === words[index]) count += word.length + 1;
  });
  const next = words[typed.length];
  if (next && current && next.startsWith(current)) count += current.length;
  return count;
}

export const wordsPerMinute = (characters: number, seconds: number) =>
  seconds > 0 ? characters / 5 / (seconds / 60) : 0;

/** The score a finished test gets: whole words a minute over the full length of the test. */
export const scoreOf = (words: string[], typed: string[], current: string, seconds: Duration) =>
  Math.round(wordsPerMinute(correctCharacters(words, typed, current), seconds));

/** The page a shared result links to. Its link preview is a picture of the result. */
export const resultPath = (seconds: Duration, wpm: number) => `/typing/${seconds}/${wpm}`;

/** A shared result's address read back, or null for one the test can't produce. */
export function readResultPath(seconds: string, wpm: string): { seconds: Duration; wpm: number } | null {
  if (seconds !== "15" && seconds !== "30") return null;
  if (!/^(0|[1-9]\d{0,2})$/.test(wpm) || Number(wpm) > MAX_WPM) return null;
  return { seconds: Number(seconds) as Duration, wpm: Number(wpm) };
}

/** What a test sends to be put on the board: the words it showed, up to the one being typed, and what was typed. */
export interface TypingRun {
  seconds: Duration;
  words: string[];
  typed: string[];
  current: string;
}

export interface TypingEntry {
  id: number;
  name: string;
  avatar: AvatarId;
  seconds: Duration;
  wpm: number;
  /** ISO time the score was set */
  at: string;
  /** Present only on the reply to the visitor who posted it: waiting for the owner to approve. */
  pending?: boolean;
}

/** The board: the fastest who beat Vipin, fastest first, for each length of test. */
export type TypingBoard = Record<Duration, TypingEntry[]>;
