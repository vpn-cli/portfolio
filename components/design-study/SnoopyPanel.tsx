"use client";

import { useState, type CSSProperties } from "react";
import type { ActionBlock, DesignStudy } from "@/data/punkrose";
import { StickersNotes } from "./ActionBlocks";
import { Band } from "./Panels";
import { Pic, PicSet } from "./Pic";
import { picture, sticker } from "./pictures";
import "./snoopy.css";

// ━━━ 10. 35 stickers of Snoopy, each with a job ━━━
// Real parts of the app lie on the sheet as cards, each with a sticker at work: the sleep timer on the
// left, three messages on the right. Under the sleep timer stand six of the stickers that greet a new
// song. A press shows six more. Under the panel: all 45 cut stickers and what changed at a song change.

type Panel = DesignStudy["panels"]["snoopy"];
type Job = Panel["jobs"][number];

/** One card of the app, cut at its own edge. Its corners are round like the card's own: a share of its width and height. */
function JobCard({ job, round }: { job: Job; round: number }) {
  const pic = picture(job.shot.name);
  if (!pic) return null;
  const corner = `${((round / pic.width) * 100).toFixed(2)}% / ${((round / pic.height) * 100).toFixed(2)}%`;
  return (
    <figure className="dp-job" data-job={job.id}>
      <Pic
        shot={job.shot}
        className="dp-job-card"
        style={{ borderRadius: corner } as CSSProperties}
        sizes="(min-width: 1400px) 590px, (min-width: 900px) 42vw, 92vw"
      />
      <figcaption>{job.label}</figcaption>
    </figure>
  );
}

/** The corner of each card in the pixels of its own picture. */
const ROUND: Record<Job["id"], number> = { sleep: 43, search: 28, next: 39, toast: 44 };

export function SnoopyPanel({
  slug,
  panel,
  block,
}: {
  slug: string;
  panel: Panel;
  block: Extract<ActionBlock, { kind: "stickers" }>;
}) {
  const [set, setSet] = useState(0);
  const { greeters } = panel;
  const column = (ids: Job["id"][]) =>
    ids.flatMap((id) => panel.jobs.filter((job) => job.id === id)).map((job) => <JobCard key={job.id} job={job} round={ROUND[job.id]} />);

  return (
    <Band id={block.id} slug={slug} album="yellow" labelledBy="dp-snoopy-h" className="dp-snoopy">
      <div className="cs-wrap dp-wrap">
        <div className="dp-hero dp-snoopy-hero">
          <h2 id="dp-snoopy-h" className="dp-h">
            {panel.heading}
          </h2>

          <PicSet shots={panel.jobs.map((job) => job.shot)}>
            <div className="dp-jobs">
              <div className="dp-jobs-col">
                {column(["sleep"])}
                <figure className="dp-job dp-greet">
                  <div className="dp-greet-row" role="img" aria-label={greeters.alt}>
                    {greeters.sets.map((names, at) => (
                      <span key={names[0]} className="dp-greet-set" data-on={at === set || undefined}>
                        {names.map((name) => {
                          const cut = sticker(name);
                          if (!cut) return null;
                          return (
                            // eslint-disable-next-line @next/next/no-img-element -- cut ahead by scripts/punkrose-pictures.mjs
                            <img
                              key={name}
                              src={cut.src}
                              width={cut.width}
                              height={cut.height}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              draggable={false}
                            />
                          );
                        })}
                      </span>
                    ))}
                  </div>
                  <figcaption>
                    <span>{greeters.label}</span>
                    <button type="button" onClick={() => setSet((last) => (last + 1) % greeters.sets.length)}>
                      {set === 0 ? greeters.more : greeters.back}
                    </button>
                  </figcaption>
                </figure>
              </div>
              <div className="dp-jobs-col">{column(["search", "next", "toast"])}</div>
            </div>
          </PicSet>

          <p className="dp-credit">{panel.credit}</p>
        </div>

        <div className="dp-more">
          <StickersNotes block={block} />
        </div>
      </div>
    </Band>
  );
}
