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
