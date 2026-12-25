import { Fragment } from "react";
import { HandArrow } from "@/components/case-study/CaseStudyBits";
import type { TablesBlock } from "../types";
import { Ico, Logo } from "./pen";

// Tables as cards in the board's hand: one row for each column, with its type and its rule. The columns of the
// unique key are marked with a marker, and a handwritten line says what that key is for. No line is drawn between
// the cards: `apart` says in a few words that they are not connected.
export function TableCards({ tables, apart }: Pick<TablesBlock, "tables" | "apart">) {
  return (
    <div className="bk bk-tables cs-rise" data-watch data-n={tables.length}>
      {tables.map((card, at) => (
        <Fragment key={card.name}>
          <figure className="bk-card bk-table">
            <figcaption className="bk-table-head">
              {card.logo && <Logo name={card.logo} />}
              <code className="bk-table-name">{card.name}</code>
              <span className="bk-table-what">{card.what}</span>
            </figcaption>
            <table role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">
                    column
                  </th>
                  <th scope="col" role="columnheader">
                    type
                  </th>
                  <th scope="col" role="columnheader">
                    rule
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {card.columns.map((column) => (
                  <tr key={column.name} role="row" data-key={column.key}>
                    <th scope="row" role="rowheader">
                      {/* Two columns with one rule stand in one row. Their names may break at the comma. */}
                      {column.name.split(", ").map((name, n) => (
                        <Fragment key={name}>
                          {n > 0 && ", "}
                          <code>{name}</code>
                        </Fragment>
                      ))}
                      {column.key === "primary" && <Ico name="key" />}
                      {column.key && <span className="sr-only">{column.key === "primary" ? " (the primary key)" : " (part of the unique key)"}</span>}
                    </th>
                    <td role="cell" className="bk-table-type">
                      {column.type}
                    </td>
                    <td role="cell" className="bk-table-rule">
                      {column.rule}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {card.unique && (
              <p className="bk-table-unique">
                <HandArrow className="bk-table-arrow" />
                <span>{card.unique}</span>
              </p>
            )}
            {card.rules && (
              <ul className="bk-table-rules">
                {card.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            )}
          </figure>
          {apart && at === 0 && tables.length > 1 && <p className="bk-apart">{apart}</p>}
        </Fragment>
      ))}
    </div>
  );
}
