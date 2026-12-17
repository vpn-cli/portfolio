"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { registerGSAPPlugins } from "@/lib/motion";
import type { GithubActivity } from "@/lib/github";

const CELL = 10;
const PITCH = 13;

// A year of days in weekly columns, which fill in from the oldest week as the card arrives.
export function ContributionGraph({ days, total }: Pick<GithubActivity, "days" | "total">) {
  const svgRef = useRef<SVGSVGElement>(null);

  const weeks: { date: string; level: number }[][] = [];
  days.forEach((day) => {
    const weekday = new Date(`${day.date}T00:00:00Z`).getUTCDay();
    if (weekday === 0 || weeks.length === 0) weeks.push([]);
    weeks[weeks.length - 1].push(day);
  });

  useGSAP(
    () => {
      registerGSAPPlugins();
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("g", {
          autoAlpha: 0,
          y: 10,
          duration: 0.5,
          ease: "power3.out",
          stagger: 0.014,
          scrollTrigger: { trigger: svgRef.current, start: "top 88%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: svgRef }
  );

  return (
    <div className="gh-graph">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${weeks.length * PITCH - (PITCH - CELL)} ${7 * PITCH - (PITCH - CELL)}`}
        role="img"
        aria-label={`${total.toLocaleString("en-US")} GitHub contributions over the last year, one square per day`}
      >
        {weeks.map((week, column) => (
          <g key={week[0].date}>
            {week.map((day) => (
              <rect
                key={day.date}
                x={column * PITCH}
                y={new Date(`${day.date}T00:00:00Z`).getUTCDay() * PITCH}
                width={CELL}
                height={CELL}
                rx={3}
                data-level={day.level}
              />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
