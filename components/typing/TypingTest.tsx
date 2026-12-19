"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { RotateCcw, Share } from "lucide-react";
import { notify } from "@/components/feedback/notify";
import { playSound } from "@/components/feedback/sound";
import { trackEvent } from "@/lib/analytics";
import {
  DURATIONS,
  MAX_EXTRA,
  correctCharacters,
  scoreOf,
  wordsPerMinute,
  type Duration,
  type TypingRun,
} from "@/lib/typing-shared";
import { TYPING_RESULT_EVENT, VIPIN_BEST_WPM, tierOf, type ResultTier, type TypingResultDetail } from "./best";
import { Board } from "./Board";
import { copyText, shareText } from "./share";
import { WORDS } from "./words";
import "./typing.css";

// More words are added before these run out, so nobody reaches the end.
const WORD_COUNT = 120;
const REFILL_WHEN_LEFT = 40;
const GHOST_CHARS_PER_SECOND = (VIPIN_BEST_WPM * 5) / 60;

const DURATION_KEY = "typing:duration";
const bestKey = (duration: Duration) => `typing:best:${duration}`;

type Phase = "idle" | "running" | "done";

interface Result {
  wpm: number;
  accuracy: number;
  duration: Duration;
  best: number;
  newBest: boolean;
  // What the board is sent if the visitor puts this score on it. The server scores it again.
  run: TypingRun;
}

function pickWords(after?: string) {
  const picked: string[] = [];
  let last = after;
  while (picked.length < WORD_COUNT) {
    const word = WORDS[Math.floor(Math.random() * WORDS.length)];
    if (word === last) continue;
    picked.push(word);
    last = word;
  }
  return picked;
}

function readNumber(key: string) {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

const Word = memo(function Word({
  word,
  typed,
  active,
}: {
  word: string;
  // What was typed for this word: null while it is still ahead.
  typed: string | null;
  active: boolean;
}) {
  const letters = typed ?? "";
  const extra = letters.length > word.length ? letters.slice(word.length) : "";
  const wrong = typed !== null && !active && letters !== word;

  const cells: React.ReactNode[] = [];
  const total = word.length + extra.length;
  for (let index = 0; index <= total; index++) {
    if (active && index === letters.length) cells.push(<span key="caret" className="tt-caret" aria-hidden="true" />);
    if (index === total) break;
    if (index < word.length) {
      const state = index >= letters.length ? "rest" : letters[index] === word[index] ? "ok" : "bad";
      cells.push(
        <span key={index} className="tt-letter" data-state={state}>
          {word[index]}
        </span>
      );
    } else {
      cells.push(
        <span key={index} className="tt-letter" data-state="extra">
          {extra[index - word.length]}
        </span>
      );
    }
  }

  return (
    <span className="tt-word" data-wrong={wrong || undefined}>
      {cells}
    </span>
  );
});

const VERDICTS: Record<ResultTier, string> = {
  beat: "You beat me. I’m fine. Really.",
  tie: "A tie. Awkward.",
  close: "So close. Go again.",
  near: "Not bad at all. Again?",
  far: "Warm up your fingers. Again?",
};

// A 15 or 30 second typing test against Vipin's best speed. The whole card is drawn here, on a
// field of its own colour, so it looks the same in the light and the dark theme. `startWith` picks
// the length to begin with (a shared result's page uses the length that was shared); otherwise it is
// the visitor's last choice.
export function TypingTest({ titleId, startWith }: { titleId: string; startWith?: Duration }) {
  const [duration, setDuration] = useState<Duration>(startWith ?? 30);
  const [words, setWords] = useState<string[] | null>(null);
  const [typed, setTyped] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [focused, setFocused] = useState(false);
  const [offset, setOffset] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  // The card keeps the height it had while typing, so the result doesn't move the page under it.
  const [held, setHeld] = useState(0);

  // The newest values, for the timer and for finishing, which run outside a render.
  const live = useRef({ words: [] as string[], typed: [] as string[], current: "", keys: 0, right: 0, start: 0 });
  const inputRef = useRef<HTMLInputElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const durationRef = useRef(duration);
  durationRef.current = duration;

  const reset = useCallback((next: Duration) => {
    clearInterval(timer.current);
    const fresh = pickWords();
    live.current = { words: fresh, typed: [], current: "", keys: 0, right: 0, start: 0 };
    setWords(fresh);
    setTyped([]);
    setCurrent("");
    setElapsed(0);
    setResult(null);
    setPhase("idle");
    setOffset(0);
    setDuration(next);
  }, []);

  useEffect(() => {
    let saved: Duration = 30;
    try {
      if (localStorage.getItem(DURATION_KEY) === "15") saved = 15;
    } catch {}
    reset(startWith ?? saved);
    return () => clearInterval(timer.current);
  }, [reset, startWith]);

  const finish = useCallback(() => {
    clearInterval(timer.current);
    const { words: list, typed: done, current: partial, keys, right } = live.current;
    const length = durationRef.current;
    const run: TypingRun = { seconds: length, words: list.slice(0, done.length + 1), typed: done, current: partial };
    const wpm = scoreOf(run.words, run.typed, run.current, length);
    const accuracy = keys ? Math.round((right / keys) * 100) : 100;
    let before = 0;
    try {
      before = readNumber(bestKey(length));
      if (wpm > before) localStorage.setItem(bestKey(length), String(wpm));
    } catch {}
    setElapsed(length * 1000);
    setHeld(mainRef.current?.offsetHeight ?? 0);
    setResult({ wpm, accuracy, duration: length, best: Math.max(before, wpm), newBest: before > 0 && wpm > before, run });
    setPhase("done");
    playSound(before > 0 && wpm > before ? "record" : "complete");
    trackEvent("typing_test_done", { seconds: length, wpm, accuracy, beat: wpm > VIPIN_BEST_WPM });
    window.dispatchEvent(new CustomEvent<TypingResultDetail>(TYPING_RESULT_EVENT, { detail: { wpm } }));
  }, []);

  const start = useCallback(() => {
    live.current.start = performance.now();
    setPhase("running");
    timer.current = setInterval(() => {
      const passed = performance.now() - live.current.start;
      if (passed >= durationRef.current * 1000) finish();
      else setElapsed(passed);
    }, 100);
  }, [finish]);

  // The result replaces the words, so it takes the keyboard. It is the result and not its button:
  // someone still typing when the clock stops would press the button with their next space.
  useEffect(() => {
    if (phase === "done") resultRef.current?.focus({ preventScroll: true });
  }, [phase]);

  // Keep the word being typed on the second of three lines.
  const follow = useCallback(() => {
    const flow = flowRef.current;
    const element = flow?.children[live.current.typed.length] as HTMLElement | undefined;
    if (!flow || !element) return;
    const line = parseFloat(getComputedStyle(flow).lineHeight) || element.offsetHeight;
    setOffset(Math.max(0, element.offsetTop - line));
  }, []);

  useLayoutEffect(follow, [follow, typed.length, words, phase]);

  useEffect(() => {
    window.addEventListener("resize", follow);
    return () => window.removeEventListener("resize", follow);
  }, [follow]);

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const state = live.current;
    if (phase === "done" || !words) return;
    const value = event.target.value;
    const target = state.words[state.typed.length];
    if (!target) return;
    const before = state.current;

    const space = value.indexOf(" ");
    const entry = space === -1 ? value : value.slice(0, space);
    if (space === 0 && before === "") return;
    if (entry.length > target.length + MAX_EXTRA) return;

    if (state.start === 0 && value !== "") start();

    // Count what was added: each new letter is right or wrong against the word, and so is the space.
    // A wrong letter sounds duller than a right one.
    if (entry.length > before.length && entry.startsWith(before)) {
      let missed = false;
      for (let index = before.length; index < entry.length; index++) {
        state.keys++;
        if (entry[index] === target[index]) state.right++;
        else missed = true;
      }
      if (space === -1) playSound(missed ? "key-miss" : "key");
    } else if (entry.length < before.length && space === -1) {
      playSound("key-back");
    }

    if (space !== -1) {
      if (entry === "") return;
      playSound("key-space");
      state.keys++;
      if (entry === target) state.right++;
      state.typed = [...state.typed, entry];
      state.current = "";
      if (state.words.length - state.typed.length < REFILL_WHEN_LEFT) {
        state.words = [...state.words, ...pickWords(state.words[state.words.length - 1])];
        setWords(state.words);
      }
      setTyped(state.typed);
      setCurrent("");
      return;
    }

    state.current = entry;
    setCurrent(entry);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      reset(duration);
    }
  };

  const choose = (next: Duration) => {
    try {
      localStorage.setItem(DURATION_KEY, String(next));
    } catch {}
    reset(next);
    // After a result the words are back on screen only once this has rendered.
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };

  const again = () => {
    reset(duration);
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };

  const seconds = elapsed / 1000;
  const remaining = Math.max(0, Math.ceil(duration - seconds));
  const characters = correctCharacters(words ?? [], typed, current);
  const liveWpm = phase === "running" && seconds >= 1.5 ? Math.round(wordsPerMinute(characters, seconds)) : 0;
  const beat = phase === "done" && result !== null && result.wpm > VIPIN_BEST_WPM;

  // Both runners on one scale: Vipin's pace ends four fifths of the way along it.
  const track = GHOST_CHARS_PER_SECOND * duration * 1.25;
  const ghost = Math.min(1, (GHOST_CHARS_PER_SECOND * seconds) / track);
  const mine = Math.min(1, characters / track);

  return (
    <div className="tt" data-phase={phase} data-beat={beat || undefined}>
      <div className="tt-side">
        <h2 id={titleId} className="tt-title">
          Can you out-type me?
        </h2>
        <p className="tt-best">
          <span className="tt-best-number">{VIPIN_BEST_WPM}</span>
          <span className="tt-best-text">words a minute is my best. Pick 15 or 30 seconds and try to beat it.</span>
        </p>
      </div>

      <div ref={mainRef} className="tt-main" style={phase === "done" && held ? { minHeight: held } : undefined}>
        <div className="tt-bar">
          <div className="tt-modes" role="group" aria-label="Test length">
            {DURATIONS.map((length) => (
              <button
                key={length}
                type="button"
                className="tt-mode"
                aria-pressed={duration === length}
                onClick={() => choose(length)}
              >
                {length} seconds
              </button>
            ))}
          </div>
          {phase !== "done" && (
            <div className="tt-stats" aria-hidden="true">
              <p className="tt-stat">
                <span className="tt-number">{phase === "idle" ? duration : remaining}</span>
                <span>seconds</span>
              </p>
              <p className="tt-stat">
                <span className="tt-number">{liveWpm}</span>
                <span>WPM</span>
              </p>
            </div>
          )}
        </div>

        {phase !== "done" ? (
          <>
            <div className="tt-stage" data-focused={focused || undefined}>
              <div className="tt-words" data-ready={words ? true : undefined}>
                <div ref={flowRef} className="tt-flow" style={{ transform: `translateY(${-offset}px)` }}>
                  {words?.map((word, index) => (
                    <Word
                      key={index}
                      word={word}
                      typed={index < typed.length ? typed[index] : index === typed.length ? current : null}
                      active={index === typed.length}
                    />
                  ))}
                </div>
              </div>
              <input
                ref={inputRef}
                className="tt-input"
                type="text"
                value={current}
                onChange={onChange}
                onKeyDown={onKeyDown}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onPaste={(event) => event.preventDefault()}
                onDrop={(event) => event.preventDefault()}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="next"
                aria-label="Type the words shown. The clock starts on your first letter, and Escape starts over."
              />
              {!focused && (
                <p className="tt-hint" aria-hidden="true">
                  <span>{phase === "running" ? "Click here to carry on" : "Click here and start typing"}</span>
                </p>
              )}
            </div>

            <div className="tt-race" aria-hidden="true">
              <p className="tt-lane" style={{ "--tt-run": ghost } as React.CSSProperties}>
                <span>Vipin</span>
                <span className="tt-lane-track">
                  <span className="tt-lane-fill tt-lane-vipin" />
                </span>
              </p>
              <p className="tt-lane" style={{ "--tt-run": mine } as React.CSSProperties}>
                <span>You</span>
                <span className="tt-lane-track">
                  <span className="tt-lane-fill tt-lane-you" />
                </span>
              </p>
            </div>

            <div className="tt-foot">
              <button type="button" className="tt-restart" onClick={again}>
                <RotateCcw aria-hidden="true" />
                New words
              </button>
              <span className="tt-keys">or press Esc</span>
            </div>
          </>
        ) : (
          result && <Results result={result} rootRef={resultRef} onAgain={again} />
        )}
      </div>

      <Board duration={duration} result={phase === "done" ? result : null} />
    </div>
  );
}

function Results({
  result,
  rootRef,
  onAgain,
}: {
  result: Result;
  rootRef: React.RefObject<HTMLDivElement | null>;
  onAgain: () => void;
}) {
  const scale = Math.max(VIPIN_BEST_WPM, result.wpm) * 1.08;
  const summary =
    result.wpm > VIPIN_BEST_WPM
      ? `You typed ${result.wpm} words a minute and beat Vipin’s ${VIPIN_BEST_WPM}.`
      : result.wpm === VIPIN_BEST_WPM
        ? `You typed ${result.wpm} words a minute, a tie with Vipin.`
        : `You typed ${result.wpm} words a minute, ${VIPIN_BEST_WPM - result.wpm} short of Vipin’s ${VIPIN_BEST_WPM}.`;

  // Copies a line about the result and a link to its own page, whose preview is a picture of it.
  const share = async () => {
    const text = shareText(result.duration, result.wpm);
    trackEvent("typing_result_shared", { seconds: result.duration, wpm: result.wpm, beat: result.wpm > VIPIN_BEST_WPM });
    if (await copyText(text)) notify("Copied", "Your result and its link, ready to paste.", "copy");
    else notify("Couldn’t copy it, so here it is", text, "error");
  };

  return (
    <div
      ref={rootRef}
      className="tt-result"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Enter" && event.target === event.currentTarget) onAgain();
      }}
    >
      <p className="sr-only" role="status" aria-live="polite">
        {summary} Accuracy {result.accuracy} percent.
      </p>

      <div className="tt-result-main" aria-hidden="true">
        <p className="tt-big">
          <span className="tt-big-number">{result.wpm}</span>
          <span>words a minute in {result.duration} seconds</span>
        </p>
        <dl className="tt-facts">
          <div>
            <dt>Accuracy</dt>
            <dd>{result.accuracy}%</dd>
          </div>
          <div>
            <dt>Your best here</dt>
            <dd>{result.best}</dd>
          </div>
        </dl>
      </div>

      <div className="tt-race" aria-hidden="true">
        <p className="tt-lane" style={{ "--tt-run": VIPIN_BEST_WPM / scale } as React.CSSProperties}>
          <span>Vipin</span>
          <span className="tt-lane-track">
            <span className="tt-lane-fill tt-lane-vipin" />
          </span>
          <span className="tt-value">{VIPIN_BEST_WPM}</span>
        </p>
        <p className="tt-lane" style={{ "--tt-run": result.wpm / scale } as React.CSSProperties}>
          <span>You</span>
          <span className="tt-lane-track">
            <span className="tt-lane-fill tt-lane-you" />
          </span>
          <span className="tt-value">{result.wpm}</span>
        </p>
      </div>

      <div className="tt-result-foot">
        <button type="button" className="tt-again" onClick={onAgain} data-press>
          <RotateCcw aria-hidden="true" />
          Try again
        </button>
        <span className="tt-keys">or press Enter</span>
        <button type="button" className="tt-share" onClick={share} data-press>
          <Share aria-hidden="true" />
          Share
        </button>
        <p className="tt-verdict" aria-hidden="true">
          {VERDICTS[tierOf(result.wpm)]}
          {result.newBest && <span> A new best for you.</span>}
        </p>
      </div>
    </div>
  );
}
