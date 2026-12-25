"use client";

import { Chapter } from "@/components/case-study/CaseStudyBits";
import { Sources } from "../bits";
import { SystemMap } from "../SystemMap";
import type { BoardData } from "../board/types";
import type { Block, Star } from "../types";
import { Code, Goals, Next, Numbers, Outcomes, Proof, WordCards } from "./cards";
import { Drawers } from "./Drawers";
import { Estimate } from "./Estimate";
import { FailureCards, TradeOffs } from "./ledgers";
import { LiveFrame } from "./LiveFrame";
import { Must } from "./Must";
import { Routes } from "./Routes";
import { Sequence } from "./Sequence";
import { TableCards } from "./TableCards";

const STAR_WORD: Record<Star, string> = { S: "Situation", T: "Task", A: "Action", R: "Result" };

/** The anchor of a chapter that a block opens with `star`: where the section bar scrolls to. */
export const starId = (half: string, star: Star) => `${half}-${star.toLowerCase()}`;

/** The stops of the section bar in one list of blocks: one for each block that opens a chapter. */
export const starStops = (half: string, blocks: Block[]) =>
  blocks.filter((block) => block.star).map((block) => ({ id: starId(half, block.star!), word: block.starWord ?? STAR_WORD[block.star!] }));

function Body({ block, board }: { block: Block; board: BoardData }) {
  switch (block.kind) {
    case "words":
      return <WordCards items={block.items} />;
    case "must":
      return <Must does={block.does} is={block.is} not={block.not} />;
    case "estimate":
      return <Estimate given={block.given} sums={block.sums} so={block.so} note={block.note} honest={block.honest} />;
    case "board":
      return <SystemMap map={block.board ?? board} />;
    case "goals":
      return <Goals goals={block.goals} word={block.word} />;
    case "sequence":
      return <Sequence lanes={block.lanes} steps={block.steps} />;
    case "tables":
      return <TableCards tables={block.tables} apart={block.apart} />;
    case "drawers":
      return <Drawers groups={block.groups} logo={block.logo} labelWord={block.labelWord} notes={block.notes} noun={block.noun} />;
    case "routes":
      return <Routes marks={block.marks} routes={block.routes} no={block.no} noun={block.noun} />;
    case "code":
      return <Code code={block.code} />;
    case "failures":
      return <FailureCards rows={block.rows} doesWord={block.doesWord} />;
    case "tradeoffs":
      return <TradeOffs rows={block.rows} />;
    case "numbers":
      return <Numbers numbers={block.numbers} />;
    case "outcomes":
      return <Outcomes outcomes={block.outcomes} />;
    case "next":
      return <Next title={block.title} text={block.text} items={block.items} />;
    case "proof":
      return <Proof title={block.title} text={block.text} files={block.files} />;
    case "live":
      return <LiveFrame block={block} />;
  }
}

/** One block: its words, its body, its honest line and its sources. */
export function BlockSection({ block, board, className = "cs-block" }: { block: Block; board: BoardData; className?: string }) {
  return (
    <section id={block.id} aria-label={block.heading ?? block.hand ?? block.kind} className={className}>
      {(block.hand || block.heading || block.say) && (
        <div className="cs-intro">
          {block.hand && <p className="cs-hand">{block.hand}</p>}
          {block.heading && <h2 className="cs-h2">{block.heading}</h2>}
          {block.say && <p className="cs-say">{block.say}</p>}
        </div>
      )}
      <Body block={block} board={board} />
      {/* The estimate writes its honest line on its own sheet. */}
      {block.honest && block.kind !== "estimate" && <p className="cs-text sy-honest">{block.honest}</p>}
      {block.sources && block.sources.length > 0 && <Sources files={block.sources} />}
    </section>
  );
}

interface Row {
  star?: Star;
  word?: string;
  wide?: Block;
  blocks: Block[];
}

// A list of blocks, as rows of the page. A block with `star` opens a chapter with its big letter. The whiteboard takes
// the whole width of the page, so it stands in a row of its own, and the blocks after it go on beside the letters' column.
export function Blocks({ blocks, board, half }: { blocks: Block[]; board: BoardData; half: string }) {
  const rows: Row[] = [];
  for (const block of blocks) {
    const last = rows[rows.length - 1];
    if (block.kind === "board") rows.push({ wide: block, blocks: [] });
    else if (block.star || !last || last.wide) rows.push({ star: block.star, word: block.starWord, blocks: [block] });
    else last.blocks.push(block);
  }

  return (
    <>
      {rows.map((row, at) =>
        row.wide ? (
          <BlockSection key={at} block={row.wide} board={board} className={`cs-block sy-board-row${at === 0 ? " sy-board-first" : ""}`} />
        ) : row.star ? (
          <Chapter key={at} letter={row.star} word={row.word ?? STAR_WORD[row.star]}>
            <div id={starId(half, row.star)} className="cs-block cs-block-wide">
              {row.blocks.map((block, n) => (
                <BlockSection key={n} block={block} board={board} />
              ))}
            </div>
          </Chapter>
        ) : (
          <div key={at} className="cs-chapter sy-chapter-on">
            <div aria-hidden="true" />
            <div className="cs-body">
              {row.blocks.map((block, n) => (
                <BlockSection key={n} block={block} board={board} />
              ))}
            </div>
          </div>
        )
      )}
    </>
  );
}
