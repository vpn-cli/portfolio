// Server only: checks a typing result before it goes on the board. The browser never sends a score.
// It sends the words the test showed and what was typed, and the server scores them again with the
// same function the test uses, then refuses anything the test could not have produced.
import { z } from "zod";
import { VIPIN_BEST_WPM } from "@/components/typing/best";
import { WORDS } from "@/components/typing/words";
import { AVATAR_IDS, isAvatarId } from "./recs-shared";
import { ProfileInput } from "./recs";
import { MAX_EXTRA, MAX_WPM, scoreOf, type Duration, type TypingEntry } from "./typing-shared";

const KNOWN = new Set<string>(WORDS);
const LONGEST = Math.max(...WORDS.map((word) => word.length));
// More words than anyone types in 30 seconds, right or wrong.
const MOST_WORDS = 200;

export const ScoreInput = z.object({
  profile: ProfileInput,
  seconds: z.union([z.literal(15), z.literal(30)], { message: "A test is 15 or 30 seconds." }),
  words: z.array(z.string().max(LONGEST)).min(1).max(MOST_WORDS + 1),
  typed: z.array(z.string().max(LONGEST + MAX_EXTRA)).max(MOST_WORDS),
  current: z.string().max(LONGEST + MAX_EXTRA),
});

export type ScoreInput = z.infer<typeof ScoreInput>;

type Checked = { wpm: number } | { error: string; status: number };

const DOESNT_ADD_UP = { error: "That result doesn’t add up, so it can’t go on the board.", status: 422 };

/** The score this run earns, or why it can't go on the board. */
export function checkRun({ seconds, words, typed, current }: ScoreInput): Checked {
  // The test sends every word up to the one being typed when the clock stopped.
  if (words.length !== typed.length + 1) return DOESNT_ADD_UP;
  // Every word comes from the test's list, and it never shows the same word twice in a row.
  if (words.some((word, index) => !KNOWN.has(word) || word === words[index - 1])) return DOESNT_ADD_UP;
  // A space ends a word, so no entry holds one, and a word can only be over-typed so far.
  const entries = [...typed, current];
  if (entries.some((entry, index) => /\s/.test(entry) || entry.length > words[index].length + MAX_EXTRA)) {
    return DOESNT_ADD_UP;
  }

  const wpm = scoreOf(words, typed, current, seconds);
  if (wpm > MAX_WPM) return { error: "That’s faster than anyone types, so it can’t go on the board.", status: 422 };
  if (wpm <= VIPIN_BEST_WPM) {
    return { error: `The board is for scores over ${VIPIN_BEST_WPM}. That one was ${wpm}.`, status: 422 };
  }
  return { wpm };
}

/** The columns the board reads, and the row they come back as. */
export interface ScoreRow {
  id: number;
  name: string;
  avatar: string;
  seconds: number;
  wpm: number;
  createdAt: Date;
}

export function toEntry(row: ScoreRow): TypingEntry {
  return {
    id: row.id,
    name: row.name,
    avatar: isAvatarId(row.avatar) ? row.avatar : AVATAR_IDS[0],
    seconds: row.seconds as Duration,
    wpm: row.wpm,
    at: row.createdAt.toISOString(),
  };
}
