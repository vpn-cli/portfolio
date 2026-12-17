"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { artworks, type Artwork } from "@/content/artworks";
import { useLenisInstance } from "@/components/motion/SmoothScrollProvider";
import { trackEvent } from "@/lib/analytics";

interface LeadershipRole {
  role: string;
  org: string;
  period: string;
  scope: string;
}

const leadershipRoles: LeadershipRole[] = [
  {
    role: "Design Team Head",
    org: "Manga & Anime Society, IIT Kharagpur",
    period: "Aug 2024 to Apr 2025",
    scope: "Led the team behind 20+ posters, banners and UI mockups for campus events, and ran Photoshop and Figma workshops.",
  },
  {
    role: "Design Coordinator",
    org: "Illumination Magazine, IIT Kharagpur",
    period: "Oct to Dec 2024",
    scope: "Directed the design of 25+ magazine assets that reached 15,000+ readers, and set up the review workflow between designers and editors.",
  },
  {
    role: "Web & Design Team",
    org: "Chemical Engineering Association, IIT Kharagpur",
    period: "Aug 2023 to Apr 2024",
    scope: "Kept the department's media, symposium material and print assets up to date.",
  },
];

const awards = [
  {
    title: "Silver Medal",
    event: "Inter-Hall Rangoli Competition, IIT Kharagpur",
    year: "2024",
  },
  {
    title: "Bronze Medal",
    event: "Inter-Hall Rangoli Competition, IIT Kharagpur",
    year: "2023",
  },
];

export function AboutGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const viewedArtworks = useRef<Set<string>>(new Set());

  // Track client mount for createPortal
  useEffect(() => {
    setMounted(true);
  }, []);

  // Touch gesture tracking for mobile swipe & tap
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const isSwipeAction = useRef(false);

  const { lenis } = useLenisInstance();
  const currentArt: Artwork | null = activeIndex !== null ? artworks[activeIndex] : null;

  // Track analytics event once per piece per page view
  useEffect(() => {
    if (currentArt && !viewedArtworks.current.has(currentArt.slug)) {
      viewedArtworks.current.add(currentArt.slug);
      trackEvent("artwork_view", { artwork: currentArt.slug });
    }
  }, [currentArt]);

  // Lock Lenis & document scroll when lightbox is open
  useEffect(() => {
    if (activeIndex !== null) {
      lenis?.stop();
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        lenis?.start();
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [activeIndex, lenis]);

  // Preload next and previous images for instant switching
  useEffect(() => {
    if (activeIndex === null) return;
    const prevIdx = activeIndex === 0 ? artworks.length - 1 : activeIndex - 1;
    const nextIdx = activeIndex === artworks.length - 1 ? 0 : activeIndex + 1;

    const preload = (file: string) => {
      if (typeof window !== "undefined") {
        const img = new window.Image();
        img.src = `/art/${file}`;
      }
    };

    preload(artworks[prevIdx].file);
    preload(artworks[nextIdx].file);
  }, [activeIndex]);

  const openLightbox = (index: number) => {
    setActiveIndex(index);
  };

  const closeLightbox = useCallback(() => {
    const prevIndex = activeIndex;
    setActiveIndex(null);
    if (prevIndex !== null && triggerRefs.current[prevIndex]) {
      requestAnimationFrame(() => {
        triggerRefs.current[prevIndex]?.focus();
      });
    }
  }, [activeIndex]);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) => (prev !== null ? (prev === 0 ? artworks.length - 1 : prev - 1) : null));
  }, []);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => (prev !== null ? (prev === artworks.length - 1 ? 0 : prev + 1) : null));
  }, []);

  // Keyboard navigation & focus trap
  useEffect(() => {
    if (activeIndex === null) return;

    // Focus close button on open
    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        showPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        showNext();
      } else if (e.key === "Tab") {
        if (!dialogRef.current) return;
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  // Touch gesture handling: swipe to switch, tap backdrop to close
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);

    if (absX > 40 && absX > absY * 1.5) {
      isSwipeAction.current = true;
      setTimeout(() => {
        isSwipeAction.current = false;
      }, 350);
      if (deltaX < 0) {
        showNext();
      } else {
        showPrev();
      }
    } else if (absX < 15 && absY < 15 && e.target === e.currentTarget) {
      e.preventDefault();
      closeLightbox();
    } else {
      isSwipeAction.current = false;
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isSwipeAction.current) {
      return;
    }
    if (e.target === e.currentTarget) {
      closeLightbox();
    }
  };

  return (
    <section aria-labelledby="design-art-heading" data-story="about-gallery" className="about-section">
      <div className="grid gap-x-12 gap-y-5 lg:grid-cols-12 lg:items-end">
        <h2
          id="design-art-heading"
          data-sr="rise"
          className="font-display text-[clamp(2.25rem,6vw,5.75rem)] font-normal leading-[0.95] tracking-[-0.055em] text-[var(--text-primary)] lg:col-span-6"
        >
          <span>Design</span>
        </h2>
        <p data-sr className="max-w-[46ch]! text-[18px] leading-[1.55]! text-[var(--text-primary)] lg:col-span-6 lg:justify-self-end">
          Digital illustrations, character studies and campus event posters.
        </p>
      </div>

      <div className="mt-12 columns-1 gap-5 sm:mt-14 sm:columns-2 sm:gap-6 lg:columns-3">
        {artworks.map((art, index) => (
          <figure key={art.slug} data-sr="media" className="mb-8 break-inside-avoid sm:mb-10">
            <button
              ref={(el) => {
                triggerRefs.current[index] = el;
              }}
              type="button"
              data-cursor-label="View"
              aria-label={`View ${art.title} larger`}
              onClick={() => openLightbox(index)}
              className="gallery-piece-btn select-none"
            >
              <span className="gallery-piece-img block">
                <Image
                  src={`/art/${art.file}`}
                  alt={art.alt}
                  width={art.width}
                  height={art.height}
                  placeholder={art.blurDataURL ? "blur" : "empty"}
                  blurDataURL={art.blurDataURL}
                  loading="lazy"
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"
                  className="block h-auto w-full"
                />
              </span>
            </button>
            <figcaption className="mt-3.5 flex items-baseline justify-between gap-4">
              <span className="text-[16px] text-[var(--text-primary)]">{art.title}</span>
              <span className="shrink-0 text-[15px] text-[var(--text-secondary)]">{art.medium}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-24 grid gap-x-12 gap-y-14 sm:mt-32 md:grid-cols-2">
        <div>
          <h3 className="text-[clamp(1.625rem,2.6vw,2.375rem)] font-normal leading-[1.08] tracking-[-0.035em] text-[var(--text-primary)]">
            Campus design roles
          </h3>
          <ul className="mt-8 space-y-8" role="list">
            {leadershipRoles.map((lead) => (
              <li key={lead.org} data-sr>
                <p className="text-[18px] font-medium tracking-[-0.01em] text-[var(--text-primary)]">{lead.role}</p>
                <p className="mt-1 text-[16px] text-[var(--text-primary)]">{lead.org}</p>
                <p className="mt-2 text-[16px] leading-[1.55]! text-[var(--text-secondary)]">{lead.scope}</p>
                <p className="pill mt-3.5">
                  <time>{lead.period}</time>
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[clamp(1.625rem,2.6vw,2.375rem)] font-normal leading-[1.08] tracking-[-0.035em] text-[var(--text-primary)]">
            Competitions
          </h3>
          <ul className="mt-8 space-y-4" role="list">
            {awards.map((award) => (
              <li
                key={award.year}
                data-sr
                className="flex items-center justify-between gap-5 rounded-[24px] bg-[var(--surface-tile)] px-6 py-5 sm:px-7"
              >
                <div>
                  <p className="text-[18px] font-medium tracking-[-0.01em] text-[var(--text-primary)]">{award.title}</p>
                  <p className="mt-1 text-[16px] text-[var(--text-secondary)]">{award.event}</p>
                </div>
                <span className="font-display text-[clamp(1.625rem,2.6vw,2.375rem)] font-light tabular-nums tracking-[-0.03em] text-[var(--text-primary)]">
                  {award.year}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Lightbox Modal: Portal to document.body for true full-screen overlay */}
      {currentArt &&
        mounted &&
        createPortal(
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${currentArt.title} detailed view`}
            className="fixed inset-0 z-[10000] flex select-none items-center justify-center bg-[oklch(0.14_0.01_70/0.95)] p-4 sm:p-8"
            onClick={handleBackdropClick}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Top Close Bar */}
            <div className="absolute top-4 right-4 z-50">
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeLightbox}
                className="w-11 h-11 rounded-full bg-[oklch(0.96_0.012_84/0.12)] hover:bg-[oklch(0.96_0.012_84/0.22)] text-[oklch(0.96_0.012_84)] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] active:scale-95"
                aria-label="Close dialog (Escape)"
                title="Close (Escape)"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Left Nav Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showPrev();
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-50 w-11 h-11 rounded-full bg-[oklch(0.96_0.012_84/0.12)] hover:bg-[oklch(0.96_0.012_84/0.22)] text-[oklch(0.96_0.012_84)] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] active:scale-95 hidden sm:flex"
              aria-label="Previous artwork (Left arrow)"
              title="Previous (Left arrow)"
            >
              <ChevronLeft className="w-6 h-6" aria-hidden="true" />
            </button>

            {/* Right Nav Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-50 w-11 h-11 rounded-full bg-[oklch(0.96_0.012_84/0.12)] hover:bg-[oklch(0.96_0.012_84/0.22)] text-[oklch(0.96_0.012_84)] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] active:scale-95 hidden sm:flex"
              aria-label="Next artwork (Right arrow)"
              title="Next (Right arrow)"
            >
              <ChevronRight className="w-6 h-6" aria-hidden="true" />
            </button>

            {/* Center Content */}
            <div
              className="relative max-w-5xl max-h-[85vh] flex flex-col items-center justify-center pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative max-h-[75vh] w-auto overflow-hidden rounded-[14px]">
                <Image
                  key={currentArt.slug}
                  src={`/art/${currentArt.file}`}
                  alt={currentArt.alt}
                  width={currentArt.width}
                  height={currentArt.height}
                  priority
                  className="max-h-[75vh] w-auto object-contain rounded-[14px] block artwork-crossfade"
                />
              </div>

              {/* Caption */}
              <div className="mt-3 text-center text-[oklch(0.96_0.012_84)] space-y-1">
                <h3 className="text-base sm:text-lg font-medium">
                  {currentArt.title}
                </h3>
                <p className="text-sm text-[oklch(0.82_0.014_84)]">
                  {currentArt.medium} ({currentArt.year})
                </p>
                {currentArt.note && (
                  <p className="text-[13px] text-[oklch(0.74_0.014_84)] max-w-md! mx-auto">
                    {currentArt.note}
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
