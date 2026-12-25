import { box, seeded } from "../board/rough";
import type { LiveProps } from "../types";

// What stands in a frame until the project's own drawing is there: an empty sheet with one line on it.
// It also shows the least a drawing does: an <svg className="bd-svg"> with a title, drawn with the board's pen.
export function Placeholder({ still }: LiveProps) {
  return (
    <svg className="bd-svg" viewBox="0 0 640 200" role="img" aria-label="An empty sheet: the drawing comes here.">
      <path d={box(seeded("live placeholder"), 12, 12, 616, 176, 14)} className="bl n" />
      <text x="320" y="108" textAnchor="middle" className="wo">
        {still ? "the drawing comes here (still)" : "the drawing comes here"}
      </text>
    </svg>
  );
}
