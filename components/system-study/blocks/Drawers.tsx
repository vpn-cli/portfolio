"use client";

import { useState } from "react";
import type { DrawersBlock } from "../types";
import { useReady } from "../useReady";
import { CodeName, Logo } from "./pen";

// The keys of a store as labels on the drawers of one cabinet. What the eye finds first is the label: how long the
// entry lives. The key stands beside it in the code's own letters, and the part that changes has another colour.
// On a phone the cabinet shows its first group and a button for the rest. Every drawer is in the page all the time.
export function Drawers({ groups, logo, labelWord = "lives", notes, noun = "keys", title }: Pick<DrawersBlock, "groups" | "logo" | "labelWord" | "notes" | "noun"> & { title?: string }) {
  const [open, setOpen] = useState(false);
  const ready = useReady();
  const count = groups.reduce((sum, group) => sum + group.drawers.length, 0);

  return (
    <figure className="bk bk-card bk-cabinet cs-rise" data-watch data-fold={ready ? !open : undefined}>
      {(title || logo) && (
        <figcaption className="bk-cabinet-top">
          {logo && <Logo name={logo} />}
          {title && <span>{title}</span>}
        </figcaption>
      )}
      {groups.map((group) => (
        <section key={group.name} className="bk-cabinet-group" aria-label={group.name}>
          <h3 className="bk-cabinet-name">{group.name}</h3>
          <ul className="bk-drawers">
            {group.drawers.map((drawer) => (
              <li key={drawer.name} className="bk-drawer">
                <p className="bk-drawer-label">
                  <span className="sr-only">{labelWord}: </span>
                  <b>{drawer.label}</b>
                  {drawer.labelNote && <small>{drawer.labelNote}</small>}
                </p>
                <p className="bk-drawer-name">
                  <CodeName name={drawer.name} />
                  {drawer.also?.map((name) => (
                    <span key={name}>
                      {" and "}
                      <CodeName name={name} />
                    </span>
                  ))}
                </p>
                <p className="bk-drawer-holds">{drawer.holds}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {ready && groups.length > 1 && (
        <button type="button" className="bk-chip bk-more" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? `Show only the first ${noun}` : `Show all ${count} ${noun}`}
        </button>
      )}
      {notes && (
        <ul className="bk-cabinet-notes">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </figure>
  );
}
