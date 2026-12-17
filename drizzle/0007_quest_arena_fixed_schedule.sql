ALTER TABLE "game_answers" ADD COLUMN "is_late" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "game_rooms" ADD COLUMN "game_started_at" timestamp with time zone;