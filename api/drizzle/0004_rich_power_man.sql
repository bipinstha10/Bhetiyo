CREATE TYPE "public"."photo_status" AS ENUM('processing', 'ready', 'failed');--> statement-breakpoint
ALTER TABLE "photos" ADD COLUMN "status" "photo_status" DEFAULT 'processing' NOT NULL;