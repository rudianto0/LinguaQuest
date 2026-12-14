CREATE TABLE "vocab_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"word_id" varchar(8) NOT NULL,
	"status" varchar(16) DEFAULT 'new' NOT NULL,
	"correct_count" integer DEFAULT 0 NOT NULL,
	"wrong_count" integer DEFAULT 0 NOT NULL,
	"streak" integer DEFAULT 0 NOT NULL,
	"last_reviewed_at" timestamp with time zone,
	"next_review_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "vocab_progress_status_check" CHECK ("vocab_progress"."status" in ('new', 'learning', 'mastered'))
);
--> statement-breakpoint
CREATE TABLE "vocab_quiz_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"mode" varchar(24) NOT NULL,
	"total" integer NOT NULL,
	"correct" integer NOT NULL,
	"duration_seconds" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "vocab_progress" ADD CONSTRAINT "vocab_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vocab_quiz_attempts" ADD CONSTRAINT "vocab_quiz_attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "vocab_progress_user_word_unique" ON "vocab_progress" USING btree ("user_id","word_id");--> statement-breakpoint
CREATE INDEX "vocab_progress_user_due_idx" ON "vocab_progress" USING btree ("user_id","next_review_at");--> statement-breakpoint
CREATE INDEX "vocab_progress_user_status_idx" ON "vocab_progress" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "vocab_quiz_user_created_idx" ON "vocab_quiz_attempts" USING btree ("user_id","created_at");