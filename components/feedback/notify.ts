import { toast } from "sonner";
import { playSound } from "./sound";

/** How the toast sounds: what it reports, or "none" when the action already made its own sound. */
export type NotifyTone = "notice" | "success" | "copy" | "error" | "none";

// A toast for something the visitor just did, heard when sounds are on.
export function notify(message: string, description?: string, tone: NotifyTone = "notice") {
  toast(message, { description });
  if (tone !== "none") playSound(tone);
}
