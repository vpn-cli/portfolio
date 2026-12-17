"use client";

import { useState, useRef, useEffect, Fragment } from "react";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { ArrowRight, ArrowUpRight, Play, RotateCcw } from "lucide-react";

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
    title: "StreamMart outbox",
    source: "Transactional outbox in payment-service",
    link: "/work/stream-mart",
    linkLabel: "Read case study: StreamMart",
    stages: ["Postgres transaction", "Outbox row", "SKIP LOCKED relay", "Kafka", "eachBatch consumer"],
  },
  sockets: {
    tab: "Sportz",
    title: "Sportz rooms",
    source: "WebSocket server across Node.js instances",
    link: "/work/sockets",
    linkLabel: "Read case study: Sportz",
    stages: ["Client", "Rate limiter", "Room", "Broadcast"],
  },
  ast: {
    tab: "AppForge",
    title: "AppForge validator",
    source: "Copilot component pipeline",
    link: "/work/appforge",
    linkLabel: "Read case study: AppForge",
    stages: ["Prompt", "JSON tree", "Schema check", "Component tree", "React"],
  },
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

export function AboutWorkbench() {
  const [mode, setMode] = useState<WorkbenchMode>("systems");
  const [systemsTab, setSystemsTab] = useState<SystemsSubTab>("kafka");
  const [kafkaLogs, setKafkaLogs] = useState<StreamLog[]>(initialKafkaLogs);
  const [socketsLogs, setSocketsLogs] = useState<StreamLog[]>(initialSocketsLogs);
  const [astLogs, setAstLogs] = useState<StreamLog[]>(initialAstLogs);

  const [activeStageIndex, setActiveStageIndex] = useState<number | null>(null);
  const [newestLogId, setNewestLogId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const markerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const animationRef = useRef<Animation | null>(null);
  const emitCountRef = useRef<Record<SystemsSubTab, number>>({ kafka: 0, sockets: 0, ast: 0 });

  const currentPipeline = PIPELINES[systemsTab];
  const logs = systemsTab === "kafka" ? kafkaLogs : systemsTab === "sockets" ? socketsLogs : astLogs;

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach(clearTimeout);
      if (animationRef.current) {
        animationRef.current.cancel();
      }
    };
  }, []);

  const handleEmitEvent = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    if (animationRef.current) {
      animationRef.current.cancel();
    }

    setIsSimulating(true);

    const stagesCount = currentPipeline.stages.length;
    const duration = 720;
    const stepDuration = duration / (stagesCount - 1);

    const prefersReducedMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    for (let i = 0; i < stagesCount; i++) {
      const t = setTimeout(() => {
        setActiveStageIndex(i);
      }, i * stepDuration);
      timeoutsRef.current.push(t);
    }

    const resetStageTimeout = setTimeout(() => {
      setActiveStageIndex(null);
      setIsSimulating(false);
    }, duration + 180);
    timeoutsRef.current.push(resetStageTimeout);

    if (!prefersReducedMotion && markerRef.current && trackRef.current) {
      const marker = markerRef.current;
      const trackRect = trackRef.current.getBoundingClientRect();

      const nodeCenters = currentPipeline.stages.map((_, i) => {
        const el = stageRefs.current[i];
        if (!el) return 0;
        const rect = el.getBoundingClientRect();
        return rect.left - trackRect.left + rect.width / 2;
      });

      const keyframes = nodeCenters.map((x, i) => ({
        transform: `translate3d(${x - 6}px, 0, 0)`,
        opacity: 1,
        offset: i / (stagesCount - 1),
      }));

      marker.style.opacity = "1";
      const anim = marker.animate(keyframes, {
        duration,
        easing: "cubic-bezier(0.65, 0, 0.35, 1)",
        fill: "forwards",
      });
      animationRef.current = anim;

      anim.onfinish = () => {
        const fadeAnim = marker.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 180,
          fill: "forwards",
        });
        fadeAnim.onfinish = () => {
          marker.style.opacity = "0";
        };
      };
    }

    const pool = EMITTED[systemsTab];
    const next = pool[emitCountRef.current[systemsTab] % pool.length];
    emitCountRef.current[systemsTab] += 1;
    const newLog: StreamLog = { id: `${systemsTab}-${Date.now()}`, ...next };

    if (systemsTab === "kafka") {
      setKafkaLogs((prev) => [newLog, ...prev.slice(0, 4)]);
    } else if (systemsTab === "sockets") {
      setSocketsLogs((prev) => [newLog, ...prev.slice(0, 4)]);
    } else {
      setAstLogs((prev) => [newLog, ...prev.slice(0, 4)]);
    }

    setNewestLogId(newLog.id);
    const clearAccentTimeout = setTimeout(() => {
      setNewestLogId((current) => (current === newLog.id ? null : current));
    }, 1800);
    timeoutsRef.current.push(clearAccentTimeout);
  };

  const handleReset = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    if (animationRef.current) {
      animationRef.current.cancel();
    }
    setActiveStageIndex(null);
    setNewestLogId(null);
    setIsSimulating(false);
    if (markerRef.current) {
      markerRef.current.style.opacity = "0";
    }
    emitCountRef.current = { kafka: 0, sockets: 0, ast: 0 };
    setKafkaLogs(initialKafkaLogs);
    setSocketsLogs(initialSocketsLogs);
    setAstLogs(initialAstLogs);
  };

  return (
    <section aria-labelledby="workbench-heading" data-story="about-workbench" className="about-section">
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
        <div
          data-sr
          data-ui="simulator"
          className="mt-10 rounded-[28px] bg-[var(--surface-tile)] p-4 sm:mt-12 sm:rounded-[36px] sm:p-8 lg:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div role="radiogroup" aria-label="System" className="about-seg">
              {SUB_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="radio"
                  aria-checked={systemsTab === tab}
                  onClick={() => {
                    setSystemsTab(tab);
                    setActiveStageIndex(null);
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

          <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h3 className="text-[clamp(1.625rem,2.6vw,2.375rem)] font-normal tracking-[-0.025em] text-[var(--text-primary)]">
              {currentPipeline.title}
            </h3>
            <p className="text-[15px] text-[var(--text-secondary)]" aria-live="polite">
              {isSimulating ? "Event moving through the pipeline" : currentPipeline.source}
            </p>
          </div>

          {/* Pipeline stages */}
          <div className="mt-6">
            <div ref={trackRef} className="relative flex flex-col items-start gap-1.5 py-1 lg:flex-row lg:items-center lg:justify-between lg:gap-1">
              {currentPipeline.stages.map((stage, idx) => {
                const isActive = activeStageIndex === idx;
                return (
                  <Fragment key={stage}>
                    <div
                      ref={(el) => {
                        stageRefs.current[idx] = el;
                      }}
                      className={`relative z-10 select-none whitespace-nowrap rounded-full px-4 py-2.5 text-[15px] font-medium transition-colors duration-200 ${
                        isActive
                          ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                          : "bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                      }`}
                    >
                      {stage}
                    </div>
                    {idx < currentPipeline.stages.length - 1 && (
                      <ArrowRight className="ml-5 h-4 w-4 shrink-0 rotate-90 text-[var(--text-tertiary)] lg:ml-0 lg:rotate-0" aria-hidden="true" />
                    )}
                  </Fragment>
                );
              })}

              <div
                ref={markerRef}
                className="pointer-events-none absolute left-0 top-[calc(100%+6px)] z-20 hidden h-3 w-3 rounded-full bg-[var(--warm-signal)] opacity-0 lg:block"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Event log */}
          <div className="mt-9">
            <div className="flex items-center justify-between pb-3 text-[15px] text-[var(--text-secondary)]">
              <span>Event log</span>
              <span className="tabular-nums">{logs.length} events</span>
            </div>

            <ul className="space-y-2" aria-label="Simulated event log">
              {logs.map((log) => (
                <li
                  key={log.id}
                  data-new={log.id === newestLogId}
                  className="sim-row flex flex-col gap-1.5 rounded-2xl bg-[var(--bg-canvas)] px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between lg:gap-4"
                >
                  <div className="flex min-w-0 flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-4">
                    <span className="shrink-0 text-[15px] text-[var(--text-secondary)] lg:w-[11.5rem]">{log.stage}</span>
                    <span className="min-w-0 text-[16px] leading-snug text-[var(--text-primary)]">{log.message}</span>
                  </div>
                  {log.meta && (
                    <code className="shrink-0 self-start rounded-lg bg-[color-mix(in_oklch,var(--text-primary)_7%,transparent)] px-2 py-1 font-mono text-[14px] text-[var(--text-secondary)] lg:self-auto">
                      {log.meta}
                    </code>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex justify-end">
            <TransitionLink
              href={currentPipeline.link}
              trackLocation="about_workbench"
              trackLabel={currentPipeline.linkLabel}
              className="about-link"
            >
              <span>Read the {currentPipeline.tab} case study</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </TransitionLink>
          </div>
        </div>
      )}

      {mode === "benchmarks" && (
        <div className="mt-10 grid gap-x-10 gap-y-12 sm:mt-12 md:grid-cols-3">
          <article data-sr className="space-y-4">
            <h3 className="text-[clamp(1.625rem,2.6vw,2.375rem)] font-normal leading-[1.15] tracking-[-0.025em] text-[var(--text-primary)]">
              Rooms in memory
            </h3>
            <p className="text-[18px] leading-[1.6]! text-[var(--text-primary)]">
              Sportz keeps per-instance rooms in a{" "}
              <code className="about-code">Map&lt;matchId, Set&lt;WebSocket&gt;&gt;</code> and syncs
              across nodes over Redis 7 Pub/Sub with a 500-seq dedupe ring.
            </p>
            <p className="pill">Sportz</p>
          </article>

          <article data-sr className="space-y-4">
            <h3 className="text-[clamp(1.625rem,2.6vw,2.375rem)] font-normal leading-[1.15] tracking-[-0.025em] text-[var(--text-primary)]">
              Orders and events in one transaction
            </h3>
            <p className="text-[18px] leading-[1.6]! text-[var(--text-primary)]">
              StreamMart writes each payment and its outbox event in the same Postgres transaction. A{" "}
              <code className="about-code">SKIP LOCKED</code> relay batches events to Kafka for
              idempotent <code className="about-code">eachBatch</code> consumers.
            </p>
            <p className="pill">StreamMart</p>
          </article>

          <article data-sr className="space-y-4">
            <h3 className="text-[clamp(1.625rem,2.6vw,2.375rem)] font-normal leading-[1.15] tracking-[-0.025em] text-[var(--text-primary)]">
              Validate before rendering
            </h3>
            <p className="text-[18px] leading-[1.6]! text-[var(--text-primary)]">
              AppForge checks model output against strict per-component Zod schemas before mounting
              registered React primitives. It never calls eval().
            </p>
            <p className="pill">AppForge</p>
          </article>
        </div>
      )}
    </section>
  );
}
