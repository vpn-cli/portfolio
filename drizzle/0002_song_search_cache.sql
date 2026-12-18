CREATE TABLE "song_searches" (
	"query" text PRIMARY KEY NOT NULL,
	"tracks" jsonb NOT NULL,
	"fetched_at" timestamp with time zone DEFAULT now() NOT NULL
);
