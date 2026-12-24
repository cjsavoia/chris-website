CREATE TABLE "link" (
	"url" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"author" text NOT NULL,
	"summary" text NOT NULL,
	"excerpt" text,
	"original" text,
	CONSTRAINT "link_url_must_start_with_https" CHECK ("link"."url" ~ '^https://'),
	CONSTRAINT "link_url_must_not_carry_a_tracking_code" CHECK ("link"."url" !~ '[?&](utm_|mc_|fbclid|gclid)')
);
--> statement-breakpoint
CREATE TABLE "note" (
	"id" text PRIMARY KEY NOT NULL,
	"added" timestamp with time zone NOT NULL,
	"topic" text NOT NULL,
	"words" text,
	"link" text,
	CONSTRAINT "note_link_unique" UNIQUE("link"),
	CONSTRAINT "note_id_must_be_lowercase_words_and_dashes" CHECK ("note"."id" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "note_must_have_words_or_a_link" CHECK (num_nonnulls("note"."words", "note"."link") > 0)
);
--> statement-breakpoint
CREATE TABLE "note_vector" (
	"note" text PRIMARY KEY NOT NULL,
	"measured" text NOT NULL,
	"direction" vector(384) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "topic" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "topic_name_unique" UNIQUE("name")
);
--> statement-breakpoint
ALTER TABLE "note" ADD CONSTRAINT "note_topic_topic_id_fk" FOREIGN KEY ("topic") REFERENCES "public"."topic"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "note" ADD CONSTRAINT "note_link_link_url_fk" FOREIGN KEY ("link") REFERENCES "public"."link"("url") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "note_vector" ADD CONSTRAINT "note_vector_note_note_id_fk" FOREIGN KEY ("note") REFERENCES "public"."note"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE VIEW "public"."note_meaning" AS (select "note"."id", concat_ws(E'\n', "link"."title", "link"."summary", "note"."words") as "text" from "note" left join "link" on "note"."link" = "link"."url");