CREATE TABLE "organization" (
	"name" text PRIMARY KEY NOT NULL,
	"position" smallint NOT NULL,
	"link" text,
	"joined" smallint,
	"departed" smallint,
	CONSTRAINT "organization_position_unique" UNIQUE("position"),
	CONSTRAINT "organization_must_have_a_year" CHECK (num_nonnulls("organization"."joined", "organization"."departed") > 0),
	CONSTRAINT "organization_must_join_before_leaving" CHECK ("organization"."joined" <= "organization"."departed"),
	CONSTRAINT "organization_link_must_start_with_https" CHECK ("organization"."link" ~ '^https://'),
	CONSTRAINT "organization_link_must_not_carry_a_tracking_code" CHECK ("organization"."link" !~ '[?&](utm_|mc_|fbclid|gclid)')
);
--> statement-breakpoint
CREATE TABLE "role" (
	"organization" text NOT NULL,
	"position" smallint NOT NULL,
	"title" text NOT NULL,
	"started" smallint,
	"ended" smallint,
	CONSTRAINT "role_organization_position_pk" PRIMARY KEY("organization","position"),
	CONSTRAINT "role_must_have_a_year" CHECK (num_nonnulls("role"."started", "role"."ended") > 0),
	CONSTRAINT "role_must_start_before_ending" CHECK ("role"."started" <= "role"."ended")
);
--> statement-breakpoint
CREATE TABLE "website" (
	"url" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"made_for" text NOT NULL,
	"note" text,
	CONSTRAINT "website_name_unique" UNIQUE("name"),
	CONSTRAINT "website_url_must_start_with_https" CHECK ("website"."url" ~ '^https://'),
	CONSTRAINT "website_url_must_not_carry_a_tracking_code" CHECK ("website"."url" !~ '[?&](utm_|mc_|fbclid|gclid)')
);
--> statement-breakpoint
ALTER TABLE "role" ADD CONSTRAINT "role_organization_organization_name_fk" FOREIGN KEY ("organization") REFERENCES "public"."organization"("name") ON DELETE no action ON UPDATE no action;