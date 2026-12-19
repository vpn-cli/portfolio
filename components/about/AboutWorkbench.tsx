"use client";

import { useState, useRef, useEffect, type CSSProperties } from "react";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { HandArrow } from "@/components/case-study/CaseStudyBits";
import { hand } from "@/components/surfaces/hand";
import "@/components/projects/project-themes.css";
import {
  ArrowUpRight,
  Atom,
  Braces,
  Database,
  Gauge,
  Inbox,
  Layers,
  ListChecks,
  ListTree,
  LockKeyhole,
  MessageSquareText,
  Play,
  Radio,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Users,
  type LucideIcon,
} from "lucide-react";

type WorkbenchMode = "systems" | "benchmarks";
type SystemsSubTab = "kafka" | "sockets" | "ast";

interface StreamLog {
  id: string;
  stage: string;
  message: string;
  meta?: string;
}

interface PipelineConfig {
  tab: string;
  theme: string;
  title: string;
  source: string;
  link: string;
  linkLabel: string;
  stages: string[];
}

// Stages, object names and steps are taken from each project's repo and case study.
const PIPELINES: Record<SystemsSubTab, PipelineConfig> = {
  kafka: {
    tab: "StreamMart",
    theme: "stream-mart",
    title: "StreamMart outbox",
    source: "Transactional outbox in payment-service",
    link: "/work/stream-mart",
    linkLabel: "Read case study: StreamMart",
    stages: ["Postgres transaction", "Outbox row", "SKIP LOCKED relay", "Kafka", "eachBatch consumer"],
  },
  sockets: {
    tab: "Sportz",
    theme: "sockets",
    title: "Sportz rooms",
    source: "WebSocket server across Node.js instances",
    link: "/work/sockets",
    linkLabel: "Read case study: Sportz",
    stages: ["Client", "Rate limiter", "Room", "Broadcast"],
  },
  ast: {
    tab: "AppForge",
    theme: "appforge",
    title: "AppForge validator",
    source: "Copilot component pipeline",
    link: "/work/appforge",
    linkLabel: "Read case study: AppForge",
    stages: ["Prompt", "JSON tree", "Schema check", "Component tree", "React"],
  },
};

const STAGE_ICONS: Record<string, LucideIcon> = {
  "Postgres transaction": Database,
  "Outbox row": Inbox,
  "SKIP LOCKED relay": LockKeyhole,
  Kafka: Layers,
  "eachBatch consumer": ListChecks,
  Client: Smartphone,
  "Rate limiter": Gauge,
  Room: Users,
  Broadcast: Radio,
  Prompt: MessageSquareText,
  "JSON tree": Braces,
  "Schema check": ShieldCheck,
  "Component tree": ListTree,
  React: Atom,
};

const initialKafkaLogs: StreamLog[] = [
  {
    id: "k-1",
    stage: "Postgres transaction",
    message: "Payment and its outbox row committed in one transaction",
    meta: "outbox_events",
  },
  {
    id: "k-2",
    stage: "SKIP LOCKED relay",
    message: "Unpublished rows claimed and batch-sent to topic payment-successful",
    meta: "FOR UPDATE SKIP LOCKED",
  },
  {
    id: "k-3",
    stage: "eachBatch consumer",
    message: "Order service consumed the batch in one transaction",
    meta: "processed_events",
  },
];

const initialSocketsLogs: StreamLog[] = [
  {
    id: "s-1",
    stage: "Room",
    message: "Spectator joined the room for their match",
    meta: "Map<matchId, Set<WebSocket>>",
  },
  {
    id: "s-2",
    stage: "Broadcast",
    message: "Commentary event published to the other instances",
    meta: "Redis 7 Pub/Sub",
  },
  {
    id: "s-3",
    stage: "Broadcast",
    message: "Frame already sent locally was dropped on its way back",
    meta: "recentlyBroadcastSeq",
  },
];

const initialAstLogs: StreamLog[] = [
  {
    id: "a-1",
    stage: "Prompt",
    message: "Prompt sent to Copilot for a dashboard with stats and a table",
    meta: "Groq, Gemini failover",
  },
  {
    id: "a-2",
    stage: "Schema check",
    message: "Every node parsed against its .strict() Zod schema",
    meta: "validateComponentNode()",
  },
  {
    id: "a-3",
    stage: "Component tree",
    message: "Valid nodes mounted as registered components, no eval()",
    meta: "InvalidNodeFallback",
  },
];

const INITIAL_LOGS: Record<SystemsSubTab, StreamLog[]> = {
  kafka: initialKafkaLogs,
  sockets: initialSocketsLogs,
  ast: initialAstLogs,
};

const EMITTED: Record<SystemsSubTab, Omit<StreamLog, "id">[]> = {
  kafka: [
    { stage: "Postgres transaction", message: "New payment committed with its outbox row", meta: "published = false" },
    { stage: "SKIP LOCKED relay", message: "Relay published the batch and marked the rows", meta: "RELAY_BATCH_SEND" },
    { stage: "eachBatch consumer", message: "Email service skipped an event it had already processed", meta: "ON CONFLICT" },
  ],
  sockets: [
    { stage: "Broadcast", message: "Score update sent to every socket in the room", meta: "local broadcast" },
    { stage: "Room", message: "Reconnecting client asked for events after its last sequence", meta: "(matchId, lastSeq)" },
    { stage: "Broadcast", message: "Reaction counted atomically across instances", meta: "HINCRBY" },
  ],
  ast: [
    { stage: "Schema check", message: "DataTable node passed its .strict() schema", meta: "DataTable" },
    { stage: "Schema check", message: "Malformed node isolated instead of crashing the screen", meta: "InvalidNodeFallback" },
    { stage: "Component tree", message: "Statistic and Card nodes mounted from the registry", meta: "Statistic, Card" },
  ],
};

const SUB_TABS: SystemsSubTab[] = ["kafka", "sockets", "ast"];

// One hop from a station to the next, and how long the last one stays lit.
const HOP_MS = 360;
const SETTLE_MS = 520;

const TRADE_OFFS = [
  {
    theme: "sockets",
    project: "Sportz",
    title: "Rooms in memory",
    body: (
      <>
        Sportz keeps per-instance rooms in a{" "}
        <code className="about-code">Map&lt;matchId, Set&lt;WebSocket&gt;&gt;</code> and syncs across nodes
        over Redis 7 Pub/Sub with a 500-seq dedupe ring.
      </>
    ),
  },
  {
    theme: "stream-mart",
    project: "StreamMart",
    title: "Orders and events in one transaction",
    body: (
      <>
        StreamMart writes each payment and its outbox event in the same Postgres transaction. A{" "}
        <code className="about-code">SKIP LOCKED</code> relay batches events to Kafka for idempotent{" "}
        <code className="about-code">eachBatch</code> consumers.
      </>
    ),
  },
  {
    theme: "appforge",
    project: "AppForge",
    title: "Validate before rendering",
    body: (
      <>
        AppForge checks model output against strict per-component Zod schemas before mounting registered
        React primitives. It never calls eval().
      </>
    ),
  },
];

// A line drawn by hand between the stations, on wide screens. Phones stack them with short links.
function DrawnLine() {
  return (
    <svg className="wb-wire" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
      <path
        pathLength={1}
        vectorEffect="non-scaling-stroke"
        d="M2 6C22 3 38 9 58 6s38-3 56 0 40 3 58 0 20-2 26 0"
      />
    </svg>
  );
}

export function AboutWorkbench() {
  const [mode, setMode] = useState<WorkbenchMode>("systems");
  const [systemsTab, setSystemsTab] = useState<SystemsSubTab>("kafka");
  const [allLogs, setAllLogs] = useState<Record<SystemsSubTab, StreamLog[]>>(INITIAL_LOGS);

  const [activeStageIndex, setActiveStageIndex] = useState<number | null>(null);
  const [newestLogId, setNewestLogId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const lineRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLSpanElement | null>(null);
  const boxRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const animationRef = useRef<Animation | null>(null);
  const emitCountRef = useRef<Record<SystemsSubTab, number>>({ kafka: 0, sockets: 0, ast: 0 });

  const pipeline = PIPELINES[systemsTab];
  const logs = allLogs[systemsTab];
  const stageCount = pipeline.stages.length;

  // The newest line in the log is written beside the station it happened at.
  const noted = logs[0];
  const notedAt = noted ? pipeline.stages.indexOf(noted.stage) : -1;
  const noteSide = notedAt > (stageCount - 1) / 2 ? "end" : "start";

  const stopRun = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    animationRef.current?.cancel();
    animationRef.current = null;
    setActiveStageIndex(null);
    setIsSimulating(false);
  };

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach(clearTimeout);
      animationRef.current?.cancel();
    };
  }, []);

  const later = (fn: () => void, ms: number) => {
    timeoutsRef.current.push(setTimeout(fn, ms));
  };

  const handleEmitEvent = () => {
    stopRun();
    setIsSimulating(true);

    const tab = systemsTab;
    const pool = EMITTED[tab];
    const next = pool[emitCountRef.current[tab] % pool.length];
    const lastHop = (stageCount - 1) * HOP_MS;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The dot reaches each station in turn; the station it stops at prints the log line.
    for (let i = 0; i < stageCount; i++) {
      later(() => setActiveStageIndex(i), i * HOP_MS);
    }

    const printAt = Math.max(0, pipeline.stages.indexOf(next.stage)) * HOP_MS;
    later(() => {
      emitCountRef.current[tab] += 1;
      const line: StreamLog = { id: `${tab}-${Date.now()}`, ...next };
      setAllLogs((prev) => ({ ...prev, [tab]: [line, ...prev[tab].slice(0, 4)] }));
      setNewestLogId(line.id);
      later(() => setNewestLogId((current) => (current === line.id ? null : current)), 1800);
    }, printAt);

    later(() => {
      setActiveStageIndex(null);
      setIsSimulating(false);
    }, lastHop + SETTLE_MS);

    const line = lineRef.current;
    const dot = dotRef.current;
    if (reduce || !line || !dot) return;

    const origin = line.getBoundingClientRect();
    const keyframes: Keyframe[] = pipeline.stages.map((_, i) => {
      const box = boxRefs.current[i]?.getBoundingClientRect();
      const x = box ? box.left - origin.left + box.width / 2 : 0;
      const y = box ? box.top - origin.top + box.height / 2 : 0;
      return {
        transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`,
        offset: i / (stageCount - 1),
        easing: "cubic-bezier(0.65, 0, 0.35, 1)",
      };
    });

    dot.style.opacity = "1";
    const anim = dot.animate(keyframes, { duration: lastHop, fill: "forwards" });
    animationRef.current = anim;
    anim.onfinish = () => {
      dot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" }).onfinish = () => {
        dot.style.opacity = "0";
      };
    };
  };

  const handleReset = () => {
    stopRun();
    setNewestLogId(null);
    if (dotRef.current) dotRef.current.style.opacity = "0";
    emitCountRef.current = { kafka: 0, sockets: 0, ast: 0 };
    setAllLogs(INITIAL_LOGS);
  };

  return (
    <section
      aria-labelledby="workbench-heading"
      data-story="about-workbench"
      className={`about-section ${hand.variable}`}
    >
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h2
            id="workbench-heading"
            data-sr="rise"
            className="font-display text-[clamp(2.25rem,6vw,5.75rem)] font-normal leading-[0.95] tracking-[-0.055em] text-[var(--text-primary)]"
          >
            <span>Three backends, simulated</span>
          </h2>
          <p data-sr className="mt-5 max-w-[52ch]! text-[18px] leading-[1.55]! text-[var(--text-primary)]">
            Press Emit event to watch one move through each system. The steps follow the real code;
            the log lines are a simulation, not live data.
          </p>
        </div>

        <div data-sr className="lg:col-span-5 lg:flex lg:justify-end">
          <div role="radiogroup" aria-label="Workbench view" className="about-seg">
            <button
              type="button"
              role="radio"
              aria-checked={mode === "systems"}
              onClick={() => setMode("systems")}
              className="about-seg-btn"
            >
              Systems
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={mode === "benchmarks"}
              onClick={() => setMode("benchmarks")}
              className="about-seg-btn"
            >
              Trade-offs
            </button>
          </div>
        </div>
      </div>

      {mode === "systems" && (
        // The reveal sits on a wrapper: its transition would otherwise replace the palette fade.
        <div data-sr className="wb-stage">
          <div data-ui="simulator" data-project-theme={pipeline.theme} className="wb-field">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div role="radiogroup" aria-label="System" className="about-seg">
                {SUB_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="radio"
                    aria-checked={systemsTab === tab}
                    onClick={() => {
                      if (tab === systemsTab) return;
                      stopRun();
                      if (dotRef.current) dotRef.current.style.opacity = "0";
                      setSystemsTab(tab);
                    }}
                    className="about-seg-btn"
                  >
                    {PIPELINES[tab].tab}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-cta="primary"
                  onClick={handleEmitEvent}
                  disabled={isSimulating}
                  className="btn-primary disabled:cursor-wait"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{isSimulating ? "Emitting" : "Emit event"}</span>
                </button>
                <button
                  type="button"
                  data-press
                  onClick={handleReset}
                  title="Reset the logs"
                  aria-label="Reset the logs"
                  className="fb-round-btn"
                >
                  <RotateCcw className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="wb-head">
              <h3 className="wb-title">{pipeline.title}</h3>
              <p className="wb-source" aria-live="polite">
                {isSimulating ? "Event moving through the pipeline" : pipeline.source}
              </p>
            </div>

            {/* The stations, drawn on one line. Keyed by system so the line draws itself again. */}
            <div className="wb-route" key={systemsTab}>
              <div ref={lineRef} className="wb-track" style={{ "--n": stageCount } as CSSProperties}>
                <DrawnLine />
                <ol className="wb-line" aria-label={`${pipeline.title} steps`}>
                  {pipeline.stages.map((stage, idx) => {
                    const Icon = STAGE_ICONS[stage] ?? Layers;
                    return (
                      <li
                        key={stage}
                        className="wb-station"
                        data-active={activeStageIndex === idx}
                        data-noted={idx === notedAt}
                        style={{ "--i": idx } as CSSProperties}
                      >
                        <span
                          ref={(el) => {
                            boxRefs.current[idx] = el;
                          }}
                          className="wb-box"
                        >
                          <Icon aria-hidden="true" />
                        </span>
                        <span className="wb-label">{stage}</span>
                        {idx === notedAt && noted && (
                          <span key={noted.id} className="wb-note wb-note-inline" aria-hidden="true">
                            <span className="wb-note-text">{noted.message}</span>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
                <span ref={dotRef} className="wb-dot" aria-hidden="true" />
              </div>

              {noted && notedAt >= 0 && (
                <p
                  key={noted.id}
                  className="wb-note wb-note-below"
                  data-side={noteSide}
                  aria-hidden="true"
                  style={{ "--at": notedAt, "--n": stageCount } as CSSProperties}
                >
                  <HandArrow className="wb-note-arrow" />
                  <span className="wb-note-text">{noted.message}</span>
                </p>
              )}
            </div>

            {/* Event log */}
            <div className="wb-log-wrap">
              <div className="wb-log-head">
                <span>
                  Event log <span className="wb-sim">simulated</span>
                </span>
                <span className="tabular-nums">{logs.length} events</span>
              </div>

              <ol className="wb-log" aria-label="Simulated event log">
                {logs.map((log) => (
                  <li key={log.id} className="wb-log-line" data-new={log.id === newestLogId}>
                    <span className="wb-log-stage">{log.stage}</span>
                    <span className="wb-log-message">{log.message}</span>
                    {log.meta && <code className="wb-log-meta">{log.meta}</code>}
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 flex justify-end">
              <TransitionLink
                href={pipeline.link}
                trackLocation="about_workbench"
                trackLabel={pipeline.linkLabel}
                className="about-link"
              >
                <span>Read the {pipeline.tab} case study</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </TransitionLink>
            </div>
          </div>
        </div>
      )}

      {mode === "benchmarks" && (
        <div className="wb-trades">
          {TRADE_OFFS.map((card) => (
            <article key={card.project} data-sr data-project-theme={card.theme} className="wb-trade">
              <p className="wb-trade-project">{card.project}</p>
              <h3 className="wb-trade-title">{card.title}</h3>
              <p className="wb-trade-body">{card.body}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
