"use client";

import { useState, type CSSProperties } from "react";
import { ArrowUpRight, GitCommit } from "lucide-react";
import type { ActionBlock, Gesture, Option, Shot } from "@/data/punkrose";
import { HandArrow } from "@/components/case-study/CaseStudyBits";
import { FaultCards } from "./FaultCards";
import { Film } from "./Film";
import { Pic, PicSet } from "./Pic";
import { film, picture, sticker } from "./pictures";

/** Width over height, so pictures of different shapes share a row at one height. */
const ratioOf = (shot: Shot) => {
  const pic = picture(shot.name);
  return pic ? pic.width / pic.height : 1;
};

const grow = (shot: Shot) => ({ "--ratio": ratioOf(shot).toFixed(4) }) as CSSProperties;

function BlockIntro({ hand, heading, say }: { hand: string; heading: string; say: string }) {
  return (
    <div className="cs-intro">
      <p className="cs-hand">{hand}</p>
      <h2 className="cs-h2">{heading}</h2>
      <p className="cs-say">{say}</p>
    </div>
  );
}

/** Drawn by hand around the idea that was built. */
function Chosen() {
  return (
    <span className="ds-chosen">
      <svg viewBox="0 0 120 44" preserveAspectRatio="none" aria-hidden="true">
        <path d="M61 4C30 3 6 11 5 23c-1 12 24 18 57 17 31-1 54-8 53-20C114 9 93 3 58 5" />
      </svg>
      <span>built</span>
    </span>
  );
}

function Commit({ hash, url }: { hash: string; url: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="cs-commit" title={`View GitHub commit ${hash}`}>
      <GitCommit aria-hidden="true" />
      <span>{hash}</span>
      <ArrowUpRight aria-hidden="true" />
    </a>
  );
}

// Two pictures in one frame: a switch shows the one or the other, so a small change is easy to see.
function Flip({ before, after, side, sizes }: { before: Shot; after: Shot; side: "before" | "after"; sizes: string }) {
  return (
    <span className="ds-flip" data-side={side}>
      <span className="ds-flip-after" aria-hidden={side !== "after"}>
        <Pic shot={after} sizes={sizes} zoom={false} />
      </span>
      <span className="ds-flip-before" aria-hidden={side !== "before"}>
        <Pic shot={before} sizes={sizes} zoom={false} />
      </span>
    </span>
  );
}

function Switch({
  side,
  onSide,
  label,
}: {
  side: "before" | "after";
  onSide: (side: "before" | "after") => void;
  label: string;
}) {
  return (
    <div className="cs-seg" role="group" aria-label={label}>
      {(["before", "after"] as const).map((each) => (
        <button
          key={each}
          type="button"
          className="cs-seg-btn"
          aria-pressed={side === each}
          onClick={() => onSide(each)}
        >
          {each === "before" ? "Before" : "After"}
        </button>
      ))}
    </div>
  );
}

type Of<K extends ActionBlock["kind"]> = Extract<ActionBlock, { kind: K }>;

function Materials({ block }: { block: Of<"materials"> }) {
  const [side, setSide] = useState<"before" | "after">("after");
  const shots = block.closeups.map((closeup) => closeup.shot);
  const clip = block.film && film(block.film.name) ? block.film : null;

  return (
    <section id={block.id} aria-label="The materials" className="cs-block">
      <BlockIntro hand={block.hand} heading={block.heading} say={block.say} />

      <PicSet shots={shots}>
        <div className="ds-mat cs-rise" data-watch data-film={Boolean(clip)}>
          {clip && (
            <figure className="ds-mat-film">
              <Film clip={clip} />
              {clip.note && <figcaption className="cs-hand ds-cap">{clip.note}</figcaption>}
            </figure>
          )}
          <div className="ds-rows">
            {[block.closeups.slice(0, 2), block.closeups.slice(2)].map((row, at) => (
              <div key={at} className="ds-row">
                {row.map(({ label, shot }) => (
                  <figure key={shot.name} className="ds-row-item" style={grow(shot)}>
                    <Pic shot={shot} sizes="(min-width: 1100px) 380px, (min-width: 700px) 40vw, 92vw" />
                    <figcaption className="cs-hand ds-cap">{label}</figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>
      </PicSet>

      <div className="cs-tile ds-edge cs-rise" data-watch>
        <div className="ds-edge-head">
          <div className="ds-part-words">
            <h3 className="cs-h3">{block.edge.heading}</h3>
            <p className="cs-text">{block.edge.text}</p>
          </div>
          <Switch side={side} onSide={setSide} label="Show the edges before or after" />
        </div>

        <div className="ds-row ds-edge-row">
          {block.edge.pairs.map((pair) => (
            <figure key={pair.label} className="ds-row-item" style={grow(pair.after)}>
              <Flip
                before={pair.before}
                after={pair.after}
                side={side}
                sizes="(min-width: 1100px) 380px, (min-width: 700px) 40vw, 86vw"
              />
              <figcaption className="cs-hand ds-cap">{pair.label}</figcaption>
            </figure>
          ))}
        </div>
        <p className="cs-small">{block.edge.source}</p>
      </div>
    </section>
  );
}

function Colour({ block }: { block: Of<"colour"> }) {
  const clip = block.film && film(block.film.name) ? block.film : null;

  return (
    <section id={block.id} aria-label="The colour" className="cs-block">
      <BlockIntro hand={block.hand} heading={block.heading} say={block.say} />

      <div className="cs-tile ds-mix cs-rise" data-watch data-film={Boolean(clip)}>
        {clip && (
          <div className="ds-mix-film">
            <Film clip={clip} />
            {clip.note && <p className="cs-hand ds-cap">{clip.note}</p>}
          </div>
        )}
        <div className="ds-mix-words">
          <div className="ds-part-words">
            <h3 className="cs-h3">{block.mixes.heading}</h3>
            <p className="cs-text">{block.mixes.text}</p>
          </div>
          <ul className="ds-chips">
            {block.mixes.chips.map((chip) => (
              <li key={chip.hex} className="ds-chip">
                <span className="ds-chip-colour" style={{ backgroundColor: chip.hex }} aria-hidden="true" />
                <span className="ds-chip-name">{chip.name}</span>
                <span className="ds-chip-hex">{chip.hex}</span>
                <span className="ds-chip-use">{chip.use}</span>
              </li>
            ))}
          </ul>
          <p className="cs-small">{block.mixes.source}</p>
        </div>
      </div>

      <PicSet shots={block.stress.shots}>
        <div className="ds-stress cs-rise" data-watch>
          <div className="ds-row">
            {block.stress.shots.map((shot) => (
              <figure key={shot.name} className="ds-row-item" style={grow(shot)}>
                <Pic shot={shot} sizes="(min-width: 1100px) 300px, (min-width: 700px) 31vw, 86vw" />
              </figure>
            ))}
          </div>
          <p className="cs-text ds-note-wide">{block.stress.text}</p>
        </div>
      </PicSet>
    </section>
  );
}

function OptionFigure({ option, shape, sizes }: { option: Option; shape: "phone" | "crop"; sizes: string }) {
  return (
    <figure className="ds-option" data-chosen={Boolean(option.chosen)}>
      <Pic shot={option.shot} shape={shape} sizes={sizes} />
      <figcaption className="ds-option-cap">
        <span className="cs-hand">{option.label}</span>
        {option.chosen && <Chosen />}
      </figcaption>
    </figure>
  );
}

function Choices({ block }: { block: Of<"choices"> }) {
  return (
    <section id={block.id} aria-label="The choices" className="cs-block">
      <BlockIntro hand={block.hand} heading={block.heading} say={block.say} />

      {block.choices.map((choice) => (
        <div key={choice.id} className="cs-tile ds-choice cs-rise" data-watch data-layout={choice.layout}>
          <div className="ds-part-words">
            <h3 className="cs-h3">{choice.title}</h3>
            <p className="cs-text">{choice.text}</p>
          </div>

          <PicSet shots={choice.options.map((option) => option.shot)}>
            <div className="ds-options">
              {choice.options.map((option) => (
                <OptionFigure
                  key={option.shot.name}
                  option={option}
                  shape={choice.layout === "phones" ? "phone" : "crop"}
                  sizes={
                    choice.layout === "bars"
                      ? "(min-width: 1100px) 840px, 88vw"
                      : choice.layout === "phones"
                        ? "(min-width: 1100px) 195px, (min-width: 640px) 22vw, 42vw"
                        : "(min-width: 1100px) 410px, (min-width: 640px) 44vw, 86vw"
                  }
                />
              ))}
            </div>
          </PicSet>

          {choice.after && (
            <PicSet shots={choice.after.shots}>
              <div className="ds-lineup">
                <div className="ds-lineup-phones">
                  {choice.after.shots.map((shot) => {
                    const pic = picture(shot.name);
                    return (
                      <figure key={shot.name} style={{ "--w": pic ? pic.width / 2 : 360 } as CSSProperties}>
                        <Pic shot={shot} shape="phone" sizes="(min-width: 1100px) 215px, (min-width: 640px) 26vw, 30vw" />
                        <figcaption className="cs-hand ds-cap">{shot.title.replace("Built, ", "")}</figcaption>
                      </figure>
                    );
                  })}
                </div>
                <p className="cs-text">{choice.after.text}</p>
              </div>
            </PicSet>
          )}

          <p className="cs-small">{choice.source}</p>
        </div>
      ))}
    </section>
  );
}

function GestureCard({ gesture }: { gesture: Gesture }) {
  const clip = gesture.film && film(gesture.film.name) ? gesture.film : null;
  const tall = gesture.moments.some(({ shot }) => ratioOf(shot) < 0.7);

  return (
    <div className="cs-tile ds-gesture cs-rise" data-watch data-film={Boolean(clip)}>
      <div className="ds-gesture-head">
        <div className="ds-part-words">
          <h3 className="cs-h3">{gesture.title}</h3>
          <p className="cs-text">{gesture.text}</p>
        </div>
        <ul className="ds-facts">
          {gesture.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
      </div>

      <div className="ds-gesture-show">
        {clip && (
          <div className="ds-gesture-film">
            <Film clip={clip} />
            {clip.note && <p className="cs-hand ds-cap">{clip.note}</p>}
          </div>
        )}
        <PicSet shots={gesture.moments.map((moment) => moment.shot)}>
          <ol className="ds-strip" data-tall={tall} aria-label={`${gesture.title}, moment by moment`}>
            {gesture.moments.map(({ label, shot }, at) => (
              <li key={shot.name}>
                <Pic
                  shot={shot}
                  shape={tall ? "phone" : "crop"}
                  sizes={tall ? "(min-width: 1100px) 200px, 46vw" : "(min-width: 1100px) 270px, 62vw"}
                />
                <span className="ds-strip-cap">
                  <span className="ds-strip-n" aria-hidden="true">
                    {at + 1}
                  </span>
                  <span className="cs-hand">{label}</span>
                </span>
              </li>
            ))}
          </ol>
        </PicSet>
      </div>

      <div className="cs-bug-actions">
        <Commit hash={gesture.commitHash} url={gesture.commitUrl} />
      </div>
    </div>
  );
}

function Gestures({ block }: { block: Of<"gestures"> }) {
  return (
    <section id={block.id} aria-label="The gestures" className="cs-block">
      <BlockIntro hand={block.hand} heading={block.heading} say={block.say} />
      {block.gestures.map((gesture) => (
        <GestureCard key={gesture.id} gesture={gesture} />
      ))}
    </section>
  );
}

function States({ block }: { block: Of<"states"> }) {
  const [side, setSide] = useState<"before" | "after">("after");

  return (
    <section id={block.id} aria-label="The quiet states" className="cs-block">
      <BlockIntro hand={block.hand} heading={block.heading} say={block.say} />

      <div className="cs-tile ds-loading cs-rise" data-watch>
        <div className="ds-edge-head">
          <div className="ds-part-words">
            <h3 className="cs-h3">{block.loading.title}</h3>
            <p className="cs-text">{block.loading.text}</p>
          </div>
          <Switch side={side} onSide={setSide} label="Show the loading frames before or after" />
        </div>
        <Flip
          before={block.loading.before}
          after={block.loading.after}
          side={side}
          sizes="(min-width: 1100px) 860px, 90vw"
        />
        <p className="cs-small">{block.loading.source}</p>
      </div>

      <div className="ds-start cs-rise" data-watch>
        <div className="ds-part-words">
          <h3 className="cs-h3">{block.start.title}</h3>
          <p className="cs-text">{block.start.text}</p>
        </div>
        <PicSet shots={[block.start.before, block.start.after]}>
          <div className="ds-start-pair">
            <figure>
              <Pic shot={block.start.before} shape="phone" sizes="(min-width: 1100px) 215px, (min-width: 640px) 26vw, 40vw" />
              <figcaption className="cs-hand ds-cap">before</figcaption>
            </figure>
            <HandArrow className="ds-fault-arrow" />
            <figure>
              <Pic shot={block.start.after} shape="phone" sizes="(min-width: 1100px) 215px, (min-width: 640px) 26vw, 40vw" />
              <figcaption className="cs-hand ds-cap">after</figcaption>
            </figure>
          </div>
        </PicSet>
      </div>

      <PicSet shots={block.small.map((state) => state.shot)}>
        <div className="ds-row cs-rise" data-watch>
          {block.small.map(({ label, shot }) => (
            <figure key={shot.name} className="ds-row-item" style={grow(shot)}>
              <Pic shot={shot} sizes="(min-width: 1100px) 450px, (min-width: 700px) 46vw, 92vw" />
              <figcaption className="cs-hand ds-cap">{label}</figcaption>
            </figure>
          ))}
        </div>
      </PicSet>
    </section>
  );
}

// A sticker keeps the place and the tilt it was given, so the wall looks laid out by hand and still
// comes out the same on every visit.
const TILTS = [-7, 4, -3, 8, -5, 2, 6, -8, 3, -2, 7, -6, 5, -4, 1];

function Stickers({ block }: { block: Of<"stickers"> }) {
  const later = new Set(block.later);
  const atWork = block.all.length - block.later.length;

  return (
    <section id={block.id} aria-label="The stickers" className="cs-block">
      <BlockIntro hand={block.hand} heading={block.heading} say={block.say} />

      <figure className="cs-tile ds-wall cs-rise" data-watch>
        <div className="ds-wall-grid" role="img" aria-label={`${block.all.length} stickers: ${atWork} at work in the app, ${later.size} kept for later`}>
          {block.all.map((name, at) => {
            const cut = sticker(name);
            if (!cut) return null;
            return (
              <span
                key={name}
                data-later={later.has(name) || undefined}
                style={{ "--tilt": `${TILTS[at % TILTS.length]}deg`, "--ratio": (cut.width / cut.height).toFixed(3) } as CSSProperties}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cut.src} width={cut.width} height={cut.height} alt="" loading="lazy" decoding="async" draggable={false} />
              </span>
            );
          })}
        </div>
        <figcaption className="cs-hand ds-cap">{block.wallNote}</figcaption>
      </figure>

      <PicSet shots={[block.change.shot, ...block.jobs.map((job) => job.shot)]}>
        <div className="ds-jobs cs-rise" data-watch>
          <figure className="ds-jobs-sheet">
            <Pic shot={block.change.shot} sizes="(min-width: 1100px) 300px, (min-width: 700px) 36vw, 80vw" />
            <figcaption className="cs-text">{block.change.text}</figcaption>
          </figure>
          <div className="ds-rows ds-jobs-list">
            {[block.jobs.filter((job) => ratioOf(job.shot) > 1.6), block.jobs.filter((job) => ratioOf(job.shot) <= 1.6)]
              .filter((row) => row.length > 0)
              .map((row) => (
                <div key={row[0].shot.name} className="ds-row">
                  {row.map(({ label, shot }) => (
                    <figure key={shot.name} className="ds-row-item" style={grow(shot)}>
                      <Pic shot={shot} sizes="(min-width: 1100px) 520px, (min-width: 700px) 54vw, 92vw" />
                      <figcaption className="cs-hand ds-cap">{label}</figcaption>
                    </figure>
                  ))}
                </div>
              ))}
          </div>
        </div>
      </PicSet>
      <p className="cs-small">{block.source}</p>
    </section>
  );
}

function Seasons({ block }: { block: Of<"seasons"> }) {
  return (
    <section id={block.id} aria-label="The seasons" className="cs-block">
      <BlockIntro hand={block.hand} heading={block.heading} say={block.say} />

      <div className="ds-night cs-rise" data-watch>
        <p className="cs-hand ds-night-hint">
          <span>{block.rail}</span>
          <HandArrow />
        </p>
        <PicSet shots={block.days.map((day) => day.shot)}>
          <ol className="ds-days" aria-label="From 23 December to 2 January, day by day">
            {block.days.map(({ when, label, shot, film: clip }) => (
              <li key={shot.name} className="ds-day">
                <span className="ds-day-when">{when}</span>
                {clip && film(clip.name) ? (
                  <Film clip={clip} />
                ) : (
                  <Pic shot={shot} shape="iphone" sizes="(min-width: 640px) 230px, 58vw" />
                )}
                <span className="ds-day-label">{label}</span>
              </li>
            ))}
          </ol>
        </PicSet>

        <ul className="ds-night-facts">
          {block.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <p className="ds-night-source">{block.source}</p>
      </div>
    </section>
  );
}

function Faults({ block }: { block: Of<"faults"> }) {
  return (
    <section id={block.id} aria-label="The mistakes" className="cs-block">
      <BlockIntro hand={block.hand} heading={block.heading} say={block.say} />
      <FaultCards faults={block.faults} />
    </section>
  );
}

export function ActionBlocks({ blocks }: { blocks: ActionBlock[] }) {
  return (
    <>
      {blocks.map((block) => {
        switch (block.kind) {
          case "materials":
            return <Materials key={block.id} block={block} />;
          case "colour":
            return <Colour key={block.id} block={block} />;
          case "choices":
            return <Choices key={block.id} block={block} />;
          case "gestures":
            return <Gestures key={block.id} block={block} />;
          case "states":
            return <States key={block.id} block={block} />;
          case "stickers":
            return <Stickers key={block.id} block={block} />;
          case "seasons":
            return <Seasons key={block.id} block={block} />;
          case "faults":
            return <Faults key={block.id} block={block} />;
        }
      })}
    </>
  );
}
