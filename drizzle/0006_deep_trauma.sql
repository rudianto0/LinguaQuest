CREATE TABLE "listening_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"session_id" varchar(32) NOT NULL,
	"level_code" varchar(4) NOT NULL,
	"score_percent" integer NOT NULL,
	"completed" boolean DEFAULT true NOT NULL,
	"attempts" integer DEFAULT 1 NOT NULL,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "listening_progress_score_check" CHECK ("listening_progress"."score_percent" >= 0 and "listening_progress"."score_percent" <= 100)
);
--> statement-breakpoint
ALTER TABLE "listening_progress" ADD CONSTRAINT "listening_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "listening_progress_user_session_unique" ON "listening_progress" USING btree ("user_id","session_id");--> statement-breakpoint
CREATE INDEX "listening_progress_user_level_idx" ON "listening_progress" USING btree ("user_id","level_code");