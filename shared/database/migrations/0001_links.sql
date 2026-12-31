CREATE TYPE "public"."link_topic" AS ENUM('Engineering', 'Space', 'Software', 'Learning', 'Tools');--> statement-breakpoint
CREATE TABLE "link" (
	"url" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"topic" "link_topic" NOT NULL,
	"drawing" text NOT NULL,
	"added" timestamp with time zone NOT NULL,
	CONSTRAINT "link_drawing_unique" UNIQUE("drawing"),
	CONSTRAINT "link_title_must_not_be_empty" CHECK ("link"."title" ~ '\S'),
	CONSTRAINT "link_summary_must_be_one_short_sentence" CHECK ("link"."summary" ~ '^.{10,90}\.$'),
	CONSTRAINT "link_drawing_must_be_a_file_name" CHECK ("link"."drawing" ~ '^[a-z-]+$'),
	CONSTRAINT "link_url_must_start_with_https" CHECK ("link"."url" ~ '^https://'),
	CONSTRAINT "link_url_must_not_carry_a_tracking_code" CHECK ("link"."url" !~ '[?&](utm_|mc_|fbclid|gclid)')
);
