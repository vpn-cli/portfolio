const FOCUS = [
  {
    topic: "Kafka",
    detail:
      "How partitions get assigned, what happens during a consumer group rebalance, and how to make producers idempotent.",
  },
  {
    topic: "Kubernetes",
    detail: "Helm charts, health probes, and rolling deploys without downtime.",
  },
];

export function AboutCurrentFocus() {
  return (
    <section aria-labelledby="current-focus-heading" className="about-section">
      <h2
        id="current-focus-heading"
        data-sr="rise"
        className="font-display text-[clamp(2.25rem,6vw,5.75rem)] font-normal leading-[0.95] tracking-[-0.055em] text-[var(--text-primary)]"
      >
        <span>What I&apos;m learning now</span>
      </h2>

      <div className="mt-12 grid gap-4 sm:mt-14 md:grid-cols-2 md:gap-5">
        {FOCUS.map((item) => (
          <article
            key={item.topic}
            data-sr
            className="flex min-h-[200px] flex-col justify-between gap-10 rounded-[28px] bg-[var(--surface-tile)] p-7 sm:rounded-[36px] sm:p-10"
          >
            <h3 className="font-display text-[clamp(1.625rem,2.6vw,2.375rem)] font-normal leading-[1] tracking-[-0.035em] text-[var(--text-primary)]">
              {item.topic}
            </h3>
            <p className="max-w-[40ch]! text-[18px] leading-[1.55]! text-[var(--text-primary)]">{item.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
