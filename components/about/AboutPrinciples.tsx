"use client";

import { useState, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { TransitionLink } from "@/components/motion/RouteTransition";

type PrincipleId = "memory" | "log" | "safety";

const PRINCIPLE_TABS: { id: PrincipleId; label: string }[] = [
  { id: "memory", label: "Memory first" },
  { id: "log", label: "Events through a log" },
  { id: "safety", label: "Check model output" },
];

interface SegmentedControlProps<T extends string | number> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="about-seg">
      {options.map((opt) => (
        <button
          key={String(opt.value)}
          type="button"
          role="radio"
          aria-checked={value === opt.value}
          onClick={() => onChange(opt.value)}
          className="about-seg-btn"
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

// The outbox steps as StreamMart's payment-service runs them (see the case study).
const OUTBOX_STEPS = [
  {
    label: "Commit",
    title: "Payment and outbox row commit together",
    desc: "The payment and its event are written to outbox_events in one Postgres transaction, with published set to false. Either both land or neither does.",
  },
  {
    label: "Claim",
    title: "A relay claims unpublished rows",
    desc: "The relay selects unpublished rows with FOR UPDATE SKIP LOCKED, so several relays can run at once without publishing the same row twice.",
  },
  {
    label: "Publish",
    title: "Rows go to Kafka in batches",
    desc: "Claimed rows are grouped by topic, such as payment-successful, sent to Kafka in batches and marked published.",
  },
  {
    label: "Consume",
    title: "Consumers take a batch at a time",
    desc: "Order, email and analytics consumers use eachBatch with one transaction per batch, and skip any event already recorded in processed_events.",
  },
];

const panelTitle =
  "text-[clamp(1.625rem,2.6vw,2.375rem)] font-normal leading-[1.08] tracking-[-0.035em] text-[var(--text-primary)]";
const panelBody = "text-[18px] leading-[1.6] text-[var(--text-primary)]";

export function AboutPrinciples() {
  const [activeTab, setActiveTab] = useState<PrincipleId>("memory");
  const [p1Mode, setP1Mode] = useState<"memory" | "redis">("memory");
  const [p2Step, setP2Step] = useState<number>(0);
  const [p3Mode, setP3Mode] = useState<"ast" | "raw">("ast");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (index + 1) % PRINCIPLE_TABS.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + PRINCIPLE_TABS.length) % PRINCIPLE_TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = PRINCIPLE_TABS.length - 1;
    if (next === null) return;
    e.preventDefault();
    setActiveTab(PRINCIPLE_TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section aria-labelledby="how-i-work-heading" data-story="about-principles" className="about-section">
      <div>
        <div>
          <h2
            id="how-i-work-heading"
            data-sr="rise"
            className="font-display text-[clamp(2.25rem,6vw,5.75rem)] font-normal leading-[0.95] tracking-[-0.055em] text-[var(--text-primary)]"
          >
            <span>How I work</span>
          </h2>
          <p data-sr className="mt-5 max-w-[48ch]! text-[18px] leading-[1.55]! text-[var(--text-primary)]">
            Three principles I build by, each one shown working in a project.
          </p>
        </div>

        <div data-sr className="mt-9">
          <div role="tablist" aria-label="Engineering principles" className="about-chips">
            {PRINCIPLE_TABS.map((tab, idx) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-controls={`panel-${tab.id}`}
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className="about-seg-btn"
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        data-sr
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        className="mt-10 rounded-[28px] bg-[var(--surface-tile)] p-6 sm:mt-12 sm:rounded-[36px] sm:p-10 lg:p-12"
      >
        {activeTab === "memory" && (
          <article className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
            <div className="flex flex-col">
              <h3 className={panelTitle}>Use memory before adding infrastructure</h3>
              <p className={`mt-5 ${panelBody}`}>
                If one process can hold the state, I keep it there before reaching for Redis or a
                broker. Data in the process needs no network hop and no serialisation.
              </p>
              <p className={`mt-5 ${panelBody}`}>
                Sportz started with an in-memory Node.js Map and scaled to two instances with Redis 7
                Pub/Sub and a 500-seq dedupe ring.
              </p>
              <TransitionLink
                href="/work/sockets#decisions"
                trackLocation="about_principles"
                trackLabel="Sportz case study"
                className="about-link mt-6 self-start lg:mt-auto lg:pt-8"
              >
                <span>Read the Sportz case study</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </TransitionLink>
            </div>

            <div data-ui="demo-memory" className="rounded-[24px] bg-[var(--bg-canvas)] p-5 sm:p-7">
              <SegmentedControl
                ariaLabel="Where room state lives"
                options={[
                  { value: "memory", label: "In memory" },
                  { value: "redis", label: "In Redis" },
                ]}
                value={p1Mode}
                onChange={setP1Mode}
              />
              <div className="mt-7 min-h-[150px]" aria-live="polite">
                <p className="text-[18px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                  {p1Mode === "memory" ? "Lookups stay inside the process" : "Every lookup crosses the network"}
                </p>
                <p className="mt-3 text-[18px] leading-[1.6]! text-[var(--text-primary)]">
                  {p1Mode === "memory" ? (
                    <>
                      Rooms live in a <code className="about-code">Map&lt;matchId, Set&lt;WebSocket&gt;&gt;</code>{" "}
                      inside the Node.js process. Sending to a room is a loop over local sockets.
                    </>
                  ) : (
                    "If room state lived in Redis, every lookup and every send would be a round trip with serialisation in between. Sportz uses Redis to carry events between instances, not to hold the rooms."
                  )}
                </p>
              </div>
            </div>
          </article>
        )}

        {activeTab === "log" && (
          <article className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
            <div className="flex flex-col">
              <h3 className={panelTitle}>Send events through a log</h3>
              <p className={`mt-5 ${panelBody}`}>
                Services talk through a durable log, so one slow service doesn&apos;t stall the
                others. A transactional outbox keeps database writes and published events in step.
              </p>
              <p className={`mt-5 ${panelBody}`}>
                StreamMart uses a transactional outbox so Kafka gets every order event at least once.
              </p>
              <TransitionLink
                href="/work/stream-mart#decisions"
                trackLocation="about_principles"
                trackLabel="StreamMart case study"
                className="about-link mt-6 self-start lg:mt-auto lg:pt-8"
              >
                <span>Read the StreamMart case study</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </TransitionLink>
            </div>

            <div data-ui="demo-outbox" className="rounded-[24px] bg-[var(--bg-canvas)] p-5 sm:p-7">
              <SegmentedControl
                ariaLabel="Outbox stage"
                options={OUTBOX_STEPS.map((step, idx) => ({ value: idx, label: step.label }))}
                value={p2Step}
                onChange={setP2Step}
              />
              <div className="mt-7 min-h-[150px]" aria-live="polite">
                <p className="text-[18px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                  {OUTBOX_STEPS[p2Step].title}
                </p>
                <p className="mt-3 text-[18px] leading-[1.6]! text-[var(--text-primary)]">
                  {OUTBOX_STEPS[p2Step].desc}
                </p>
              </div>
            </div>
          </article>
        )}

        {activeTab === "safety" && (
          <article className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
            <div className="flex flex-col">
              <h3 className={panelTitle}>Check model output before running it</h3>
              <p className={`mt-5 ${panelBody}`}>
                The model returns a JSON component tree, not code. Every node is checked against a
                schema before it renders, and nothing the model writes is run with eval().
              </p>
              <p className={`mt-5 ${panelBody}`}>
                AppForge builds React components from model output without eval().
              </p>
              <TransitionLink
                href="/work/appforge#decisions"
                trackLocation="about_principles"
                trackLabel="AppForge case study"
                className="about-link mt-6 self-start lg:mt-auto lg:pt-8"
              >
                <span>Read the AppForge case study</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </TransitionLink>
            </div>

            <div data-ui="demo-ast" className="rounded-[24px] bg-[var(--bg-canvas)] p-5 sm:p-7">
              <SegmentedControl
                ariaLabel="How model output is handled"
                options={[
                  { value: "ast", label: "Schema checked" },
                  { value: "raw", label: "Raw eval()" },
                ]}
                value={p3Mode}
                onChange={setP3Mode}
              />
              <div className="mt-7 min-h-[150px]" aria-live="polite">
                <p className="text-[18px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                  {p3Mode === "ast" ? "Validated, then mounted" : "Whatever the model wrote, run as code"}
                </p>
                <p className="mt-3 text-[18px] leading-[1.6]! text-[var(--text-primary)]">
                  {p3Mode === "ast"
                    ? "Each node is parsed with its .strict() Zod schema and mounted from a registry of React components. A malformed node is isolated in a fallback instead of taking the screen down."
                    : "This was the old approach: model-written JSX executed with eval(), where one small syntax slip crashes the whole screen and the page runs code nobody checked."}
                </p>
              </div>
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
