CREATE TABLE "game_answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"room_id" uuid NOT NULL,
	"question_index" integer NOT NULL,
	"question_id" varchar(32) NOT NULL,
	"user_id" uuid NOT NULL,
	"selected_option" varchar(1) NOT NULL,
	"is_correct" boolean NOT NULL,
	"is_first_submission" boolean DEFAULT false NOT NULL,
	"points_awarded" integer DEFAULT 0 NOT NULL,
	"answered_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "game_answers_option_check" CHECK ("game_answers"."selected_option" in ('A', 'B', 'C', 'D')),
	CONSTRAINT "game_answers_points_check" CHECK ("game_answers"."points_awarded" in (0, 10, 11))
);
--> statement-breakpoint
CREATE TABLE "game_players" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"room_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"is_host" boolean DEFAULT false NOT NULL,
	"score" integer DEFAULT 0 NOT NULL,
	"correct_count" integer DEFAULT 0 NOT NULL,
	"first_bonus_count" integer DEFAULT 0 NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"left_at" timestamp with time zone,
	"xp_awarded_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "game_rooms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"room_code" varchar(8) NOT NULL,
	"host_user_id" uuid NOT NULL,
	"status" varchar(16) DEFAULT 'waiting' NOT NULL,
	"target_level" varchar(4),
	"question_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"current_question_index" integer DEFAULT 0 NOT NULL,
	"phase" varchar(16) DEFAULT 'question' NOT NULL,
	"question_started_at" timestamp with time zone,
	"phase_ends_at" timestamp with time zone,
	"closed_reason" varchar(32),
	"finished_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "game_rooms_status_check" CHECK ("game_rooms"."status" in ('waiting', 'playing', 'finished', 'closed')),
	CONSTRAINT "game_rooms_phase_check" CHECK ("game_rooms"."phase" in ('question', 'reveal')),
	CONSTRAINT "game_rooms_index_check" CHECK ("game_rooms"."current_question_index" >= 0 and "game_rooms"."current_question_index" < 20)
);
--> statement-breakpoint
ALTER TABLE "game_answers" ADD CONSTRAINT "game_answers_room_id_game_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."game_rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_answers" ADD CONSTRAINT "game_answers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_players" ADD CONSTRAINT "game_players_room_id_game_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."game_rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_players" ADD CONSTRAINT "game_players_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_rooms" ADD CONSTRAINT "game_rooms_host_user_id_users_id_fk" FOREIGN KEY ("host_user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "game_answers_room_question_user_unique" ON "game_answers" USING btree ("room_id","question_index","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "game_answers_one_first_submission" ON "game_answers" USING btree ("room_id","question_index") WHERE "game_answers"."is_first_submission" = true;--> statement-breakpoint
CREATE INDEX "game_answers_room_question_idx" ON "game_answers" USING btree ("room_id","question_index");--> statement-breakpoint
CREATE UNIQUE INDEX "game_players_room_user_unique" ON "game_players" USING btree ("room_id","user_id");--> statement-breakpoint
CREATE INDEX "game_players_room_idx" ON "game_players" USING btree ("room_id");--> statement-breakpoint
CREATE UNIQUE INDEX "game_rooms_room_code_unique" ON "game_rooms" USING btree ("room_code");--> statement-breakpoint
CREATE INDEX "game_rooms_status_idx" ON "game_rooms" USING btree ("status");--> statement-breakpoint
CREATE INDEX "game_rooms_host_idx" ON "game_rooms" USING btree ("host_user_id");