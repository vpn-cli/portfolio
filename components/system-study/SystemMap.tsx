"use client";

import { useState, type CSSProperties } from "react";
import { Sources, Stamp } from "./bits";
import { Board, MiniBoard } from "./board/Board";
import type { BoardData, BoardJourney } from "./board/types";
import { useReady } from "./useReady";

interface SystemMapProps {
  map: BoardData;
  /** The small map on the design page: the same drawing, calm, with one journey that does not change. */
  mini?: boolean;
}

// The parts of a system on one whiteboard, drawn by hand (board/). A journey is chosen in the
// board's own toolbar: the board draws it arrow after arrow. The same steps stand as a written list
// under the board, at every width and for every reader. Until the page's code runs, the board shows
// the first journey, and all the journeys are written out under it, one after the other.
export function SystemMap({ map, mini = false }: SystemMapProps) {
  const [journeyId, setJourneyId] = useState(map.journeys[0].id);
  const journey: BoardJourney = map.journeys.find((each) => each.id === journeyId) ?? map.journeys[0];
  const ready = useReady();

  if (mini) return <MiniBoard board={map} />;

  const nameOf = (id: string) => map.nodes.find((node) => node.id === id)?.name ?? id;

  const written = (each: BoardJourney) => (
    <>
      {each.out && (
        <p className="sy-map-out">
          <b>{nameOf(each.out.id)}</b> {each.out.is === "gone" ? "is gone" : "is frozen"} in this journey.
          {each.out.until ? ` It is back with step ${each.out.until}.` : " It stays out to the end."}
        </p>
      )}
      <ol key={each.id} className="sy-hops">
        {each.hops.map((hop, at) => (
          <li key={at} className="sy-hop" style={{ "--i": at } as CSSProperties}>
            <span className="sy-hop-n" aria-hidden="true">
              {at + 1}
            </span>
            <p className="sy-hop-way">
              <b>{nameOf(hop.from)}</b> <span aria-hidden="true">→</span>
              <span className="sr-only"> to </span> <b>{nameOf(hop.to)}</b>
              {hop.stamp && <Stamp name={hop.stamp} />}
            </p>
            <p className="sy-hop-text">{hop.text}</p>
          </li>
        ))}
      </ol>
      <p className="sy-map-end">{each.end}</p>
    </>
  );

  return (
    <figure className="sy-map cs-rise" data-watch>
      <div className="sy-map-head">
        <h3 className="cs-h3">{map.title}</h3>
        {ready && <p className="cs-hand sy-map-hint">{map.hint}</p>}
      </div>

      <Board board={map} journey={journey} onChoose={setJourneyId} />

      {ready ? (
        <div className="sy-map-panel" aria-live="polite">
          <h4 className="sy-map-now">{journey.label}</h4>
          {written(journey)}
        </div>
      ) : (
        <div className="sy-map-all">
          {map.journeys.map((each) => (
            <section key={each.id} className="sy-map-one" aria-label={each.label}>
              <h4 className="sy-map-now">{each.label}</h4>
              {written(each)}
            </section>
          ))}
        </div>
      )}

      <figcaption>
        {map.sources && <Sources files={map.sources} />}
      </figcaption>
    </figure>
  );
}
