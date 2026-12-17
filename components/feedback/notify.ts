import { toast } from "sonner";
import { playSound } from "./sound";

// A toast for something the visitor just did, with the soft pop when sounds are on.
export function notify(message: string, description?: string) {
  toast(message, { description });
  playSound("pop");
}
