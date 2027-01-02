ALTER TABLE "website" ADD COLUMN "summary" text NOT NULL;--> statement-breakpoint
ALTER TABLE "website" ADD COLUMN "drawing" text NOT NULL;--> statement-breakpoint
ALTER TABLE "website" ADD COLUMN "place" integer NOT NULL GENERATED ALWAYS AS IDENTITY (sequence name "website_place_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1);--> statement-breakpoint
ALTER TABLE "website" DROP COLUMN "made_for";--> statement-breakpoint
ALTER TABLE "website" DROP COLUMN "note";--> statement-breakpoint
ALTER TABLE "website" ADD CONSTRAINT "website_drawing_unique" UNIQUE("drawing");--> statement-breakpoint
ALTER TABLE "website" ADD CONSTRAINT "website_summary_must_be_one_short_sentence" CHECK ("website"."summary" ~ '^.{10,90}\.$');--> statement-breakpoint
ALTER TABLE "website" ADD CONSTRAINT "website_drawing_must_be_a_file_name" CHECK ("website"."drawing" ~ '^[a-z0-9-]+$');