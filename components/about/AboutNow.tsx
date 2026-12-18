"use client";

import { ArrowDown, BookOpen, Moon, Sun } from "lucide-react";
import { NowPlaying } from "@/components/music/NowPlaying";
import { useIndiaTime } from "@/components/contact/useIndiaTime";

const LEARNING = [
  { topic: "Kafka", detail: "Partition assignment, consumer group rebalances and idempotent producers." },
  { topic: "Kubernetes", detail: "Helm charts, health probes and rolling deploys without downtime." },
];

export function AboutNow() {
  const time = useIndiaTime();

  return (
    <section aria-labelledby="now-heading" data-story="about-now" className="about-section pt-[clamp(4rem,7vw,7rem)]">
      <h2
        id="now-heading"
        data-sr="rise"
        className="font-display text-[clamp(2.25rem,6vw,5.75rem)] font-normal leading-[0.95] tracking-[-0.055em]"
      >
        <span>Right now</span>
      </h2>

      <div className="now-grid" data-sr>
        <NowPlaying />

        <article className="now-card">
          <h3 className="now-label">
            <BookOpen aria-hidden="true" />
            Learning
          </h3>
          <ul className="grid gap-5">
            {LEARNING.map((item) => (
              <li key={item.topic}>
                <p className="now-topic">{item.topic}</p>
                <p className="now-text">{item.detail}</p>
              </li>
            ))}
          </ul>
        </article>

        <article className="now-card">
          <h3 className="now-label">
            {time && !time.isDay ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
            My time in India
          </h3>
          <div>
            <p className="now-clock">{time?.clock ?? "\u00a0"}</p>
            <p className="now-text">
              {time ? (time.isAsleep ? "Probably asleep. I reply in the morning." : "I usually reply within a day.") : "\u00a0"}
            </p>
          </div>
        </article>
      </div>

      <a className="about-link mt-6" href="#songs" data-sr>
        Tell me what to play next
        <ArrowDown aria-hidden="true" size={17} />
      </a>
    </section>
  );
}
