CREATE TABLE "typing_scores" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "typing_scores_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"visitor_id" uuid NOT NULL,
	"seconds" smallint NOT NULL,
	"wpm" smallint NOT NULL,
	"status" text DEFAULT 'visible' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "typing_scores_seconds" CHECK ("typing_scores"."seconds" in (15, 30)),
	CONSTRAINT "typing_scores_wpm" CHECK ("typing_scores"."wpm" between 1 and 300),
	CONSTRAINT "typing_scores_status" CHECK ("typing_scores"."status" in ('visible', 'hidden', 'pending'))
);
--> statement-breakpoint
ALTER TABLE "typing_scores" ADD CONSTRAINT "typing_scores_visitor_id_rec_visitors_id_fk" FOREIGN KEY ("visitor_id") REFERENCES "public"."rec_visitors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "typing_scores_visitor_seconds_idx" ON "typing_scores" USING btree ("visitor_id","seconds");--> statement-breakpoint
CREATE INDEX "typing_scores_board_idx" ON "typing_scores" USING btree ("seconds","wpm" DESC NULLS LAST,"created_at") WHERE "typing_scores"."status" = 'visible';