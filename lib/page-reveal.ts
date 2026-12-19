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

// Something that has to get ready before the page is seen holds the reveal: the home stage builds its
// 3D unseen. It is `built` once its work on the main thread is done (the intro holds still until then,
// so its words don't stall) and `ready` once all of it is. The intro waits for each, though never past
// `maxWait`, so a slow device still gets its page and the held part catches up after.
type Stage = "built" | "ready";
const pending: Record<Stage, Set<object>> = { built: new Set(), ready: new Set() };
const waiting = new Set<() => void>();

export function holdReveal(): Record<Stage, () => void> {
  const hold = {};
  pending.built.add(hold);
  pending.ready.add(hold);
  const settle = (stages: Stage[]) => {
    const changed = stages.filter((stage) => pending[stage].delete(hold));
    if (changed.length) [...waiting].forEach((check) => check());
  };
  return { built: () => settle(["built"]), ready: () => settle(["built", "ready"]) };
}

export function whenRevealIs(stage: Stage, callback: () => void, maxWait: number): () => void {
  if (!pending[stage].size) {
    callback();
    return () => {};
  }
  const stop = () => {
    clearTimeout(timer);
    waiting.delete(check);
  };
  const go = () => {
    stop();
    callback();
  };
  const check = () => {
    if (!pending[stage].size) go();
  };
  const timer = setTimeout(go, Math.max(0, maxWait));
  waiting.add(check);
  return stop;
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
