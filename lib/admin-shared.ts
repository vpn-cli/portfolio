// Shared by the owner's page at /admin and its server actions. Nothing here may import server code.
import type { Rec } from "./recs-shared";

export const PICK_STATUSES = ["visible", "pending", "hidden"] as const;
export type PickStatus = (typeof PICK_STATUSES)[number];

export const isPickStatus = (value: unknown): value is PickStatus =>
  typeof value === "string" && (PICK_STATUSES as readonly string[]).includes(value);

/** A song pick as the admin page shows it: what the public list shows, and what only the owner needs. */
export interface AdminPick extends Omit<Rec, "pending"> {
  status: PickStatus;
  /** The same visitor's other picks and typing board scores. Their name and face show on all of them. */
  otherPicks: number;
  scores: number;
}

/** What an edit does to the pick's song. */
export type SongChange = { kind: "keep" } | { kind: "remove" } | { kind: "new"; id: string };

export interface PickEditInput {
  id: number;
  name: string;
  avatar: string;
  tagline: string;
  note: string;
  song: SongChange;
}

export type ActionResult = { ok: true } | { error: string };
export type SignInState = { error: string } | null;
