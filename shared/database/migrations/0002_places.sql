CREATE TYPE "public"."place_kind" AS ENUM('Food', 'Drinks', 'Sights', 'Towns', 'Stays', 'Shops', 'Travel', 'Work');--> statement-breakpoint
CREATE TABLE "area" (
	"name" text PRIMARY KEY NOT NULL,
	"within" text NOT NULL,
	"country" text,
	CONSTRAINT "area_must_have_a_name" CHECK ("area"."name" ~ '\S'),
	CONSTRAINT "area_must_be_within_something" CHECK ("area"."within" ~ '\S')
);
--> statement-breakpoint
CREATE TABLE "place" (
	"name" text NOT NULL,
	"area" text NOT NULL,
	"kind" "place_kind" NOT NULL,
	"latitude" double precision NOT NULL,
	"longitude" double precision NOT NULL,
	"town" text,
	"cuisine" text,
	"note" text,
	"closed" boolean DEFAULT false NOT NULL,
	CONSTRAINT "place_area_name_pk" PRIMARY KEY("area","name"),
	CONSTRAINT "place_must_have_a_name" CHECK ("place"."name" ~ '\S'),
	CONSTRAINT "place_must_be_on_earth" CHECK ("place"."latitude" between -90 and 90 and "place"."longitude" between -180 and 180)
);
--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_area_area_name_fk" FOREIGN KEY ("area") REFERENCES "public"."area"("name") ON DELETE no action ON UPDATE no action;