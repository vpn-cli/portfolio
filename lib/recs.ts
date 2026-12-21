// Server only: checks what a visitor sends before it is stored and shown to everyone else.
import { z } from "zod";
import { AVATAR_IDS, REC_LIMITS, isAvatarId, type Rec } from "./recs-shared";

export const VISITOR_COOKIE = "rec_vid";
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const SPOTIFY_ID = /^[0-9A-Za-z]{22}$/;

// Control characters, zero-width characters and the bidi overrides that can reorder a line.
const INVISIBLE = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff]/g;
// The wall is not a place to advertise: no addresses, with or without the scheme.
const LINK =
  /(https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(?:com|net|org|io|co|in|me|app|dev|info|biz|xyz|top|link|site|online|shop|store|ru|cn|ly|gg|tv|ai)\b)/i;
// The same character eight or more times in a row is keyboard mashing.
const MASHED = /(.)\1{7,}/u;

/** One tidy line: normalised, no invisible characters, single spaces. */
export function cleanLine(value: string) {
  return value.normalize("NFKC").replace(INVISIBLE, " ").replace(/\s+/g, " ").trim();
}

/** A line of visitor text, tidied, then held to `max` characters with no links and no mashing. */
export const line = (max: number, what: string) =>
  z
    .string()
    .max(max * 4, `${what} is too long.`)
    .transform(cleanLine)
    .refine((value) => [...value].length <= max, `${what} can be up to ${max} characters.`)
    .refine((value) => !LINK.test(value), "Links can’t be posted here.")
    .refine((value) => !MASHED.test(value), `${what} doesn’t look right.`);

/** The face and name a visitor posts as, on the song picks and the typing board alike. */
export const ProfileInput = z.object({
  name: line(REC_LIMITS.name, "Your name").refine((value) => value.length > 0, "Add your name."),
  avatar: z.enum(AVATAR_IDS, { message: "Pick one of the avatars." }),
  tagline: line(REC_LIMITS.tagline, "The line about you")
    .optional()
    .transform((value) => value || null),
});

export const RecInput = z
  .object({
    profile: ProfileInput,
    trackId: z
      .string()
      .regex(SPOTIFY_ID, "That song isn’t one Spotify knows.")
      .optional()
      .transform((value) => value ?? null),
    note: line(REC_LIMITS.note, "Your note")
      .optional()
      .transform((value) => value || null),
  })
  .refine((value) => value.trackId || value.note, { message: "Pick a song or write a note.", path: ["note"] });

export type RecInput = z.infer<typeof RecInput>;

/** The first problem, in words a visitor can act on. */
export const firstIssue = (error: z.ZodError) => error.issues[0]?.message ?? "That didn’t go through.";

/** New picks wait for approval when RECS_MODERATION=hold; otherwise they show at once. */
export const newRecStatus = () => (process.env.RECS_MODERATION === "hold" ? "pending" : "visible");

/** The columns the list reads, and the row they come back as. */
export interface RecRow {
  id: number;
  name: string;
  avatar: string;
  tagline: string | null;
  trackId: string | null;
  trackTitle: string | null;
  trackArtists: string | null;
  trackAlbum: string | null;
  trackArtwork: string | null;
  trackUrl: string | null;
  note: string | null;
  createdAt: Date;
}

export function toRec(row: RecRow): Rec {
  return {
    id: row.id,
    name: row.name,
    avatar: isAvatarId(row.avatar) ? row.avatar : AVATAR_IDS[0],
    tagline: row.tagline,
    track:
      row.trackId && row.trackTitle && row.trackUrl
        ? {
            id: row.trackId,
            title: row.trackTitle,
            artists: row.trackArtists ?? "",
            album: row.trackAlbum ?? "",
            artwork: row.trackArtwork,
            url: row.trackUrl,
          }
        : null,
    note: row.note,
    at: row.createdAt.toISOString(),
  };
}
