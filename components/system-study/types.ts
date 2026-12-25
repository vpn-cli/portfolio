// How the system page of a project is described. A project writes one object of the type SystemPage
// in data/systems/<slug>.ts and adds it to data/systems/index.ts. The page is then /work/<slug>/system.
// README.md beside this file shows how.

import type { BoardData } from "./board/types";

export interface SystemPage {
  /** The project's slug, as in data/projects.ts: the page is /work/<slug>/system. */
  slug: string;
  /** False keeps the page out of the build, out of the sitemap and out of every link. The dev server shows it. */
  ready: boolean;
  /** The project's name, as on its case study. */
  title: string;
  /** One sentence under the name: what this page shows. */
  lead: string;
  /** For search engines and link previews, in plain English. It names "high level" and "low level" once. */
  description: string;
  /** The whiteboard: the parts of the system, and the journeys through them. */
  board: BoardData;
}
