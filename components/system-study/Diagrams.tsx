"use client";

import { useState, type CSSProperties } from "react";
import { RotateCcw } from "lucide-react";
import type { SystemStudy } from "@/data/punkrose-system";
import { Stamp } from "./bits";

// Who holds which key: one paper tag for each, as they hang on a key board.
export function KeyTags({ keys }: { keys: SystemStudy["keys"] }) {
  return (
    <div className="sy-tags-block cs-rise" data-watch>
      <ul className="sy-tags">
        {keys.tags.map((tag, at) => (
          <li key={tag.name} className="sy-tag" data-reaches={tag.reaches} style={{ "--i": at } as CSSProperties}>
            <h4 className="sy-tag-name">{tag.name}</h4>
            <dl>
              <div>
                <dt>where</dt>
                <dd>{tag.where}</dd>
              </div>
              <div>
                <dt>lives</dt>
                <dd>{tag.lives}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
      <p className="cs-small">{keys.tagsNote}</p>
    </div>
  );
}

// ━━━ The cache: a lifetime for each kind of list ━━━
export function Lifetimes({ cache }: { cache: SystemStudy["cache"] }) {
  return (
    <figure className="cs-tile sy-lives cs-rise" data-watch>
      <table className="sy-lives-table" role="table">
        <thead className="sr-only" role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">
              What
            </th>
            <th scope="col" role="columnheader">
              How long Redis keeps it
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {cache.lifetimes.map((row) => (
            <tr key={row.what} data-size={row.size} role="row">
              <th scope="row" role="rowheader">
                {row.what}
              </th>
              <td role="cell">
                <span className="sy-lives-strip" aria-hidden="true" />
                <span className="sy-lives-time">{row.lives}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="cs-small">{cache.lifetimesNote}</figcaption>
    </figure>
  );
}

// What I measured: each read of a start as one square, filled when Redis answered it. Then the times as bars.
export function Measured({ measured }: { measured: SystemStudy["cache"]["measured"] }) {
  const longest = Math.max(...measured.bars.map((bar) => bar.ms));
  return (
    <figure className="cs-tile sy-measured cs-rise" data-watch>
      <div className="ds-part-words">
        <h3 className="cs-h3">{measured.title}</h3>
        <p className="cs-small">{measured.when}</p>
      </div>

      <div className="sy-runs">
        {measured.runs.map((run) => (
          <div key={run.label} className="sy-run">
            <p className="cs-hand">{run.label}</p>
            <p className="sy-run-reads" role="img" aria-label={`${run.fromRedis} of ${run.reads} reads came from Redis`}>
              {Array.from({ length: run.reads }, (_, at) => (
                <span key={at} data-hit={at < run.fromRedis} style={{ "--i": at } as CSSProperties} />
              ))}
            </p>
            <p className="sy-run-count">
              <b>{run.fromRedis}</b> of {run.reads} from Redis
              {run.fromRedis > 0 && <Stamp name="HIT" />}
            </p>
            <p className="sy-run-median">
              median <b>{run.median}</b>
            </p>
            <p className="cs-small">{run.note}</p>
          </div>
        ))}
        <div className="sy-run sy-run-third">
          <p className="sy-third-value">{measured.third.value}</p>
          <p className="cs-text">{measured.third.label}</p>
          <p className="cs-small">{measured.third.note}</p>
        </div>
      </div>

      <table className="sy-bars" role="table" aria-label="How long an answer took, in milliseconds">
        <tbody role="rowgroup">
          {measured.bars.map((bar) => (
            <tr key={bar.label} role="row">
              <th scope="row" role="rowheader">
                {bar.label}
              </th>
              <td role="cell">
                <span className="sy-bar" style={{ "--share": (bar.ms / longest).toFixed(4) } as CSSProperties} aria-hidden="true" />
                <span className="sy-bar-ms">{bar.ms} ms</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="sy-measured-say">{measured.barsNote}</figcaption>
    </figure>
  );
}

// ━━━ Long lists: the pages of one list, in the order and at the pace they arrive ━━━
export function Pages({ pacing }: { pacing: SystemStudy["lists"]["pacing"] }) {
  const [run, setRun] = useState(0);
  // When each page arrives, in seconds after the first: the next ones follow at once, then one every pause.
  const arrives = (page: number) => (page <= pacing.noPause ? 0 : (page - pacing.noPause) * pacing.pauseSeconds);

  return (
    <figure className="cs-tile sy-pages cs-rise" data-watch>
      <div className="sy-pages-head">
        <div className="ds-part-words">
          <h3 className="cs-h3">{pacing.title}</h3>
          <p className="cs-text">{pacing.text}</p>
        </div>
        <button type="button" className="cs-more sy-pages-again" onClick={() => setRun(run + 1)}>
          <RotateCcw aria-hidden="true" />
          <span>Play it again</span>
        </button>
      </div>

      <ol key={run} className="sy-pages-row" data-again={run > 0}>
        {Array.from({ length: pacing.pages }, (_, page) => {
          const wait = arrives(page);
          const paused = page > pacing.noPause;
          return (
            <li
              key={page}
              className="sy-leaf"
              data-paused={paused}
              style={{ "--wait": `${wait + Math.min(page, pacing.noPause) * 0.14}s` } as CSSProperties}
            >
              {paused && <span className="sy-leaf-gap">{pacing.pauseSeconds} s</span>}
              <span className="sy-leaf-sheet">
                <span className="sy-leaf-n">page {page + 1}</span>
                <span className="sy-leaf-songs">
                  songs {page * 100 + 1} to {(page + 1) * 100}
                </span>
              </span>
              <span className="sy-leaf-when">{page === 0 ? "at once" : paused ? `after ${wait} s` : "no pause"}</span>
            </li>
          );
        })}
      </ol>
      <figcaption className="cs-small">
        The songs of one long playlist, 100 on a page. The times are the pauses the app adds, not the time Spotify takes to answer.
      </figcaption>
    </figure>
  );
}
