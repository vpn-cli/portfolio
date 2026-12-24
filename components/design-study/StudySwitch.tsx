"use client";

import { TransitionLink } from "@/components/motion/RouteTransition";

const SIDES = [
  { id: "design", label: "Design", href: "/work/punkrose" },
  { id: "system", label: "System", href: "/work/punkrose/system" },
] as const;

// punkrose has two pages: the design study and the system behind it. This switch stands at the top of
// both, and says which one is open.
export function StudySwitch({ side }: { side: "design" | "system" }) {
  return (
    <div className="ds-switch" role="group" aria-label="The two pages of this project">
      {SIDES.map((each) => (
        <TransitionLink
          key={each.id}
          href={each.href}
          trackLocation="case_study_switch"
          trackLabel={each.label}
          className="ds-switch-side"
          aria-current={each.id === side ? "page" : undefined}
        >
          {each.label}
        </TransitionLink>
      ))}
    </div>
  );
}
