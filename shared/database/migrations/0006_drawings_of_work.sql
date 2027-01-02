ALTER TABLE "organization" ADD COLUMN "drawing" text NOT NULL;--> statement-breakpoint
ALTER TABLE "organization" ADD CONSTRAINT "organization_drawing_unique" UNIQUE("drawing");--> statement-breakpoint
ALTER TABLE "organization" ADD CONSTRAINT "organization_drawing_must_be_a_file_name" CHECK ("organization"."drawing" ~ '^[a-z0-9-]+$');