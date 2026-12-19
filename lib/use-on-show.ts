"use client";

import { useEffect, useState, type RefObject } from "react";
import { whenPageRevealed } from "@/lib/page-reveal";

// Whether something below the fold may fetch its picture yet. A browser fetches a video's poster
// straight away, and a lazy image long before it nears the screen, where either competes with the hero
// for the first paint. Nobody can scroll while the intro or the curtain covers the page, so the picture
// waits until the page is on show, or until the element is in view if it already is (a link to it, or
// a scroll position the browser put back).
export function useOnShow(ref: RefObject<Element | null>) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || shown) return;
    const show = () => setShown(true);
    const near = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && show());
    near.observe(element);
    const stopWaiting = whenPageRevealed(show);
    return () => {
      near.disconnect();
      stopWaiting();
    };
  }, [ref, shown]);
  return shown;
}
