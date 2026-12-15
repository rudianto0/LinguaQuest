# LinguaQuest

Gamified English learning web app (**CEFR A1–C2 + TOEFL ITP simulation**) built with Next.js 15, TypeScript, Tailwind CSS v4, Drizzle ORM, and PostgreSQL. Mobile-first, 100% free to run, and designed to work without any paid AI or speech API keys.

> **Status:** fully implemented. 46 units, 1,288 lesson exercises, 23-item exam pools per unit, placement test, strict level gate, mistake bank, admin panel, a 140-question TOEFL ITP full simulation, a 1,000-word vocabulary bank with flashcards, quizzes, and listening practice, 24 Listening Session stories & conversations (A1-C2), and the **Quest Arena** multiplayer quiz (100-question bank, 2-4 players per room).

---

## 1. Features

### Learning engine

- **Onboarding choice**: after registering, users either start at A1 immediately or take the 20-question placement test (A1–C1) that assigns `placed_level`, `max_unlocked_level`, and `current_level`.
- **Strict level guard**: lower levels are always open for review; higher levels are locked until every unit exam in the current level is passed (capstone = 80%).
- **46 units** across A1 (8), A2 (8), B1 (8), B2 (8), C1 (8), and C2 (6).
- Every unit: **4 lessons** (vocab → listening/structure → reading → mixed) + **Unit Mastery Exam** with 10 randomized questions from a 23-question pool.
- **7 exercise types**: `vocab_intro`, `audio_match`, `multiple_choice`, `sentence_builder`, `fill_in_blank`, `listening_dialogue`, `reading_passage`.
- **IPA + Indonesian pronunciation guide** for every vocabulary card, normal (1.0×) and slow (0.68×) audio, natural pre-generated audio (Piper), and Web Speech API fallback.
- **Natural listening audio, 100% free**: TOEFL listening dialogues, lesson dialogues/audio prompts, and vocabulary audio are pre-generated offline with open-source Piper neural voices (female/male/narrator) and served from `public/audio` — no API key, no paid service, no human recording. Any text without a generated file falls back to the browser's Web Speech API with gender-aware voice selection (see `npm run audio:generate`).
- **Voice settings (Profile)**: choose the browser voice for dynamic audio (or keep "Otomatis" for the built-in natural audio), with a test button. Male/female dialogue voices are matched by name so speakers never swap.
- **Mistake Bank / SRS**: wrong answers are stored automatically; mastered after two consecutive correct answers in Review.
- **Gamification**: XP, daily goals (20/40/60/100 XP), streaks with one free weekly freeze, unit badges, and a C2 Master badge.

### Bank Kata (1.000 kosakata)

- **1,000 everyday words** in 5 categories: verbs, nouns, adjectives, adverbs/time, essentials.
- Split into **50 groups of 20 words** for bite-sized memorisation (no day-based plan).
- Each word shows the English text, Indonesian phonetic guide (syllables), meanings, and Web Speech audio (normal and 0.68× slow).
- **Flashcards**: reveal the meaning, then mark "Hafal" / "Belum hafal".
- **Quiz**: 10 multiple-choice `word → meaning` questions with immediate feedback.
- **Listening**: hear the word, choose the correct meaning, replay anytime.
- **SRS progress**: a word becomes `mastered` after 3 consecutive correct answers; wrong answers return after 10 minutes. Progress per word is stored server-side.
- **XP**: +10 per 20-word flashcard session (max 1/day) and +15 per quiz ≥70% (max 2/day). Badges at 100 / 500 / 1,000 mastered words.

### Listening Session (Stories & Conversations)

- **24 ready-to-use sessions** across A1-C2 (4 per level: 2 stories + 2 conversations) in `src/data/listening/sessions.json`.
- **Level-reactive hub** at `/listening`: follows the active Level Switcher selection, with `Semua` / `Cerita (Story)` / `Percakapan (Conversation)` filters and completion checkmarks.
- **Interactive audio player** at `/listening/[sessionId]`: Web Speech API line-by-line queue with level-calibrated speed (A1 `0.78x` to C2 `1.10x`), per-level pauses, multi-voice conversation speakers, Play/Pause/Restart, click-to-replay any transcript line, and active-line highlighting.
- **Listen First Mode**: transcript starts hidden; toggles reveal English text and Indonesian translations.
- **Key vocabulary strip** with IPA, Indonesian pronunciation guide, meaning, and mini speaker buttons.
- **3-question comprehension check** with immediate feedback, server-graded score, and a celebration screen awarding **+15 XP** on first completion (stored in `listening_progress`, `daily_activity`, and daily streaks).

### Mini Games - Quest Arena

- **Create or join a room** with a 6-character code (unambiguous alphabet); 2–4 players per room.
- **20 unique questions** drawn from a 100-question bank (`src/data/minigames/quiz-bank-100.json`) using the room's **midpoint CEFR level** (12 target + 4 easier + 4 harder).
- **12-second** server-authoritative timer per question + **3-second reveal**, then auto-advance.
- **Scoring**: correct answer +10; absolute-first correct submission gets **+1** (total 11). If the first submission is wrong, the bonus is gone for that question. Answers are locked after the first submission.
- **Blind scores**: scores, correct counts, and bonus counts are hidden until the game finishes; only then the leaderboard with a **crown** for the top scorer and a per-question review (your answer, correct answer, explanation) are shown.
- **Ready gate auto-start**: no host start button. Every active player confirms the highlighted rules with **"Saya sudah baca & siap"** and the game starts automatically once all active players are ready (minimum 2). Host can close the room; guests can leave. Lobby expires after 2 hours.
- **XP**: +25 for participants, +40 for the champion (awarded once per game).
- Real-time sync uses **0.8s polling** (no WebSocket) so it runs on Vercel serverless + Neon; the state endpoint uses a lock-free read path so polls never block answer/ready writes.

### TOEFL ITP simulation

- **Mini Diagnostic**: 35 questions / 30 minutes (12 / 11 / 12).
- **Full Simulation**: 140 questions / 115 minutes (50 / 40 / 50), official-style timing and one-play listening audio.
- **Section Practice**: listening, structure, or reading only; audio replay allowed.
- Multi-voice natural audio (Piper generated female / male / narrator) with Web Speech API fallback, no transcripts during the exam.
- Structure Part B with clickable underlined error segments.
- Split-pane reading on desktop; bottom-sheet passage on mobile.
- Official-style **310–677 conversion table**, mini-test projection, CEFR recommendation, score history chart, and full post-exam review with transcripts/explanations.
- Wrong TOEFL questions can be added to the Mistake Bank and reviewed with the same SRS flow.
- Answers + section timer are autosaved to `localStorage`; refresh-safe.

### Auth, accounts, and admin

- Username + password + display name, **no email required**.
- `bcryptjs` (10 rounds) for password and recovery-code hashes.
- `jose` JWT in an HTTP-only, `SameSite=Lax`, `Secure` (production) cookie, backed by a server-side `sessions` row.
- **Idle auto logout**: 60 minutes without user activity (configurable) ends the session; a warning modal appears 60 seconds before.
- **Session revocation**: logout, self password change, admin password reset, and account deactivation invalidate the matching session rows immediately. Rotating `JWT_SECRET` invalidates everything.
- **Logout from the sidebar** (desktop and mobile), no need to open the profile page. Multi-tab logout is synced via `BroadcastChannel`.
- Mandatory **Recovery Code** modal (`XXXX-XXXX-XXXX`, ambiguous characters excluded); code rotates after every self-service reset.
- Real-time `is_active` check on every protected page/API (deactivated users are blocked even with a valid JWT).
- Admin panel: search/filter users, activate/deactivate, emergency password reset with one-time credentials + new recovery code, and `must_change_password` flag.
- Admin accounts are seeded via CLI and cannot be created from `/register`; admins cannot deactivate or reset themselves from the panel.

---

## 2. Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15.5 (App Router, TypeScript, Route Handlers) |
| Styling | Tailwind CSS v4 + self-hosted Nunito (`@fontsource/nunito`) |
| Motion | Framer Motion |
| Icons | Lucide React |
| DB | PostgreSQL 17 (local Docker for dev, **Neon** for production) |
| ORM | Drizzle ORM + `pg` driver |
| Auth | `bcryptjs` + `jose` JWT cookie |
| Audio | Web Speech API + Web Audio API SFX |
| Validation | Zod |
| Deployment | Vercel Hobby + Neon Free |

---

## 3. Quick start (local)

### Prerequisites

- Node.js **22+** (tested on 22.22.2)
- npm 10+
- Docker Desktop (for the local PostgreSQL container)

### 3.1 Install dependencies

```bash
npm install
```

### 3.2 Start PostgreSQL

If port `5432` is already taken by another PostgreSQL installation, the project uses **5433**.

```bash
docker run -d \
  --name learningapp-db \
  -e POSTGRES_USER=learningapp \
  -e POSTGRES_PASSWORD=learningapp_dev \
  -e POSTGRES_DB=learningapp \
  -p 5433:5432 \
  -v learningapp_pgdata:/var/lib/postgresql/data \
  postgres:17-alpine
```

Or use the included Compose file:

```bash
docker compose up -d db
```

### 3.3 Configure environment

```bash
copy .env.example .env
```

Then set at minimum:

```env
DATABASE_URL="postgresql://learningapp:learningapp_dev@127.0.0.1:5433/learningapp"
JWT_SECRET="<at-least-32-random-characters>"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="<change-me>"
ADMIN_DISPLAY_NAME="Administrator"
```

### 3.4 Create tables and admin

```bash
npm run db:setup
```

`db:setup` = run Drizzle migrations + idempotent admin seeder.

### 3.5 Build content (already committed, but reproducible)

```bash
npm run content:build
```

This regenerates:

- `src/data/curriculum/a1.json` … `c2.json`
- `src/data/toefl/mini-1.json`
- `src/data/toefl/full-1.json`

### 3.6 Run

```bash
npm run dev
```

Open <http://localhost:3000>.

Default admin (from `.env`):

- Username: `admin`
- Password: `Admin123!` (change before deploying)

---

## 4. Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run typecheck` | TypeScript strict check |
| `npm run db:generate` | Generate a new Drizzle migration from `src/db/schema.ts` |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:push` | Push schema directly (dev only) |
| `npm run db:seed:admin` | Create the admin idempotently |
| `npm run db:setup` | Migrate + seed admin |
| `npm run curriculum:build` | Regenerate CEFR curriculum JSON |
| `npm run toefl:build` | Regenerate TOEFL ITP packages |
| `npm run content:build` | Regenerate all content |
| `npx tsx scripts/validate-content.ts` | Validate curriculum structure, IDs, options, pools |
| `npx tsx scripts/validate-toefl.ts` | Validate TOEFL packages |
| `npm run vocab:validate` | Validate the 1,000-word bank (IDs, groups, categories) |
| `npm run minigame:validate` | Validate the 100-question mini game bank, level selection, scoring, and room codes |
| `npm run speech:validate` | Validate voice gender matching, natural-voice ranking, and audio key helpers |
| `npm run audio:generate` | Regenerate `public/audio` with open-source Piper voices (`--force` to rebuild; needs `pip install piper-tts lameenc`) |
| `npx tsx scripts/smoke-test.ts` | End-to-end API smoke test against `localhost:3000` |
| `node scripts/browser-test.mjs` | Headless Chrome UI test + screenshots in `.screenshots/` (requires a running server) |
| `node scripts/games-browser-test.mjs` | Two-player Quest Arena browser test (create/join/ready/answer/reveal/podium/review) |
| `node scripts/audio-browser-test.mjs` | Verify generated listening audio plays in the TOEFL test and the Profile voice picker renders |

---

## 5. Routes

### Public / auth

| Route | Description |
| --- | --- |
| `/` | Landing page (redirects logged-in users) |
| `/login` | Login |
| `/register` | Register + mandatory recovery-code modal |
| `/onboarding` | Choose "start from A1" or take the placement test |
| `/recover` | Self-service password reset with recovery code |

### Learner

| Route | Description |
| --- | --- |
| `/placement` | 20-question placement test + result screen |
| `/learn` | Learning path, unit gate, daily goal, streak calendar |
| `/vocab` | Bank Kata dashboard: progress, categories, search, 20-word groups |
| `/games` | Quest Arena hub: create/join room + last 5 finished matches |
| `/games/[code]` | Room lobby, live quiz arena, and final leaderboard |
| `/vocab/practice?mode=flashcard\|quiz\|listening&group=N` | Focus-mode memorisation and tests |
| `/lesson/[lessonId]` | Focus-mode lesson player, instant server-checked feedback |
| `/exam/[unitId]` | Unit Mastery Exam, random 10 questions, 80% gate |
| `/review` | Mistake Bank / SRS session |
| `/toefl` | TOEFL dashboard, modes, history chart |
| `/toefl/test/[packageId]?mode=mini\|full\|practice&section=...` | TOEFL runner |
| `/toefl/review/[attemptId]` | Score breakdown, transcript, explanations, add-to-mistakes |
| `/profile` | Preferences, security, badges, stats |

### Admin

| Route | Description |
| --- | --- |
| `/admin` | User management (role `admin` only) |

### API (high level)

- `POST /api/auth/register`, `/login`, `/logout`, `/recover`
- `GET /api/auth/username-availability`
- `GET / POST /api/auth/session` (session metadata + heartbeat)
- `POST /api/onboarding/beginner`, `/api/onboarding/placement`
- `GET /api/vocab/due`, `POST /api/vocab/review`, `POST /api/vocab/quiz`
- `POST /api/placement/submit`
- `POST /api/games/rooms`, `/api/games/rooms/[code]/join`, `/start`, `/answer`, `/close`, `/leave`
- `GET /api/games/rooms/[code]/state` (polling, hides scores/correct answers while playing)
- `PATCH /api/progress/level`
- `POST /api/lessons/[id]/answer`, `/complete`
- `POST /api/exams/[unitId]`
- `POST /api/review/submit`
- `POST /api/toefl/submit`
- `POST /api/toefl/review/[attemptId]/mistakes`
- `PATCH /api/profile`, `POST /api/profile/password`
- `GET /api/admin/users`, `PATCH /api/admin/users/[id]/status`, `POST /api/admin/users/[id]/reset-password`

All mutation endpoints perform a same-origin check in addition to the `SameSite=Lax` cookie. Level and lesson access are re-validated server-side, including unit unlock state.

---

## 6. Data & level rules

### Level ranks

```ts
A1 = 1, A2 = 2, B1 = 3, B2 = 4, C1 = 5, C2 = 6
```

- `targetRank <= maxUnlockedRank` → allowed.
- `targetRank < maxUnlockedRank` → all units open for review.
- At `maxUnlockedRank`, units are sequential: Unit 1 → pass exam → Unit 2 → … → capstone.
- Passing the final unit exam (`isLevelCapstone`) at the current max level promotes `max_unlocked_level` and `current_level` to the next level.
- C2 is never assigned by the placement test; it only opens after the C1 capstone.

### XP

| Action | XP |
| --- | --- |
| Lesson first completion | +20 |
| Perfect lesson first completion | +10 bonus |
| Unit exam first pass | +50 |
| Review (first session of the day) | +15 |
| TOEFL mini | +40 |
| TOEFL full | +100 |
| TOEFL section practice | +15 |
| Quest Arena participant | +25 |
| Quest Arena champion | +40 |

Repeat lessons/exams still update best scores but do not farm XP.

### Streak

- Activity on consecutive days increments the streak.
- A longer gap consumes one weekly freeze if available.
- One freeze is refilled each ISO week.
- Daily activity is tracked in `daily_activity` in the `Asia/Jakarta` timezone.

---

## 7. Content

The curriculum is generated from curated TypeScript seeds:

```text
scripts/curriculum/seeds/
  a1.ts  a2.ts  b1.ts  b2.ts  c1.ts  c2.ts
scripts/curriculum/builder.ts
```

Each unit seed contains vocabulary (IPA + Indonesian guide + examples), grammar items, a dialogue with comprehension questions, and a reading passage with questions. The builder expands these into lesson exercises and the unit exam pool with deterministic shuffling, so regenerated files are stable.

TOEFL content:

```text
scripts/toefl/seeds/
  listening.ts  (30 short dialogues + 2 long conversations + 3 talks = 50)
  structure.ts  (20 sentence completions + 25 error-identification items)
  reading.ts    (5 academic passages × 10 questions = 50)
scripts/build-toefl.ts
```

Full package: 50 / 40 / 50 = 140 questions. Mini package is derived: 12 / 11 / 12 = 35.

Vocabulary content:

```text
src/data/vocab/bank-1000.json
```

Mini game content:

```text
src/data/minigames/quiz-bank-100.json
```

100 multiple-choice questions (A1: 16, A2: 17, B1: 17, B2: 17, C1: 17, C2: 16), each with four options and an explanation. `npm run minigame:validate` checks the distribution, options, level selection, scoring, and room-code format.

1,000 words extracted from **"Bank 1.000 Kosakata Bahasa Inggris Sehari-hari & Kalimat Praktis" (Bagian 1)**, stored as a derived JSON dataset with IDs `v0001`–`v1000`, 5 categories, and 50 groups of 20 words. The source PDF is not committed; run `npm run vocab:validate` to verify the dataset.

---

## 8. Deploy to Vercel + Neon

1. Create a **Neon** project and copy the pooled PostgreSQL connection string.
2. In Vercel, import the repository and set:
   - `DATABASE_URL` = Neon pooled URL (keep `sslmode=require`)
   - `JWT_SECRET` = 32+ random characters

   Optional session tuning (defaults shown; only `DATABASE_URL` and `JWT_SECRET` are required):

   | Variable | Default | Purpose |
   | --- | --- | --- |
   | `SESSION_IDLE_MINUTES` | `60` | Auto logout after this many inactive minutes |
   | `SESSION_WARNING_SECONDS` | `60` | Countdown warning before idle logout |
   | `SESSION_ABSOLUTE_DAYS` | `30` | Hard session cap |
   | `SESSION_MAX_PER_USER` | `5` | Oldest sessions are revoked beyond this |

   `ADMIN_*` variables are only needed for the seeder on your machine, not in Vercel.
3. Apply migrations and seed the admin **once** from your machine, pointing at Neon:

   ```bash
   DATABASE_URL="postgresql://..." npm run db:migrate
   DATABASE_URL="postgresql://..." ADMIN_USERNAME=admin ADMIN_PASSWORD='...' ADMIN_DISPLAY_NAME='Administrator' npm run db:seed:admin
   ```

   Migration `0002` backfills existing accounts to the placement path so nothing changes for them; brand-new accounts see `/onboarding`. Migration `0003` adds the vocabulary progress and quiz tables. Migration `0004` adds the Quest Arena rooms, players, and answers tables (including the partial unique index for the first-answer bonus). Existing JWTs (pre-`sessions`) are rejected, so everyone signs in once after deploying this version.

4. Deploy. Build command: `npm run build`. No `vercel.json` required.
5. Change the seeded admin password immediately after first login.

The `pg` driver is marked as a server external package, so it is not bundled into the browser. Drizzle uses standard PostgreSQL connections, which Neon supports.

---

## 9. Security notes

- Passwords and recovery codes are hashed with bcrypt (10 rounds); plaintext values are never stored.
- Sessions are HTTP-only JWT cookies; `Secure` is enabled in production.
- Every JWT carries a server-side session id; revocation and idle timeout are enforced from the `sessions` table, not only in the browser.
- Self password change, admin reset, and deactivation revoke the affected sessions immediately.
- Every protected API re-loads the user and checks `is_active` from the database.
- Admin endpoints enforce `role === 'admin'`, block self-targeting, and block targeting other admins.
- Registration ignores any client-supplied `role`; all public accounts are `user` and active immediately.
- Username availability lookups are rate-limited per IP; the unique index remains the source of truth.
- Vocabulary review and quiz submissions are validated and graded server-side; XP is capped per day to prevent farming.
- Quest Arena answers are validated server-side; correct answers and scores are withheld while a game is live, one answer per player per question is enforced, and the first-answer bonus uses a partial unique index.
- Mutation routes validate the `Origin` header against `Host`.
- Input is validated with Zod; database access is parameterized through Drizzle.
- `.env` is git-ignored. Never commit real Neon credentials or JWT secrets.

---

## 10. Known limitations

- **Content volume:** the learning engine supports any number of units/exercises, but the committed seeds contain 6 vocabulary cards per unit (~276 cards total). The brief's long-term target of 60–70 words per unit can be added incrementally by extending the seed files; no code changes are needed.
- **TTS quality**: listening dialogues, lesson prompts, and vocabulary use committed natural Piper audio (`public/audio`) by default; for text without a generated file, quality depends on the browser/OS voices and can be overridden in Profile. Selecting a custom browser voice disables the static audio for that user.
- **TOEFL scores are estimates** based on the conversion table in the brief, not official ETS scores.
- **No speaking module** (out of scope in v1), no email delivery, no PWA/service worker.
- **Quest Arena uses polling** (0.8s) instead of WebSockets, so live updates can lag by up to ~0.8s; the server still decides the first-answer bonus, so scoring stays fair.
- The local Docker database uses port **5433** to avoid clashing with an existing PostgreSQL on 5432.

---

## 11. Verification

```bash
npm run typecheck
npm run build
npx tsx scripts/validate-content.ts
npx tsx scripts/validate-toefl.ts
npm run vocab:validate
npm run minigame:validate
npm run speech:validate
npm run dev            # in another terminal
npx tsx scripts/smoke-test.ts
node scripts/games-browser-test.mjs
```

The smoke test covers registration, placement scoring, level switching, level guard, lessons, exam pass/fail gates, capstone promotion, Mistake Bank mastery, TOEFL mini/full/practice scoring, TOEFL mistake integration, Quest Arena (ready auto-start, locked answers, first-answer bonus, hidden scores, crown, wrong-answer review, four-player concurrency, XP), profile, admin reset/status guards, deactivation, forced password change, and recovery-code rotation.

### Listening audio pipeline (free, offline generation)

```bash
pip install piper-tts lameenc   # free open-source tools, dev machine only
npm run audio:generate          # downloads voices once (if missing) and fills public/audio
npm run audio:generate -- --force
```

`scripts/generate-audio.ts` scans the TOEFL and curriculum datasets, hashes every spoken line per role (`female` / `male` / `narrator`), synthesizes MP3 files with Piper, and writes `public/audio/manifest.json`. At runtime `useSpeechEngine` plays the matching file when present and otherwise falls back to the browser's Web Speech API with gender-aware voice selection.
