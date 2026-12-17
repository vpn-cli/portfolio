import { experiences } from "@/content/experience";

export function AboutExperience() {
  return (
    <section aria-labelledby="experience-heading" data-story="about-experience" className="about-section">
      <h2
        id="experience-heading"
        data-sr="rise"
        className="font-display text-[clamp(2.25rem,6vw,5.75rem)] font-normal leading-[0.95] tracking-[-0.055em] text-[var(--text-primary)]"
      >
        <span>Experience</span>
      </h2>

      <div className="mt-12 space-y-6 sm:mt-14">
        {experiences.map((exp) => (
          <article
            key={exp.company}
            data-sr
            className="grid gap-x-12 gap-y-8 rounded-[28px] bg-[var(--surface-tile)] p-6 sm:rounded-[36px] sm:p-10 lg:grid-cols-12 lg:p-12"
          >
            <div className="lg:col-span-5">
              <h3 className="text-[clamp(1.625rem,2.6vw,2.375rem)] font-normal leading-[1.05] tracking-[-0.035em] text-[var(--text-primary)]">
                {exp.company}
              </h3>
              <p className="mt-3 text-[18px] font-medium text-[var(--text-primary)]">{exp.role}</p>
              <ul aria-label="Dates and team" className="mt-5 flex flex-wrap gap-2">
                <li className="pill pill-canvas">
                  <time>{exp.period}</time>
                </li>
                <li className="pill pill-canvas">{exp.type}</li>
              </ul>
            </div>

            <div className="lg:col-span-7">
              <ul className="space-y-3.5">
                {exp.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-start gap-3.5 text-[18px] leading-[1.55] text-[var(--text-primary)]"
                  >
                    <span
                      className="mt-[0.6em] h-[7px] w-[7px] shrink-0 rounded-full bg-[var(--warm-signal)]"
                      aria-hidden="true"
                    />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <ul aria-label={`Stack at ${exp.company}`} className="mt-8 flex flex-wrap gap-2">
                {exp.stack.map((tool) => (
                  <li key={tool} className="pill pill-canvas">
                    {tool}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
