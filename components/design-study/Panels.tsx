"use client";

import { useCallback, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import type { ActionBlock, AlbumName, DesignStudy } from "@/data/punkrose";
import { HandArrow } from "@/components/case-study/CaseStudyBits";
import { trackEvent, getOutboundDestination } from "@/lib/analytics";
import { ColourNotes, Commit, MaterialsNotes } from "./ActionBlocks";
import { Compare } from "./Compare";
import { Film } from "./Film";
import { PhoneBody, phoneTint } from "./Phone";
import { Pic, PicSet } from "./Pic";
import { picture } from "./pictures";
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

// ━━━ 06. Read it from top to thumb ━━━
// One player with a note for each of its parts. A dotted line runs from the note to a dot on the
// screen. A note that is pointed at, focused or pressed lights up its part of the screen. Where there
// is no room beside the phone, the dots have numbers and the notes are a list under it.
const SCREEN = { width: 402, height: 874 };
/** The phone's edge around the screen, as a share of the phone's width (phone.css). */
const EDGE = 0.035;
const SCREEN_WIDE = 1 - EDGE * 2;

export function PlayerPanel({ slug, panel }: { slug: string; panel: Panels["player"] }) {
  const [pointed, setPointed] = useState<number | null>(null);
  const [pressed, setPressed] = useState<number | null>(null);
  const lit = pointed ?? pressed;
  const pic = picture(panel.shot.name);
  if (!pic) return null;

  const percent = (value: number, of: number) => `${((value / of) * 100).toFixed(3)}%`;

  return (
    <Band id="player" slug={slug} album="blue" labelledBy="dp-read-h" className="dp-read">
      <div className="cs-wrap dp-wrap">
        <div className="dp-read-hero">
          <div className="dp-hero dp-read-stage">
            <div className="dp-read-in">
          <h2 id="dp-read-h" className="dp-h">
            {panel.heading}
          </h2>

          <div className="iph dp-read-phone" style={phoneTint(pic.tint)}>
            <PhoneBody>
              {/* eslint-disable-next-line @next/next/no-img-element -- the copies are made ahead by scripts/punkrose-pictures.mjs */}
              <img
                src={pic.src}
                srcSet={pic.srcSet}
                sizes="(min-width: 1400px) 400px, (min-width: 900px) 30vw, 72vw"
                width={pic.width}
                height={pic.height}
                alt={panel.shot.alt}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
              <span className="dp-read-over" aria-hidden="true">
                {panel.notes.map((note, at) => (
                  <i
                    key={note.title}
                    className="dp-read-part"
                    data-on={lit === at || undefined}
                    style={{
                      left: percent(note.box[0], SCREEN.width),
                      top: percent(note.box[1], SCREEN.height),
                      width: percent(note.box[2], SCREEN.width),
                      height: percent(note.box[3], SCREEN.height),
                      borderRadius: `${percent(note.round, note.box[2])} / ${percent(note.round, note.box[3])}`,
                    }}
                  />
                ))}
                {panel.notes.map((note, at) => (
                  <i
                    key={note.title}
                    className="dp-read-dot"
                    data-on={lit === at || undefined}
                    style={{ left: percent(note.at[0], SCREEN.width), top: percent(note.at[1], SCREEN.height) }}
                  >
                    {at + 1}
                  </i>
                ))}
              </span>
            </PhoneBody>
          </div>

          <ol className="dp-read-notes">
            {panel.notes.map((note, at) => (
              <li
                key={note.title}
                data-side={note.side}
                data-on={lit === at || undefined}
                style={
                  {
                    // Both as shares of the phone's width: how far down the dot is, and how far in from the phone's left edge.
                    "--y": (EDGE + (note.at[1] / SCREEN.height) * SCREEN_WIDE * (SCREEN.height / SCREEN.width)).toFixed(4),
                    "--x": (EDGE + (note.at[0] / SCREEN.width) * SCREEN_WIDE).toFixed(4),
                  } as CSSProperties
                }
              >
                <i className="dp-read-line" aria-hidden="true" />
                <button
                  type="button"
                  aria-pressed={pressed === at}
                  onClick={() => setPressed(pressed === at ? null : at)}
                  onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(at)}
                  onPointerLeave={() => setPointed(null)}
                  onFocus={() => setPointed(at)}
                  onBlur={() => setPointed(null)}
                >
                  <span className="dp-read-n" aria-hidden="true">
                    {at + 1}
                  </span>
                  <span className="dp-label">
                    <b>{note.title}</b>
                    <span>{note.text}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
            </div>
          </div>
          <p className="cs-small dp-read-cap">{panel.caption}</p>
        </div>
      </div>
    </Band>
  );
}

// ━━━ 07. Three moves a thumb tries first ━━━
// Three stripes from edge to edge. Each one is a film of one move, on the page colour of the album
// that plays in it. A film plays while it is in view.
export function GesturesPanel({ slug, block }: { slug: string; block: Of<"gestures"> }) {
  return (
    <Band id="gestures" slug={slug} album="rose" labelledBy="dp-moves-h" className="dp-moves">
      <div className="cs-wrap dp-wrap">
        <div className="dp-hero dp-moves-top">
          <h2 id="dp-moves-h" className="dp-h">
            {block.heading}
          </h2>
          <p className="cs-hand dp-slide-hint">
            <span>three films: slide the row</span>
            <HandArrow />
          </p>
        </div>
      </div>

      <ul className="dp-hero dp-moves-row">
        {block.gestures.map((gesture) => (
          <li key={gesture.id} data-album={gesture.album}>
            <Film clip={gesture.film} className="dp-moves-film" />
            <p className="dp-moves-cap">{gesture.caption}</p>
          </li>
        ))}
      </ul>
    </Band>
  );
}

// ━━━ 08. The computer on day one and today ━━━
// The first screens against today, in one window with a line to drag. Under it the same window at five
// moments: the record box of each, the whole window, and what changed.
export function JourneyPanel({ slug, panel }: { slug: string; panel: Panels["journey"] }) {
  const shots = useMemo(() => panel.steps.flatMap((step) => [step.record, step.home]), [panel.steps]);

  return (
    <Band id="computer" slug={slug} album="rose" labelledBy="dp-journey-h" className="dp-journey">
      <div className="cs-wrap dp-wrap">
        <div className="dp-hero dp-journey-hero">
          <h2 id="dp-journey-h" className="dp-h">
            {panel.heading}
          </h2>
          <Compare
            tape
            before={panel.before.shot}
            after={panel.after.shot}
            beforeLabel={panel.before.date}
            afterLabel={panel.after.date}
            name="Home on a computer"
            shape="screen"
            sizes="(min-width: 1400px) 1250px, 94vw"
          />
          <div className="dp-journey-says">
            <p>{panel.before.text}</p>
            <p className="cs-hand dp-journey-hint">{panel.hint}</p>
            <p>{panel.after.text}</p>
          </div>
        </div>

        <section className="dp-more dp-journey-more" aria-labelledby="dp-journey-steps-h">
          <div className="dp-journey-story">
            <h3 id="dp-journey-steps-h" className="dp-hero dp-h3">
              {panel.story.heading}
            </h3>
            <p className="cs-text">{panel.story.text}</p>
            <p className="cs-hand dp-slide-hint">
              <span>five steps: slide the row</span>
              <HandArrow />
            </p>
          </div>

          <PicSet shots={shots}>
            <ol className="dp-steps">
              {panel.steps.map((step) => (
                <li key={step.id}>
                  <p className="dp-hero dp-step-when">
                    <span className="dp-tape">{step.when}</span>
                  </p>
                  <Pic
                    shot={step.record}
                    shape="crop"
                    sizes="(min-width: 1400px) 250px, (min-width: 1100px) 18vw, 260px"
                    className="dp-step-record"
                  />
                  <Pic shot={step.home} shape="screen" sizes="(min-width: 1400px) 250px, (min-width: 1100px) 18vw, 260px" />
                  <p className="cs-hand dp-step-name">{step.name}</p>
                  <p className="cs-text">{step.text}</p>
                  <Commit hash={step.commitHash} url={step.commitUrl} />
                </li>
              ))}
            </ol>
          </PicSet>

          <p className="cs-small">{panel.source}</p>
        </section>
      </div>
    </Band>
  );
}

// ━━━ 09. On a computer, the player stays ━━━
// One computer window, cut by two slanted lines into three albums, on a ground that is cut the same way.
// A press on an album shows the whole window, and the whole sheet, in that album. A second press cuts it again.
type Look = AlbumName | "all";
type Cuts = Panels["desk"]["cuts"];

/** The window in one look: the three cuts, or one album whole. The first picture is whole, the others are cut over it. */
function DeskWindow({ look, cuts, fresh }: { look: Look; cuts: Cuts; fresh?: boolean }) {
  const shown = look === "all" ? cuts : cuts.filter((cut) => cut.album === look);
  return (
    <span className="dp-desk-layer" data-new={fresh || undefined}>
      {shown.map((cut, at) => {
        const pic = picture(cut.shot.name);
        if (!pic) return null;
        return (
          // eslint-disable-next-line @next/next/no-img-element -- the copies are made ahead by scripts/punkrose-pictures.mjs
          <img
            key={cut.album}
            data-cut={look === "all" ? at : undefined}
            src={pic.src}
            srcSet={pic.srcSet}
            sizes="(min-width: 1400px) 1250px, 94vw"
            width={pic.width}
            height={pic.height}
            alt=""
            decoding="sync"
            draggable={false}
          />
        );
      })}
    </span>
  );
}

/** The ground behind the window: three slanted stripes that go on where the cuts of the window end, or one album. */
function DeskGround({ look, cuts, fresh }: { look: Look; cuts: Cuts; fresh?: boolean }) {
  return (
    <i className="dp-desk-ground" data-album={look === "all" ? cuts[0].album : look} data-new={fresh || undefined}>
      {look === "all" && cuts.slice(1).map((cut) => <i key={cut.album} data-album={cut.album} />)}
    </i>
  );
}

export function DesktopPanel({ slug, panel }: { slug: string; panel: Panels["desk"] }) {
  const [look, setLook] = useState<{ now: Look; was: Look; turn: number }>({ now: "all", was: "all", turn: 0 });
  const press = (album: AlbumName) =>
    setLook((last) => ({ now: last.now === album ? "all" : album, was: last.now, turn: last.turn + 1 }));
  const whole = panel.cuts.find((cut) => cut.album === look.now);

  return (
    <Band
      id="desktop"
      slug={slug}
      album={look.now === "all" ? "rose" : look.now}
      labelledBy="dp-desk-h"
      className="dp-desk"
    >
      <div className="cs-wrap dp-wrap">
        <div className="dp-hero dp-desk-hero">
          <h2 id="dp-desk-h" className="dp-h">
            {panel.heading}
          </h2>

          <div className="dp-desk-stage">
            <span aria-hidden="true">
              <DeskGround look={look.was} cuts={panel.cuts} />
              <DeskGround key={look.turn} look={look.now} cuts={panel.cuts} fresh={look.turn > 0} />
            </span>
            <div className="dp-screen dp-desk-screen" role="img" aria-label={whole ? whole.shot.alt : panel.alt}>
              <DeskWindow look={look.was} cuts={panel.cuts} />
              <DeskWindow key={look.turn} look={look.now} cuts={panel.cuts} fresh={look.turn > 0} />
            </div>
          </div>

          <div className="dp-desk-foot">
            <p className="dp-sub">{panel.text}</p>
            <div className="dp-desk-pick">
              <ul className="dp-desk-albums">
                {panel.cuts.map((cut) => (
                  <li key={cut.album} data-album={cut.album}>
                    <button type="button" aria-pressed={look.now === cut.album} onClick={() => press(cut.album)}>
                      <i aria-hidden="true" />
                      <span>
                        <b>{cut.song}</b>
                        <span>{cut.artist}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="cs-hand dp-desk-hint">{panel.hint}</p>
            </div>
          </div>
        </div>
      </div>
    </Band>
  );
}
