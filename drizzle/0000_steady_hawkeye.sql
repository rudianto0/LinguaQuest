CREATE TABLE "daily_activity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"activity_date" date NOT NULL,
	"xp_earned" integer DEFAULT 0 NOT NULL,
	"lessons_completed" integer DEFAULT 0 NOT NULL,
	"goal_met" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lesson_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"level_code" varchar(4) NOT NULL,
	"unit_id" varchar(32) NOT NULL,
	"lesson_id" varchar(32) NOT NULL,
	"status" varchar(16) DEFAULT 'completed' NOT NULL,
	"best_score" integer DEFAULT 0 NOT NULL,
	"attempts" integer DEFAULT 1 NOT NULL,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mistake_bank" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"exercise_id" varchar(64) NOT NULL,
	"level_code" varchar(4) NOT NULL,
	"unit_id" varchar(32) NOT NULL,
	"wrong_count" integer DEFAULT 1 NOT NULL,
	"consecutive_correct" integer DEFAULT 0 NOT NULL,
	"is_mastered" boolean DEFAULT false NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "toefl_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"package_id" varchar(32) NOT NULL,
	"mode" varchar(24) NOT NULL,
	"s1_raw" integer DEFAULT 0 NOT NULL,
	"s2_raw" integer DEFAULT 0 NOT NULL,
	"s3_raw" integer DEFAULT 0 NOT NULL,
	"s1_scaled" integer DEFAULT 31 NOT NULL,
	"s2_scaled" integer DEFAULT 31 NOT NULL,
	"s3_scaled" integer DEFAULT 31 NOT NULL,
	"total_score" integer NOT NULL,
	"duration_seconds" integer NOT NULL,
	"answers" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "unit_exam_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"level_code" varchar(4) NOT NULL,
	"unit_id" varchar(32) NOT NULL,
	"score_percent" integer NOT NULL,
	"passed" boolean NOT NULL,
	"total_questions" integer NOT NULL,
	"correct_answers" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_badges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"badge_code" varchar(64) NOT NULL,
	"title" varchar(128) NOT NULL,
	"earned_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar(32) NOT NULL,
	"display_name" varchar(64) NOT NULL,
	"password_hash" text NOT NULL,
	"recovery_code_hash" text NOT NULL,
	"role" varchar(16) DEFAULT 'user' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"must_change_password" boolean DEFAULT false NOT NULL,
	"placement_completed" boolean DEFAULT false NOT NULL,
	"placed_level" varchar(4),
	"max_unlocked_level" varchar(4) DEFAULT 'A1' NOT NULL,
	"current_level" varchar(4) DEFAULT 'A1' NOT NULL,
	"daily_goal_xp" integer DEFAULT 40 NOT NULL,
	"preferred_accent" varchar(8) DEFAULT 'en-US' NOT NULL,
	"sfx_enabled" boolean DEFAULT true NOT NULL,
	"total_xp" integer DEFAULT 0 NOT NULL,
	"current_streak" integer DEFAULT 0 NOT NULL,
	"longest_streak" integer DEFAULT 0 NOT NULL,
	"streak_freezes" integer DEFAULT 1 NOT NULL,
	"streak_freeze_refilled_at" date,
	"last_active_date" date,
	"last_review_date" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_role_check" CHECK ("users"."role" in ('admin', 'user')),
	CONSTRAINT "users_daily_goal_check" CHECK ("users"."daily_goal_xp" > 0)
);
--> statement-breakpoint
ALTER TABLE "daily_activity" ADD CONSTRAINT "daily_activity_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mistake_bank" ADD CONSTRAINT "mistake_bank_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "toefl_attempts" ADD CONSTRAINT "toefl_attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unit_exam_attempts" ADD CONSTRAINT "unit_exam_attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_badges" ADD CONSTRAINT "user_badges_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "daily_activity_user_date_unique" ON "daily_activity" USING btree ("user_id","activity_date");--> statement-breakpoint
CREATE UNIQUE INDEX "lesson_progress_user_lesson_unique" ON "lesson_progress" USING btree ("user_id","lesson_id");--> statement-breakpoint
CREATE INDEX "lesson_progress_user_unit_idx" ON "lesson_progress" USING btree ("user_id","unit_id");--> statement-breakpoint
CREATE UNIQUE INDEX "mistake_bank_user_exercise_unique" ON "mistake_bank" USING btree ("user_id","exercise_id");--> statement-breakpoint
CREATE INDEX "mistake_bank_user_mastered_idx" ON "mistake_bank" USING btree ("user_id","is_mastered");--> statement-breakpoint
CREATE INDEX "toefl_attempts_user_created_idx" ON "toefl_attempts" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "unit_exam_user_unit_idx" ON "unit_exam_attempts" USING btree ("user_id","unit_id");--> statement-breakpoint
CREATE INDEX "unit_exam_user_created_idx" ON "unit_exam_attempts" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "user_badges_user_code_unique" ON "user_badges" USING btree ("user_id","badge_code");--> statement-breakpoint
CREATE UNIQUE INDEX "users_username_unique" ON "users" USING btree ("username");--> statement-breakpoint
CREATE INDEX "users_role_idx" ON "users" USING btree ("role");