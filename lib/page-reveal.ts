// The first-load intro and the route curtain both cover the page. Entrances that should play
// as the page is uncovered wait for this signal instead of running unseen underneath.

const EVENT = "page:reveal";
let revealedOnce = false;

export function markPageRevealed() {
  revealedOnce = true;
  window.dispatchEvent(new Event(EVENT));
}

function isCovered() {
  return !revealedOnce || Boolean((window as unknown as { __isTransitioning?: boolean }).__isTransitioning);
}

export function whenPageRevealed(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  if (!isCovered()) {
    callback();
    return () => {};
  }
  const handle = () => callback();
  window.addEventListener(EVENT, handle, { once: true });
  return () => window.removeEventListener(EVENT, handle);
}
