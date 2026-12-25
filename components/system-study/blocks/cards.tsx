import type { CSSProperties } from "react";
import { CodeHighlight } from "@/components/case-study/CodeHighlight";
import { Commit } from "../bits";
import { Num } from "./pen";
import type { CodeExcerpt, GoalsBlock, NextBlock, NumbersBlock, OutcomesBlock, ProofBlock, WordsBlock } from "../types";

// The blocks that are plain cards of the casebook: words, goals, numbers, before and after, what is next, the proof, code.

/** Paragraphs, or cards with a title. Two cards stand side by side. A paragraph may have a list and a commit too. */
export function WordCards({ items }: Pick<WordsBlock, "items">) {
  const cards = items.map((item, at) => {
    const more = (
      <>
        {item.list && (
          <ul className="cs-list">
            {item.list.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        {item.commit && <Commit commit={item.commit} />}
      </>
    );
    if (item.title)
      return (
        <div key={at} className="cs-tile sy-words cs-rise" data-watch>
          <h3 className="cs-h3">{item.title}</h3>
          <p className="cs-text">{item.text}</p>
          {more}
        </div>
      );
    // Without a title there is no card: the words stand on the page, and what belongs to them stays under them.
    if (item.list || item.commit)
      return (
        <div key={at} className="sy-words">
          <p className="cs-text">{item.text}</p>
          {more}
        </div>
      );
    return (
      <p key={at} className="cs-text">
        {item.text}
      </p>
    );
  });
  return items.length > 1 ? <div className="sy-pair">{cards}</div> : <>{cards}</>;
}

/** The rules the system was built to. */
export function Goals({ goals, word = "rule" }: Pick<GoalsBlock, "goals" | "word">) {
  return (
    <ul className="cs-goals">
      {goals.map((goal, at) => (
        <li key={goal.title} className="cs-tile cs-goal cs-rise" data-watch style={{ "--i": at } as CSSProperties}>
          <span className="cs-hand">
            {word} {at + 1}
          </span>
          <h3 className="cs-h3">{goal.title}</h3>
          <p className="cs-goal-target">
            <span className="cs-marker">{goal.target}</span>
          </p>
          <p className="cs-text">{goal.detail}</p>
        </li>
      ))}
    </ul>
  );
}

/** Numbers, each with how it was measured. */
export function Numbers({ numbers }: Pick<NumbersBlock, "numbers">) {
  return (
    <ul className="sy-numbers">
      {numbers.map((number, at) => (
        <li key={number.label} className="cs-tile sy-number cs-rise" data-watch style={{ "--i": at } as CSSProperties}>
          <span className="sy-number-value">{number.value}</span>
          <span className="sy-number-label">{number.label}</span>
          <p className="cs-small">{number.how}</p>
        </li>
      ))}
    </ul>
  );
}

/** Before and after, each with its source. */
export function Outcomes({ outcomes }: Pick<OutcomesBlock, "outcomes">) {
  return (
    <ul className="cs-outcomes">
      {outcomes.map((outcome, at) => (
        <li key={outcome.title} className="cs-tile cs-outcome cs-rise" data-watch style={{ "--i": at } as CSSProperties}>
          <h3 className="cs-h3">{outcome.title}</h3>
          <div className="cs-was">
            <span className="cs-hand">{outcome.first.label}</span>
            <p className="cs-text">{outcome.first.text}</p>
          </div>
          <div className="cs-now">
            <span className="cs-hand">{outcome.then.label}</span>
            <p className="cs-now-text">{outcome.then.text}</p>
          </div>
          <p className="cs-small cs-outcome-source">{outcome.source}</p>
        </li>
      ))}
    </ul>
  );
}

/** What I would change next, in the order I would do it. */
export function Next({ title, text, items }: Pick<NextBlock, "title" | "text" | "items">) {
  return (
    <div className="cs-tile sy-next cs-rise" data-watch>
      <div className="ds-part-words">
        <h3 className="cs-h3">{title}</h3>
        {text && <p className="cs-text">{text}</p>}
      </div>
      <ol className="sy-next-list" role="list">
        {items.map((item, at) => (
          <li key={item}>
            <Num n={at + 1} />
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The tests, or other files, that stand behind the page. */
export function Proof({ title, text, files }: Pick<ProofBlock, "title" | "text" | "files">) {
  return (
    <div className="cs-tile sy-proof cs-rise" data-watch>
      <div className="ds-part-words">
        <h3 className="cs-h3">{title}</h3>
        <p className="cs-text">{text}</p>
      </div>
      <ul className="sy-tests">
        {files.map((file) => (
          <li key={file.path}>
            <a href={file.href} target="_blank" rel="noopener noreferrer">
              {file.path.split("/").pop()}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Lines out of one file, with the file's name and a link to it at the commit. */
export function Code({ code }: { code: CodeExcerpt }) {
  return (
    <div className="cs-rise" data-watch>
      <CodeHighlight filename={code.filename} language={code.language} code={code.code} explanation={code.note} contextUrl={code.href} />
    </div>
  );
}
