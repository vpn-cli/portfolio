import { SITE_URL } from "@/content/site-url";
import { resultPath, type Duration } from "@/lib/typing-shared";
import { VIPIN_BEST_WPM } from "./best";

/** One line about a result, as the person who typed it would say it. */
export function resultLine(wpm: number) {
  if (wpm > VIPIN_BEST_WPM) return `I typed ${wpm} WPM and beat Vipin’s ${VIPIN_BEST_WPM}`;
  if (wpm === VIPIN_BEST_WPM) return `I typed ${wpm} WPM and tied Vipin’s best`;
  return `I typed ${wpm} WPM. Vipin’s best is ${VIPIN_BEST_WPM}`;
}

/** What the Share button copies: the line, then the link to the result's own page. */
export const shareText = (seconds: Duration, wpm: number) => `${resultLine(wpm)} ${SITE_URL}${resultPath(seconds, wpm)}`;

/**
 * Puts text on the clipboard; false if the browser wouldn't, so the caller can show it instead.
 * The clipboard API can wait on a permission prompt and never answer, so it gets a moment and then
 * the older copy of a selection takes over, while the click still counts as the visitor's own.
 */
export async function copyText(text: string) {
  try {
    await Promise.race([
      navigator.clipboard.writeText(text),
      new Promise((_, reject) => setTimeout(() => reject(new Error("The clipboard didn’t answer")), 1200)),
    ]);
    return true;
  } catch {
    const focused = document.activeElement as HTMLElement | null;
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {}
    area.remove();
    focused?.focus({ preventScroll: true });
    return copied;
  }
}
