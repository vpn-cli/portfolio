"use client";

import { useEffect, useState } from "react";
import { LIVE } from "../live";
import type { LiveBlock } from "../types";
import { useStill } from "../useReady";

// The frame of a live drawing: its title, one line that says what to press, the drawing itself, the result line
// and the file the behaviour was read from. Every live drawing of every project stands in this frame.
//
// With reduced motion, and until the page's code runs, the drawing gets `still`: it shows its end state at once
// and animates nothing. The hint then says so, and the result line keeps the block's own sentence.
export function LiveFrame({ block }: { block: LiveBlock }) {
  const still = useStill();
  const [result, setResult] = useState(block.result);
  const Drawing = LIVE[block.live];

  // Standing still, the result is the one the block names.
  useEffect(() => {
    if (still) setResult(block.result);
  }, [still, block.result]);

  return (
    <figure className="bk bk-sheet bk-live cs-rise" data-watch data-still={still}>
      <figcaption className="bk-live-head">
        <h3 className="bk-live-title">{block.title}</h3>
        <p className="bk-live-hint">{still ? "Shown finished: nothing moves here." : block.hint}</p>
      </figcaption>
      <div className="bk-live-stage">{Drawing ? <Drawing still={still} say={setResult} /> : <p className="bk-live-none">There is no drawing with the name “{block.live}” in live/index.ts.</p>}</div>
      <p className="bk-live-result" role="status">
        {result}
      </p>
      <p className="bk-live-source">
        <span>Read in</span>{" "}
        <a href={block.source.href} target="_blank" rel="noopener noreferrer">
          {block.source.path.replace(/^src\//, "")}
        </a>
      </p>
    </figure>
  );
}
