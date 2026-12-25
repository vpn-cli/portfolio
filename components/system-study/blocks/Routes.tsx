"use client";

import { useState } from "react";
import { Stamp, refusal } from "../bits";
import type { RouteMark, RoutesBlock } from "../types";
import { useReady } from "../useReady";
import { Ico } from "./pen";

function Line({ methods, path }: { methods: string[]; path: string }) {
  return (
    <span className="bk-route-line">
      {methods.map((method) => (
        <span key={method} className="bk-method" data-m={method}>
          {method}
        </span>
      ))}
      <code>{path}</code>
    </span>
  );
}

// The routes as a compact list. The method is a small stamp. One mark says who may call the route, and the buttons
// over the list keep only the routes with that mark. On a phone the list starts with its first rows and a button for
// the rest. Every route is in the page all the time. Under the list: how a route says no.
export function Routes({ marks, routes, no, noun = "routes" }: Pick<RoutesBlock, "marks" | "routes" | "no" | "noun">) {
  const [only, setOnly] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const ready = useReady();
  const markOf = (id: string): RouteMark | undefined => marks.find((mark) => mark.id === id);
  const shown = routes.filter((route) => !only || route.marks.includes(only));

  const choose = (id: string | null) => {
    setOnly(id);
    // A filter looks through the whole list, so the list opens.
    if (id) setOpen(true);
  };

  return (
    <div className="bk bk-routes cs-rise" data-watch data-fold={ready ? !open : undefined}>
      {ready ? (
        <div className="bk-filter" role="group" aria-label="Who may call it">
          <span className="bk-filter-word" aria-hidden="true">
            who may call it?
          </span>
          <button type="button" className="bk-chip" aria-pressed={only === null} onClick={() => choose(null)}>
            all <span className="bk-chip-n">{routes.length}</span>
          </button>
          {marks.map((mark) => (
            <button key={mark.id} type="button" className="bk-chip" aria-pressed={only === mark.id} onClick={() => choose(only === mark.id ? null : mark.id)}>
              <Ico name={mark.icon} />
              {mark.label} <span className="bk-chip-n">{routes.filter((route) => route.marks.includes(mark.id)).length}</span>
            </button>
          ))}
        </div>
      ) : (
        <ul className="bk-filter" aria-label="The marks: who may call a route">
          {marks.map((mark) => (
            <li key={mark.id} className="bk-mark">
              <Ico name={mark.icon} />
              {mark.label}
            </li>
          ))}
        </ul>
      )}

      <p className="sr-only" role="status">
        {only ? `${shown.length} of ${routes.length} ${noun}: ${markOf(only)?.label}` : `All ${routes.length} ${noun}`}
      </p>

      <ul className="bk-card bk-route-list">
        {routes.map((route) => (
          <li key={`${route.methods.join(" ")} ${route.path}`} className="bk-route" hidden={!shown.includes(route)}>
            <p className="bk-route-lines">
              <Line methods={route.methods} path={route.path} />
              {route.also?.map((more) => (
                <Line key={more.path} methods={more.methods} path={more.path} />
              ))}
            </p>
            <p className="bk-route-who">
              {route.marks.map((id) => {
                const mark = markOf(id);
                return mark ? (
                  <span key={id} className="bk-mark">
                    <Ico name={mark.icon} />
                    {mark.label}
                  </span>
                ) : null;
              })}
              {route.who && <small>{route.who}</small>}
            </p>
            <p className="bk-route-does">{route.does}</p>
          </li>
        ))}
      </ul>

      {ready && (
        <button type="button" className="bk-chip bk-more" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? `Show only the first ${noun}` : `Show all ${routes.length} ${noun}`}
        </button>
      )}

      {no && (
        <section className="bk-no" aria-label={no.title}>
          <h3 className="bk-no-title">{no.title}</h3>
          <ul>
            {no.codes.map((each) => (
              <li key={each.code}>
                <Stamp name={each.code} kind={refusal(each.code)} />
                <span>{each.means}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
