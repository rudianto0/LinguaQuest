import { randomInt } from "node:crypto";
import { and, desc, eq, inArray, isNull, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  gameAnswers,
  gamePlayers,
  gameRooms,
  users,
  type GamePlayerRow,
  type GameRoomRow,
} from "@/db/schema";
import { ApiError, type ApiUser } from "@/lib/api";
import { awardXp } from "@/lib/gamification";
import { LEVEL_ORDER, type LevelCode } from "@/lib/level-guard";
import {
  MINIGAME_RULES,
  advanceGame,
  canAutoStart,
  findQuizQuestion,
  generateRoomCode,
  isValidRoomCode,
  levelFromRank,
  midpointRank,
  normalizeRoomCode,
  pointsForAnswer,
  rankGamePlayers,
  selectQuestionIds,
} from "@/lib/minigame-engine";
import type {
  GameStateResponse,
  LeaderboardRow,
  QuizOption,
  RecentMatch,
} from "@/lib/minigame-types";
import { XP_REWARDS } from "@/lib/xp";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
/** Read helpers accept both the pooled client and an open transaction. */
type GameDb = Pick<typeof db, "select" | "insert" | "update" | "delete">;

interface PlayerRow {
  player: GamePlayerRow;
  displayName: string;
  maxUnlockedLevel: string;
}

interface PlayerAnswer {
  userId: string;
  selectedOption: QuizOption;
  isCorrect: boolean;
  pointsAwarded: number;
}

function asLevel(value: string | null | undefined): LevelCode {
  return LEVEL_ORDER.includes(value as LevelCode) ? (value as LevelCode) : "A1";
}

function uniqueConstraint(error: unknown): string | null {
  const candidate = error as { code?: string; constraint?: string; cause?: unknown };
  if (candidate?.code === "23505") return candidate.constraint ?? "unknown";
  const cause = candidate?.cause as { code?: string; constraint?: string } | undefined;
  if (cause?.code === "23505") return cause.constraint ?? "unknown";
  return null;
}

function isRoomCodeConflict(error: unknown): boolean {
  return uniqueConstraint(error) !== null;
}

async function lockRoomByCode(tx: Tx, code: string): Promise<GameRoomRow | null> {
  const rows = await tx
    .select()
    .from(gameRooms)
    .where(eq(gameRooms.roomCode, code))
    .limit(1)
    .for("update");
  return rows[0] ?? null;
}

async function loadPlayers(dbLike: GameDb, roomId: string): Promise<PlayerRow[]> {
  return dbLike
    .select({
      player: gamePlayers,
      displayName: users.displayName,
      maxUnlockedLevel: users.maxUnlockedLevel,
    })
    .from(gamePlayers)
    .innerJoin(users, eq(users.id, gamePlayers.userId))
    .where(eq(gamePlayers.roomId, roomId))
    .orderBy(gamePlayers.joinedAt);
}

async function loadAnswers(
  dbLike: GameDb,
  roomId: string,
  questionIndex: number,
): Promise<Map<string, PlayerAnswer>> {
  const rows = await dbLike
    .select({
      userId: gameAnswers.userId,
      selectedOption: gameAnswers.selectedOption,
      isCorrect: gameAnswers.isCorrect,
      pointsAwarded: gameAnswers.pointsAwarded,
    })
    .from(gameAnswers)
    .where(and(eq(gameAnswers.roomId, roomId), eq(gameAnswers.questionIndex, questionIndex)));

  return new Map(
    rows.map((row) => [
      row.userId,
      {
        userId: row.userId,
        selectedOption: row.selectedOption as QuizOption,
        isCorrect: row.isCorrect,
        pointsAwarded: row.pointsAwarded,
      },
    ]),
  );
}

/** Every answer in the room, grouped by question index (used by the final review). */
async function loadRoomAnswers(
  dbLike: GameDb,
  roomId: string,
): Promise<Map<number, Map<string, PlayerAnswer>>> {
  const rows = await dbLike
    .select({
      questionIndex: gameAnswers.questionIndex,
      userId: gameAnswers.userId,
      selectedOption: gameAnswers.selectedOption,
      isCorrect: gameAnswers.isCorrect,
      pointsAwarded: gameAnswers.pointsAwarded,
    })
    .from(gameAnswers)
    .where(eq(gameAnswers.roomId, roomId));

  const byQuestion = new Map<number, Map<string, PlayerAnswer>>();
  for (const row of rows) {
    let answers = byQuestion.get(row.questionIndex);
    if (!answers) {
      answers = new Map();
      byQuestion.set(row.questionIndex, answers);
    }
    answers.set(row.userId, {
      userId: row.userId,
      selectedOption: row.selectedOption as QuizOption,
      isCorrect: row.isCorrect,
      pointsAwarded: row.pointsAwarded,
    });
  }
  return byQuestion;
}

async function closeExpiredLobby(tx: Tx, room: GameRoomRow, now: Date): Promise<GameRoomRow> {
  if (room.status !== "waiting") return room;
  if (now.getTime() - room.createdAt.getTime() <= MINIGAME_RULES.lobbyTtlMs) return room;
  const [updated] = await tx
    .update(gameRooms)
    .set({ status: "closed", closedReason: "expired", updatedAt: now })
    .where(eq(gameRooms.id, room.id))
    .returning();
  return updated;
}

/** Leaves waiting rooms so a user can only sit in one active room. */
async function leaveWaitingRooms(userId: string, now: Date, exceptCode?: string): Promise<void> {
  const rows = await db
    .select({ player: gamePlayers, room: gameRooms })
    .from(gamePlayers)
    .innerJoin(gameRooms, eq(gameRooms.id, gamePlayers.roomId))
    .where(
      and(
        eq(gamePlayers.userId, userId),
        isNull(gamePlayers.leftAt),
        eq(gameRooms.status, "waiting"),
        exceptCode ? ne(gameRooms.roomCode, exceptCode) : undefined,
      ),
    );

  for (const row of rows) {
    if (row.player.isHost) {
      await db
        .update(gameRooms)
        .set({ status: "closed", closedReason: "host_left", updatedAt: now })
        .where(eq(gameRooms.id, row.room.id));
    }
    await db.delete(gamePlayers).where(eq(gamePlayers.id, row.player.id));
  }
}

async function assertNoActiveGame(userId: string): Promise<void> {
  const rows = await db
    .select({ id: gameRooms.id })
    .from(gamePlayers)
    .innerJoin(gameRooms, eq(gameRooms.id, gamePlayers.roomId))
    .where(
      and(
        eq(gamePlayers.userId, userId),
        isNull(gamePlayers.leftAt),
        inArray(gameRooms.status, ["playing"]),
      ),
    )
    .limit(1);
  if (rows.length > 0) {
    throw new ApiError("Kamu sedang bermain di room lain. Selesaikan dulu game tersebut.", 409, {
      redirectTo: "/games",
    });
  }
}

async function awardFinishedXp(roomId: string): Promise<void> {
  const rows = await db
    .select({
      player: gamePlayers,
      displayName: users.displayName,
      maxUnlockedLevel: users.maxUnlockedLevel,
    })
    .from(gamePlayers)
    .innerJoin(users, eq(users.id, gamePlayers.userId))
    .where(eq(gamePlayers.roomId, roomId));

  const standings = rankGamePlayers(
    rows.map((row) => ({
      playerId: row.player.id,
      displayName: row.displayName,
      level: asLevel(row.maxUnlockedLevel),
      score: row.player.score,
      correctCount: row.player.correctCount,
      firstBonusCount: row.player.firstBonusCount,
      joinedAt: row.player.joinedAt,
    })),
  );
  const champions = new Set(standings.filter((row) => row.isChampion).map((row) => row.playerId));
  const pending = await db
    .update(gamePlayers)
    .set({ xpAwardedAt: new Date() })
    .where(and(eq(gamePlayers.roomId, roomId), isNull(gamePlayers.xpAwardedAt)))
    .returning({ id: gamePlayers.id, userId: gamePlayers.userId });

  for (const player of pending) {
    const xp = champions.has(player.id) ? XP_REWARDS.minigameChampion : XP_REWARDS.minigameParticipant;
    try {
      await awardXp(player.userId, { xp });
    } catch (error) {
      console.error("[minigame] failed to award XP", player.userId, error);
    }
  }
}

function buildLeaderboard(rows: PlayerRow[]): LeaderboardRow[] {
  return rankGamePlayers(
    rows.map((row) => ({
      playerId: row.player.id,
      displayName: row.displayName,
      level: asLevel(row.maxUnlockedLevel),
      score: row.player.score,
      correctCount: row.player.correctCount,
      firstBonusCount: row.player.firstBonusCount,
      joinedAt: row.player.joinedAt,
    })),
  );
}

function buildState(
  room: GameRoomRow,
  players: PlayerRow[],
  activePlayers: PlayerRow[],
  answers: Map<string, PlayerAnswer>,
  allAnswers: Map<number, Map<string, PlayerAnswer>> | null,
  me: PlayerRow,
  now: Date,
): GameStateResponse {
  const activeLevels = activePlayers.map((row) => asLevel(row.maxUnlockedLevel));
  const targetLevel = room.targetLevel
    ? asLevel(room.targetLevel)
    : targetLevelForPreview(activeLevels);

  const questionId = room.questionIds[room.currentQuestionIndex];
  const question = questionId ? findQuizQuestion(questionId) : null;
  const myAnswer = answers.get(me.player.userId) ?? null;
  const showQuestion = room.status === "playing" && question !== null;

  const reveal =
    showQuestion && room.phase === "reveal" && question
      ? {
          correctOption: question.correctOption,
          explanation: question.explanation,
          yourSelected: myAnswer?.selectedOption ?? null,
          yourCorrect: myAnswer ? myAnswer.isCorrect : null,
        }
      : null;

  const finished = room.status === "finished";
  const readyCount = activePlayers.filter((row) => Boolean(row.player.readyAt)).length;
  const canStart = canAutoStart(
    activePlayers.map((row) => ({ isReady: Boolean(row.player.readyAt) })),
  );

  return {
    room: {
      code: room.roomCode,
      status: room.status as GameStateResponse["room"]["status"],
      phase: room.phase as GameStateResponse["room"]["phase"],
      targetLevel,
      currentQuestionIndex: room.currentQuestionIndex,
      totalQuestions: room.questionIds.length || MINIGAME_RULES.totalQuestions,
      serverNow: now.toISOString(),
      questionStartedAt: room.questionStartedAt?.toISOString() ?? null,
      phaseEndsAt: room.phaseEndsAt?.toISOString() ?? null,
      closedReason: room.closedReason,
      rules: {
        questionMs: MINIGAME_RULES.questionMs,
        revealMs: MINIGAME_RULES.revealMs,
        totalQuestions: MINIGAME_RULES.totalQuestions,
        minPlayers: MINIGAME_RULES.minPlayers,
        maxPlayers: MINIGAME_RULES.maxPlayers,
        pollMs: MINIGAME_RULES.pollMs,
      },
      readyCount,
      canStart,
      you: {
        playerId: me.player.id,
        isHost: me.player.isHost,
        isReady: Boolean(me.player.readyAt),
        hasAnswered: Boolean(myAnswer),
        selectedOption: myAnswer?.selectedOption ?? null,
      },
      players: activePlayers.map((row) => ({
        playerId: row.player.id,
        displayName: row.displayName,
        level: asLevel(row.maxUnlockedLevel),
        isHost: row.player.isHost,
        isReady: Boolean(row.player.readyAt),
        hasAnswered: Boolean(answers.get(row.player.userId)),
      })),
      question:
        room.status === "playing" && question
          ? {
              id: question.id,
              prompt: question.prompt,
              options: question.options,
            }
          : null,
      reveal,
      leaderboard: finished ? buildLeaderboard(players) : null,
      review: finished
        ? room.questionIds
            .map((id, index) => {
              const item = findQuizQuestion(id);
              if (!item) return null;
              const myReviewAnswer = allAnswers?.get(index)?.get(me.player.userId) ?? null;
              return {
                index: index + 1,
                id: item.id,
                prompt: item.prompt,
                options: item.options,
                correctOption: item.correctOption,
                explanation: item.explanation,
                yourSelectedOption: myReviewAnswer?.selectedOption ?? null,
                yourCorrect: myReviewAnswer ? myReviewAnswer.isCorrect : null,
                yourPoints: myReviewAnswer?.pointsAwarded ?? 0,
              };
            })
            .filter((item): item is NonNullable<typeof item> => Boolean(item))
        : null,
    },
  };
}

function targetLevelForPreview(levels: LevelCode[]): LevelCode {
  return levelFromRank(midpointRank(levels));
}

export async function createRoom(user: ApiUser): Promise<{ roomCode: string }> {
  const now = new Date();
  await assertNoActiveGame(user.id);
  await leaveWaitingRooms(user.id, now);

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const roomCode = generateRoomCode(randomInt);
    try {
      await db.transaction(async (tx) => {
        const [room] = await tx
          .insert(gameRooms)
          .values({
            roomCode,
            hostUserId: user.id,
            status: "waiting",
            phase: "question",
            createdAt: now,
            updatedAt: now,
          })
          .returning({ id: gameRooms.id });
        await tx.insert(gamePlayers).values({
          roomId: room.id,
          userId: user.id,
          isHost: true,
          joinedAt: now,
        });
      });
      return { roomCode };
    } catch (error) {
      if (isRoomCodeConflict(error)) continue;
      throw error;
    }
  }

  throw new ApiError("Gagal membuat room. Coba lagi.", 503);
}

export async function joinRoom(user: ApiUser, rawCode: string): Promise<{ roomCode: string }> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCode(code)) throw new ApiError("Kode room tidak valid.", 422);

  await assertNoActiveGame(user.id);
  await leaveWaitingRooms(user.id, new Date(), code);

  const result = await db.transaction(async (tx) => {
    let room = await lockRoomByCode(tx, code);
    if (!room) throw new ApiError("Room tidak ditemukan.", 404);
    room = await closeExpiredLobby(tx, room, new Date());
    if (room.status === "closed") throw new ApiError("Room telah ditutup.", 409, { code: "ROOM_CLOSED" });
    if (room.status === "playing") {
      throw new ApiError("Game sudah dimulai.", 409, { code: "GAME_ALREADY_STARTED" });
    }
    if (room.status === "finished") {
      throw new ApiError("Game sudah selesai.", 409, { code: "GAME_FINISHED" });
    }

    const players = await loadPlayers(tx, room.id);
    const me = players.find((row) => row.player.userId === user.id);
    if (me) {
      if (me.player.leftAt) {
        await tx
          .update(gamePlayers)
          .set({ leftAt: null, joinedAt: new Date() })
          .where(eq(gamePlayers.id, me.player.id));
      }
      return room.roomCode;
    }

    const active = players.filter((row) => !row.player.leftAt);
    if (active.length >= MINIGAME_RULES.maxPlayers) {
      throw new ApiError(`Room sudah penuh (${MINIGAME_RULES.maxPlayers}/${MINIGAME_RULES.maxPlayers}).`, 409, {
        code: "ROOM_FULL",
      });
    }

    try {
      await tx.insert(gamePlayers).values({
        roomId: room.id,
        userId: user.id,
        isHost: false,
        joinedAt: new Date(),
      });
    } catch (error) {
      if (uniqueConstraint(error)) return room.roomCode;
      throw error;
    }
    return room.roomCode;
  });

  return { roomCode: result };
}

/**
 * Starts a waiting room once every active player is ready. Callers must already
 * hold the room row lock inside a transaction.
 */
async function beginGame(
  tx: Tx,
  room: GameRoomRow,
  players: PlayerRow[],
  now: Date,
): Promise<GameRoomRow | null> {
  if (room.status !== "waiting") return null;
  const active = players.filter((row) => !row.player.leftAt);
  if (active.length < MINIGAME_RULES.minPlayers || active.length > MINIGAME_RULES.maxPlayers) {
    return null;
  }
  if (!canAutoStart(active.map((row) => ({ isReady: Boolean(row.player.readyAt) })))) {
    return null;
  }

  const targetRank = midpointRank(active.map((row) => asLevel(row.maxUnlockedLevel)));
  const questionIds = selectQuestionIds(targetRank, randomInt);

  const [updated] = await tx
    .update(gameRooms)
    .set({
      status: "playing",
      targetLevel: levelFromRank(targetRank),
      questionIds,
      currentQuestionIndex: 0,
      phase: "question",
      questionStartedAt: now,
      phaseEndsAt: null,
      finishedAt: null,
      updatedAt: now,
    })
    .where(eq(gameRooms.id, room.id))
    .returning();

  return updated ?? null;
}

export interface ReadyResult {
  ready: boolean;
  started: boolean;
  status: "waiting" | "playing";
  readyCount: number;
  playerCount: number;
}

export async function setPlayerReady(
  user: ApiUser,
  rawCode: string,
  ready: boolean,
): Promise<ReadyResult> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCode(code)) throw new ApiError("Kode room tidak valid.", 422);

  return db.transaction(async (tx) => {
    const room = await lockRoomByCode(tx, code);
    if (!room) throw new ApiError("Room tidak ditemukan.", 404);
    if (room.status === "closed") throw new ApiError("Room telah ditutup.", 409, { code: "ROOM_CLOSED" });
    if (room.status === "finished") throw new ApiError("Game sudah selesai.", 409, { code: "GAME_FINISHED" });

    const players = await loadPlayers(tx, room.id);
    const me = players.find((row) => row.player.userId === user.id && !row.player.leftAt);
    if (!me) throw new ApiError("Kamu tidak berada di room ini.", 403);
    const active = players.filter((row) => !row.player.leftAt);

    // Idempotent: a ready click that races the automatic start must not be an error.
    if (room.status === "playing") {
      return {
        ready: true,
        started: true,
        status: "playing" as const,
        readyCount: active.filter((row) => Boolean(row.player.readyAt)).length,
        playerCount: active.length,
      };
    }
    if (room.status !== "waiting") {
      throw new ApiError("Game sudah dimulai atau room tidak aktif.", 409, { code: "ROOM_NOT_WAITING" });
    }

    const now = new Date();
    await tx
      .update(gamePlayers)
      .set({ readyAt: ready ? now : null })
      .where(eq(gamePlayers.id, me.player.id));

    const freshPlayers = await loadPlayers(tx, room.id);
    const freshActive = freshPlayers.filter((row) => !row.player.leftAt);
    const startedRoom = await beginGame(tx, room, freshPlayers, now);
    const started = startedRoom !== null;

    return {
      ready,
      started,
      status: started ? ("playing" as const) : ("waiting" as const),
      readyCount: freshActive.filter((row) => Boolean(row.player.readyAt)).length,
      playerCount: freshActive.length,
    };
  });
}

export async function submitAnswer(
  user: ApiUser,
  rawCode: string,
  option: QuizOption,
  questionIndex: number,
): Promise<{ accepted: true }> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCode(code)) throw new ApiError("Kode room tidak valid.", 422);

  const outcome = await db.transaction(async (tx) => {
    const room = await lockRoomByCode(tx, code);
    if (!room) throw new ApiError("Room tidak ditemukan.", 404);
    if (room.status === "closed") throw new ApiError("Room telah ditutup.", 409, { code: "ROOM_CLOSED" });
    if (room.status === "finished") throw new ApiError("Game sudah selesai.", 409, { code: "GAME_FINISHED" });
    if (room.status !== "playing") {
      throw new ApiError("Game belum dimulai.", 409, { code: "GAME_NOT_PLAYING" });
    }

    const players = await loadPlayers(tx, room.id);
    const me = players.find((row) => row.player.userId === user.id && !row.player.leftAt);
    if (!me) throw new ApiError("Kamu tidak berada di room ini.", 403);
    // Answers are only accepted while the question phase is still open.
    if (room.phase !== "question") {
      throw new ApiError("Soal sudah ditutup.", 409, { code: "QUESTION_CLOSED" });
    }

    const now = new Date();
    const answersBefore = await loadAnswers(tx, room.id, room.currentQuestionIndex);
    const active = players.filter((row) => !row.player.leftAt);
    const allAnswered = active.length > 0 && active.every((row) => answersBefore.has(row.player.userId));
    const advanced = advanceGame({
      status: room.status as "playing",
      phase: room.phase as "question" | "reveal",
      currentQuestionIndex: room.currentQuestionIndex,
      questionStartedAt: room.questionStartedAt,
      phaseEndsAt: room.phaseEndsAt,
      allAnswered,
      now,
    });

    if (advanced.changed) {
      await tx
        .update(gameRooms)
        .set({
          status: advanced.timing.status,
          phase: advanced.timing.phase,
          currentQuestionIndex: advanced.timing.currentQuestionIndex,
          questionStartedAt: advanced.timing.questionStartedAt,
          phaseEndsAt: advanced.timing.phaseEndsAt,
          finishedAt: advanced.finished ? now : room.finishedAt,
          updatedAt: now,
        })
        .where(eq(gameRooms.id, room.id));
    }

    if (advanced.timing.status !== "playing" || advanced.timing.phase !== "question") {
      throw new ApiError("Soal sudah ditutup.", 409, { code: "QUESTION_CLOSED" });
    }

    const questionStartedAt = advanced.timing.questionStartedAt;
    if (!questionStartedAt || now.getTime() > questionStartedAt.getTime() + MINIGAME_RULES.questionMs) {
      throw new ApiError("Waktu menjawab sudah habis.", 409, { code: "TIME_UP" });
    }

    const currentQuestionIndex = advanced.timing.currentQuestionIndex;
    // A stale client can still show the previous question; never record that answer
    // against the question the server is currently on.
    if (questionIndex !== currentQuestionIndex) {
      throw new ApiError("Soal sudah berganti. Muat ulang halaman.", 409, { code: "QUESTION_CHANGED" });
    }

    const questionId = room.questionIds[currentQuestionIndex];
    const question = questionId ? findQuizQuestion(questionId) : null;
    if (!question) throw new ApiError("Soal tidak ditemukan.", 500);

    const isCorrect = option === question.correctOption;
    const existingAnswers = await loadAnswers(tx, room.id, currentQuestionIndex);
    if (existingAnswers.has(user.id)) {
      throw new ApiError("Jawaban sudah terkunci. Kamu tidak bisa mengganti jawaban.", 409, {
        code: "ANSWER_LOCKED",
      });
    }
    const isFirstSubmission = existingAnswers.size === 0;
    const points = pointsForAnswer(isCorrect, isFirstSubmission);

    await tx.insert(gameAnswers).values({
      roomId: room.id,
      questionIndex: currentQuestionIndex,
      questionId,
      userId: user.id,
      selectedOption: option,
      isCorrect,
      isFirstSubmission,
      pointsAwarded: points,
      answeredAt: now,
    });

    await tx
      .update(gamePlayers)
      .set({
        score: me.player.score + points,
        correctCount: me.player.correctCount + (isCorrect ? 1 : 0),
        firstBonusCount: me.player.firstBonusCount + (isCorrect && isFirstSubmission ? 1 : 0),
      })
      .where(eq(gamePlayers.id, me.player.id));

    const timing = advanced.changed
      ? advanced.timing
      : {
          status: "playing" as const,
          phase: room.phase as "question" | "reveal",
          currentQuestionIndex: room.currentQuestionIndex,
          questionStartedAt: room.questionStartedAt,
          phaseEndsAt: room.phaseEndsAt,
        };

    const answersAfter = await loadAnswers(tx, room.id, currentQuestionIndex);
    const allAfter = players
      .filter((row) => !row.player.leftAt)
      .every((row) => answersAfter.has(row.player.userId));
    const after = advanceGame({ ...timing, allAnswered: allAfter, now });

    if (after.changed) {
      await tx
        .update(gameRooms)
        .set({
          status: after.timing.status,
          phase: after.timing.phase,
          currentQuestionIndex: after.timing.currentQuestionIndex,
          questionStartedAt: after.timing.questionStartedAt,
          phaseEndsAt: after.timing.phaseEndsAt,
          finishedAt: after.finished ? now : room.finishedAt,
          updatedAt: now,
        })
        .where(eq(gameRooms.id, room.id));
    }

    return { finished: after.finished, roomId: room.id };
  });

  if (outcome.finished) {
    await awardFinishedXp(outcome.roomId);
  }

  return { accepted: true };
}

export async function closeRoom(user: ApiUser, rawCode: string): Promise<{ closed: true }> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCode(code)) throw new ApiError("Kode room tidak valid.", 422);

  await db.transaction(async (tx) => {
    const room = await lockRoomByCode(tx, code);
    if (!room) throw new ApiError("Room tidak ditemukan.", 404);
    if (room.hostUserId !== user.id) throw new ApiError("Hanya host yang dapat menutup room.", 403);
    if (room.status === "closed" || room.status === "finished") return;
    await tx
      .update(gameRooms)
      .set({ status: "closed", closedReason: "host_closed", updatedAt: new Date() })
      .where(eq(gameRooms.id, room.id));
  });

  return { closed: true };
}

export async function leaveRoom(user: ApiUser, rawCode: string): Promise<{ finished: boolean }> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCode(code)) throw new ApiError("Kode room tidak valid.", 422);

  return db.transaction(async (tx) => {
    const room = await lockRoomByCode(tx, code);
    if (!room) throw new ApiError("Room tidak ditemukan.", 404);

    const players = await loadPlayers(tx, room.id);
    const me = players.find((row) => row.player.userId === user.id);
    if (!me) return { finished: false };
    if (me.player.isHost) {
      throw new ApiError("Host harus menutup room, bukan keluar.", 403);
    }

    const now = new Date();

    if (room.status === "waiting") {
      await tx.delete(gamePlayers).where(eq(gamePlayers.id, me.player.id));
      const remaining = await tx
        .select({ id: gamePlayers.id })
        .from(gamePlayers)
        .where(and(eq(gamePlayers.roomId, room.id), isNull(gamePlayers.leftAt)));
      if (remaining.length === 0) {
        await tx
          .update(gameRooms)
          .set({ status: "closed", closedReason: "empty", updatedAt: now })
          .where(eq(gameRooms.id, room.id));
      } else {
        // The remaining players may now all be ready, which triggers the game.
        const freshPlayers = await loadPlayers(tx, room.id);
        await beginGame(tx, room, freshPlayers, now);
      }
      return { finished: false };
    }

    if (room.status !== "playing") return { finished: false };

    await tx
      .update(gamePlayers)
      .set({ leftAt: now })
      .where(eq(gamePlayers.id, me.player.id));

    const remaining = players.filter((row) => row.player.id !== me.player.id && !row.player.leftAt);
    if (remaining.length < MINIGAME_RULES.minPlayers) {
      await tx
        .update(gameRooms)
        .set({ status: "finished", finishedAt: now, updatedAt: now })
        .where(eq(gameRooms.id, room.id));
      return { finished: true };
    }

    return { finished: false };
  });
}

interface RoomSnapshot {
  room: GameRoomRow;
  players: PlayerRow[];
  me: PlayerRow;
  active: PlayerRow[];
  answers: Map<string, PlayerAnswer>;
}

/**
 * Read-only snapshot used by the polling endpoint. It never opens a write
 * transaction, so four players polling do not block answer/ready writes.
 */
async function readRoomSnapshot(dbLike: GameDb, user: ApiUser, code: string): Promise<RoomSnapshot> {
  const rows = await dbLike.select().from(gameRooms).where(eq(gameRooms.roomCode, code)).limit(1);
  const room = rows[0];
  if (!room) throw new ApiError("Room tidak ditemukan.", 404);

  const players = await loadPlayers(dbLike, room.id);
  const me = players.find((row) => row.player.userId === user.id);
  if (!me) throw new ApiError("Kamu tidak berada di room ini.", 403);

  const active = players.filter((row) => !row.player.leftAt);
  const answers = await loadAnswers(dbLike, room.id, room.currentQuestionIndex);
  return { room, players, me, active, answers };
}

function needsGameTransition(snapshot: RoomSnapshot, now: Date): boolean {
  const { room, active, answers } = snapshot;

  if (room.status === "waiting") {
    if (now.getTime() - room.createdAt.getTime() > MINIGAME_RULES.lobbyTtlMs) return true;
    return canAutoStart(active.map((row) => ({ isReady: Boolean(row.player.readyAt) })));
  }

  if (room.status !== "playing") return false;

  const allAnswered = active.length > 0 && active.every((row) => answers.has(row.player.userId));
  return advanceGame({
    status: "playing",
    phase: room.phase as "question" | "reveal",
    currentQuestionIndex: room.currentQuestionIndex,
    questionStartedAt: room.questionStartedAt,
    phaseEndsAt: room.phaseEndsAt,
    allAnswered,
    now,
  }).changed;
}

export async function getGameState(user: ApiUser, rawCode: string): Promise<GameStateResponse> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCode(code)) throw new ApiError("Kode room tidak valid.", 422);

  // Fast path: the vast majority of polls need no state transition, so read
  // without locking and answer immediately.
  const snapshot = await readRoomSnapshot(db, user, code);
  if (!needsGameTransition(snapshot, new Date())) {
    const finished = snapshot.room.status === "finished";
    if (finished) await awardFinishedXp(snapshot.room.id);
    const reviewAnswers = finished ? await loadRoomAnswers(db, snapshot.room.id) : null;
    return buildState(
      snapshot.room,
      snapshot.players,
      snapshot.active,
      snapshot.answers,
      reviewAnswers,
      snapshot.me,
      new Date(),
    );
  }

  const outcome = await db.transaction(async (tx) => {
    let room = await lockRoomByCode(tx, code);
    if (!room) throw new ApiError("Room tidak ditemukan.", 404);

    const now = new Date();
    room = await closeExpiredLobby(tx, room, now);

    const players = await loadPlayers(tx, room.id);
    const me = players.find((row) => row.player.userId === user.id);
    if (!me) throw new ApiError("Kamu tidak berada di room ini.", 403);

    const active = players.filter((row) => !row.player.leftAt);
    let answers = await loadAnswers(tx, room.id, room.currentQuestionIndex);
    let finished = room.status === "finished";

    if (room.status === "waiting") {
      // Safety net: whoever observes that everyone is ready starts the game.
      const startedRoom = await beginGame(tx, room, players, now);
      if (startedRoom) {
        room = startedRoom;
        answers = await loadAnswers(tx, room.id, room.currentQuestionIndex);
      }
    }

    if (room.status === "playing") {
      const allAnswered = active.length > 0 && active.every((row) => answers.has(row.player.userId));
      const advanced = advanceGame({
        status: room.status as "playing",
        phase: room.phase as "question" | "reveal",
        currentQuestionIndex: room.currentQuestionIndex,
        questionStartedAt: room.questionStartedAt,
        phaseEndsAt: room.phaseEndsAt,
        allAnswered,
        now,
      });

      if (advanced.changed) {
        const [updated] = await tx
          .update(gameRooms)
          .set({
            status: advanced.timing.status,
            phase: advanced.timing.phase,
            currentQuestionIndex: advanced.timing.currentQuestionIndex,
            questionStartedAt: advanced.timing.questionStartedAt,
            phaseEndsAt: advanced.timing.phaseEndsAt,
            finishedAt: advanced.finished ? now : room.finishedAt,
            updatedAt: now,
          })
          .where(eq(gameRooms.id, room.id))
          .returning();
        room = updated;
        finished = advanced.finished;
        answers = await loadAnswers(tx, room.id, room.currentQuestionIndex);
      }
    }

    const reviewAnswers = finished ? await loadRoomAnswers(tx, room.id) : null;

    return { room, players, active, answers, me, finished, reviewAnswers };
  });

  if (outcome.finished) {
    await awardFinishedXp(outcome.room.id);
  }

  return buildState(
    outcome.room,
    outcome.players,
    outcome.active,
    outcome.answers,
    outcome.reviewAnswers,
    outcome.me,
    new Date(),
  );
}

export async function recentMatches(user: ApiUser): Promise<RecentMatch[]> {
  const rows = await db
    .select({ room: gameRooms, me: gamePlayers })
    .from(gamePlayers)
    .innerJoin(gameRooms, eq(gameRooms.id, gamePlayers.roomId))
    .where(and(eq(gamePlayers.userId, user.id), eq(gameRooms.status, "finished")))
    .orderBy(desc(gameRooms.finishedAt))
    .limit(5);

  const matches: RecentMatch[] = [];
  for (const row of rows) {
    const players = await db
      .select({
        player: gamePlayers,
        displayName: users.displayName,
        maxUnlockedLevel: users.maxUnlockedLevel,
      })
      .from(gamePlayers)
      .innerJoin(users, eq(users.id, gamePlayers.userId))
      .where(eq(gamePlayers.roomId, row.room.id));

    const standings = buildLeaderboard(players);
    const me = standings.find((entry) => entry.playerId === row.me.id);
    if (!me) continue;
    matches.push({
      roomCode: row.room.roomCode,
      targetLevel: asLevel(row.room.targetLevel),
      finishedAt: (row.room.finishedAt ?? row.room.updatedAt).toISOString(),
      score: me.score,
      correctCount: me.correctCount,
      firstBonusCount: me.firstBonusCount,
      rank: me.rank,
      playerCount: standings.length,
    });
  }

  return matches;
}
