import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * Users: RBAC, account status, placement + level-guard state and gamification.
 */
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    username: varchar("username", { length: 32 }).notNull(),
    displayName: varchar("display_name", { length: 64 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    recoveryCodeHash: text("recovery_code_hash").notNull(),
    role: varchar("role", { length: 16 }).notNull().default("user"),
    isActive: boolean("is_active").notNull().default(true),
    mustChangePassword: boolean("must_change_password").notNull().default(false),
    placementCompleted: boolean("placement_completed").notNull().default(false),
    /** How the user entered the learning path: placement test or straight to A1. */
    onboardingPath: varchar("onboarding_path", { length: 16 }),
    placedLevel: varchar("placed_level", { length: 4 }),
    maxUnlockedLevel: varchar("max_unlocked_level", { length: 4 }).notNull().default("A1"),
    currentLevel: varchar("current_level", { length: 4 }).notNull().default("A1"),
    dailyGoalXp: integer("daily_goal_xp").notNull().default(40),
    preferredAccent: varchar("preferred_accent", { length: 8 }).notNull().default("en-US"),
    sfxEnabled: boolean("sfx_enabled").notNull().default(true),
    totalXp: integer("total_xp").notNull().default(0),
    currentStreak: integer("current_streak").notNull().default(0),
    longestStreak: integer("longest_streak").notNull().default(0),
    streakFreezes: integer("streak_freezes").notNull().default(1),
    streakFreezeRefilledAt: date("streak_freeze_refilled_at", { mode: "string" }),
    lastActiveDate: date("last_active_date", { mode: "string" }),
    lastReviewDate: date("last_review_date", { mode: "string" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("users_username_unique").on(table.username),
    index("users_role_idx").on(table.role),
    check("users_role_check", sql`${table.role} in ('admin', 'user')`),
    check("users_daily_goal_check", sql`${table.dailyGoalXp} > 0`),
    check(
      "users_onboarding_path_check",
      sql`${table.onboardingPath} is null or ${table.onboardingPath} in ('placement', 'beginner')`,
    ),
  ],
);

/**
 * Server-side session records backing the JWT cookie.
 * Enables idle timeout, per-device logout and revocation on password/admin actions.
 */
export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    revokedReason: varchar("revoked_reason", { length: 32 }),
    userAgent: varchar("user_agent", { length: 255 }),
    ip: varchar("ip", { length: 64 }),
  },
  (table) => [
    index("sessions_user_idx").on(table.userId),
    index("sessions_expires_idx").on(table.expiresAt),
  ],
);

/** Per-lesson completion and best score. */
export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    levelCode: varchar("level_code", { length: 4 }).notNull(),
    unitId: varchar("unit_id", { length: 32 }).notNull(),
    lessonId: varchar("lesson_id", { length: 32 }).notNull(),
    status: varchar("status", { length: 16 }).notNull().default("completed"),
    bestScore: integer("best_score").notNull().default(0),
    attempts: integer("attempts").notNull().default(1),
    completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("lesson_progress_user_lesson_unique").on(table.userId, table.lessonId),
    index("lesson_progress_user_unit_idx").on(table.userId, table.unitId),
  ],
);

/** Unit mastery exam attempts (exam gate + level promotion). */
export const unitExamAttempts = pgTable(
  "unit_exam_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    levelCode: varchar("level_code", { length: 4 }).notNull(),
    unitId: varchar("unit_id", { length: 32 }).notNull(),
    scorePercent: integer("score_percent").notNull(),
    passed: boolean("passed").notNull(),
    totalQuestions: integer("total_questions").notNull(),
    correctAnswers: integer("correct_answers").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("unit_exam_user_unit_idx").on(table.userId, table.unitId),
    index("unit_exam_user_created_idx").on(table.userId, table.createdAt),
  ],
);

/** Mistake bank (simple spaced repetition). */
export const mistakeBank = pgTable(
  "mistake_bank",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    exerciseId: varchar("exercise_id", { length: 64 }).notNull(),
    levelCode: varchar("level_code", { length: 4 }).notNull(),
    unitId: varchar("unit_id", { length: 32 }).notNull(),
    wrongCount: integer("wrong_count").notNull().default(1),
    consecutiveCorrect: integer("consecutive_correct").notNull().default(0),
    isMastered: boolean("is_mastered").notNull().default(false),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("mistake_bank_user_exercise_unique").on(table.userId, table.exerciseId),
    index("mistake_bank_user_mastered_idx").on(table.userId, table.isMastered),
  ],
);

/** Daily activity ledger for goals, streaks and charts. */
export const dailyActivity = pgTable(
  "daily_activity",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    activityDate: date("activity_date", { mode: "string" }).notNull(),
    xpEarned: integer("xp_earned").notNull().default(0),
    lessonsCompleted: integer("lessons_completed").notNull().default(0),
    goalMet: boolean("goal_met").notNull().default(false),
  },
  (table) => [uniqueIndex("daily_activity_user_date_unique").on(table.userId, table.activityDate)],
);

/** Word-bank SRS state per user. Words themselves are static JSON content. */
export const vocabProgress = pgTable(
  "vocab_progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    wordId: varchar("word_id", { length: 8 }).notNull(),
    status: varchar("status", { length: 16 }).notNull().default("new"),
    correctCount: integer("correct_count").notNull().default(0),
    wrongCount: integer("wrong_count").notNull().default(0),
    streak: integer("streak").notNull().default(0),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
    nextReviewAt: timestamp("next_review_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("vocab_progress_user_word_unique").on(table.userId, table.wordId),
    index("vocab_progress_user_due_idx").on(table.userId, table.nextReviewAt),
    index("vocab_progress_user_status_idx").on(table.userId, table.status),
    check("vocab_progress_status_check", sql`${table.status} in ('new', 'learning', 'mastered')`),
  ],
);

/** Flashcard sessions and quizzes, used for history and XP anti-farming. */
export const vocabQuizAttempts = pgTable(
  "vocab_quiz_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    mode: varchar("mode", { length: 24 }).notNull(),
    total: integer("total").notNull(),
    correct: integer("correct").notNull(),
    durationSeconds: integer("duration_seconds").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("vocab_quiz_user_created_idx").on(table.userId, table.createdAt)],
);

/** Completed listening sessions with best comprehension score. */
export const listeningProgress = pgTable(
  "listening_progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sessionId: varchar("session_id", { length: 32 }).notNull(),
    levelCode: varchar("level_code", { length: 4 }).notNull(),
    scorePercent: integer("score_percent").notNull(),
    completed: boolean("completed").notNull().default(true),
    attempts: integer("attempts").notNull().default(1),
    completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("listening_progress_user_session_unique").on(table.userId, table.sessionId),
    index("listening_progress_user_level_idx").on(table.userId, table.levelCode),
    check(
      "listening_progress_score_check",
      sql`${table.scorePercent} >= 0 and ${table.scorePercent} <= 100`,
    ),
  ],
);

/** TOEFL ITP simulation history. */
export const toeflAttempts = pgTable(
  "toefl_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    packageId: varchar("package_id", { length: 32 }).notNull(),
    mode: varchar("mode", { length: 24 }).notNull(),
    section: varchar("section", { length: 16 }),
    s1Raw: integer("s1_raw").notNull().default(0),
    s2Raw: integer("s2_raw").notNull().default(0),
    s3Raw: integer("s3_raw").notNull().default(0),
    s1Scaled: integer("s1_scaled").notNull().default(31),
    s2Scaled: integer("s2_scaled").notNull().default(31),
    s3Scaled: integer("s3_scaled").notNull().default(31),
    totalScore: integer("total_score").notNull(),
    durationSeconds: integer("duration_seconds").notNull(),
    answers: jsonb("answers").$type<Record<string, "A" | "B" | "C" | "D" | null>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("toefl_attempts_user_created_idx").on(table.userId, table.createdAt)],
);

/** Earned badges (unit badges + C2 mastery). */
export const userBadges = pgTable(
  "user_badges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    badgeCode: varchar("badge_code", { length: 64 }).notNull(),
    title: varchar("title", { length: 128 }).notNull(),
    earnedAt: timestamp("earned_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("user_badges_user_code_unique").on(table.userId, table.badgeCode)],
);

/**
 * Mini game rooms ("Quest Arena"). State is server-authoritative so multiple
 * serverless instances stay in sync; clients poll the state endpoint.
 */
export const gameRooms = pgTable(
  "game_rooms",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roomCode: varchar("room_code", { length: 8 }).notNull(),
    hostUserId: uuid("host_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: varchar("status", { length: 16 }).notNull().default("waiting"),
    targetLevel: varchar("target_level", { length: 4 }),
    /** Single source of truth for the fixed-duration game schedule. */
    gameStartedAt: timestamp("game_started_at", { withTimezone: true }),
    questionIds: jsonb("question_ids").$type<string[]>().notNull().default([]),
    currentQuestionIndex: integer("current_question_index").notNull().default(0),
    phase: varchar("phase", { length: 16 }).notNull().default("question"),
    questionStartedAt: timestamp("question_started_at", { withTimezone: true }),
    phaseEndsAt: timestamp("phase_ends_at", { withTimezone: true }),
    closedReason: varchar("closed_reason", { length: 32 }),
    /** Implementation addition: marks the single point where XP is awarded. */
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("game_rooms_room_code_unique").on(table.roomCode),
    index("game_rooms_status_idx").on(table.status),
    index("game_rooms_host_idx").on(table.hostUserId),
    check("game_rooms_status_check", sql`${table.status} in ('waiting', 'playing', 'finished', 'closed')`),
    check("game_rooms_phase_check", sql`${table.phase} in ('question', 'reveal')`),
    check(
      "game_rooms_index_check",
      sql`${table.currentQuestionIndex} >= 0 and ${table.currentQuestionIndex} < 20`,
    ),
  ],
);

/** One seat per user per room; maximum 4 seats is enforced in the service. */
export const gamePlayers = pgTable(
  "game_players",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roomId: uuid("room_id")
      .notNull()
      .references(() => gameRooms.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    isHost: boolean("is_host").notNull().default(false),
    score: integer("score").notNull().default(0),
    correctCount: integer("correct_count").notNull().default(0),
    firstBonusCount: integer("first_bonus_count").notNull().default(0),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
    leftAt: timestamp("left_at", { withTimezone: true }),
    /** Null until the player confirms the lobby rules; all-ready triggers the game. */
    readyAt: timestamp("ready_at", { withTimezone: true }),
    xpAwardedAt: timestamp("xp_awarded_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("game_players_room_user_unique").on(table.roomId, table.userId),
    index("game_players_room_idx").on(table.roomId),
  ],
);

/**
 * Answers. The partial unique index guarantees exactly one "first submission"
 * per room/question, which makes the +1 speed bonus race-free.
 */
export const gameAnswers = pgTable(
  "game_answers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roomId: uuid("room_id")
      .notNull()
      .references(() => gameRooms.id, { onDelete: "cascade" }),
    questionIndex: integer("question_index").notNull(),
    questionId: varchar("question_id", { length: 32 }).notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    selectedOption: varchar("selected_option", { length: 1 }).notNull(),
    isCorrect: boolean("is_correct").notNull(),
    isFirstSubmission: boolean("is_first_submission").notNull().default(false),
    pointsAwarded: integer("points_awarded").notNull().default(0),
    /** True when the server received the answer after that question's deadline. */
    isLate: boolean("is_late").notNull().default(false),
    answeredAt: timestamp("answered_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("game_answers_room_question_user_unique").on(
      table.roomId,
      table.questionIndex,
      table.userId,
    ),
    uniqueIndex("game_answers_one_first_submission")
      .on(table.roomId, table.questionIndex)
      .where(sql`${table.isFirstSubmission} = true`),
    index("game_answers_room_question_idx").on(table.roomId, table.questionIndex),
    check("game_answers_option_check", sql`${table.selectedOption} in ('A', 'B', 'C', 'D')`),
    check("game_answers_points_check", sql`${table.pointsAwarded} in (0, 10, 11)`),
  ],
);

export type GameRoomRow = typeof gameRooms.$inferSelect;
export type GamePlayerRow = typeof gamePlayers.$inferSelect;
export type GameAnswerRow = typeof gameAnswers.$inferSelect;

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type SessionRow = typeof sessions.$inferSelect;
export type VocabProgressRow = typeof vocabProgress.$inferSelect;
export type VocabQuizAttemptRow = typeof vocabQuizAttempts.$inferSelect;
export type LessonProgressRow = typeof lessonProgress.$inferSelect;
export type UnitExamAttemptRow = typeof unitExamAttempts.$inferSelect;
export type MistakeBankRow = typeof mistakeBank.$inferSelect;
export type DailyActivityRow = typeof dailyActivity.$inferSelect;
export type ListeningProgressRow = typeof listeningProgress.$inferSelect;
export type ToeflAttemptRow = typeof toeflAttempts.$inferSelect;
export type UserBadgeRow = typeof userBadges.$inferSelect;
