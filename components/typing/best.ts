// Vipin's best typing speed in words a minute, as he gave it. Mochi says the same number aloud
// (content/story.ts, the home page's "typing" chapter): change both, then run npm run story:voice.
export const VIPIN_BEST_WPM = 122;

// How a result stands against that best. The result card's verdict and Mochi's reaction both go by it.
export type ResultTier = "beat" | "tie" | "close" | "near" | "far";

export function tierOf(wpm: number): ResultTier {
  if (wpm > VIPIN_BEST_WPM) return "beat";
  if (wpm === VIPIN_BEST_WPM) return "tie";
  const gap = VIPIN_BEST_WPM - wpm;
  if (gap <= 20) return "close";
  if (gap <= 60) return "near";
  return "far";
}

// Sent on window when a test ends, so Mochi can say something about it.
export const TYPING_RESULT_EVENT = "typing:result";
export type TypingResultDetail = { wpm: number };
