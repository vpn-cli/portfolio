"use client";

import { useCallback, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import type { ActionBlock, DesignStudy } from "@/data/punkrose";
import { ColourNotes } from "./ActionBlocks";
import { Film } from "./Film";
import "./panels.css";

// The large sheets of the study. Each one is laid out like the app itself: its rounded letters, the page
// colour of one album as the ground, the phones as they are, and room around them. The texts are text,
// and what can move, moves. The reading parts under a sheet keep the casebook's own style.

type Panels = DesignStudy["panels"];
type Of<K extends ActionBlock["kind"]> = Extract<ActionBlock, { kind: K }>;

export type Album = "rose" | "blue" | "cream" | "green" | "night" | "yellow";

interface BandProps {
  id: string;
  slug: string;
  album?: Album;
  /** The heading's id, so the section is named by it. */
  labelledBy: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** One sheet: a band of the page from edge to edge, on the page colour of an album. */
export function Band({ id, slug, album = "rose", labelledBy, className, style, children }: BandProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-project-theme={slug}
      data-album={album}
      className={className ? `cs-band dp-band ${className}` : "cs-band dp-band"}
      style={style}
    >
      {children}
    </section>
  );
}

// ━━━ 03. The album owns the colour ━━━
// The film plays in the phone. The whole sheet has the page colour of the album that plays, and the
// headline, the text and the three colours change in the same moment as the phone.
export function ColourPanel({ slug, panel, block }: { slug: string; panel: Panels["colour"]; block: Of<"colour"> }) {
  // The album on the screen, and the one before it: the new ground fades in over the old one.
  const [now, setNow] = useState({ at: 0, was: 0 });
  const moments = useMemo(() => panel.albums.map((album) => album.from), [panel.albums]);
  const onMoment = useCallback((at: number) => setNow((last) => (last.at === at ? last : { at, was: last.at })), []);
  const album = panel.albums[now.at];
  const before = panel.albums[now.was];

  return (
    <Band
      id={block.id}
      slug={slug}
      labelledBy="dp-colour-h"
      className="dp-colour"
      style={
        {
          "--dp-page": album.page,
          "--dp-deep": album.colour,
          "--dp-ink": album.ink,
          backgroundColor: before.page,
        } as CSSProperties
      }
    >
      <i key={now.at} className="dp-colour-ground" style={{ backgroundColor: album.page }} aria-hidden="true" />
      <div className="cs-wrap dp-wrap">
        <div className="dp-hero dp-colour-hero">
          <div className="dp-colour-words">
            <h2 id="dp-colour-h" className="dp-h">
              {panel.heading}
            </h2>
            <p className="dp-sub">{panel.text}</p>
            <ul className="dp-swatches" aria-label={`The three colours of the album that plays now: ${album.name}`}>
              {(["page", "colour", "ink"] as const).map((part) => (
                <li key={part} className="dp-swatch">
                  <i style={{ backgroundColor: before[part] }} aria-hidden="true">
                    <i key={now.at} style={{ backgroundColor: album[part] }} />
                  </i>
                  <b>{part}</b>
                  <span>{album[part]}</span>
                </li>
              ))}
            </ul>
            <p className="cs-hand dp-colour-note">{panel.note}</p>
          </div>
          {block.film && (
            <div className="dp-colour-phone">
              <Film clip={block.film} moments={moments} onMoment={onMoment} />
            </div>
          )}
        </div>

        <div className="dp-more">
          <ColourNotes block={block} />
        </div>
      </div>
    </Band>
  );
}
