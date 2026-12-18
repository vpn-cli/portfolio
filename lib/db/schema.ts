import { sql } from "drizzle-orm";
import {
  pgTable,
  integer,
  bigint,
  smallint,
  index,
  text,
  date,
  timestamp,
  unique,
  uuid,
  uniqueIndex,
  check,
  jsonb,
} from "drizzle-orm/pg-core";
import type { TrackResult } from "../recs-shared";

// Legacy table for backwards compatibility
export const bytePats = pgTable("byte_pats", {
  id: integer("id").primaryKey().default(1),
  count: bigint("count", { mode: "number" }).notNull().default(0),
});

// Single-row global total pats
export const patsTotal = pgTable("pats_total", {
  id: integer("id").primaryKey().default(1),
  total: bigint("total", { mode: "number" }).notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Daily pats aggregated by geographic region (privacy-preserving: no IPs or identifiers stored)
export const patsDailyRegion = pgTable(
  "pats_daily_region",
  {
    day: date("day").notNull(),
    country: text("country").notNull().default("XX"),
    region: text("region"),
    city: text("city"),
    pats: integer("pats").notNull().default(0),
    requests: integer("requests").notNull().default(0),
  },
  (table) => [
    unique("pats_daily_region_unique_idx")
      .on(table.day, table.country, table.region, table.city)
      .nullsNotDistinct(),
  ]
);

// Someone who left a song or a note on the About page. There is no sign-in: the id is a random
// value kept in an httpOnly cookie, so it is never sent to anyone else.
export const recVisitors = pgTable("rec_visitors", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  avatar: text("avatar").notNull(),
  tagline: text("tagline"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// One row per song picked or note left. The track fields are copied from Spotify by the server
// when the row is written, so the list is one query and never calls Spotify to draw itself.
// The list reads newest first along the primary key; status = 'hidden' takes a row off it.
export const songRecs = pgTable(
  "song_recs",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    visitorId: uuid("visitor_id")
      .notNull()
      .references(() => recVisitors.id, { onDelete: "cascade" }),
    trackId: text("track_id"),
    trackTitle: text("track_title"),
    trackArtists: text("track_artists"),
    trackAlbum: text("track_album"),
    trackArtwork: text("track_artwork"),
    trackUrl: text("track_url"),
    note: text("note"),
    status: text("status").notNull().default("visible"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // A visitor can pick a song once. Also the index for "everything this visitor posted".
    uniqueIndex("song_recs_visitor_track_idx")
      .on(table.visitorId, table.trackId)
      .where(sql`${table.trackId} is not null`),
    check("song_recs_has_content", sql`${table.trackId} is not null or ${table.note} is not null`),
    check("song_recs_status", sql`${table.status} in ('visible', 'hidden', 'pending')`),
  ]
);

// What Spotify answered for a search, kept for a day. The same search by anyone, on any
// server, is answered from here instead of asking Spotify again. Rows a week old are swept
// out whenever a new one is written.
export const songSearches = pgTable("song_searches", {
  query: text("query").primaryKey(),
  tracks: jsonb("tracks").$type<TrackResult[]>().notNull(),
  fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
});

// A visitor's best score on the home page's typing test, posted once it beat Vipin. One row per
// visitor and length of test; a faster run replaces the score. The visitor is the same one the
// song picks know, so the name and face are shared. status = 'hidden' takes a row off the board.
export const typingScores = pgTable(
  "typing_scores",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    visitorId: uuid("visitor_id")
      .notNull()
      .references(() => recVisitors.id, { onDelete: "cascade" }),
    seconds: smallint("seconds").notNull(),
    wpm: smallint("wpm").notNull(),
    status: text("status").notNull().default("visible"),
    // When this score was set: a faster run moves it on.
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("typing_scores_visitor_seconds_idx").on(table.visitorId, table.seconds),
    // The board: the fastest visible scores for one length of test.
    index("typing_scores_board_idx")
      .on(table.seconds, table.wpm.desc(), table.createdAt)
      .where(sql`${table.status} = 'visible'`),
    check("typing_scores_seconds", sql`${table.seconds} in (15, 30)`),
    check("typing_scores_wpm", sql`${table.wpm} between 1 and 300`),
    check("typing_scores_status", sql`${table.status} in ('visible', 'hidden', 'pending')`),
  ]
);

export type BytePat = typeof bytePats.$inferSelect;
export type PatsTotal = typeof patsTotal.$inferSelect;
export type PatsDailyRegion = typeof patsDailyRegion.$inferSelect;
export type RecVisitor = typeof recVisitors.$inferSelect;
export type SongRec = typeof songRecs.$inferSelect;
export type TypingScore = typeof typingScores.$inferSelect;
