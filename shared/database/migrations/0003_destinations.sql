CREATE TYPE "public"."place_copies" AS ENUM('Address', 'Name', 'Position');--> statement-breakpoint
CREATE TYPE "public"."area_level" AS ENUM('City', 'Region', 'Island');--> statement-breakpoint
CREATE TYPE "public"."area_part" AS ENUM('New England', 'Europe', 'Big US cities', 'Smaller US cities and beaches', 'Canada, Mexico and beyond');--> statement-breakpoint
CREATE TABLE "town" (
	"area" text NOT NULL,
	"name" text NOT NULL,
	"latitude" double precision NOT NULL,
	"longitude" double precision NOT NULL,
	"is_work" boolean NOT NULL,
	CONSTRAINT "town_area_name_pk" PRIMARY KEY("area","name"),
	CONSTRAINT "town_must_have_a_name" CHECK ("town"."name" ~ '\S'),
	CONSTRAINT "town_must_be_on_earth" CHECK ("town"."latitude" between -90 and 90 and "town"."longitude" between -180 and 180)
);
--> statement-breakpoint
ALTER TABLE "place" ALTER COLUMN "kind" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."place_kind";--> statement-breakpoint
CREATE TYPE "public"."place_kind" AS ENUM('Food', 'Drinks', 'Sights', 'Stays', 'Shops', 'Travel', 'Work');--> statement-breakpoint
ALTER TABLE "place" ALTER COLUMN "kind" SET DATA TYPE "public"."place_kind" USING "kind"::"public"."place_kind";--> statement-breakpoint
ALTER TABLE "area" ADD COLUMN "region" text;--> statement-breakpoint
ALTER TABLE "area" ADD COLUMN "level" "area_level" NOT NULL;--> statement-breakpoint
ALTER TABLE "area" ADD COLUMN "part" "area_part" NOT NULL;--> statement-breakpoint
ALTER TABLE "place" ADD COLUMN "region" text;--> statement-breakpoint
ALTER TABLE "place" ADD COLUMN "street" text;--> statement-breakpoint
ALTER TABLE "place" ADD COLUMN "locality" text;--> statement-breakpoint
ALTER TABLE "place" ADD COLUMN "copies" "place_copies" NOT NULL;--> statement-breakpoint
ALTER TABLE "place" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "town" ADD CONSTRAINT "town_area_area_name_fk" FOREIGN KEY ("area") REFERENCES "public"."area"("name") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "area" ADD CONSTRAINT "area_must_not_be_a_catch_all" CHECK ("area"."name" !~* '\m(others?|more|misc|miscellaneous|rest|various|elsewhere|small(er)? towns?)\M');--> statement-breakpoint
ALTER TABLE "area" ADD CONSTRAINT "area_in_the_united_states_must_say_its_state" CHECK ("area"."country" <> 'United States' or "area"."within" <> "area"."country");--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_name_must_be_what_people_call_it" CHECK ("place"."closed" or (length("place"."name") <= 36 and "place"."name" !~ ' - |[()]|\m(Inc|LLC|Corp|A/S|S\.R\.L|Autograph Collection)\M'));--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_cuisine_must_match_food_or_drinks" CHECK ("place"."closed" or case "place"."kind"
        when 'Food' then "place"."cuisine" is not null and "place"."cuisine" in ('American', 'Argentine', 'Asian fusion', 'Austrian', 'Bakery', 'Bar and grill', 'Barbecue', 'Breakfast', 'Burgers', 'Butcher', 'Café', 'Cajun and Creole', 'Canadian', 'Caribbean', 'Cheese', 'Chinese', 'Chocolate', 'Coffee', 'Crêpes', 'Cuban', 'Deli', 'Diner', 'Donuts', 'Falafel', 'Farm stand', 'Fast food', 'Fish and chips', 'Food hall', 'Food market', 'French', 'Gastropub', 'German', 'Greek', 'Hawaiian', 'Ice cream', 'Indian', 'International', 'Irish', 'Israeli', 'Italian', 'Japanese', 'Korean', 'Lebanese', 'Mediterranean', 'Mexican', 'Peruvian', 'Pizza', 'Portuguese', 'Ramen', 'Sandwiches', 'Scandinavian', 'Seafood', 'Southern', 'Steakhouse', 'Sushi', 'Tapas', 'Tea room', 'Tex-Mex', 'Thai', 'Vegetarian', 'Vietnamese', 'Wings')
        when 'Drinks' then "place"."cuisine" is not null and "place"."cuisine" in ('Arcade bar', 'Bar', 'Beer garden', 'Beer hall', 'Brewery', 'Cidery', 'Cocktail bar', 'Dive bar', 'Irish pub', 'Nightclub', 'Pub', 'Sports bar', 'Tiki bar', 'Wine bar', 'Winery')
        else "place"."cuisine" is null end);--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_must_say_what_it_is" CHECK ("place"."closed" or "place"."description" is not null);--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_description_must_be_one_short_phrase" CHECK ("place"."description" ~ '^[[:upper:][:digit:]].{1,69}[^.!]$');--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_street_must_come_with_its_town" CHECK (num_nonnulls("place"."street", "place"."locality") in (0, 2));--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_copies_its_address_when_it_has_one" CHECK (("place"."copies" = 'Address') = ("place"."street" is not null));--> statement-breakpoint
ALTER TABLE "place" ADD CONSTRAINT "place_street_must_not_be_empty" CHECK ("place"."street" ~ '\S');