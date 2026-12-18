// The face and name a visitor posts as, remembered in this browser. The song picks and the typing
// board both use it, so someone who has done one is already filled in for the other.
import { isAvatarId, type AvatarId } from "@/lib/recs-shared";

const PROFILE_KEY = "recs:profile";

export interface Profile {
  name: string;
  avatar: AvatarId;
  tagline: string;
}

export function readProfile(): Profile | null {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "null");
    if (saved && typeof saved.name === "string" && saved.name && isAvatarId(saved.avatar)) {
      return { name: saved.name, avatar: saved.avatar, tagline: typeof saved.tagline === "string" ? saved.tagline : "" };
    }
  } catch {}
  return null;
}

export function saveProfile(profile: Profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {}
}
