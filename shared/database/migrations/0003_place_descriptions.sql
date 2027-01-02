ALTER TABLE "area" ADD COLUMN "city" text;--> statement-breakpoint
ALTER TABLE "area" ADD COLUMN "region" text;--> statement-breakpoint
ALTER TABLE "place" ADD COLUMN "region" text;--> statement-breakpoint
ALTER TABLE "place" ADD COLUMN "street" text;--> statement-breakpoint
ALTER TABLE "place" ADD COLUMN "locality" text;--> statement-breakpoint
ALTER TABLE "place" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_must_say_what_it_is" CHECK ("place"."closed" or "place"."description" is not null);--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_description_must_be_one_short_phrase" CHECK ("place"."description" ~ '^[[:upper:][:digit:]].{1,69}[^.!]$');--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_street_must_come_with_its_town" CHECK (num_nonnulls("place"."street", "place"."locality") in (0, 2));--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_street_must_not_be_empty" CHECK ("place"."street" ~ '\S');