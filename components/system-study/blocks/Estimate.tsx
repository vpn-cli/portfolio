import type { EstimateBlock } from "../types";
import { Underline } from "./pen";

// A small sum in handwriting. It is a calculation and not a measurement, and the sheet says so in its corner.
export function Estimate({ given, sums, so, note, honest }: Pick<EstimateBlock, "given" | "sums" | "so" | "note" | "honest">) {
  return (
    <figure className="bk bk-sheet bk-sum cs-rise" data-watch>
      {honest && <p className="bk-sum-honest">{honest}</p>}
      <ul className="bk-sum-given">
        {given.map((each) => (
          <li key={each}>{each}</li>
        ))}
      </ul>
      <ol className="bk-sums">
        {sums.map((each) => (
          <li key={each.sum}>
            {/* Two pieces that never break inside: the sum, and the sign with the result. A narrow page breaks only between them. */}
            <span className="bk-sum-line">
              <span className="bk-sum-ask">{each.sum}</span>{" "}
              <span className="bk-sum-ans">
                {each.sign ?? "="}{" "}
                <b className="bk-sum-is">
                  {each.is}
                  <Underline seed={each.sum} twice />
                </b>
              </span>
            </span>
            <span className="bk-sum-what">{each.what}</span>
          </li>
        ))}
      </ol>
      {so && <p className="bk-sum-so">{so}</p>}
      {note && <p className="bk-sum-note">{note}</p>}
    </figure>
  );
}
