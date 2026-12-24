CREATE TABLE "website" (
	"url" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"made_for" text NOT NULL,
	"summary" text NOT NULL,
	"note" text,
	CONSTRAINT "website_name_unique" UNIQUE("name"),
	CONSTRAINT "website_url_must_start_with_https" CHECK ("website"."url" ~ '^https://'),
	CONSTRAINT "website_url_must_not_carry_a_tracking_code" CHECK ("website"."url" !~ '[?&](utm_|mc_|fbclid|gclid)')
);
--> statement-breakpoint
CREATE TABLE "experience" (
	"position" smallint PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"organization" text NOT NULL,
	"link" text,
	"joined" smallint,
	"departed" smallint,
	CONSTRAINT "experience_must_have_a_year" CHECK (num_nonnulls("experience"."joined", "experience"."departed") > 0),
	CONSTRAINT "experience_must_join_before_leaving" CHECK ("experience"."joined" <= "experience"."departed"),
	CONSTRAINT "experience_link_must_start_with_https" CHECK ("experience"."link" ~ '^https://'),
	CONSTRAINT "experience_link_must_not_carry_a_tracking_code" CHECK ("experience"."link" !~ '[?&](utm_|mc_|fbclid|gclid)')
);
