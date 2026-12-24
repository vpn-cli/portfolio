"use client";

import { createContext, useContext, useEffect, useRef, useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useLenisInstance } from "./SmoothScrollProvider";
import { siteConfig } from "@/content/site";
import { funProject } from "@/content/fun";
import { gsap } from "gsap";
import { IntroLoader } from "./IntroLoader";
import { markPageRevealed, whenRevealIs } from "@/lib/page-reveal";
import { playSound } from "@/components/feedback/sound";
import {
  trackEvent,
  OutboundDestination,
  getReferrerDomain,
  getOutboundDestination,
} from "@/lib/analytics";

const LENIS_CURVE = "cubic-bezier(0.16, 1, 0.3, 1)";
export const MIN_VISIBLE: number = 0.48;
// The longest the curtain waits for the page underneath to get ready once it has arrived.
const MAX_HOLD_MS = 2000;

const isDebugEnabled = () => {
  if (typeof window === "undefined") return false;
  return process.env.NODE_ENV !== "production" || Boolean((window as any).__debugTransitions);
};

interface TransitionContextType {
  navigateWithWipe: (href: string) => void;
  prefetch: (href: string) => void;
  isPending: boolean;
  previousPath: string | null;
  getPreviousPath: () => string | null;
}

const TransitionContext = createContext<TransitionContextType>({
  navigateWithWipe: () => {},
  prefetch: () => {},
  isPending: false,
  previousPath: null,
  getPreviousPath: () => null,
});

export const usePageTransition = () => useContext(TransitionContext);

const normalizePath = (path: string) => {
  const clean = path.split("?")[0].split("#")[0];
  if (clean.length > 1 && clean.endsWith("/")) {
    return clean.slice(0, -1);
  }
  return clean;
};

export function getRouteLabel(path: string): string {
  const clean = normalizePath(path);
  if (clean === "" || clean === "/") return "Home";
  if (clean === "/about") return "About";
  if (clean === "/projects") return "Projects";
  if (clean === "/resume") return "Résumé";
  if (clean === "/work") return "Work";

  // The second page of punkrose: the system behind the screens.
  if (clean === "/work/punkrose/system") return "punkrose: the system";

  if (clean.startsWith("/work/")) {
    const slug = clean.slice("/work/".length);
    const project = siteConfig.projects.find((p) => p.slug === slug) ?? funProject(slug);
    if (project?.title) return project.title;
  }

  return "Loading";
}

// Each page has its own chord when the curtain lifts off it.
function pageNote(path: string): number {
  const clean = normalizePath(path);
  if (clean === "" || clean === "/") return 0;
  if (clean.startsWith("/work/")) return 1;
  if (clean === "/projects" || clean === "/work") return 2;
  if (clean === "/about") return 3;
  return 4;
}

// A link to one section of a page: the curtain names the section, not the page it is on.
const SECTION_LABELS: Record<string, string> = {
  "/about#songs": "Recommendations",
};

function getCurtainLabel(href: string): string {
  const hashIndex = href.indexOf("#");
  const section = hashIndex === -1 ? null : `${normalizePath(href)}${href.slice(hashIndex)}`;
  return (section && SECTION_LABELS[section]) || getRouteLabel(href);
}

function animateVisiblePageReveals(
  revealAnimationsRef: React.MutableRefObject<Animation[]>,
  durationMs = 780
) {
  const allReveals = Array.from(document.querySelectorAll<HTMLElement>("main [data-reveal]"));
  const windowH = window.innerHeight;
  const rects = allReveals.map((el) => ({
    el,
    top: el.getBoundingClientRect().top,
    order: el.getAttribute("data-reveal-order"),
  }));

  const visible = rects.filter((item) => item.top < windowH);

  visible.sort((a, b) => {
    if (a.order !== null && b.order !== null) {
      return parseFloat(a.order) - parseFloat(b.order);
    }
    if (a.order !== null) return -1;
    if (b.order !== null) return 1;
    return 0;
  });

  const toAnimate = visible.slice(0, 8);

  revealAnimationsRef.current.forEach((anim) => {
    try {
      anim.cancel();
    } catch {}
  });
  revealAnimationsRef.current = [];

  toAnimate.forEach((item, i) => {
    const anim = item.el.animate(
      [
        { opacity: 0, transform: "translate3d(0, 20px, 0)" },
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
      ],
      {
        duration: durationMs,
        delay: 40 + i * 55,
        easing: LENIS_CURVE,
        fill: "backwards",
      }
    );
    revealAnimationsRef.current.push(anim);
  });
}

export function RouteTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [previousPath, setPreviousPath] = useState<string | null>(null);
  const currentPathRef = useRef<string>(pathname);
  const previousPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (currentPathRef.current !== pathname) {
      const prev = currentPathRef.current;
      previousPathRef.current = prev;
      setPreviousPath(prev);
      currentPathRef.current = pathname;
    }
  }, [pathname]);

  const [isPending, startTransition] = useTransition();
  const { lenis } = useLenisInstance();
  const lenisRef = useRef(lenis);

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  // First-load greeting: lets navigation cut it short.
  const introSkipRef = useRef<(() => void) | null>(null);
  // The owner's page at /admin is a tool, not a visit: it opens with no greeting and no arrival
  // sound. Decided on the first load, so leaving /admin for another page doesn't start one either.
  const [greet] = useState(() => pathname !== "/admin" && !pathname.startsWith("/admin/"));
  useEffect(() => {
    if (!greet) markPageRevealed();
  }, [greet]);

  // Route curtain refs
  const overlayRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);
  const capTopRef = useRef<HTMLDivElement>(null);
  const capBottomRef = useRef<HTMLDivElement>(null);

  const isTransitioningRef = useRef(false);
  const targetPathRef = useRef<string | null>(null);
  const targetHashRef = useRef<string | null>(null);
  const wipeInDoneRef = useRef(false);
  const routeCommittedRef = useRef(false);
  const wipeOutStartedRef = useRef(false);
  const navStartRef = useRef<number>(0);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const minVisibleTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const stopHoldRef = useRef<() => void>(() => {});

  const curtainTweensRef = useRef<gsap.core.Animation[]>([]);
  const revealAnimationsRef = useRef<Animation[]>([]);

  const marksRef = useRef<{ name: string; time: number }[]>([]);

  const cancelInitialLoader = () => {
    introSkipRef.current?.();
  };

  const markTransition = (name: string) => {
    try {
      performance.mark(name);
    } catch {}
    marksRef.current.push({ name, time: performance.now() });
    if (isDebugEnabled()) {
      console.log(
        `[RouteTransition Mark] ${name} (+${(performance.now() - navStartRef.current).toFixed(1)}ms)`
      );
    }
  };

  const logTransitionTable = () => {
    if (!isDebugEnabled()) return;
    const marks = marksRef.current;
    if (marks.length === 0) return;
    const rows: { Step: string; "Duration (ms)": number; "Cumulative (ms)": number }[] = [];
    for (let i = 1; i < marks.length; i++) {
      const prev = marks[i - 1];
      const curr = marks[i];
      rows.push({
        Step: `${prev.name} -> ${curr.name}`,
        "Duration (ms)": Number((curr.time - prev.time).toFixed(2)),
        "Cumulative (ms)": Number((curr.time - marks[0].time).toFixed(2)),
      });
    }
    console.table(rows);
    if (typeof window !== "undefined") {
      (window as any).__lastTransitionTable = rows;
      (window as any).__allTransitionTables = (window as any).__allTransitionTables || [];
      (window as any).__allTransitionTables.push(rows);
    }
  };

  const cancelCurtainAnimations = () => {
    curtainTweensRef.current.forEach((tween) => tween.kill());
    curtainTweensRef.current = [];
  };

  const resetState = (interrupted = false) => {
    isTransitioningRef.current = false;
    if (typeof window !== "undefined") {
      (window as any).__isTransitioning = false;
    }
    targetPathRef.current = null;
    targetHashRef.current = null;
    wipeInDoneRef.current = false;
    routeCommittedRef.current = false;
    wipeOutStartedRef.current = false;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (minVisibleTimeoutRef.current) {
      clearTimeout(minVisibleTimeoutRef.current);
      minVisibleTimeoutRef.current = null;
    }
    stopHoldRef.current();

    cancelCurtainAnimations();

    if (interrupted) {
      revealAnimationsRef.current.forEach((anim) => {
        try {
          anim.cancel();
        } catch {}
      });
      revealAnimationsRef.current = [];
    }

    if (overlayRef.current) {
      gsap.set(overlayRef.current, { display: "none", pointerEvents: "auto", yPercent: 100, y: 0 });
    }

    if (lenisRef.current) {
      lenisRef.current.start();
    }
  };

  const prefetch = (href: string) => {
    if (!href.startsWith("http") && !href.startsWith("mailto:") && !href.startsWith("#")) {
      router.prefetch(href);
    }
  };

  const completeWipeOut = () => {
    if (wipeOutStartedRef.current) return;
    wipeOutStartedRef.current = true;
    stopHoldRef.current();

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (minVisibleTimeoutRef.current) {
      clearTimeout(minVisibleTimeoutRef.current);
      minVisibleTimeoutRef.current = null;
    }

    const overlay = overlayRef.current;
    const line = lineRef.current;
    const capBottom = capBottomRef.current;

    if (!overlay) {
      resetState(true);
      return;
    }

    const arriving = targetPathRef.current;

    requestAnimationFrame(() => {
      markTransition("wipe-out start");
      if (arriving) playSound("page-in", { step: pageNote(arriving) });

      const activeLenis = lenisRef.current;
      const targetHash = targetHashRef.current;
      const targetElement = targetHash ? document.getElementById(targetHash) : null;

      if (targetElement) {
        if (activeLenis) {
          activeLenis.scrollTo(targetElement, { immediate: true, force: true, offset: -24 });
        } else {
          window.scrollTo({
            top: targetElement.getBoundingClientRect().top + window.scrollY - 24,
            behavior: "instant",
          });
        }
      } else {
        if (activeLenis) {
          activeLenis.scrollTo(0, { immediate: true, force: true });
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
      }

      // Interaction is back as soon as the curtain starts to lift.
      overlay.style.pointerEvents = "none";
      const capHeight = capBottom?.offsetHeight ?? 0;

      const timeline = gsap.timeline({
        onComplete: () => {
          markTransition("wipe-out end");
          logTransitionTable();
          cancelCurtainAnimations();
          resetState(false);
        },
      });
      if (line) {
        timeline.to(
          line,
          { yPercent: -60, autoAlpha: 0, duration: 0.36, ease: "power2.in", overwrite: "auto" },
          0
        );
      }
      timeline.to(overlay, { yPercent: -100, y: -capHeight, duration: 0.78, ease: "power4.inOut" }, 0);
      if (capBottom) {
        timeline.fromTo(capBottom, { scaleY: 1 }, { scaleY: 0, duration: 0.78, ease: "power2.inOut" }, 0);
      }
      // The page settles in, and anything waiting for it starts, as the curtain clears the top half.
      timeline.call(
        () => {
          (window as any).__isTransitioning = false;
          animateVisiblePageReveals(revealAnimationsRef, 760);
          markPageRevealed();
        },
        [],
        0.26
      );
      curtainTweensRef.current.push(timeline);
    });
  };

  // The page has arrived but may still be getting something ready, as the home page builds its 3D
  // stage. The curtain stays down until it has, so that it lifts in one smooth motion instead of
  // stalling, and the limit on waiting for the page to arrive gives way to the one on this wait.
  const liftWhenReady = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    stopHoldRef.current();
    stopHoldRef.current = whenRevealIs("ready", completeWipeOut, MAX_HOLD_MS);
  };

  const checkTriggerWipeOut = () => {
    if (wipeOutStartedRef.current) return;
    if (!routeCommittedRef.current || !wipeInDoneRef.current) return;

    const currentMinVisible =
      typeof window !== "undefined" && typeof (window as any).__MIN_VISIBLE === "number"
        ? (window as any).__MIN_VISIBLE
        : MIN_VISIBLE;

    const elapsed = (performance.now() - navStartRef.current) / 1000;
    const remaining = Math.max(0, currentMinVisible - elapsed);

    if (remaining <= 0 || currentMinVisible === 0) {
      markTransition("MIN_VISIBLE elapsed");
      liftWhenReady();
    } else {
      if (minVisibleTimeoutRef.current) clearTimeout(minVisibleTimeoutRef.current);
      minVisibleTimeoutRef.current = setTimeout(() => {
        if (!isTransitioningRef.current || wipeOutStartedRef.current) return;
        markTransition("MIN_VISIBLE elapsed");
        liftWhenReady();
      }, remaining * 1000);
    }
  };

  useEffect(() => {
    if (!isTransitioningRef.current) return;

    const currentNormalized = normalizePath(pathname);
    if (isDebugEnabled()) {
      console.log(
        `[pathname effect] pathname=${pathname}, target=${targetPathRef.current}, routeCommitted=${routeCommittedRef.current}`
      );
    }
    if (targetPathRef.current && currentNormalized === targetPathRef.current) {
      markTransition("pathname committed");
      routeCommittedRef.current = true;
      checkTriggerWipeOut();
    }
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (minVisibleTimeoutRef.current) clearTimeout(minVisibleTimeoutRef.current);
      stopHoldRef.current();
      revealAnimationsRef.current.forEach((anim) => {
        try {
          anim.cancel();
        } catch {}
      });
      revealAnimationsRef.current = [];
      cancelCurtainAnimations();
      resetState(true);
    };
  }, []);

  const navigateWithWipe = (href: string) => {
    if (isTransitioningRef.current) return;
    if (typeof window === "undefined") {
      router.push(href);
      return;
    }

    const targetPath = normalizePath(href);
    const currentPath = normalizePath(pathname);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // No curtain to hear, only the arrival.
      if (targetPath !== currentPath) playSound("page-in", { step: pageNote(targetPath) });
      router.push(href);
      return;
    }

    if (targetPath === currentPath) {
      router.push(href);
      return;
    }

    cancelInitialLoader();
    resetState(true);

    isTransitioningRef.current = true;
    if (typeof window !== "undefined") {
      (window as any).__isTransitioning = true;
    }
    previousPathRef.current = pathname;
    setPreviousPath(pathname);
    targetPathRef.current = targetPath;
    const hashIndex = href.indexOf("#");
    const hash = hashIndex !== -1 && href.slice(hashIndex + 1) ? href.slice(hashIndex + 1) : null;
    targetHashRef.current = hash;
    wipeInDoneRef.current = false;
    routeCommittedRef.current = false;
    wipeOutStartedRef.current = false;
    navStartRef.current = performance.now();
    marksRef.current = [];
    markTransition("click");

    if (lenisRef.current) {
      lenisRef.current.stop();
    }

    prefetch(href);

    const overlay = overlayRef.current;
    const label = labelRef.current;
    const line = lineRef.current;
    const capTop = capTopRef.current;

    if (!overlay) {
      router.push(href);
      resetState(true);
      return;
    }

    if (label) {
      label.textContent = getCurtainLabel(href);
    }

    playSound("page-out");

    timeoutRef.current = setTimeout(() => {
      if (isTransitioningRef.current && !wipeOutStartedRef.current) {
        markTransition("safety timeout fired (1800ms)");
        completeWipeOut();
      }
    }, 1800);

    // The panel rises from below with a curved leading edge that flattens as it lands.
    gsap.set(overlay, { display: "block", pointerEvents: "auto" });
    const capHeight = capTop?.offsetHeight ?? 0;
    const timeline = gsap.timeline();
    timeline.fromTo(
      overlay,
      { yPercent: 100, y: capHeight },
      { yPercent: 0, y: 0, duration: 0.56, ease: "power3.inOut" },
      0
    );
    if (capTop) {
      timeline.fromTo(capTop, { scaleY: 1 }, { scaleY: 0, duration: 0.56, ease: "power2.in" }, 0);
    }
    if (line) {
      timeline.fromTo(
        line,
        { yPercent: 110, autoAlpha: 1 },
        { yPercent: 0, duration: 0.6, ease: "expo.out" },
        0.2
      );
    }
    timeline.call(
      () => {
        if (!isTransitioningRef.current) return;
        markTransition("wipe-in done");
        wipeInDoneRef.current = true;

        startTransition(() => {
          markTransition("router.push called");
          router.push(href);
        });

        checkTriggerWipeOut();
      },
      [],
      0.56
    );
    curtainTweensRef.current.push(timeline);
  };

  return (
    <TransitionContext.Provider
      value={{
        navigateWithWipe,
        prefetch,
        isPending,
        previousPath,
        getPreviousPath: () => previousPathRef.current,
      }}
    >
      {greet && (
        <IntroLoader
          lenis={lenis}
          skipRef={introSkipRef}
          onReveal={() => animateVisiblePageReveals(revealAnimationsRef, 820)}
        />
      )}

      {/* Route curtain: warm ink, the destination's name, curved edges */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-auto fixed inset-0 z-[10000]"
        style={{ display: "none", transform: "translate3d(0, 100%, 0)" }}
      >
        <div ref={capTopRef} className="curtain-cap curtain-cap-top" />
        <div className="curtain-panel">
          <div className="curtain-mask">
            <p ref={lineRef} className="curtain-line">
              <span className="curtain-dot" />
              <span ref={labelRef}>Loading</span>
            </p>
          </div>
        </div>
        <div ref={capBottomRef} className="curtain-cap curtain-cap-bottom" />
      </div>
      {children}
    </TransitionContext.Provider>
  );
}

export { getOutboundDestination };

export function resolveLinkLabel(el: HTMLElement, explicitTrackLabel?: string): string {
  if (explicitTrackLabel && explicitTrackLabel.trim()) {
    return explicitTrackLabel.trim().slice(0, 60);
  }
  const ariaLabel = el.getAttribute("aria-label");
  if (ariaLabel && ariaLabel.trim()) {
    return ariaLabel.trim().slice(0, 60);
  }
  const title = el.getAttribute("title");
  if (title && title.trim()) {
    return title.trim().slice(0, 60);
  }
  const heading = el.querySelector("h1, h2, h3, h4, h5, h6");
  if (heading && heading.textContent && heading.textContent.trim()) {
    return heading.textContent.trim().slice(0, 60);
  }
  if (typeof document !== "undefined") {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const text = node.textContent?.trim();
      if (text) {
        return text.slice(0, 60);
      }
      node = walker.nextNode();
    }
  }
  return (el.textContent || "").trim().slice(0, 60);
}

export function TransitionLink({
  href,
  children,
  className,
  prefetch = true,
  onClick,
  onMouseEnter,
  onFocus,
  onPointerDown,
  trackLocation = "inline",
  trackDestination,
  trackLabel,
  ...props
}: {
  href: string;
  children?: React.ReactNode;
  className?: string;
  prefetch?: boolean;
  onClick?: (e?: any) => void;
  onMouseEnter?: (e?: any) => void;
  onFocus?: (e?: any) => void;
  onPointerDown?: (e?: any) => void;
  trackLocation?: string;
  trackDestination?: OutboundDestination;
  trackLabel?: string;
  [key: string]: any;
}) {
  const { navigateWithWipe, prefetch: prefetchRoute, previousPath } = usePageTransition();
  const pathname = usePathname();

  const isExternal =
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("#");

  const location = trackLocation || "inline";

  if (isExternal) {
    const destination = getOutboundDestination(href, trackDestination);
    return (
      <a
        href={href}
        className={className}
        data-ph-capture-attribute-location={location}
        onClick={(e) => {
          const label = resolveLinkLabel(e.currentTarget as HTMLElement, trackLabel);
          trackEvent("outbound_click", {
            destination,
            url: href,
            location,
            label,
          });
          if (onClick) onClick(e);
        }}
        onMouseEnter={onMouseEnter}
        onFocus={onFocus}
        onPointerDown={onPointerDown}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      prefetch={prefetch}
      className={className}
      data-ph-capture-attribute-location={location}
      onMouseEnter={(e) => {
        prefetchRoute(href);
        if (onMouseEnter) onMouseEnter(e);
      }}
      onFocus={(e) => {
        prefetchRoute(href);
        if (onFocus) onFocus(e);
      }}
      onPointerDown={(e) => {
        prefetchRoute(href);
        if (onPointerDown) onPointerDown(e);
      }}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
          return;
        }
        e.preventDefault();

        const label = resolveLinkLabel(e.currentTarget as HTMLElement, trackLabel);
        const from_path = pathname || "/";
        const to_path = href;

        if (onClick) {
          try {
            onClick(e);
          } catch (err) {
            console.error(err);
          }
        }

        navigateWithWipe(href);

        queueMicrotask(() => {
          const payload: {
            from_path: string;
            to_path: string;
            location: string;
            label: string;
            referrer_domain?: string;
          } = {
            from_path,
            to_path,
            location,
            label,
          };
          if (!previousPath) {
            payload.referrer_domain = getReferrerDomain();
          }
          trackEvent("nav_click", payload);
        });
      }}
      {...props}
    >
      {children}
    </Link>
  );
}
