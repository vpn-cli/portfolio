"use client";

import { useEffect, useState } from "react";
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";

interface Phase {
  step: number;
  activeBoxes: string[];
  activeArrows: string[];
  description: string;
  sourceUrl: string;
}

const PHASES: Phase[] = [
  {
    step: 1,
    activeBoxes: ["client", "gateway"],
    activeArrows: ["client->gateway"],
    description:
      "Load/Client posts checkout with JWT Bearer auth over keep-alive HTTP connections.",
    sourceUrl:
      "https://github.com/vpn-cli/streammart/blob/master/api-gateway/config.js",
  },
  {
    step: 2,
    activeBoxes: ["gateway", "payment"],
    activeArrows: ["gateway->payment"],
    description:
      "API Gateway verifies 32+ char JWT_SECRET and proxies to Payment Service (/health stays 200 even during Kafka outages).",
    sourceUrl:
      "https://github.com/vpn-cli/streammart/blob/master/api-gateway/index.js",
  },
  {
    step: 3,
    activeBoxes: ["payment", "outbox"],
    activeArrows: ["payment->outbox"],
    description:
      "Payment Service commits payment record and outbox_events row (with eventId & correlationId) in one atomic SQL transaction.",
    sourceUrl:
      "https://github.com/vpn-cli/streammart/blob/master/payment-service/index.js",
  },
  {
    step: 4,
    activeBoxes: ["outbox", "worker", "kafka"],
    activeArrows: ["outbox->worker", "worker->kafka"],
    description:
      "Relay worker claims up to 50 rows with FOR UPDATE SKIP LOCKED, batch-publishes to KRaft Kafka, and prunes old rows.",
    sourceUrl:
      "https://github.com/vpn-cli/streammart/blob/master/payment-service/worker.js",
  },
  {
    step: 5,
    activeBoxes: ["kafka", "order", "analytics"],
    activeArrows: ["kafka->order", "kafka->analytics"],
    description:
      "Idempotent eachBatch consumers commit 1 SQL tx/batch via processed_events, routing poison pills to payment-successful.DLQ.",
    sourceUrl:
      "https://github.com/vpn-cli/streammart/blob/master/order-service/consumer-processor.js",
  },
];

function DiagramBox({
  title,
  subline,
  isActive,
  className = "",
}: {
  title: string;
  subline?: string;
  isActive: boolean;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl p-3.5 transition-colors duration-300 text-left ${
        isActive
          ? "bg-[var(--accent-color)] text-[var(--accent-contrast)]"
          : "bg-[var(--surface-tile-elevated)] text-[var(--text-primary)]"
      } ${className}`}
    >
      <div className="text-[15px] font-semibold leading-snug">
        {title}
      </div>
      {subline && (
        <div className="text-[14.5px] opacity-75 mt-0.5 leading-snug">
          {subline}
        </div>
      )}
    </div>
  );
}

function SvgArrow({
  direction = "right",
  isActive = false,
  className = "",
}: {
  direction?: "right" | "down";
  isActive?: boolean;
  className?: string;
}) {
  const strokeColor = isActive ? "var(--accent-color)" : "var(--border-hover)";
  const fillColor = isActive ? "var(--accent-color)" : "var(--border-hover)";

  if (direction === "down") {
    return (
      <svg
        className={`w-3.5 h-5 shrink-0 transition-colors duration-200 ${className}`}
        viewBox="0 0 14 20"
        fill="none"
        aria-hidden="true"
      >
        <line x1="7" y1="0" x2="7" y2="14" stroke={strokeColor} strokeWidth="1.5" />
        <polygon points="3.5,12 7,19 10.5,12" fill={fillColor} />
      </svg>
    );
  }

  return (
    <svg
      className={`w-5 h-3.5 shrink-0 transition-colors duration-200 ${className}`}
      viewBox="0 0 20 14"
      fill="none"
      aria-hidden="true"
    >
      <line x1="0" y1="7" x2="14" y2="7" stroke={strokeColor} strokeWidth="1.5" />
      <polygon points="12,3.5 19,7 12,10.5" fill={fillColor} />
    </svg>
  );
}

export function StreamMartDiagram() {
  const [currentPhase, setCurrentPhase] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      setIsPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentPhase((prev) => (prev + 1) % PHASES.length);
    }, 3200);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const activePhase = PHASES[currentPhase];
  const activeBoxes = new Set(activePhase.activeBoxes);
  const activeArrows = new Set(activePhase.activeArrows);

  const handlePrev = () => {
    setCurrentPhase((prev) => (prev - 1 + PHASES.length) % PHASES.length);
  };

  const handleNext = () => {
    setCurrentPhase((prev) => (prev + 1) % PHASES.length);
  };

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  return (
    <div
      className="cs-tile w-full space-y-6"
      aria-label="StreamMart architecture and transactional outbox flow diagram"
    >
      {/* ━━━ MOBILE VIEW: TOP-TO-BOTTOM VERTICAL REFLOW (390px) ━━━ */}
      <div className="flex md:hidden flex-col items-stretch space-y-2">
        <DiagramBox
          title="Client UI"
          subline="Port 3000"
          isActive={activeBoxes.has("client")}
        />
        <div className="flex justify-center py-0.5">
          <SvgArrow
            direction="down"
            isActive={activeArrows.has("client->gateway")}
          />
        </div>

        <DiagramBox
          title="API Gateway"
          subline="Port 8080"
          isActive={activeBoxes.has("gateway")}
        />
        <div className="flex justify-center py-0.5">
          <SvgArrow
            direction="down"
            isActive={activeArrows.has("gateway->payment")}
          />
        </div>

        {/* Service boundary: single dashed outline with small plain label */}
        <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-3 space-y-2">
          <div className="text-[14.5px] text-[var(--text-secondary)] font-normal">
            Payment Service (Port 8000)
          </div>
          <DiagramBox
            title="Payment Service"
            subline="POST /api/payment"
            isActive={activeBoxes.has("payment")}
          />
          <div className="flex justify-center py-0.5">
            <SvgArrow
              direction="down"
              isActive={activeArrows.has("payment->outbox")}
            />
          </div>
          <DiagramBox
            title="outbox_events table"
            subline="Neon PostgreSQL"
            isActive={activeBoxes.has("outbox")}
          />
          <div className="flex justify-center py-0.5">
            <SvgArrow
              direction="down"
              isActive={activeArrows.has("outbox->worker")}
            />
          </div>
          <DiagramBox
            title="Relay Worker"
            subline="SKIP LOCKED + Batched"
            isActive={activeBoxes.has("worker")}
          />
        </div>

        <div className="flex justify-center py-0.5">
          <SvgArrow
            direction="down"
            isActive={activeArrows.has("worker->kafka")}
          />
        </div>

        <DiagramBox
          title="Kafka 3.7 (KRaft)"
          subline="payment-successful + .DLQ"
          isActive={activeBoxes.has("kafka")}
        />

        <div className="flex justify-center py-0.5">
          <SvgArrow
            direction="down"
            isActive={
              activeArrows.has("kafka->order") ||
              activeArrows.has("kafka->analytics")
            }
          />
        </div>

        <DiagramBox
          title="Order Service"
          subline="eachBatch + DLQ Fallback"
          isActive={activeBoxes.has("order")}
        />

        <div className="flex justify-center py-0.5">
          <SvgArrow
            direction="down"
            isActive={activeArrows.has("kafka->analytics")}
          />
        </div>

        <DiagramBox
          title="Email & Analytic"
          subline="eachBatch · 0 lag"
          isActive={activeBoxes.has("analytics")}
        />
      </div>

      {/* ━━━ DESKTOP VIEW: FLAT HORIZONTAL PIPELINE FLOW (>= 768px) ━━━ */}
      <div className="hidden md:flex flex-col space-y-4">
        {/* Row 1: Ingress (Client UI → API Gateway) */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 max-w-xl mx-auto w-full">
          <DiagramBox
            title="Client UI"
            subline="Port 3000"
            isActive={activeBoxes.has("client")}
          />
          <SvgArrow
            direction="right"
            isActive={activeArrows.has("client->gateway")}
          />
          <DiagramBox
            title="API Gateway"
            subline="Port 8080"
            isActive={activeBoxes.has("gateway")}
          />
        </div>

        {/* Down connector from Gateway to Payment Service */}
        <div className="flex justify-center py-0.5">
          <SvgArrow
            direction="down"
            isActive={activeArrows.has("gateway->payment")}
          />
        </div>

        {/* Row 2: Service boundary - Payment Service with dashed outline */}
        <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-4 space-y-2.5">
          <div className="text-[14.5px] text-[var(--text-secondary)] font-normal">
            Payment Service (Port 8000)
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-3">
            <DiagramBox
              title="Payment Service"
              subline="POST /api/payment"
              isActive={activeBoxes.has("payment")}
            />
            <SvgArrow
              direction="right"
              isActive={activeArrows.has("payment->outbox")}
            />
            <DiagramBox
              title="outbox_events table"
              subline="Neon PostgreSQL"
              isActive={activeBoxes.has("outbox")}
            />
            <SvgArrow
              direction="right"
              isActive={activeArrows.has("outbox->worker")}
            />
            <DiagramBox
              title="Relay Worker"
              subline="SKIP LOCKED + Batched"
              isActive={activeBoxes.has("worker")}
            />
          </div>
        </div>

        {/* Down connector from Worker to Kafka */}
        <div className="flex justify-center py-0.5">
          <SvgArrow
            direction="down"
            isActive={activeArrows.has("worker->kafka")}
          />
        </div>

        {/* Row 3: Kafka Broker */}
        <div className="max-w-md mx-auto w-full">
          <DiagramBox
            title="Kafka 3.7 (KRaft)"
            subline="Topic: payment-successful + .DLQ"
            isActive={activeBoxes.has("kafka")}
          />
        </div>

        {/* Down connector to downstream consumers */}
        <div className="flex justify-center py-0.5">
          <SvgArrow
            direction="down"
            isActive={
              activeArrows.has("kafka->order") ||
              activeArrows.has("kafka->analytics")
            }
          />
        </div>

        {/* Row 4: Consumers (Order Service & Analytics Service) */}
        <div className="grid grid-cols-2 gap-4 max-w-xl mx-auto w-full">
          <DiagramBox
            title="Order Service"
            subline="eachBatch + DLQ Fallback"
            isActive={activeBoxes.has("order")}
          />
          <DiagramBox
            title="Email & Analytic"
            subline="eachBatch · 0 lag"
            isActive={activeBoxes.has("analytics")}
          />
        </div>
      </div>

      {/* ━━━ STEPPING BANNER: STEP DESCRIPTION + VIEW SOURCE + CONTROLS ━━━ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">
          {activePhase.description}{" "}
          <a
            href={activePhase.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[14.5px] font-semibold text-[var(--accent-text)] underline underline-offset-4 inline-flex items-center gap-1 ml-1"
          >
            <span>View source</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </p>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <span className="text-[14.5px] text-[var(--text-secondary)] font-normal mr-1">
            {currentPhase + 1} of {PHASES.length}
          </span>
          <button
            type="button"
            onClick={handlePrev}
            data-sound="prev"
            className="w-11 h-11 rounded-full bg-[var(--surface-tile-elevated)] hover:bg-[var(--surface-tile-hover)] active:scale-95 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2"
            aria-label="Previous step"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleTogglePlay}
            data-sound={isPlaying ? "pause" : "play"}
            className="w-11 h-11 rounded-full bg-[var(--surface-tile-elevated)] hover:bg-[var(--surface-tile-hover)] active:scale-95 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2"
            aria-label={isPlaying ? "Pause simulation" : "Play simulation"}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={handleNext}
            data-sound="next"
            className="w-11 h-11 rounded-full bg-[var(--surface-tile-elevated)] hover:bg-[var(--surface-tile-hover)] active:scale-95 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2"
            aria-label="Next step"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
