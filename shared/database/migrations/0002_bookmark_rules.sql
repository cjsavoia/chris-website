ALTER TABLE "link" DROP CONSTRAINT "link_summary_must_be_one_short_sentence";--> statement-breakpoint
ALTER TABLE "link" DROP CONSTRAINT "link_drawing_must_be_a_file_name";--> statement-breakpoint
CREATE UNIQUE INDEX "link_url_must_be_new" ON "link" USING btree (lower(regexp_replace(rtrim("url", '/'), '^https://(www\.)?', '')));--> statement-breakpoint
ALTER TABLE "link" ADD CONSTRAINT "link_title_unique" UNIQUE("title");--> statement-breakpoint
ALTER TABLE "organization" ADD CONSTRAINT "organization_link_must_be_a_whole_address" CHECK ("organization"."link" ~* '^https?://[^\s/?#]+\.[a-z]{2,}([/?#]\S*)?$');--> statement-breakpoint
ALTER TABLE "website" ADD CONSTRAINT "website_url_must_be_a_whole_address" CHECK ("website"."url" ~* '^https?://[^\s/?#]+\.[a-z]{2,}([/?#]\S*)?$');--> statement-breakpoint
ALTER TABLE "link" ADD CONSTRAINT "link_title_must_not_have_extra_spaces" CHECK ("link"."title" !~ '^\s|\s$|\s\s');--> statement-breakpoint
ALTER TABLE "link" ADD CONSTRAINT "link_title_must_have_curly_quotes" CHECK ("link"."title" !~ '["'']');--> statement-breakpoint
ALTER TABLE "link" ADD CONSTRAINT "link_summary_must_not_be_empty" CHECK ("link"."summary" ~ '\S');--> statement-breakpoint
ALTER TABLE "link" ADD CONSTRAINT "link_summary_must_not_have_extra_spaces" CHECK ("link"."summary" !~ '^\s|\s$|\s\s');--> statement-breakpoint
ALTER TABLE "link" ADD CONSTRAINT "link_summary_must_have_curly_quotes" CHECK ("link"."summary" !~ '["'']');--> statement-breakpoint
ALTER TABLE "link" ADD CONSTRAINT "link_summary_must_be_10_to_90_letters_and_a_period" CHECK ("link"."summary" ~ '^.{10,90}\.$');--> statement-breakpoint
ALTER TABLE "link" ADD CONSTRAINT "link_drawing_must_be_small_letters_digits_and_dashes" CHECK ("link"."drawing" ~ '^[a-z0-9-]+$');--> statement-breakpoint
ALTER TABLE "link" ADD CONSTRAINT "link_url_must_be_a_whole_address" CHECK ("link"."url" ~* '^https?://[^\s/?#]+\.[a-z]{2,}([/?#]\S*)?$');