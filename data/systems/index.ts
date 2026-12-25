// The projects that have a system page: /work/<slug>/system. A page whose `ready` is false is shown
// by the dev server only: the build answers "not found", the sitemap leaves it out and nothing links to it.

import type { SystemPage } from "@/components/system-study/types";
import { appforgeSystem } from "./appforge";
import { kitSystem } from "./kit";
import { socketsSystem } from "./sockets";
import { streamMartSystem } from "./stream-mart";
import { woodnoteSystem } from "./woodnote";

// The kit is an example of every block. It is never ready, so only the dev server shows it.
const PAGES: SystemPage[] = [appforgeSystem, socketsSystem, streamMartSystem, woodnoteSystem, kitSystem];

const building = process.env.NODE_ENV === "production";

/** The system pages that may be shown now. */
export const shownSystemPages = (): SystemPage[] => PAGES.filter((page) => page.ready || !building);

/** The system page of a project, if it may be shown now. */
export const systemPage = (slug: string): SystemPage | undefined => shownSystemPages().find((page) => page.slug === slug);

/** The projects whose system page is finished: for the sitemap, and for the switch on a case study. */
export const readySystemSlugs = (): string[] => PAGES.filter((page) => page.ready).map((page) => page.slug);
