import type { CSSProperties } from "react";
import { Tape } from "../bits";
import type { SequenceBlock } from "../types";

// Messages between lanes, in the order they are sent. On a wide page each message is an arrow from its lane to the
// other. On a narrow one the same list is a path from top to bottom, and each step says who speaks to whom.
// With from === to a step is a note in that lane.
export function Sequence({ lanes, steps }: Pick<SequenceBlock, "lanes" | "steps">) {
  const count = lanes.length;
  return (
    <figure className="cs-tile sy-seq cs-rise" data-watch style={{ "--lanes": count } as CSSProperties}>
      <div className="sy-seq-lanes" aria-hidden="true">
        {lanes.map((lane) => (
          <Tape key={lane}>{lane}</Tape>
        ))}
      </div>
      <ol className="sy-seq-steps">
        {steps.map((step, at) => {
          const self = step.from === step.to;
          const low = Math.min(step.from, step.to);
          return (
            <li
              key={at}
              className="sy-seq-step"
              data-self={self}
              data-dir={step.to > step.from ? "right" : "left"}
              style={
                {
                  "--i": at,
                  "--left": ((low * 2 + 1) / (count * 2)).toFixed(4),
                  "--span": (Math.abs(step.to - step.from) / count).toFixed(4),
                  "--lane": ((step.from * 2 + 1) / (count * 2)).toFixed(4),
                } as CSSProperties
              }
            >
              <span className="sy-seq-n" aria-hidden="true">
                {at + 1}
              </span>
              <span className="sy-seq-who">
                {lanes[step.from]}
                {!self && (
                  <>
                    {" "}
                    <span aria-hidden="true">→</span>
                    <span className="sr-only">to</span> {lanes[step.to]}
                  </>
                )}
              </span>
              <span className="sy-seq-text">{step.text}</span>
              {!self && <span className="sy-seq-arrow" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
