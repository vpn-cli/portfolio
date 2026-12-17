"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import "./scroll-reveal.css";

const SETTLE_MS = 1300;
const MAX_STAGGER_STEPS = 6;

/**
 * Reveals `main [data-sr]` elements once as they scroll into view.
 * Variants: data-sr="" (rise), "media" (rise + opening mask), "fade".
 * Elements entering together are staggered in reading order; data-sr-delay="ms" overrides.
 */
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let observer: IntersectionObserver | null = null;
    const timers: number[] = [];

    const reveal = (els: HTMLElement[]) => {
      els.sort((a, b) => {
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        return ra.top - rb.top || ra.left - rb.left;
      });

      els.forEach((el, i) => {
        const explicit = el.dataset.srDelay;
        const delay = explicit ? Number(explicit) : Math.min(i, MAX_STAGGER_STEPS) * 80;
        el.style.setProperty("--sr-delay", `${delay}ms`);
        el.classList.add("sr-in");
        timers.push(
          window.setTimeout(() => {
            el.classList.remove("sr-pending", "sr-in");
            el.style.removeProperty("--sr-delay");
          }, delay + SETTLE_MS)
        );
      });
    };

    const raf = requestAnimationFrame(() => {
      const viewportH = window.innerHeight;

      observer = new IntersectionObserver(
        (entries) => {
          // Elements skipped past by a fast scroll count as entered too, so nothing stays hidden.
          const entering = entries
            .filter((e) => e.isIntersecting || e.boundingClientRect.top < 0)
            .map((e) => e.target as HTMLElement);
          if (entering.length === 0) return;
          entering.forEach((el) => observer?.unobserve(el));
          reveal(entering);
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.01 }
      );

      document.querySelectorAll<HTMLElement>("main [data-sr]").forEach((el) => {
        const rect = el.getBoundingClientRect();
        const isHidden = rect.width === 0 && rect.height === 0;
        if (isHidden || rect.top < viewportH * 0.92) return;
        el.classList.add("sr-pending");
        observer?.observe(el);
      });
    });

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      document.querySelectorAll<HTMLElement>(".sr-pending").forEach((el) => {
        el.classList.remove("sr-pending", "sr-in");
        el.style.removeProperty("--sr-delay");
      });
    };
  }, [pathname]);

  return null;
}
