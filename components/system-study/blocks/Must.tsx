import type { MustBlock } from "../types";
import type { IconName } from "../board/icons";
import { Ico, Underline } from "./pen";

// What the system must do, what it must be, and what it leaves out: three short lists on one sheet of the whiteboard.
// The mark in front of a line is drawn, and the heading of its list says what the mark means.
export function Must({ does, is, not }: Pick<MustBlock, "does" | "is" | "not">) {
  const lists: { word: string; items: string[]; icon: IconName; pen: "g" | "b" | "r" }[] = [
    { word: "It must", items: does, icon: "check", pen: "g" },
    { word: "It must be", items: is, icon: "shield", pen: "b" },
    { word: "It leaves out", items: not, icon: "cross", pen: "r" },
  ];
  return (
    <div className="bk bk-sheet bk-must cs-rise" data-watch>
      {lists.map((list) => (
        <section key={list.word} className="bk-must-list" data-pen={list.pen} aria-label={list.word}>
          <h3 className="bk-must-word">
            {list.word}
            <Underline seed={list.word} />
          </h3>
          <ul>
            {list.items.map((item) => (
              <li key={item}>
                <Ico name={list.icon} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
