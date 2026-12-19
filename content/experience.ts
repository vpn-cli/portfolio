/** A résumé bullet, word for word. `figure` is the number it already states, shown large beside it. */
export interface Highlight {
  text: string;
  figure?: string;
}

export interface ExperienceEntry {
  company: string;
  role: string;
  period: string;
  type: string;
  highlights: Highlight[];
  stack: string[];
}

export const experiences: ExperienceEntry[] = [
  {
    company: "Clairvyn AI",
    role: "Full-Stack Developer Intern",
    period: "May 2026 to Jul 2026",
    type: "AI floor-planning platform",
    highlights: [
      {
        figure: "150+",
        text: "Launched subscription billing for 150+ beta users, with the Paytm gateway behind a secure paywall.",
      },
      {
        figure: "~50%",
        text: "Cut latency on core API endpoints by about 50% by collapsing N+1 queries into two batched database calls.",
      },
      {
        figure: "40%",
        text: "Cut deploy time by 40% by moving AWS EC2 releases from manual steps to a Dockerized GitHub Actions pipeline.",
      },
      { figure: "15+", text: "Shipped 15+ responsive Next.js panels and owned both the UI and the data fetching." },
    ],
    stack: ["Next.js", "Node.js", "Docker", "AWS EC2", "Paytm API", "PostgreSQL", "GitHub Actions"],
  },
  {
    company: "Unnati",
    role: "Frontend Engineering Intern",
    period: "Mar 2025 to May 2025",
    type: "SME onboarding platform",
    highlights: [
      {
        text: "Delivered the admin dashboard for multi-step SME registration, with reusable React components and custom hooks.",
      },
      { figure: "20+", text: "Built a shared React component library, shaped by 20+ user interviews." },
      { figure: "WCAG 2.1", text: "Built components to WCAG 2.1 guidelines so the core screens work with screen readers." },
    ],
    stack: ["React", "TypeScript", "Tailwind CSS", "WCAG 2.1", "Design Systems"],
  },
];
