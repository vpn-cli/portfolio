// The longer story, set large under the hero.
export function AboutIntro() {
  return (
    <section
      aria-labelledby="about-background-heading"
      data-story="about-background"
      className="about-section pt-[clamp(5rem,9vw,8.5rem)]"
    >
      <h2
        id="about-background-heading"
        data-sr="rise"
        className="font-display text-[clamp(2.25rem,6vw,5.75rem)] font-normal leading-[0.95] tracking-[-0.055em] text-[var(--text-primary)]"
      >
        <span>Backend first, design on the side</span>
      </h2>

      <div className="mt-10 grid gap-x-12 gap-y-7 sm:mt-12 lg:grid-cols-12 lg:items-start">
        <p
          data-sr
          className="max-w-[46ch]! text-[clamp(1.3125rem,2.3vw,2.125rem)] leading-[1.2]! tracking-[-0.02em] text-[var(--text-primary)] lg:col-span-8"
        >
          My degree is in chemical engineering. Most of what I build runs on Kafka, WebSockets and
          Postgres.
        </p>
        <p data-sr className="max-w-[48ch]! text-[18px] leading-[1.6]! text-[var(--text-primary)] lg:col-span-4">
          I also do design work on the side. Recent projects include StreamMart, an e-commerce
          backend that uses a transactional outbox to get order events into Kafka, and Sportz, a
          WebSocket server that pushes live match scores. Away from code, I&apos;ve led design for
          campus groups like the Manga &amp; Anime Society and Illumination Magazine.
        </p>
      </div>
    </section>
  );
}
