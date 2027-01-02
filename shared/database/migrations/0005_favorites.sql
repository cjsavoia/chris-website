CREATE TABLE "favorite" (
	"area" text NOT NULL,
	"name" text NOT NULL,
	"top" integer,
	CONSTRAINT "favorite_area_name_pk" PRIMARY KEY("area","name"),
	CONSTRAINT "favorite_must_not_share_its_top_spot" UNIQUE("area","top"),
	CONSTRAINT "favorite_must_be_in_the_top_three" CHECK ("favorite"."top" between 1 and 3)
);
--> statement-breakpoint
ALTER TABLE "area" ALTER COLUMN "part" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."area_part";--> statement-breakpoint
CREATE TYPE "public"."area_part" AS ENUM('New England', 'Mid-Atlantic', 'South', 'Midwest', 'Mountain West', 'West Coast', 'Pacific Northwest', 'Europe', 'Latin America', 'Canada', 'Asia');--> statement-breakpoint
ALTER TABLE "area" ALTER COLUMN "part" SET DATA TYPE "public"."area_part" USING "part"::"public"."area_part";--> statement-breakpoint
ALTER TABLE "town" ADD COLUMN "description" text NOT NULL;--> statement-breakpoint
ALTER TABLE "favorite" ADD CONSTRAINT "favorite_must_be_a_place" FOREIGN KEY ("area","name") REFERENCES "public"."place"("area","name") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "town" ADD CONSTRAINT "town_description_must_be_one_short_phrase" CHECK ("town"."description" ~ '^[[:upper:][:digit:]].{1,69}[^.!]$');