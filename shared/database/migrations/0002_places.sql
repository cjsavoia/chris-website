CREATE TYPE "public"."place_kind" AS ENUM('Food', 'Drinks', 'Sights', 'Towns', 'Stays', 'Shops', 'Travel', 'Work');--> statement-breakpoint
CREATE TABLE "area" (
	"name" text PRIMARY KEY NOT NULL,
	"within" text NOT NULL,
	"country" text NOT NULL,
	CONSTRAINT "area_must_have_a_name" CHECK ("area"."name" ~ '\S'),
	CONSTRAINT "area_must_be_within_something" CHECK ("area"."within" ~ '\S')
);
--> statement-breakpoint
CREATE TABLE "country" (
	"name" text PRIMARY KEY NOT NULL,
	CONSTRAINT "country_must_have_a_name" CHECK ("country"."name" ~ '\S')
);
--> statement-breakpoint
CREATE TABLE "landmark_street" (
	"area" text NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "landmark_street_area_name_pk" PRIMARY KEY("area","name"),
	CONSTRAINT "landmark_street_must_have_a_name" CHECK ("landmark_street"."name" ~ '\S')
);
--> statement-breakpoint
CREATE TABLE "neighborhood" (
	"area" text NOT NULL,
	"name" text NOT NULL,
	"latitude" double precision NOT NULL,
	"longitude" double precision NOT NULL,
	CONSTRAINT "neighborhood_area_name_pk" PRIMARY KEY("area","name"),
	CONSTRAINT "neighborhood_must_have_a_name" CHECK ("neighborhood"."name" ~ '\S'),
	CONSTRAINT "neighborhood_must_be_on_earth" CHECK ("neighborhood"."latitude" between -90 and 90 and "neighborhood"."longitude" between -180 and 180)
);
--> statement-breakpoint
CREATE TABLE "place" (
	"name" text NOT NULL,
	"area" text NOT NULL,
	"kind" "place_kind" NOT NULL,
	"latitude" double precision NOT NULL,
	"longitude" double precision NOT NULL,
	"neighborhood" text,
	"town" text,
	"cuisine" text,
	"note" text,
	"closed" boolean DEFAULT false NOT NULL,
	CONSTRAINT "place_area_name_pk" PRIMARY KEY("area","name"),
	CONSTRAINT "place_must_have_a_name" CHECK ("place"."name" ~ '\S'),
	CONSTRAINT "place_must_be_on_earth" CHECK ("place"."latitude" between -90 and 90 and "place"."longitude" between -180 and 180)
);
--> statement-breakpoint
ALTER TABLE "area" ADD CONSTRAINT "area_country_country_name_fk" FOREIGN KEY ("country") REFERENCES "public"."country"("name") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "landmark_street" ADD CONSTRAINT "landmark_street_area_area_name_fk" FOREIGN KEY ("area") REFERENCES "public"."area"("name") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "neighborhood" ADD CONSTRAINT "neighborhood_area_area_name_fk" FOREIGN KEY ("area") REFERENCES "public"."area"("name") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_area_area_name_fk" FOREIGN KEY ("area") REFERENCES "public"."area"("name") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_must_be_in_a_neighborhood_of_its_area" FOREIGN KEY ("area","neighborhood") REFERENCES "public"."neighborhood"("area","name") ON DELETE no action ON UPDATE no action;