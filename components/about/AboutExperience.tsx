import { experiences } from "@/content/experience";
import { hand } from "@/components/surfaces/hand";
import { CountUp } from "./CountUp";

// Each job on its own colour, the way the home page gives each project one: the most recent on ink,
// the one before on coral. The figures a bullet already states are set large, with the bullet under them.
const TONES = ["ink", "coral"] as const;

export function AboutExperience() {
  return (
    <section
      aria-labelledby="experience-heading"
      data-story="about-experience"
      className={`about-section ${hand.variable}`}
    >
      <h2
        id="experience-heading"
        data-sr="rise"
        className="font-display text-[clamp(2.25rem,6vw,5.75rem)] font-normal leading-[0.95] tracking-[-0.055em] text-[var(--text-primary)]"
      >
        <span>Experience</span>
      </h2>

      <div className="xp-list">
        {experiences.map((exp, i) => {
          const figures = exp.highlights.filter((h) => h.figure);
          const lines = exp.highlights.filter((h) => !h.figure);
          return (
            <article
              key={exp.company}
              data-sr
              className="xp-card paper-grain"
              data-tone={TONES[i % TONES.length]}
            >
              <header className="xp-head">
                <p className="xp-type">
                  <span>{exp.type}</span>
                  <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M2 7C16 1 28 11 44 6S74 1 90 6s30 5 46 0 32-5 62 1" />
                  </svg>
                </p>
                <div className="xp-title">
                  <h3 className="xp-company">{exp.company}</h3>
                  <p className="xp-role">{exp.role}</p>
                </div>
                <p className="xp-period">
                  <time>{exp.period}</time>
                </p>
              </header>

              {lines.map((h) => (
                <p key={h.text} className="xp-lead">
                  {h.text}
                </p>
              ))}

              <ul className="xp-figures" data-count={figures.length}>
                {figures.map((h) => (
                  <li key={h.text} className="xp-figure">
                    <CountUp
                      value={h.figure!}
                      className={`xp-num${h.figure!.length > 4 ? " xp-num-long" : ""}`}
                    />
                    <p className="xp-text">{h.text}</p>
                  </li>
                ))}
              </ul>

              <p className="xp-stack">
                <span className="sr-only">Stack: </span>
                {exp.stack.join(" · ")}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
