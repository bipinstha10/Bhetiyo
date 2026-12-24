ALTER TABLE "events" ADD COLUMN "guest_token" text;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_guest_token_unique" UNIQUE("guest_token");