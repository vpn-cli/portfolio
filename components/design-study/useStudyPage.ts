"use client";

import { useEffect, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { usePageTransition } from "@/components/motion/RouteTransition";
import { trackEvent, getReferrerDomain } from "@/lib/analytics";
import { whenPageRevealed } from "@/lib/page-reveal";

// What both pages of the punkrose study do while they are open: they send the same events as the four
// engineering case studies, Escape goes back to all work, and the parts marked data-watch arrive as
// they scroll in.
export function useStudyPage(project: string, pageRef: RefObject<HTMLElement | null>) {
  const router = useRouter();
  const { previousPath, getPreviousPath } = usePageTransition();

  useEffect(() => {
    const fromPath = getPreviousPath() || previousPath || "external";
    const payload: { project: string; from_path: string; referrer_domain?: string } = {
      project,
      from_path: fromPath,
    };
    if (fromPath === "external") payload.referrer_domain = getReferrerDomain();
    trackEvent("project_open", payload);
  }, [project, previousPath, getPreviousPath]);

  useEffect(() => {
    let maxScrollPct = 0;
    const handleScroll = () => {
      const docEl = document.documentElement;
      const scrollTop = window.scrollY || docEl.scrollTop;
      const scrollHeight = docEl.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        const pct = Math.min(100, Math.round((scrollTop / scrollHeight) * 100));
        if (pct > maxScrollPct) maxScrollPct = pct;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    let fired = false;
    const fireOnLeave = () => {
      if (fired) return;
      if (maxScrollPct > 25) {
        fired = true;
        trackEvent("case_study_read", { project, max_scroll_pct: maxScrollPct });
      }
    };
    window.addEventListener("pagehide", fireOnLeave);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pagehide", fireOnLeave);
      fireOnLeave();
    };
  }, [project]);

  // Escape goes back to all work, unless a picture is open large: then it closes the picture.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector(".art-viewer")) return;
      router.push("/projects");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  // Chapters and tiles arrive as they scroll in, once the page is uncovered.
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const watched = Array.from(page.querySelectorAll<HTMLElement>("[data-watch]"));
    let observer: IntersectionObserver | undefined;
    const stop = whenPageRevealed(() => {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            (entry.target as HTMLElement).dataset.seen = "true";
            observer?.unobserve(entry.target);
          }
        },
        { rootMargin: "0px 0px -12% 0px" }
      );
      watched.forEach((el) => observer!.observe(el));
    });
    return () => {
      stop();
      observer?.disconnect();
    };
  }, [project, pageRef]);
}
