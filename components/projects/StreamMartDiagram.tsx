"use client";

import { useEffect, useState } from "react";
import "./showcase.css";

interface StreamMartDiagramProps {
  /** Auto-advances through the steps while true (the diagram is on screen and selected). */
  active?: boolean;
}

// Every label and step is grounded directly in the StreamMart repository:
// 1. API Gateway: api-gateway/index.js:13-24 (proxies checkout to payment-service)
// 2. Outbox Owner & Atomic DB: payment-service/index.js:33-57 & payment-service/db/schema.js:11-17 (payments + outbox_events)
// 3. Relay Worker: payment-service/worker.js:21-61 (polls outbox_events & publishes to Kafka)
// 4. Kafka Topic & Consumers: kafka/admin.js:13, order-service/index.js:25-54 & analytic-service/index.js:21-40 (topic: 'payment-successful')
// Shows strictly the transactional outbox flow; downstream direct publishes by order-service & email-service are omitted.
const FLOW_STEPS = [
  {
    id: "gateway",
    title: "Keep-alive gateway",
    owner: "api-gateway",
    code: "POST /api/payment",
    tech: "Express 4, strict JWT",
    description:
      "API Gateway enforces a 32+ char JWT_SECRET and proxies checkouts over HTTP keep-alive.",
  },
  {
    id: "payment_outbox",
    title: "Payment service",
    owner: "payment-service",
    code: "db.transaction()",
    tech: "PostgreSQL 16, owns the outbox",
    description:
      "Payment Service atomically inserts the payment and its outbox_events row; /health stays 200 if Kafka drops.",
  },
  {
    id: "relay_worker",
    title: "SKIP LOCKED relay",
    owner: "payment-service",
    code: "FOR UPDATE SKIP LOCKED",
    tech: "Batched KafkaJS, topic payment-successful",
    description:
      "The relay claims 50 rows that no other relay holds, batch-publishes to KRaft Kafka, and prunes old rows.",
  },
  {
    id: "consumers",
    title: "eachBatch consumers",
    owner: "order & analytic services",
    code: "1 SQL tx per batch",
    tech: "processed_events primary key, .DLQ",
    description:
      "Order, Email and Analytic consume at 320/s with 0 lag, isolating poison pills to .DLQ.",
  },
];

const STEP_MS = 2600;

export function StreamMartDiagram({ active = true }: StreamMartDiagramProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [userPicked, setUserPicked] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (reducedMotion || !active || userPicked) return;
    const timer = window.setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % FLOW_STEPS.length);
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [reducedMotion, active, userPicked]);

  const activeStep = FLOW_STEPS[currentStep];

  return (
    // Rounded like the screen around it, whose own clip Chrome forgets until the repaint after the
    // shutter opens.
    <div
      data-ui
      className="@container w-full h-full flex flex-col gap-4 rounded-[16px] lg:rounded-[22px] p-4 sm:p-6 bg-[var(--surface-tile-elevated)] text-[var(--text-primary)]"
    >
      <div className="flex items-baseline justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[15px] font-medium leading-snug">Transactional outbox flow</p>
          <p className="text-[13px] text-[var(--text-secondary)] leading-snug">
            payment-service. Direct publishes are omitted.
          </p>
        </div>
        <span className="shrink-0 text-[13px] font-medium text-[var(--text-secondary)]">Diagram</span>
      </div>

      <div className="flex-1 flex flex-col justify-center">
      <ol aria-label="Outbox flow steps">
        {FLOW_STEPS.map((step, idx) => {
          const isCurrent = idx === currentStep;
          const isPassed = idx < currentStep;
          const isLast = idx === FLOW_STEPS.length - 1;
          return (
            <li key={step.id} className="relative">
              {/* Track segment from this service to the next; fills as the event passes */}
              {!isLast && (
                <span aria-hidden="true" className="absolute left-[11px] top-1/2 h-full w-[2px] bg-[var(--border-subtle)]">
                  <span
                    className="block h-full w-full bg-[var(--accent-color)] origin-top transition-transform duration-[700ms] ease-[var(--m-ease-in-out)] motion-reduce:transition-none"
                    style={{ transform: `scaleY(${isPassed ? 1 : 0})` }}
                  />
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setUserPicked(true);
                  setCurrentStep(idx);
                }}
                aria-current={isCurrent ? "step" : undefined}
                data-sound={isCurrent ? "tap" : "select"}
                data-sound-step={idx}
                className={`relative w-full text-left grid grid-cols-[24px_minmax(0,1fr)] @lg:grid-cols-[24px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-xl px-0 py-2 pr-3 transition-colors duration-[var(--m-t-hover)] ${
                  isCurrent ? "bg-[var(--surface-tile)]" : "hover:bg-[var(--surface-tile)]/60"
                }`}
              >
                <span aria-hidden="true" className="row-span-2 @lg:row-span-1 flex justify-center">
                  <span
                    className={`relative z-10 block w-3 h-3 rounded-full transition-[background-color,transform] duration-300 ease-[var(--m-ease-out)] ${
                      isCurrent
                        ? "bg-[var(--accent-color)] scale-125"
                        : isPassed
                          ? "bg-[var(--accent-color)]"
                          : "bg-[var(--border-hover)]"
                    }`}
                  />
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-[15px] font-medium leading-snug transition-colors ${
                      isCurrent ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {step.title}
                  </span>
                  <span className="block text-[13px] text-[var(--text-secondary)] leading-snug">
                    {step.tech}
                  </span>
                </span>
                <code className="col-start-2 @lg:col-start-3 justify-self-start @lg:justify-self-end font-mono text-[13px] text-[var(--text-secondary)] whitespace-nowrap">
                  {step.code}
                </code>
              </button>
            </li>
          );
        })}
      </ol>
      </div>

      <p
        key={activeStep.id}
        aria-live={userPicked ? "polite" : "off"}
        className="sm-caption min-h-[3.2em] text-[14px] leading-relaxed text-[var(--text-primary)]"
      >
        {activeStep.description}
      </p>
    </div>
  );
}
