CREATE TABLE "link" (
	"url" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"added" timestamp with time zone NOT NULL,
	CONSTRAINT "link_title_must_not_be_empty" CHECK ("link"."title" ~ '\S'),
	CONSTRAINT "link_url_must_start_with_https" CHECK ("link"."url" ~ '^https://'),
	CONSTRAINT "link_url_must_not_carry_a_tracking_code" CHECK ("link"."url" !~ '[?&](utm_|mc_|fbclid|gclid)')
);
