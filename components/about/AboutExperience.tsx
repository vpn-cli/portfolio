interface ExperienceEntry {
  company: string;
  role: string;
  period: string;
  type: string;
  highlights: string[];
  stack: string[];
}

const experiences: ExperienceEntry[] = [
  {
    company: "Clairvyn AI",
    role: "Full-Stack Developer Intern",
    period: "May 2026 to Jul 2026",
    type: "AI floor-planning platform",
    highlights: [
      "Built the Next.js control panels people use to generate floor plans.",
      "Added paid subscriptions through the Paytm gateway, including webhook handling.",
      "Set up GitHub Actions to build Docker images and deploy them to AWS EC2.",
      "Fixed N+1 queries in the Node.js backend that were slowing down database calls.",
    ],
    stack: ["Next.js", "Node.js", "Docker", "AWS EC2", "Paytm API", "PostgreSQL", "GitHub Actions"],
  },
  {
    company: "Unnati",
    role: "Frontend Engineering Intern",
    period: "Mar 2025 to May 2025",
    type: "SME onboarding platform",
    highlights: [
      "Built the admin dashboard, with data tables and filters.",
      "Built a React component library that other internal tools now use.",
      "Audited components against WCAG 2.1 AA and fixed the issues I found.",
    ],
    stack: ["React", "TypeScript", "Tailwind CSS", "WCAG 2.1 AA", "Design Systems"],
  },
];

export function AboutExperience() {
  return (
    <section aria-labelledby="experience-heading" className="about-section">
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
