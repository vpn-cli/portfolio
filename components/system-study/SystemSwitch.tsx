"use client";

import { TransitionLink } from "@/components/motion/RouteTransition";

import "./switch.css";

// A project with a finished system page has two pages: its case study and the system behind it. This switch stands
// at the top of both, and says which one is open. (punkrose has its own switch, with other words.)
export function SystemSwitch({ slug, side }: { slug: string; side: "study" | "system" }) {
  const sides = [
    { id: "study", label: "Case study", href: `/work/${slug}` },
    { id: "system", label: "System design", href: `/work/${slug}/system` },
  ] as const;
  return (
    <div className="sy-switch" role="group" aria-label="The two pages of this project">
      {sides.map((each) => (
        <TransitionLink
          key={each.id}
          href={each.href}
          trackLocation="case_study_switch"
          trackLabel={each.label}
          className="sy-switch-side"
          aria-current={each.id === side ? "page" : undefined}
        >
          {each.label}
        </TransitionLink>
      ))}
    </div>
  );
}
