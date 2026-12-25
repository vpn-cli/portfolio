import { Stamp, Tape, refusal } from "../bits";
import type { FailuresBlock, TradeoffsBlock } from "../types";

// When something breaks: one row for each failure, with its sign, what breaks and what the system does then.
// On a narrow page each row is a card.
export function FailureCards({ rows, doesWord = "What the app does" }: Pick<FailuresBlock, "rows" | "doesWord">) {
  return (
    <table className="sy-ledger cs-rise" data-watch role="table">
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader">
            <span className="sr-only">Sign</span>
          </th>
          <th scope="col" role="columnheader">
            What breaks
          </th>
          <th scope="col" role="columnheader">
            {doesWord}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((row) => (
          <tr key={row.mark} role="row">
            <td className="sy-ledger-mark" role="cell">
              {row.stamp ? <Stamp name={row.mark} kind={refusal(row.mark)} /> : <Tape>{row.mark}</Tape>}
            </td>
            <th scope="row" role="rowheader">
              {row.what}
            </th>
            <td role="cell">{row.does}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const CHOICE_WORD = {
  available: "stays available",
  consistent: "stays right",
  neither: "does not guess",
  "one source": "one source of truth",
} as const;

// The trade-offs: what each store may be wrong about. One row for each kind of data, with what happens when its
// store is gone, and the choice in words.
export function TradeOffs({ rows }: Pick<TradeoffsBlock, "rows">) {
  return (
    <table className="sy-cap cs-rise" data-watch role="table">
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader">
            The data
          </th>
          <th scope="col" role="columnheader">
            When its store is gone
          </th>
          <th scope="col" role="columnheader">
            The choice
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((row) => (
          <tr key={row.data} data-choice={row.choice} role="row">
            <th scope="row" role="rowheader">
              <span className="sy-cap-data">{row.data}</span>
              <span className="sy-cap-store">in {row.store}</span>
            </th>
            <td data-label="When its store is gone" role="cell">
              {row.gone}
            </td>
            <td data-label="The choice" role="cell">
              <span className="sy-cap-choice">{CHOICE_WORD[row.choice]}</span>
              <span className="sy-cap-why">{row.why}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
