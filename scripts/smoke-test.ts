import "dotenv/config";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "pg";

const BASE = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3000";

class Jar {
  cookie = "";

  capture(response: Response) {
    const setCookies =
      typeof response.headers.getSetCookie === "function"
        ? response.headers.getSetCookie()
        : [response.headers.get("set-cookie") ?? ""].filter(Boolean);
    for (const setCookie of setCookies) {
      const pair = setCookie.split(";")[0];
      if (pair) this.cookie = pair;
    }
  }

  async fetch(path: string, options: { method?: string; body?: unknown; follow?: boolean } = {}) {
    const response = await fetch(`${BASE}${path}`, {
      method: options.method ?? "GET",
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(this.cookie ? { Cookie: this.cookie } : {}),
        Origin: BASE,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      redirect: options.follow === false ? "manual" : "follow",
    });
    this.capture(response);
    return response;
  }
}

async function json<T = Record<string, unknown>>(response: Response): Promise<T> {
  const text = await response.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`Expected JSON, got ${response.status}: ${text.slice(0, 200)}`);
  }
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(`ASSERTION FAILED: ${message}`);
}

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(BASE, { redirect: "manual" });
      if (response.status < 500) return;
    } catch {
      // not ready
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error("Dev server did not become ready.");
}

type Curriculum = {
  units: Array<{
    id: string;
    lessons: Array<{
      id: string;
      exercises: Array<{
        id: string;
        type: string;
        correctAnswer: string | string[];
      }>;
    }>;
    exam: {
      questionPool: Array<{ id: string; correctAnswer: string | string[] }>;
    };
  }>;
};

type Placement = { questions: Array<{ id: string; correctAnswer: string }> };

type ToeflPackage = {
  packageId: string;
  sections: {
    listening: { items: Array<{ id: string; correctOption: string; options: Record<string, string> }> };
    structure: { items: Array<{ id: string; correctOption: string }> };
    reading: { passages: Array<{ questions: Array<{ id: string; correctOption: string }> }> };
  };
};

type QuizBankItem = {
  id: string;
  level: string;
  options: Record<string, string>;
  correctOption: string;
  explanation: string;
};

type GameState = {
  room: {
    code: string;
    status: string;
    phase: string;
    targetLevel: string;
    currentQuestionIndex: number;
    rules: { questionMs: number; settleMs: number; totalQuestions: number };
    gameStartedAt: string | null;
    questionEndsAt: string | null;
    phaseEndsAt: string | null;
    readyCount: number;
    canStart: boolean;
    players: Array<{
      playerId: string;
      displayName: string;
      level: string;
      isHost: boolean;
      isReady: boolean;
      hasAnswered: boolean;
    }>;
    you: { playerId: string; isHost: boolean; isReady: boolean; hasAnswered: boolean; selectedOption: string | null };
    question: { id: string; prompt: string; options: Record<string, string> } | null;
    leaderboard: Array<{
      playerId: string;
      displayName: string;
      score: number;
      correctCount: number;
      firstBonusCount: number;
      rank: number;
      isChampion: boolean;
    }> | null;
    review: Array<{
      id: string;
      correctOption: string;
      yourSelectedOption: string | null;
      yourCorrect: boolean | null;
      yourPoints: number;
      yourLate?: boolean;
    }> | null;
    closedReason: string | null;
  };
};

const quizBank = JSON.parse(
  readFileSync(join(process.cwd(), "src", "data", "minigames", "quiz-bank-100.json"), "utf8"),
) as QuizBankItem[];

const username = `smoke_${Date.now()}`;
const initialPassword = "TestPass123";
let currentPassword = initialPassword;
let recoveryCode = "";

async function cleanup() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.query("delete from users where username like 'smoke_%'");
  await client.end();
}

async function withDb<T>(callback: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    return await callback(client);
  } finally {
    await client.end();
  }
}

async function main() {
  await waitForServer();
  const jar = new Jar();
  const results: string[] = [];
  const pass = (label: string) => {
    results.push(label);
    console.log(`✓ ${label}`);
  };

  await cleanup();

  const landing = await fetch(BASE);
  assert(landing.status === 200, `landing status ${landing.status}`);
  pass("landing page renders");

  const availability = await new Jar().fetch(`/api/auth/username-availability?username=${username}`);
  const availabilityData = await json<{ available: boolean }>(availability);
  assert(availability.status === 200, `username availability ${availability.status}`);
  assert(availabilityData.available === true, "fresh username is reported as available");
  pass("username availability endpoint reports free usernames");

  const registerResponse = await jar.fetch("/api/auth/register", {
    method: "POST",
    body: { displayName: "Smoke Tester", username, password: initialPassword },
  });
  assert(registerResponse.status === 200, `register ${registerResponse.status}`);
  const register = await json<{ recoveryCode: string; redirectTo: string }>(registerResponse);
  recoveryCode = register.recoveryCode;
  assert(Boolean(recoveryCode), "recovery code returned");
  assert(register.redirectTo === "/onboarding", `expected onboarding redirect, got ${register.redirectTo}`);
  pass("register creates active user + recovery code");

  const takenAvailability = await new Jar().fetch(`/api/auth/username-availability?username=${username}`);
  const takenAvailabilityData = await json<{ available: boolean }>(takenAvailability);
  assert(takenAvailabilityData.available === false, "taken username is reported as unavailable");
  pass("username availability endpoint detects duplicates");

  const onboardingPage = await jar.fetch("/onboarding", { follow: false });
  assert(onboardingPage.status === 200, `onboarding page ${onboardingPage.status}`);
  const placementBeforeChoice = await jar.fetch("/placement", { follow: false });
  const placementBeforeChoiceBody =
    placementBeforeChoice.status === 200 ? await placementBeforeChoice.text() : "";
  const placementRedirects =
    placementBeforeChoice.status === 307 ||
    placementBeforeChoice.status === 308 ||
    placementBeforeChoiceBody.includes("url=/onboarding");
  assert(placementRedirects, "placement redirects to onboarding before a choice is made");
  pass("onboarding chooser gates the placement test");

  const choosePlacement = await jar.fetch("/api/onboarding/placement", { method: "POST" });
  assert(choosePlacement.status === 200, `choose placement ${choosePlacement.status}`);
  const choosePlacementData = await json<{ redirectTo: string }>(choosePlacement);
  assert(choosePlacementData.redirectTo === "/placement", "placement choice redirects to the test");

  const placementPage = await jar.fetch("/placement", { follow: false });
  assert(placementPage.status === 200, `placement page ${placementPage.status}`);
  pass("placement path opens the test after choosing it");

  const learnBefore = await jar.fetch("/learn", { follow: false });
  assert(learnBefore.status === 307 || learnBefore.status === 308, "learn redirects before placement");
  pass("learn blocked until placement is complete");

  const placement = JSON.parse(
    readFileSync(join(process.cwd(), "src", "data", "placement.json"), "utf8"),
  ) as Placement;
  const placementAnswers = Object.fromEntries(
    placement.questions.slice(0, 8).map((question) => [question.id, question.correctAnswer]),
  );
  const placementResponse = await jar.fetch("/api/placement/submit", {
    method: "POST",
    body: { answers: placementAnswers },
  });
  assert(placementResponse.status === 200, `placement submit ${placementResponse.status}`);
  const placementResult = await json<{ level: string; score: number }>(placementResponse);
  assert(placementResult.level === "A2", `expected A2, got ${placementResult.level}`);
  assert(placementResult.score === 8, `expected score 8, got ${placementResult.score}`);
  pass("placement scores 8/20 and places user at A2");

  const learnAfter = await jar.fetch("/learn");
  assert(learnAfter.status === 200, `learn after placement ${learnAfter.status}`);
  const learnHtml = await learnAfter.text();
  assert(learnHtml.includes("Jalur belajar"), "learn page shows learning path heading");
  assert(learnHtml.includes("A2"), "learn page shows A2 level");
  pass("learning path renders for A2");

  const vocabPage = await jar.fetch("/vocab");
  const vocabHtml = await vocabPage.text();
  assert(vocabPage.status === 200, `vocab page ${vocabPage.status}`);
  assert(vocabHtml.includes("Bank Kata"), "vocab page shows the Bank Kata heading");
  pass("vocab dashboard renders");

  const vocabDue = await jar.fetch("/api/vocab/due?limit=5");
  assert(vocabDue.status === 200, `vocab due ${vocabDue.status}`);
  const unauthVocab = await new Jar().fetch("/api/vocab/due");
  assert(unauthVocab.status === 401, "vocab API requires a session");
  pass("vocab API is protected");

  for (let round = 0; round < 3; round += 1) {
    const review = await jar.fetch("/api/vocab/review", {
      method: "POST",
      body: {
        results: [
          { wordId: "v0001", known: true },
          { wordId: "v0002", known: true },
        ],
      },
    });
    assert(review.status === 200, `vocab review ${review.status}`);
  }
  const mastered = await jar.fetch("/api/vocab/due?limit=5");
  const masteredData = await json<{ words: Array<{ id: string }> }>(mastered);
  assert(
    masteredData.words.every((word) => word.id !== "v0001" && word.id !== "v0002"),
    "mastered words leave the due queue",
  );
  pass("vocab review progresses words to mastered");

  const vocabQuiz = await jar.fetch("/api/vocab/quiz", {
    method: "POST",
    body: {
      mode: "word-to-meaning",
      durationSeconds: 5,
      answers: [
        { wordId: "v0003", selectedId: "v0003" },
        { wordId: "v0004", selectedId: "v0004" },
      ],
    },
  });
  assert(vocabQuiz.status === 200, `vocab quiz ${vocabQuiz.status}`);
  const vocabQuizData = await json<{ score: number; total: number; percent: number; xpAwarded: number }>(
    vocabQuiz,
  );
  assert(vocabQuizData.score === 2 && vocabQuizData.total === 2, "vocab quiz grades answers");
  assert(vocabQuizData.percent === 100, "vocab quiz percent is correct");
  assert(vocabQuizData.xpAwarded === 15, `expected 15 vocab XP, got ${vocabQuizData.xpAwarded}`);

  const invalidQuizMode = await jar.fetch("/api/vocab/quiz", {
    method: "POST",
    body: {
      mode: "quiz",
      durationSeconds: 1,
      answers: [{ wordId: "v0005", selectedId: "v0005" }],
    },
  });
  assert(invalidQuizMode.status === 422, `invalid quiz mode should be rejected, got ${invalidQuizMode.status}`);
  const invalidQuizModeData = await json<{ error?: string }>(invalidQuizMode);
  assert(
    invalidQuizModeData.error === "Mode tes tidak valid.",
    `expected a readable quiz mode error, got ${invalidQuizModeData.error}`,
  );
  pass("vocab quiz grades answers and awards XP");

  // Beginner onboarding path: no placement test, straight to A1.
  const beginnerUsername = `smokeb_${Date.now()}`;
  const beginnerJar = new Jar();
  const beginnerRegister = await beginnerJar.fetch("/api/auth/register", {
    method: "POST",
    body: { displayName: "Smoke Beginner", username: beginnerUsername, password: initialPassword },
  });
  assert(beginnerRegister.status === 200, `beginner register ${beginnerRegister.status}`);
  const beginnerChoice = await beginnerJar.fetch("/api/onboarding/beginner", { method: "POST" });
  assert(beginnerChoice.status === 200, `beginner onboarding ${beginnerChoice.status}`);
  const beginnerChoiceData = await json<{ redirectTo: string }>(beginnerChoice);
  assert(beginnerChoiceData.redirectTo === "/learn", "beginner choice redirects to learn");
  const beginnerLearn = await beginnerJar.fetch("/learn");
  const beginnerHtml = await beginnerLearn.text();
  assert(beginnerLearn.status === 200, `beginner learn ${beginnerLearn.status}`);
  assert(beginnerHtml.includes("Jalur belajar"), "beginner sees the learning path");
  assert(beginnerHtml.includes("A1"), "beginner starts at A1");
  pass("beginner path skips placement and unlocks A1");

  // Mini games ("Quest Arena"): ready gate auto-start, locked answers, hidden score,
  // atomic first bonus, final leaderboard + wrong-answer review + XP.
  const createGame = await jar.fetch("/api/games/rooms", { method: "POST" });
  assert(createGame.status === 200, `create game room ${createGame.status}`);
  const createdRoom = await json<{ roomCode: string }>(createGame);
  const roomCode = createdRoom.roomCode;
  assert(/^[A-HJ-NP-Z2-9]{6}$/.test(roomCode), `room code should be 6 unambiguous characters, got ${roomCode}`);

  const lonelyReady = await jar.fetch(`/api/games/rooms/${roomCode}/ready`, {
    method: "POST",
    body: { ready: true },
  });
  assert(lonelyReady.status === 200, `single player ready ${lonelyReady.status}`);
  const lonelyReadyData = await json<{ started: boolean; readyCount: number; playerCount: number }>(lonelyReady);
  assert(!lonelyReadyData.started, "a single ready player cannot start the game");
  assert(lonelyReadyData.readyCount === 1 && lonelyReadyData.playerCount === 1, "host readiness is counted");

  const waitingState = await json<GameState>(
    await jar.fetch(`/api/games/rooms/${roomCode}/state`),
  );
  assert(waitingState.room.status === "waiting", "new room starts in waiting status");
  assert(waitingState.room.players.length === 1, "host is the only player initially");
  assert(waitingState.room.targetLevel === "A2", `expected A2 preview, got ${waitingState.room.targetLevel}`);
  assert(waitingState.room.rules.questionMs === 12_000, "room exposes the 12 second question timer");
  assert(waitingState.room.you.isReady, "host readiness is exposed in the room state");
  assert(!waitingState.room.canStart, "room cannot start before a second player joins");

  const joinGame = await beginnerJar.fetch(`/api/games/rooms/${roomCode}/join`, { method: "POST" });
  assert(joinGame.status === 200, `join game room ${joinGame.status}`);
  const lobbyState = await json<GameState>(
    await jar.fetch(`/api/games/rooms/${roomCode}/state`),
  );
  assert(lobbyState.room.players.length === 2, "second player occupies the lobby slot");
  assert(lobbyState.room.targetLevel === "A2", "A1 + A2 midpoint should stay A2");
  assert(lobbyState.room.readyCount === 1, "the new player is not ready yet");
  assert(!lobbyState.room.canStart, "game waits for the second player to be ready");

  const guestReady = await beginnerJar.fetch(`/api/games/rooms/${roomCode}/ready`, {
    method: "POST",
    body: { ready: true },
  });
  assert(guestReady.status === 200, `guest ready ${guestReady.status}`);
  const guestReadyData = await json<{ started: boolean; status: string }>(guestReady);
  assert(
    guestReadyData.started && guestReadyData.status === "playing",
    "all players ready starts the game automatically",
  );

  const lateReady = await jar.fetch(`/api/games/rooms/${roomCode}/ready`, {
    method: "POST",
    body: { ready: false },
  });
  assert(lateReady.status === 200, `ready after start is idempotent, got ${lateReady.status}`);
  const lateReadyData = await json<{ started: boolean; status: string }>(lateReady);
  assert(
    lateReadyData.started && lateReadyData.status === "playing",
    "ready after start reports the running game",
  );

  const questionState = await json<GameState>(
    await jar.fetch(`/api/games/rooms/${roomCode}/state`),
  );
  assert(questionState.room.status === "playing", "room is playing after everyone is ready");
  assert(questionState.room.question !== null, "active question is exposed");
  assert(questionState.room.gameStartedAt !== null, "fixed schedule start is exposed");
  assert(questionState.room.leaderboard === null, "leaderboard is hidden while playing");
  assert(
    !JSON.stringify(questionState).includes("correctOption"),
    "state must not leak correctOption while playing",
  );
  assert(!JSON.stringify(questionState).includes('"score"'), "player scores stay hidden while playing");
  assert(!("reveal" in questionState.room), "per-question reveal is removed from state");

  const activeQuestion = quizBank.find((item) => item.id === questionState.room.question?.id);
  assert(Boolean(activeQuestion), "active question exists in the 100-question bank");
  const correctOption = activeQuestion!.correctOption;
  const wrongOption = ["A", "B", "C", "D"].find((option) => option !== correctOption)!;

  const wrongFirst = await beginnerJar.fetch(`/api/games/rooms/${roomCode}/answer`, {
    method: "POST",
    body: { option: wrongOption, questionIndex: 0 },
  });
  assert(wrongFirst.status === 200, `wrong first answer ${wrongFirst.status}`);

  const duplicateAnswer = await beginnerJar.fetch(`/api/games/rooms/${roomCode}/answer`, {
    method: "POST",
    body: { option: wrongOption, questionIndex: 0 },
  });
  assert(duplicateAnswer.status === 200, "retrying the same answer is idempotent");
  const duplicateAnswerOk = await json<{ alreadyRecorded?: boolean }>(duplicateAnswer);
  assert(duplicateAnswerOk.alreadyRecorded === true, "idempotent retry reports alreadyRecorded");

  const lockedAnswer = await beginnerJar.fetch(`/api/games/rooms/${roomCode}/answer`, {
    method: "POST",
    body: { option: correctOption, questionIndex: 0 },
  });
  assert(lockedAnswer.status === 409, "a player cannot change an answer once it is locked");
  const lockedAnswerData = await json<{ code?: string }>(lockedAnswer);
  assert(lockedAnswerData.code === "ANSWER_LOCKED", `expected ANSWER_LOCKED code, got ${lockedAnswerData.code}`);

  const futureQuestionAnswer = await jar.fetch(`/api/games/rooms/${roomCode}/answer`, {
    method: "POST",
    body: { option: correctOption, questionIndex: 19 },
  });
  assert(futureQuestionAnswer.status === 409, "an answer for a future question is rejected");
  const futureQuestionData = await json<{ code?: string }>(futureQuestionAnswer);
  assert(futureQuestionData.code === "FUTURE_QUESTION", `expected FUTURE_QUESTION code, got ${futureQuestionData.code}`);

  const midState = await json<GameState>(
    await jar.fetch(`/api/games/rooms/${roomCode}/state`),
  );
  assert(midState.room.phase === "question", "question stays open for the fixed timer");
  assert(!JSON.stringify(midState).includes("correctOption"), "no answer leak mid-question");

  const correctSecond = await jar.fetch(`/api/games/rooms/${roomCode}/answer`, {
    method: "POST",
    body: { option: correctOption, questionIndex: 0 },
  });
  assert(correctSecond.status === 200, `correct second answer ${correctSecond.status}`);

  const stillQuestionState = await json<GameState>(
    await jar.fetch(`/api/games/rooms/${roomCode}/state`),
  );
  assert(
    stillQuestionState.room.phase === "question",
    "all players answering does not skip the fixed timer",
  );
  assert(
    stillQuestionState.room.currentQuestionIndex === 0,
    "question index stays until the 12 second timer ends",
  );
  assert(stillQuestionState.room.leaderboard === null, "leaderboard remains hidden while playing");
  assert(!JSON.stringify(stillQuestionState).includes("correctOption"), "scores/answers stay hidden");

  const guestClose = await beginnerJar.fetch(`/api/games/rooms/${roomCode}/close`, { method: "POST" });
  assert(guestClose.status === 403, "only the host can close the room");

  const xpBeforeRows = await withDb(async (client) => {
    const result = await client.query<{ username: string; total_xp: number }>(
      "select username, total_xp from users where username = any($1)",
      [[username, beginnerUsername]],
    );
    return result.rows;
  });

  // Fast-forward the fixed schedule past the settle window to finalize without waiting 4 minutes.
  await withDb(async (client) => {
    await client.query(
      "update game_rooms set game_started_at = now() - interval '25 minutes', updated_at = now() where room_code = $1",
      [roomCode],
    );
  });

  const finishedState = await json<GameState>(
    await jar.fetch(`/api/games/rooms/${roomCode}/state`),
  );
  assert(finishedState.room.status === "finished", "fixed schedule end finalizes the game");
  assert(finishedState.room.leaderboard?.length === 2, "leaderboard lists every player");
  const champion = finishedState.room.leaderboard?.find((row) => row.isChampion);
  assert(champion?.displayName === "Smoke Tester", "top scorer receives the crown");
  assert(champion?.score === 10, `champion score should be 10, got ${champion?.score}`);
  assert(finishedState.room.review?.length === 20, "review contains all 20 questions");
  const hostReview = finishedState.room.review?.[0];
  assert(
    hostReview?.yourSelectedOption === correctOption && hostReview?.yourCorrect === true && hostReview?.yourPoints === 10,
    "review shows the viewer's own answer, correctness, and points",
  );

  const guestFinishedState = await json<GameState>(
    await beginnerJar.fetch(`/api/games/rooms/${roomCode}/state`),
  );
  const guestReview = guestFinishedState.room.review?.[0];
  assert(
    guestReview?.yourSelectedOption === wrongOption && guestReview?.yourCorrect === false,
    "review includes the viewer's wrong answer",
  );

  const pointsRows = await withDb(async (client) => {
    const result = await client.query<{
      username: string;
      points_awarded: number;
      is_first_submission: boolean;
      is_correct: boolean;
      is_late: boolean;
    }>(
      `select u.username, a.points_awarded, a.is_first_submission, a.is_correct, a.is_late
       from game_answers a
       join game_rooms r on r.id = a.room_id
       join users u on u.id = a.user_id
       where r.room_code = $1 and a.question_index = 0`,
      [roomCode],
    );
    return result.rows;
  });
  const wrongRow = pointsRows.find((row) => row.username === beginnerUsername);
  const correctRow = pointsRows.find((row) => row.username === username);
  assert(Boolean(wrongRow && correctRow), "both answers were stored");
  assert(wrongRow!.is_correct === false && wrongRow!.points_awarded === 0, "wrong answer earns 0");
  assert(
    correctRow!.is_correct === true && correctRow!.points_awarded === 10 && !correctRow!.is_first_submission,
    "late correct answer earns 10 without the speed bonus",
  );
  assert(correctRow!.is_late === true, "fast-forwarded answer is marked late");

  const xpAfterRows = await withDb(async (client) => {
    const result = await client.query<{ username: string; total_xp: number }>(
      "select username, total_xp from users where username = any($1)",
      [[username, beginnerUsername]],
    );
    return result.rows;
  });
  const xpBefore = new Map(xpBeforeRows.map((row) => [row.username, row.total_xp]));
  const xpAfter = new Map(xpAfterRows.map((row) => [row.username, row.total_xp]));
  assert((xpAfter.get(username) ?? 0) - (xpBefore.get(username) ?? 0) === 40, "champion earns 40 XP");
  assert(
    (xpAfter.get(beginnerUsername) ?? 0) - (xpBefore.get(beginnerUsername) ?? 0) === 25,
    "participant earns 25 XP",
  );

  const closeRoomCreate = await beginnerJar.fetch("/api/games/rooms", { method: "POST" });
  assert(closeRoomCreate.status === 200, `create second room ${closeRoomCreate.status}`);
  const secondRoom = await json<{ roomCode: string }>(closeRoomCreate);
  const secondJoin = await jar.fetch(`/api/games/rooms/${secondRoom.roomCode}/join`, { method: "POST" });
  assert(secondJoin.status === 200, `join second room ${secondJoin.status}`);
  const hostClose = await beginnerJar.fetch(`/api/games/rooms/${secondRoom.roomCode}/close`, {
    method: "POST",
  });
  assert(hostClose.status === 200, `host close room ${hostClose.status}`);
  const closedState = await json<GameState>(
    await jar.fetch(`/api/games/rooms/${secondRoom.roomCode}/state`),
  );
  assert(closedState.room.status === "closed", "host close is visible to other players");
  assert(closedState.room.closedReason === "host_closed", "closed reason is recorded");

  // Four-player concurrency: simultaneous ready/answer must not collide or double-start.
  const arenaJars = [jar, beginnerJar];
  for (const suffix of ["c", "d"]) {
    const arenaJar = new Jar();
    const arenaUsername = `smoke_p4${suffix}_${Date.now().toString(36)}`;
    const arenaRegister = await arenaJar.fetch("/api/auth/register", {
      method: "POST",
      body: {
        displayName: `Smoke P4 ${suffix.toUpperCase()}`,
        username: arenaUsername,
        password: initialPassword,
      },
    });
    assert(arenaRegister.status === 200, `register arena player ${suffix} ${arenaRegister.status}`);
    const arenaOnboarding = await arenaJar.fetch("/api/onboarding/beginner", { method: "POST" });
    assert(arenaOnboarding.status === 200, `onboard arena player ${suffix} ${arenaOnboarding.status}`);
    arenaJars.push(arenaJar);
  }

  const arenaRoomData = await json<{ roomCode: string }>(
    await jar.fetch("/api/games/rooms", { method: "POST" }),
  );
  const arenaRoom = arenaRoomData.roomCode;
  for (const playerJar of arenaJars.slice(1)) {
    const joined = await playerJar.fetch(`/api/games/rooms/${arenaRoom}/join`, { method: "POST" });
    assert(joined.status === 200, `join four-player room ${joined.status}`);
  }

  const readyResults = await Promise.all(
    arenaJars.map((playerJar) =>
      playerJar.fetch(`/api/games/rooms/${arenaRoom}/ready`, {
        method: "POST",
        body: { ready: true },
      }),
    ),
  );
  assert(
    readyResults.every((response) => response.status === 200),
    `all simultaneous ready calls succeed: ${readyResults.map((response) => response.status).join(",")}`,
  );
  const readyPayloads = await Promise.all(
    readyResults.map((response) => json<{ started: boolean; status: string }>(response)),
  );
  assert(
    readyPayloads.filter((payload) => payload.started).length === 1,
    "exactly one ready call starts the four-player game",
  );

  const arenaQuestion = await json<GameState>(
    await jar.fetch(`/api/games/rooms/${arenaRoom}/state`),
  );
  assert(arenaQuestion.room.status === "playing", "four-player room is playing");
  assert(arenaQuestion.room.players.length === 4, "four players are active");
  const arenaBank = quizBank.find((item) => item.id === arenaQuestion.room.question?.id);
  assert(Boolean(arenaBank), "four-player question exists in the bank");

  const answerResults = await Promise.all(
    arenaJars.map((playerJar) =>
      playerJar.fetch(`/api/games/rooms/${arenaRoom}/answer`, {
        method: "POST",
        body: {
          option: arenaBank!.correctOption,
          questionIndex: arenaQuestion.room.currentQuestionIndex,
        },
      }),
    ),
  );
  assert(
    answerResults.every((response) => response.status === 200),
    `all simultaneous answers succeed: ${answerResults.map((response) => response.status).join(",")}`,
  );
  const arenaStillQuestion = await json<GameState>(
    await jar.fetch(`/api/games/rooms/${arenaRoom}/state`),
  );
  assert(
    arenaStillQuestion.room.phase === "question" && arenaStillQuestion.room.leaderboard === null,
    "four simultaneous answers do not close the question before the fixed timer",
  );
  assert(
    !JSON.stringify(arenaStillQuestion).includes("correctOption"),
    "four-player state still hides answers while playing",
  );

  const readyAfterStart = await jar.fetch(`/api/games/rooms/${arenaRoom}/ready`, {
    method: "POST",
    body: { ready: false },
  });
  assert(readyAfterStart.status === 200, `ready after start is idempotent, got ${readyAfterStart.status}`);
  const readyAfterStartData = await json<{ started: boolean; status: string }>(readyAfterStart);
  assert(
    readyAfterStartData.started && readyAfterStartData.status === "playing",
    "ready after start reports the running game instead of a conflict",
  );

  const arenaClose = await jar.fetch(`/api/games/rooms/${arenaRoom}/close`, { method: "POST" });
  assert(arenaClose.status === 200, `close four-player room ${arenaClose.status}`);

  pass("mini games auto-start when all ready, lock answers, hide scores, finish with crown, review wrong answers, and award XP");
  pass("four players can ready and answer simultaneously without conflicts");

  const switchDown = await jar.fetch("/api/progress/level", {
    method: "PATCH",
    body: { level: "A1" },
  });
  assert(switchDown.status === 200, `switch to A1 ${switchDown.status}`);
  const a1Lesson = await jar.fetch("/lesson/a1-u1-l1", { follow: false });
  assert(a1Lesson.status === 200, "lower-level lesson accessible for review");
  const switchUpLocked = await jar.fetch("/api/progress/level", {
    method: "PATCH",
    body: { level: "B1" },
  });
  assert(switchUpLocked.status === 403, "switching above max level is blocked");
  const switchBack = await jar.fetch("/api/progress/level", {
    method: "PATCH",
    body: { level: "A2" },
  });
  assert(switchBack.status === 200, "switch back to A2");
  pass("level switcher allows review and blocks locked levels");

  const duplicateRegister = await new Jar().fetch("/api/auth/register", {
    method: "POST",
    body: { displayName: "Duplicate User", username, password: initialPassword },
  });
  assert(duplicateRegister.status === 409, "duplicate username rejected");
  const repeatPlacement = await jar.fetch("/api/placement/submit", {
    method: "POST",
    body: { answers: {} },
  });
  assert(repeatPlacement.status === 409, "placement cannot be retaken");
  pass("duplicate username and placement retake are rejected");

  const lockedLesson = await jar.fetch("/api/lessons/c1-u1-l1/answer", {
    method: "POST",
    body: { exerciseId: "c1-u1-l1-ex1", answer: "acknowledged" },
  });
  assert(lockedLesson.status === 403, `C1 lesson API should be blocked, got ${lockedLesson.status}`);
  pass("level guard blocks locked C1 lesson API");

  const a2 = JSON.parse(
    readFileSync(join(process.cwd(), "src", "data", "curriculum", "a2.json"), "utf8"),
  ) as Curriculum;
  const unit = a2.units.find((candidate) => candidate.id === "a2-u1");
  if (!unit) throw new Error("a2-u1 not found");

  let mistakeExerciseId = "";
  let mistakeCorrectAnswer: string | string[] = "";
  let firstLessonScore = 0;

  for (const [lessonIndex, lesson] of unit.lessons.entries()) {
    const scored = lesson.exercises.filter((exercise) => exercise.type !== "vocab_intro");
    const answers: Record<string, string | string[]> = {};
    for (const exercise of scored) {
      answers[exercise.id] = exercise.correctAnswer;
    }
    if (lessonIndex === 0 && scored[1]) {
      mistakeExerciseId = scored[1].id;
      mistakeCorrectAnswer = scored[1].correctAnswer;
      answers[scored[1].id] = Array.isArray(scored[1].correctAnswer) ? ["wrong word"] : "__wrong__";
    }
    const completeResponse = await jar.fetch(`/api/lessons/${lesson.id}/complete`, {
      method: "POST",
      body: { answers, durationSeconds: 120 },
    });
    assert(completeResponse.status === 200, `complete ${lesson.id} -> ${completeResponse.status}`);
    const complete = await json<{ score: number; xpEarned: number }>(completeResponse);
    if (lessonIndex === 0) firstLessonScore = complete.score;
    assert(lessonIndex > 0 || complete.score < 100, "deliberate mistake lowers lesson score");
    if (lessonIndex === 0) assert(complete.xpEarned >= 20, "lesson XP awarded");
  }
  assert(firstLessonScore < 100, "first lesson score recorded with mistake");
  pass("4 lessons complete, XP + mistake recorded");

  const examPage = await jar.fetch("/exam/a2-u1");
  assert(examPage.status === 200, `exam page ${examPage.status}`);
  pass("unit exam accessible after all lessons");

  const examQuestions = unit.exam.questionPool.slice(0, 10);
  const examAnswers = Object.fromEntries(examQuestions.map((question) => [question.id, question.correctAnswer]));
  const examResponse = await jar.fetch("/api/exams/a2-u1", {
    method: "POST",
    body: {
      questionIds: examQuestions.map((question) => question.id),
      answers: examAnswers,
      durationSeconds: 180,
    },
  });
  assert(examResponse.status === 200, `exam submit ${examResponse.status}`);
  const examResult = await json<{ passed: boolean; score: number; xpEarned: number }>(examResponse);
  assert(examResult.passed && examResult.score === 100, "exam passed with 100");
  assert(examResult.xpEarned === 50, "exam awards 50 XP");
  pass("unit exam passes and awards XP");

  const unlockedUnit = await jar.fetch("/lesson/a2-u2-l1", { follow: false });
  assert(unlockedUnit.status === 200, `unit 2 lesson should be accessible, got ${unlockedUnit.status}`);
  pass("passing exam unlocks next unit");

  const opposite: Record<string, string> = { A: "B", B: "A", C: "D", D: "C" };
  const completeUnitLessons = async (unitId: string) => {
    const targetUnit = a2.units.find((candidate) => candidate.id === unitId);
    if (!targetUnit) throw new Error(`${unitId} not found`);
    for (const lesson of targetUnit.lessons) {
      const answers: Record<string, string | string[]> = {};
      for (const exercise of lesson.exercises) {
        if (exercise.type !== "vocab_intro") answers[exercise.id] = exercise.correctAnswer;
      }
      const response = await jar.fetch(`/api/lessons/${lesson.id}/complete`, {
        method: "POST",
        body: { answers, durationSeconds: 90 },
      });
      assert(response.status === 200, `complete ${lesson.id} ${response.status}`);
    }
    return targetUnit;
  };

  const unit2 = await completeUnitLessons("a2-u2");
  const unit2Questions = unit2.exam.questionPool.slice(0, 10);
  const unit2Wrong = Object.fromEntries(
    unit2Questions.map((question) => [
      question.id,
      Array.isArray(question.correctAnswer) ? "wrong" : opposite[question.correctAnswer] ?? "A",
    ]),
  );
  const failedExam = await jar.fetch("/api/exams/a2-u2", {
    method: "POST",
    body: {
      questionIds: unit2Questions.map((question) => question.id),
      answers: unit2Wrong,
      durationSeconds: 120,
    },
  });
  assert(failedExam.status === 200, `failed exam request ${failedExam.status}`);
  const failedResult = await json<{ passed: boolean; xpEarned: number }>(failedExam);
  assert(!failedResult.passed, "deliberately wrong exam fails");
  assert(failedResult.xpEarned === 0, "failed exam awards no XP");
  const stillLocked = await jar.fetch("/api/lessons/a2-u3-l1/answer", {
    method: "POST",
    body: { exerciseId: "a2-u3-l1-ex1", answer: "acknowledged" },
  });
  assert(stillLocked.status === 403, `failed exam should keep unit 3 locked, got ${stillLocked.status}`);
  pass("failing an exam keeps the next unit locked");

  const unit2Answers = Object.fromEntries(
    unit2Questions.map((question) => [question.id, question.correctAnswer]),
  );
  const retakeExam = await jar.fetch("/api/exams/a2-u2", {
    method: "POST",
    body: {
      questionIds: unit2Questions.map((question) => question.id),
      answers: unit2Answers,
      durationSeconds: 120,
    },
  });
  assert(retakeExam.status === 200, `retake exam ${retakeExam.status}`);
  const retakeResult = await json<{ passed: boolean; xpEarned: number }>(retakeExam);
  assert(retakeResult.passed && retakeResult.xpEarned === 50, "retake passes and earns first-pass XP");
  pass("exam retake unlocks the next unit");

  const userId = await withDb(async (client) => {
    const result = await client.query<{ id: string }>("select id from users where username = $1", [username]);
    const id = result.rows[0]?.id;
    if (!id) throw new Error("smoke user id not found");
    return id;
  });

  for (const seededUnit of ["a2-u3", "a2-u4", "a2-u5", "a2-u6", "a2-u7"]) {
    await withDb(async (client) => {
      await client.query(
        `insert into unit_exam_attempts (user_id, level_code, unit_id, score_percent, passed, total_questions, correct_answers)
         values ($1, 'A2', $2, 90, true, 10, 9)`,
        [userId, seededUnit],
      );
    });
  }

  const unit8 = await completeUnitLessons("a2-u8");
  const unit8Questions = unit8.exam.questionPool.slice(0, 10);
  const unit8Answers = Object.fromEntries(
    unit8Questions.map((question) => [question.id, question.correctAnswer]),
  );
  const capstoneResponse = await jar.fetch("/api/exams/a2-u8", {
    method: "POST",
    body: {
      questionIds: unit8Questions.map((question) => question.id),
      answers: unit8Answers,
      durationSeconds: 180,
    },
  });
  assert(capstoneResponse.status === 200, `capstone exam ${capstoneResponse.status}`);
  const capstone = await json<{ passed: boolean; promoted: boolean; newLevel: string | null }>(capstoneResponse);
  assert(capstone.passed, "capstone passed");
  assert(capstone.promoted && capstone.newLevel === "B1", "capstone promotes A2 to B1");
  const b1Lesson = await jar.fetch("/lesson/b1-u1-l1", { follow: false });
  assert(b1Lesson.status === 200, "B1 lesson is accessible after promotion");
  pass("capstone exam promotes max level A2 → B1");

  const reviewPage = await jar.fetch("/review");
  assert(reviewPage.status === 200, `review page ${reviewPage.status}`);
  pass("mistake bank page renders");

  const reviewAnswer = Array.isArray(mistakeCorrectAnswer) ? mistakeCorrectAnswer : mistakeCorrectAnswer;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const reviewResponse = await jar.fetch("/api/review/submit", {
      method: "POST",
      body: { answers: { [mistakeExerciseId]: reviewAnswer } },
    });
    assert(reviewResponse.status === 200, `review submit ${reviewResponse.status}`);
    if (attempt === 1) {
      const review = await json<{ mastered: number }>(reviewResponse);
      assert(review.mastered >= 1, "mistake mastered after two correct answers");
    }
  }
  pass("review marks a mistake mastered after two correct answers");

  const guardResponse = await jar.fetch("/api/lessons/c1-u1-l1/complete", {
    method: "POST",
    body: { answers: {}, durationSeconds: 1 },
  });
  assert(guardResponse.status === 403, `locked lesson API expected 403, got ${guardResponse.status}`);
  pass("server-side level guard returns 403");

  const mini = JSON.parse(
    readFileSync(join(process.cwd(), "src", "data", "toefl", "mini-1.json"), "utf8"),
  ) as ToeflPackage;
  const toeflAnswers: Record<string, string> = {};
  for (const item of mini.sections.listening.items) toeflAnswers[item.id] = item.correctOption;
  for (const item of mini.sections.structure.items) toeflAnswers[item.id] = item.correctOption;
  for (const passage of mini.sections.reading.passages) {
    for (const question of passage.questions) toeflAnswers[question.id] = question.correctOption;
  }
  const toeflResponse = await jar.fetch("/api/toefl/submit", {
    method: "POST",
    body: { packageId: mini.packageId, mode: "mini", answers: toeflAnswers, durationSeconds: 600 },
  });
  assert(toeflResponse.status === 200, `toefl submit ${toeflResponse.status}`);
  const toeflResult = await json<{ attemptId: string; totalScore: number; xpEarned: number }>(toeflResponse);
  assert(toeflResult.totalScore === 677, `expected 677, got ${toeflResult.totalScore}`);
  assert(toeflResult.xpEarned === 40, "TOEFL mini awards 40 XP");
  pass("TOEFL mini scores 677 and records attempt");

  const toeflReviewPage = await jar.fetch(`/toefl/review/${toeflResult.attemptId}`);
  assert(toeflReviewPage.status === 200, `toefl review page ${toeflReviewPage.status}`);
  const toeflDashboard = await jar.fetch("/toefl");
  assert(toeflDashboard.status === 200, "toefl dashboard renders");
  pass("TOEFL dashboard and review render");

  const full = JSON.parse(
    readFileSync(join(process.cwd(), "src", "data", "toefl", "full-1.json"), "utf8"),
  ) as ToeflPackage;
  const fullAnswers: Record<string, string> = {};
  for (const item of full.sections.listening.items) fullAnswers[item.id] = item.correctOption;
  for (const item of full.sections.structure.items) fullAnswers[item.id] = item.correctOption;
  for (const passage of full.sections.reading.passages) {
    for (const question of passage.questions) fullAnswers[question.id] = question.correctOption;
  }
  const fullResponse = await jar.fetch("/api/toefl/submit", {
    method: "POST",
    body: { packageId: full.packageId, mode: "full", answers: fullAnswers, durationSeconds: 6900 },
  });
  assert(fullResponse.status === 200, `full toefl ${fullResponse.status}`);
  const fullResult = await json<{ totalScore: number; xpEarned: number }>(fullResponse);
  assert(fullResult.totalScore === 677, `full expected 677, got ${fullResult.totalScore}`);
  assert(fullResult.xpEarned === 100, "full simulation awards 100 XP");
  pass("TOEFL full simulation scores 677");

  const structureAnswers = Object.fromEntries(
    full.sections.structure.items.map((item) => [item.id, item.correctOption]),
  );
  const practiceResponse = await jar.fetch("/api/toefl/submit", {
    method: "POST",
    body: {
      packageId: full.packageId,
      mode: "practice",
      section: "structure",
      answers: structureAnswers,
      durationSeconds: 900,
    },
  });
  assert(practiceResponse.status === 200, `practice toefl ${practiceResponse.status}`);
  const practiceResult = await json<{ totalScore: number }>(practiceResponse);
  assert(practiceResult.totalScore === 677, "section practice uses previous scaled scores");
  pass("TOEFL section practice submits and scores");

  const listeningAnswers: Record<string, string> = {};
  for (const item of full.sections.listening.items) listeningAnswers[item.id] = item.correctOption;
  const firstListening = full.sections.listening.items[0];
  listeningAnswers[firstListening.id] = firstListening.correctOption === "A" ? "B" : "A";
  const wrongPractice = await jar.fetch("/api/toefl/submit", {
    method: "POST",
    body: {
      packageId: full.packageId,
      mode: "practice",
      section: "listening",
      answers: listeningAnswers,
      durationSeconds: 600,
    },
  });
  assert(wrongPractice.status === 200, "wrong practice attempt recorded");
  const wrongPracticeResult = await json<{ attemptId: string }>(wrongPractice);
  const addMistake = await jar.fetch(`/api/toefl/review/${wrongPracticeResult.attemptId}/mistakes`, {
    method: "POST",
    body: { questionIds: [firstListening.id] },
  });
  assert(addMistake.status === 200, `add TOEFL mistake ${addMistake.status}`);
  const toeflReview = await jar.fetch("/review");
  assert(toeflReview.status === 200, "review page renders with TOEFL mistake");
  const toeflCorrectText = firstListening.options[firstListening.correctOption];
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await jar.fetch("/api/review/submit", {
      method: "POST",
      body: { answers: { [firstListening.id]: toeflCorrectText } },
    });
    assert(response.status === 200, `TOEFL mistake review ${response.status}`);
    if (attempt === 1) {
      const data = await json<{ mastered: number }>(response);
      assert(data.mastered >= 1, "TOEFL mistake mastered");
    }
  }
  pass("TOEFL wrong answers can be added to and cleared from Mistake Bank");

  const profilePage = await jar.fetch("/profile");
  assert(profilePage.status === 200, "profile renders");
  pass("profile renders");

  // Admin flow
  const admin = new Jar();
  const adminLogin = await admin.fetch("/api/auth/login", {
    method: "POST",
    body: {
      username: process.env.ADMIN_USERNAME ?? "admin",
      password: process.env.ADMIN_PASSWORD ?? "Admin123!",
    },
  });
  assert(adminLogin.status === 200, `admin login ${adminLogin.status}`);
  const adminLoginData = await json<{ redirectTo: string }>(adminLogin);
  assert(adminLoginData.redirectTo === "/admin", "admin redirects to /admin");
  pass("admin login redirects to /admin");

  const adminId = await withDb(async (client) => {
    const result = await client.query<{ id: string }>("select id from users where role = 'admin' limit 1");
    const id = result.rows[0]?.id;
    if (!id) throw new Error("admin id not found");
    return id;
  });
  const selfDisable = await admin.fetch(`/api/admin/users/${adminId}/status`, {
    method: "PATCH",
    body: { isActive: false },
  });
  assert(selfDisable.status === 403, "admin cannot disable itself");
  const selfReset = await admin.fetch(`/api/admin/users/${adminId}/reset-password`, {
    method: "POST",
    body: {},
  });
  assert(selfReset.status === 403, "admin cannot reset its own password from panel");
  pass("admin self-protection guards work");

  const adminUsers = await admin.fetch(`/api/admin/users?q=${username}`);
  assert(adminUsers.status === 200, `admin users ${adminUsers.status}`);
  const adminUsersData = await json<{ users: Array<{ id: string; username: string }>; stats: { total: number } }>(
    adminUsers,
  );
  const target = adminUsersData.users.find((user) => user.username === username);
  if (!target) throw new Error("admin cannot find the smoke user");
  pass("admin user search works");

  const resetResponse = await admin.fetch(`/api/admin/users/${target.id}/reset-password`, {
    method: "POST",
    body: {},
  });
  assert(resetResponse.status === 200, `reset password ${resetResponse.status}`);
  const resetData = await json<{ temporaryPassword: string; recoveryCode: string }>(resetResponse);
  currentPassword = resetData.temporaryPassword;
  recoveryCode = resetData.recoveryCode;
  pass("admin resets password and rotates recovery code");

  const staleSession = await jar.fetch("/api/auth/session");
  assert(staleSession.status === 401, `reset should revoke sessions, got ${staleSession.status}`);
  pass("admin password reset revokes active sessions");

  const disabledResponse = await admin.fetch(`/api/admin/users/${target.id}/status`, {
    method: "PATCH",
    body: { isActive: false },
  });
  assert(disabledResponse.status === 200, "admin disables user");
  const loginDisabled = await jar.fetch("/api/auth/login", {
    method: "POST",
    body: { username, password: currentPassword },
  });
  assert(loginDisabled.status === 403, `disabled login expected 403, got ${loginDisabled.status}`);
  pass("deactivated user is blocked with 403");

  await admin.fetch(`/api/admin/users/${target.id}/status`, {
    method: "PATCH",
    body: { isActive: true },
  });
  const loginEnabled = await jar.fetch("/api/auth/login", {
    method: "POST",
    body: { username, password: currentPassword },
  });
  assert(loginEnabled.status === 200, "reactivated user can log in");
  const loginEnabledData = await json<{ redirectTo: string }>(loginEnabled);
  assert(
    loginEnabledData.redirectTo.includes("forceChange=1"),
    `expected forced password change, got ${loginEnabledData.redirectTo}`,
  );
  pass("reactivated user logs in with forced password change");

  const recoverResponse = await jar.fetch("/api/auth/recover", {
    method: "POST",
    body: { username, recoveryCode, newPassword: "NewPass456" },
  });
  assert(recoverResponse.status === 200, `recover ${recoverResponse.status}`);
  const recoverData = await json<{ recoveryCode: string }>(recoverResponse);
  assert(recoverData.recoveryCode !== recoveryCode, "recovery code rotates");
  recoveryCode = recoverData.recoveryCode;
  pass("recovery code resets password and rotates");

  const loginNew = await jar.fetch("/api/auth/login", {
    method: "POST",
    body: { username, password: "NewPass456" },
  });
  assert(loginNew.status === 200, "login with new password");
  pass("login works with new password");

  const logoutResponse = await jar.fetch("/api/auth/logout", { method: "POST" });
  assert(logoutResponse.status === 200, `logout ${logoutResponse.status}`);
  const afterLogout = await jar.fetch("/learn", { follow: false });
  assert(
    afterLogout.status === 307 || afterLogout.status === 308,
    `learn must be protected after logout, got ${afterLogout.status}`,
  );
  const sessionAfterLogout = await jar.fetch("/api/auth/session");
  assert(sessionAfterLogout.status === 401, "session endpoint is unauthenticated after logout");
  pass("logout revokes the session and protects pages");

  console.log(`\nAll ${results.length} smoke checks passed.`);
}

main()
  .then(async () => {
    await cleanup().catch(() => undefined);
    process.exit(0);
  })
  .catch(async (error) => {
    console.error(error);
    await cleanup().catch(() => undefined);
    process.exit(1);
  });
