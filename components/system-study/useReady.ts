import { useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * False on the server and until the page's code runs in the browser, true after. The parts that need
 * a press to show more (the journeys, the kinds of request, the window) draw everything at once while
 * this is false, so the page reads in full without JavaScript.
 */
export function useReady() {
  return useSyncExternalStore(
    never,
    () => true,
    () => false
  );
}

const calmQuery = "(prefers-reduced-motion: reduce)";
const watchCalm = (changed: () => void) => {
  const query = globalThis.matchMedia(calmQuery);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/**
 * True when a drawing must stand still: with reduced motion, and on the server and until the page's code runs.
 * A live drawing then shows its end state at once.
 */
export function useStill() {
  return useSyncExternalStore(
    watchCalm,
    () => globalThis.matchMedia(calmQuery).matches,
    () => true
  );
}
