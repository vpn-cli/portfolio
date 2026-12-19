"use client";

import { useRef } from "react";
import Image from "next/image";
import { artworks } from "@/content/artworks";
import { artworkPiece, useArtViewer } from "./ArtViewer";

const PIECES = artworks.map(artworkPiece);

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
    org: "Department association, IIT Kharagpur",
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
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openViewer = useArtViewer();

  const open = (index: number) =>
    openViewer({
      pieces: PIECES,
      index,
      originOf: (at) => triggerRefs.current[at]?.querySelector<HTMLElement>(".gallery-piece-img") ?? null,
      triggerOf: (at) => triggerRefs.current[at] ?? null,
    });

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
              data-sound="custom"
              aria-label={`View ${art.title} larger`}
              onClick={() => open(index)}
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
    </section>
  );
}
