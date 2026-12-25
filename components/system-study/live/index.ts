// The live drawings: one for each project, by name. A page puts one on with a block of the kind "live"
// (`live: "appforge"`), and blocks/LiveFrame.tsx gives it its frame.
//
// A drawing is a component with the props of LiveProps (types.ts):
//   still: true with reduced motion, and until the page's code runs. Draw the end state at once and move nothing.
//   say:   writes the result line under the drawing ("3 of 5 tokens arrived, then the stream was cut").
// Draw with the board's pen (board/rough.ts) inside <svg className="bd-svg">: the pens and the writing of
// board/board.css work there. Animate only transform, opacity and stroke-dashoffset. A button is a <button>.

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { LiveProps } from "../types";

export const LIVE: Record<string, ComponentType<LiveProps>> = {
  appforge: dynamic(() => import("./appforge")),
  sockets: dynamic(() => import("./sockets")),
  "stream-mart": dynamic(() => import("./stream-mart")),
  woodnote: dynamic(() => import("./woodnote")),
};
