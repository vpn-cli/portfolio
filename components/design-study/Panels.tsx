"use client";

import { useCallback, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import type { ActionBlock, AlbumName, DesignStudy } from "@/data/punkrose";
import { HandArrow } from "@/components/case-study/CaseStudyBits";
import { trackEvent, getOutboundDestination } from "@/lib/analytics";
import { ColourNotes, MaterialsNotes } from "./ActionBlocks";
import { Film } from "./Film";
import { Pic, PicSet } from "./Pic";
import "./panels.css";

// The large sheets of the study. Each one is laid out like the app itself: its rounded letters, the page
// colour of one album as the ground, the phones as they are, and room around them. The texts are text,
// and what can move, moves. The reading parts under a sheet keep the casebook's own style.

type Panels = DesignStudy["panels"];
type Of<K extends ActionBlock["kind"]> = Extract<ActionBlock, { kind: K }>;

interface BandProps {
  id: string;
  slug: string;
  album?: AlbumName;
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

// ━━━ 02. A Spotify player that looks decorated by hand ━━━
// The first view of the app: three screens in a row, the middle one higher. They run off the sheet's lower edge.
export function IdeaPanel({ slug, panel }: { slug: string; panel: Panels["idea"] }) {
  return (
    <Band id="idea" slug={slug} album="rose" labelledBy="dp-idea-h" className="dp-idea">
      <div className="cs-wrap dp-wrap">
        <div className="dp-hero dp-idea-hero">
          <h2 id="dp-idea-h" className="dp-h">
            {panel.heading}
          </h2>
          <PicSet shots={panel.shots}>
            <ul className="dp-idea-row">
              {panel.shots.map((shot) => (
                <li key={shot.name}>
                  <Pic shot={shot} shape="iphone" sizes="(min-width: 1400px) 370px, (min-width: 700px) 27vw, 60vw" />
                </li>
              ))}
            </ul>
          </PicSet>
        </div>
      </div>
    </Band>
  );
}

// ━━━ The first screen: "Put a record on." ━━━
// What a visitor of the live demo sees first, on a phone and in a computer window. In the headline the
// word "record" lies on a strip of the app's striped tape, as on the screen itself.
export function StartPanel({ slug, panel, demo }: { slug: string; panel: Panels["start"]; demo: string }) {
  return (
    <Band id="start" slug={slug} album="rose" labelledBy="dp-start-h" className="dp-start">
      <div className="cs-wrap dp-wrap">
        <div className="dp-hero dp-start-hero">
          <div className="dp-start-words">
            <h2 id="dp-start-h" className="dp-h">
              <span className="dp-start-line">{panel.heading.before} </span>
              <span className="dp-start-line">
                <span className="dp-taped">{panel.heading.taped}</span> {panel.heading.after}
              </span>
            </h2>
            <p className="dp-sub">{panel.text}</p>
            <div className="dp-start-go">
              <p className="cs-hand dp-start-note">
                <span>{panel.note}</span>
                <HandArrow />
              </p>
              <a
                href={demo}
                target="_blank"
                rel="noopener noreferrer"
                data-ph-capture-attribute-location="case_study_start"
                onClick={() =>
                  trackEvent("outbound_click", {
                    destination: getOutboundDestination(demo, "project_live"),
                    url: demo,
                    location: "case_study_start",
                    label: "Live demo",
                  })
                }
                className="btn-primary cs-cta"
              >
                <ExternalLink aria-hidden="true" />
                <span>Live demo</span>
                <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
              </a>
            </div>
          </div>

          <PicSet shots={[panel.phone, panel.computer]}>
            <div className="dp-start-stage">
              <Pic
                shot={panel.computer}
                shape="screen"
                className="dp-screen dp-start-computer"
                sizes="(min-width: 1400px) 700px, (min-width: 900px) 52vw, 92vw"
              />
              <Pic
                shot={panel.phone}
                shape="iphone"
                className="dp-start-phone"
                sizes="(min-width: 1400px) 220px, (min-width: 900px) 17vw, 58vw"
              />
            </div>
          </PicSet>
        </div>
      </div>
    </Band>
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
              {/* The shadow under the phone has the album's colour: the new one fades in over the one before. */}
              <i className="dp-colour-glow" style={{ "--glow": before.colour } as CSSProperties} aria-hidden="true" />
              <i key={now.at} className="dp-colour-glow" data-new style={{ "--glow": album.colour } as CSSProperties} aria-hidden="true" />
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

// ━━━ 04. One design, six album colours ━━━
// Six stripes from one edge of the window to the other, each in the page colour of its album, with the
// player of that album and its Home under it. Every second stripe hangs lower, and the Homes run off the
// sheet. On a narrow screen the stripes are a row to slide.
export function SixPanel({ slug, panel }: { slug: string; panel: Panels["six"] }) {
  const shots = useMemo(() => panel.stripes.flatMap((stripe) => [stripe.player, stripe.home]), [panel.stripes]);
  const sizes = "(min-width: 900px) 14vw, (min-width: 600px) 34vw, 200px";

  return (
    <Band id="albums" slug={slug} album="rose" labelledBy="dp-six-h" className="dp-six">
      <div className="cs-wrap dp-wrap">
        <div className="dp-hero dp-six-top">
          <h2 id="dp-six-h" className="dp-h">
            {panel.heading}
          </h2>
          <p className="dp-sub">{panel.text}</p>
          <p className="cs-small">{panel.note}</p>
          <p className="cs-hand dp-slide-hint">
            <span>six songs: slide the row</span>
            <HandArrow />
          </p>
        </div>
      </div>

      <PicSet shots={shots}>
        <ul className="dp-hero dp-six-row">
          {panel.stripes.map((stripe) => (
            <li key={stripe.album} data-album={stripe.album}>
              <p className="dp-six-song">
                <b>{stripe.song}</b>
                <span>{stripe.artist}</span>
              </p>
              <Pic shot={stripe.player} shape="iphone" sizes={sizes} />
              <Pic shot={stripe.home} shape="iphone" sizes={sizes} />
            </li>
          ))}
        </ul>
      </PicSet>
    </Band>
  );
}

// ━━━ 05. Four materials, and nothing else ━━━
// Each material is a part cut out of a real screen of the cream album. The sheet has that screen's
// page colour, so the parts lie on it without a box around them.
export function MaterialsPanel({ slug, panel, block }: { slug: string; panel: Panels["materials"]; block: Of<"materials"> }) {
  const shots = useMemo(() => panel.parts.map((part) => part.shot), [panel.parts]);

  return (
    <Band id={block.id} slug={slug} album="cream" labelledBy="dp-mat-h" className="dp-mat">
      <div className="cs-wrap dp-wrap">
        <div className="dp-hero dp-mat-hero">
          <div className="dp-mat-head">
            <h2 id="dp-mat-h" className="dp-h">
              {block.heading}
            </h2>
            <p className="dp-sub">{block.say}</p>
          </div>
          <PicSet shots={shots}>
            <ul className="dp-mat-parts">
              {panel.parts.map((part) => (
                <li key={part.id} data-part={part.id}>
                  <Pic
                    shot={part.shot}
                    shape="bare"
                    className="dp-cut"
                    sizes={
                      part.id === "record"
                        ? "(min-width: 1400px) 660px, (min-width: 800px) 46vw, 92vw"
                        : "(min-width: 1400px) 570px, (min-width: 800px) 40vw, 92vw"
                    }
                  />
                  <p className="dp-label">
                    <b>{part.name}</b>
                    <span>{part.text}</span>
                  </p>
                </li>
              ))}
            </ul>
          </PicSet>
        </div>

        <div className="dp-more">
          <MaterialsNotes block={block} />
        </div>
      </div>
    </Band>
  );
}
