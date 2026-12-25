"use client";

import { useState, type CSSProperties, type KeyboardEvent } from "react";
import type { RequestCase, SystemStudy } from "@/data/punkrose-system";
import { Stamp } from "./bits";
import { useReady } from "./useReady";

const STATE_WORD = { pass: "goes on", stop: "ends here", skip: "not asked", unreached: "not reached" } as const;

// What the seven questions do with one kind of request, and what the browser gets back.
function Run({ request, chosen }: { request: SystemStudy["request"]; chosen: RequestCase }) {
  return (
    <>
      <p className="sy-door-line">
        <code>{chosen.line}</code>
        <span className="cs-hand">comes in</span>
      </p>

      <ol key={chosen.id} className="sy-gates">
        {request.gates.map((gate, at) => {
          const answer = chosen.answers[at];
          const state = answer?.state ?? "unreached";
          return (
            <li key={gate.n} className="sy-gate" data-state={state} style={{ "--i": at } as CSSProperties}>
              <span className="sy-gate-n" aria-hidden="true">
                {gate.n}
              </span>
              <div className="sy-gate-words">
                <h4 className="sy-gate-q">{gate.question}</h4>
                <p className="sy-gate-detail">{gate.detail}</p>
              </div>
              <p className="sy-gate-answer">
                {answer && <span className="sy-gate-says">{answer.says}</span>}
                {answer?.stamp && <Stamp name={answer.stamp} />}
                {/* The state is a word too, so it never depends on the colour of the row. */}
                <span className={state === "pass" ? "sr-only" : "sy-gate-state"}>{STATE_WORD[state]}</span>
              </p>
            </li>
          );
        })}
      </ol>

      <div key={`${chosen.id}-out`} className="sy-door-out">
        <p className="cs-hand">the browser gets</p>
        <p className="sy-door-gets">{chosen.gets}</p>
        <p className="cs-text">{chosen.note}</p>
      </div>
    </>
  );
}

// One request at the server's door. The seven questions stand under each other, as the route asks
// them. A kind of request is chosen on the left: each question then shows its answer, and the
// request ends at the first question that stops it. Until the page's code runs, every kind is drawn
// under the one before it.
export function RequestPath({ request, name = "door" }: { request: SystemStudy["request"]; /** For the ids of its buttons: a fixed word, the same on the server and in the browser. */ name?: string }) {
  const [caseId, setCaseId] = useState(request.cases[0].id);
  const chosen = request.cases.find((each) => each.id === caseId) ?? request.cases[0];
  const id = `sy-${name}`;
  const ready = useReady();

  // Up and down go from one kind of request to the next, as in any tab list.
  const handleKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const step =
      event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : event.key === "ArrowUp" || event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const at = request.cases.findIndex((each) => each.id === chosen.id);
    const next = request.cases[(at + step + request.cases.length) % request.cases.length];
    setCaseId(next.id);
    document.getElementById(`${id}-${next.id}`)?.focus();
  };

  if (!ready) {
    return (
      <div className="sy-door cs-rise" data-watch data-all="true">
        {request.cases.map((each) => (
          <section key={each.id} className="sy-door-run" aria-label={each.label}>
            <h4 className="cs-hand sy-door-name">{each.label}</h4>
            <Run request={request} chosen={each} />
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className="sy-door cs-rise" data-watch>
      <div className="sy-door-pick">
        <p className="cs-hand" id={`${id}-pick`}>
          send through the door:
        </p>
        <div role="tablist" aria-orientation="vertical" aria-labelledby={`${id}-pick`} className="sy-door-cases" onKeyDown={handleKeys}>
          {request.cases.map((each) => (
            <button
              key={each.id}
              type="button"
              role="tab"
              id={`${id}-${each.id}`}
              aria-selected={each.id === chosen.id}
              aria-controls={`${id}-run`}
              tabIndex={each.id === chosen.id ? 0 : -1}
              onClick={() => setCaseId(each.id)}
              className="sy-door-case"
            >
              {each.label}
            </button>
          ))}
        </div>
      </div>

      <div id={`${id}-run`} role="tabpanel" aria-labelledby={`${id}-${chosen.id}`} className="sy-door-run">
        <Run request={request} chosen={chosen} />
      </div>
    </div>
  );
}
