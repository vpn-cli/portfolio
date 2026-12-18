CREATE TABLE "rec_visitors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"avatar" text NOT NULL,
	"tagline" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "song_recs" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "song_recs_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"visitor_id" uuid NOT NULL,
	"track_id" text,
	"track_title" text,
	"track_artists" text,
	"track_album" text,
	"track_artwork" text,
	"track_url" text,
	"note" text,
	"status" text DEFAULT 'visible' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "song_recs_has_content" CHECK ("song_recs"."track_id" is not null or "song_recs"."note" is not null),
	CONSTRAINT "song_recs_status" CHECK ("song_recs"."status" in ('visible', 'hidden', 'pending'))
);
--> statement-breakpoint
ALTER TABLE "song_recs" ADD CONSTRAINT "song_recs_visitor_id_rec_visitors_id_fk" FOREIGN KEY ("visitor_id") REFERENCES "public"."rec_visitors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "song_recs_visitor_track_idx" ON "song_recs" USING btree ("visitor_id","track_id") WHERE "song_recs"."track_id" is not null;