# LinguaQuest

Gamified English learning web app (**CEFR A1–C2 + TOEFL ITP simulation**) built with Next.js 15, TypeScript, Tailwind CSS v4, Drizzle ORM, and PostgreSQL. Mobile-first, 100% free to run, and designed to work without any paid AI or speech API keys.

> **Status:** fully implemented. 46 units, 1,288 lesson exercises, 23-item exam pools per unit, placement test, strict level gate, mistake bank, admin panel, and a 140-question TOEFL ITP full simulation.

---

## 1. Features

### Learning engine

- **20-question placement test** (A1–C1) that assigns `placed_level`, `max_unlocked_level`, and `current_level`.
- **Strict level guard**: lower levels are always open for review; higher levels are locked until every unit exam in the current level is passed (capstone = 80%).
- **46 units** across A1 (8), A2 (8), B1 (8), B2 (8), C1 (8), and C2 (6).
- Every unit: **4 lessons** (vocab → listening/structure → reading → mixed) + **Unit Mastery Exam** with 10 randomized questions from a 23-question pool.
- **7 exercise types**: `vocab_intro`, `audio_match`, `multiple_choice`, `sentence_builder`, `fill_in_blank`, `listening_dialogue`, `reading_passage`.
- **IPA + Indonesian pronunciation guide** for every vocabulary card, normal (1.0×) and slow (0.68×) audio, and optional static MP3 override (`audioUrl`).
- **Mistake Bank / SRS**: wrong answers are stored automatically; mastered after two consecutive correct answers in Review.
- **Gamification**: XP, daily goals (20/40/60/100 XP), streaks with one free weekly freeze, unit badges, and a C2 Master badge.

### TOEFL ITP simulation

- **Mini Diagnostic**: 35 questions / 30 minutes (12 / 11 / 12).
- **Full Simulation**: 140 questions / 115 minutes (50 / 40 / 50), official-style timing and one-play listening audio.
- **Section Practice**: listening, structure, or reading only; audio replay allowed.
- Multi-voice Web Speech API (male / female / narrator), no transcripts during the exam.
- Structure Part B with clickable underlined error segments.
- Split-pane reading on desktop; bottom-sheet passage on mobile.
- Official-style **310–677 conversion table**, mini-test projection, CEFR recommendation, score history chart, and full post-exam review with transcripts/explanations.
- Wrong TOEFL questions can be added to the Mistake Bank and reviewed with the same SRS flow.
- Answers + section timer are autosaved to `localStorage`; refresh-safe.

### Auth, accounts, and admin

- Username + password + display name, **no email required**.
- `bcryptjs` (10 rounds) for password and recovery-code hashes.
- `jose` JWT in an HTTP-only, `SameSite=Lax`, `Secure` (production) cookie, 30 days.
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
| `npx tsx scripts/smoke-test.ts` | End-to-end API smoke test against `localhost:3000` |
| `node scripts/browser-test.mjs` | Headless Chrome UI test + screenshots in `.screenshots/` (requires a running server) |

---

## 5. Routes

### Public / auth

| Route | Description |
| --- | --- |
| `/` | Landing page (redirects logged-in users) |
| `/login` | Login |
| `/register` | Register + mandatory recovery-code modal |
| `/recover` | Self-service password reset with recovery code |

### Learner

| Route | Description |
| --- | --- |
| `/placement` | 20-question placement test + result screen |
| `/learn` | Learning path, unit gate, daily goal, streak calendar |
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
- `POST /api/placement/submit`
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

---

## 8. Deploy to Vercel + Neon

1. Create a **Neon** project and copy the pooled PostgreSQL connection string.
2. In Vercel, import the repository and set:
   - `DATABASE_URL` = Neon pooled URL (keep `sslmode=require`)
   - `JWT_SECRET` = 32+ random characters
   - `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_DISPLAY_NAME`
3. Apply migrations and seed the admin **once** from your machine, pointing at Neon:

   ```bash
   DATABASE_URL="postgresql://..." npm run db:migrate
   DATABASE_URL="postgresql://..." ADMIN_USERNAME=admin ADMIN_PASSWORD='...' ADMIN_DISPLAY_NAME='Administrator' npm run db:seed:admin
   ```

4. Deploy. Build command: `npm run build`. No `vercel.json` required.
5. Change the seeded admin password immediately after first login.

The `pg` driver is marked as a server external package, so it is not bundled into the browser. Drizzle uses standard PostgreSQL connections, which Neon supports.

---

## 9. Security notes

- Passwords and recovery codes are hashed with bcrypt (10 rounds); plaintext values are never stored.
- Sessions are HTTP-only JWT cookies; `Secure` is enabled in production.
- Every protected API re-loads the user and checks `is_active` from the database.
- Admin endpoints enforce `role === 'admin'`, block self-targeting, and block targeting other admins.
- Registration ignores any client-supplied `role`; all public accounts are `user` and active immediately.
- Mutation routes validate the `Origin` header against `Host`.
- Input is validated with Zod; database access is parameterized through Drizzle.
- `.env` is git-ignored. Never commit real Neon credentials or JWT secrets.

---

## 10. Known limitations

- **Content volume:** the learning engine supports any number of units/exercises, but the committed seeds contain 6 vocabulary cards per unit (~276 cards total). The brief's long-term target of 60–70 words per unit can be added incrementally by extending the seed files; no code changes are needed.
- **TTS quality** depends on the voices installed in the user's browser/OS. The app falls back to any available English voice.
- **TOEFL scores are estimates** based on the conversion table in the brief, not official ETS scores.
- **No speaking module** (out of scope in v1), no email delivery, no PWA/service worker.
- The local Docker database uses port **5433** to avoid clashing with an existing PostgreSQL on 5432.

---

## 11. Verification

```bash
npm run typecheck
npm run build
npx tsx scripts/validate-content.ts
npx tsx scripts/validate-toefl.ts
npm run dev            # in another terminal
npx tsx scripts/smoke-test.ts
```

The smoke test covers registration, placement scoring, level switching, level guard, lessons, exam pass/fail gates, capstone promotion, Mistake Bank mastery, TOEFL mini/full/practice scoring, TOEFL mistake integration, profile, admin reset/status guards, deactivation, forced password change, and recovery-code rotation.
