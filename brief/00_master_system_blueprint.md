# Master System Blueprint & PRD: Gamified English Learning Web App

Dokumen ini adalah **spesifikasi induk (Single Source of Truth)** untuk membangun aplikasi belajar bahasa Inggris berbasis web (*mobile-first responsive web app*, tanpa instalasi PWA) yang interaktif, menyenangkan, 100% gratis tanpa API key, dan siap di-deploy di infrastruktur gratisan. Dokumen ini dirancang khusus agar dapat langsung dieksekusi secara bertahap oleh AI Coding Agent.

## 1. Visi Produk & Ruang Lingkup (Scope)

### 1.1 Tujuan Utama
Membangun aplikasi web belajar bahasa Inggris yang terasa seperti **Duolingo / Binguo** (gamifikasi, interaktif, *bite-sized lessons*, responsif di HP dan desktop) dengan kurikulum terstruktur dari **CEFR A1 hingga C2**, **Placement Test wajib di awal**, **penjagaan progres level ketat**, serta modul **Simulasi TOEFL ITP**.

### 1.2 Keputusan Arsitektur & Batasan Wajib

| Aspek | Keputusan Final | Alasan Teknis |
| :--- | :--- | :--- |
| **Platform** | Responsive Web App (Mobile-First, Non-PWA) | Satu *codebase* web murni yang nyaman dan responsif di desktop maupun mobile browser (Chrome Android/Safari iOS) tanpa perlu instalasi/service worker. |
| **Target Skala** | Personal & orang terdekat (< 50 user aktif) | Sangat aman di dalam kuota *free tier* selamanya. |
| **Fitur Audio** | **Listening + Word Pronunciation** (100% tanpa API key) | Memakai browser **Web Speech API (`speechSynthesis`)** + panduan fonetik **IPA** & **cara baca Indonesia** + mode lambat (0.68x). |
| **Fitur Speaking** | **Di luar ruang lingkup (Out of Scope v1)** | Menghindari ketergantungan STT API berbayar dan inkonsistensi browser mobile/iOS. |
| **Placement & Level Guard** | **Placement Test wajib di awal** + **Penjagaan Level Ketat** | Menentukan level awal user (`A1`–`C1`); user **boleh mundur** ke level lebih rendah untuk review, tetapi **diblokir maju** ke level lebih tinggi sebelum lulus `current_level`. |
| **Simulasi Ujian** | **TOEFL ITP Only** (Listening, Structure, Reading) | 100% dapat dinilai otomatis (*auto-gradable*) dengan konversi skor resmi 310–677. |
| **Autentikasi & Role** | Username + Password + Display Name + **Recovery Code**; **2 Role (`admin` & `user`)** | Tanpa email/data sensitif; password & recovery code di-hash (`bcryptjs`). User daftar langsung aktif; admin dibuat lewat **seeder** untuk manajemen status & reset password darurat. |
| **Infrastruktur** | 100% Free Tier tanpa VPS | **Vercel Hobby** (hosting & API) + **Neon PostgreSQL** (DB tanpa *auto-pause* 7 hari). |

## 2. Tech Stack & Infrastruktur 100% Gratisan

Stack ini dipilih karena paling stabil, dokumentasinya sangat matang untuk *vibe coding*, dan tidak memerlukan server VPS.

| Lapisan | Teknologi | Peran & Alasan Pemilihan |
| :--- | :--- | :--- |
| **Framework Fullstack** | **Next.js 15+ (App Router, TypeScript)** | Frontend + Serverless API Routes dalam satu repo GitHub. |
| **Styling** | **Tailwind CSS v4** | Cepat untuk desain *mobile-first* dan tombol taktil 3D ala Duolingo. |
| **Animasi & Micro-UX** | **Framer Motion** | Transisi kartu soal, animasi *confetti*, *shake* saat salah, progres bar mulus. |
| **Ikon** | **Lucide React** | Ringan, konsisten, dan bersih. |
| **Database** | **Neon (Serverless PostgreSQL)** | Free tier 0.5 GB storage, auto-wake cepat, **tidak perlu unpause manual tiap 7 hari**. |
| **ORM** | **Drizzle ORM** | *Type-safe*, ringan untuk serverless, migrasi SQL sederhana. |
| **Auth & Security** | **`bcryptjs` + `jose` (JWT HTTP-Only Cookie)** | Custom auth ringan tanpa keharusan email; aman dari XSS/CSRF + mendukung RBAC (`admin`/`user`). |
| **Audio Engine** | **Web Speech API (`speechSynthesis`) + Web Audio API** | TTS gratis untuk materi bahasa Inggris + *synthesized SFX* (ding/buzz/fanfare) tanpa file MP3 berat. |
| **Hosting & CI/CD** | **Vercel (Hobby Free Tier)** | Terhubung langsung ke GitHub, otomatis deploy setiap `git push`. |

### Struktur Folder Proyek yang Direkomendasikan
```text
/
├── public/
│   └── favicon.ico            # Favicon browser
├── src/
│   ├── app/
│   │   ├── (auth)/            # /login, /register, /recover
│   │   ├── (app)/             # /placement, /learn, /lesson/[id], /exam/[unitId], /toefl, /review, /profile
│   │   ├── (admin)/           # /admin (Dashboard manajemen user khusus role admin)
│   │   └── api/               # /api/auth/*, /api/placement/*, /api/admin/users/*, /api/progress/*, /api/exams/*, /api/toefl/*
│   ├── components/
│   │   ├── ui/                # TactileButton, ProgressBar, Modal, Badge
│   │   ├── lesson/            # ExerciseRenderer, VocabCard, SentenceBuilder, AudioPlayer
│   │   ├── path/              # WindingPathMap, UnitBanner, LevelSwitcher (dengan Level Guard)
│   │   ├── admin/             # UserManagementTable, ResetPasswordModal
│   │   └── toefl/             # ToeflTimer, SplitReadingPane, MultiVoiceAudioPlayer
│   ├── data/
│   │   ├── curriculum/        # JSON data terpisah per level (a1.json ... c2.json)
│   │   ├── placement.json     # Bank soal Placement Test (20 soal berjenjang A1–C1)
│   │   └── toefl/             # Paket simulasi TOEFL ITP (mini-test & full-test)
│   ├── db/
│   │   ├── index.ts           # Neon + Drizzle client
│   │   ├── schema.ts          # Definisi tabel PostgreSQL
│   │   └── seed-admin.ts      # Script seeder idempoten untuk membuat akun Admin
│   ├── hooks/
│   │   ├── useSpeechEngine.ts # Wrapper Web Speech API (en-US/en-GB, 1.0x/0.68x)
│   │   └── useSoundEffects.ts # Web Audio API SFX (correct, wrong, levelUp)
│   └── lib/
│       ├── auth.ts            # JWT sign/verify, RBAC guard, bcrypt hash, recovery code generator
│       ├── level-guard.ts     # Helper validasi level rank (boleh mundur, blokir maju)
│       └── toefl-scoring.ts   # Tabel konversi skor TOEFL ITP (310–677)
└── drizzle.config.ts
```

## 3. Sistem Autentikasi, Role (RBAC) & Manajemen Admin

Aplikasi memiliki **2 Role** yang dipisahkan secara tegas:
- **`user` (Student/Pengguna):** Dapat mendaftar mandiri, langsung aktif, wajib mengikuti Placement Test awal, mengakses materi sesuai aturan Level Guard, Mistake Bank, Simulasi TOEFL ITP, dan reset password mandiri lewat Recovery Code.
- **`admin` (Pengelola User):** Dibuat melalui **script seeder** (tidak bisa didaftarkan dari `/register`), bertugas khusus mengelola status aktif/nonaktif akun `user` serta melakukan reset password darurat bagi `user` yang lupa password sekaligus lupa Recovery Code.

### 3.1 Alur Registrasi Publik (`/register`)
1. User mengisi **Display Name**, **Username** (unik, huruf kecil/angka/underscore, 3–20 karakter), dan **Password** (minimal 6 karakter).
2. Server secara paksa menetapkan **`role = 'user'`**, **`is_active = TRUE`**, dan **`placement_completed = FALSE`** (langsung aktif tanpa persetujuan admin; abaikan field `role` dari payload client).
3. Server meng-hash password dengan `bcryptjs` (salt rounds: 10).
4. Server menghasilkan **Recovery Code** acak format `XXXX-XXXX-XXXX` (12 karakter tanpa huruf ambigu `0/O`, `1/I/L`), lalu menyimpan hash-nya di `recovery_code_hash`.
5. Client menampilkan **Modal Wajib Simpan Recovery Code** (tombol Copy + checkbox konfirmasi). Setelah dikonfirmasi, user langsung diarahkan ke **`/placement`** untuk tes penentuan level awal.

### 3.2 Alur Login (`/login`) & Proteksi Status Aktif
- Server memverifikasi hash password **dan** mengecek `is_active`:
  - Jika `is_active === false`: tolak dengan HTTP `403` (*"Akun Anda sedang dinonaktifkan oleh admin."*).
  - Jika valid dan aktif: terbitkan JWT (`jose`) berisi `{ userId, username, role }` berdurasi 30 hari di **HTTP-Only, Secure, SameSite=Lax Cookie**.
  - **Redirect otomatis setelah login:**
    - `role === 'admin'` → `/admin`
    - `role === 'user'` dengan `placement_completed === false` → `/placement`
    - `role === 'user'` dengan `placement_completed === true` → `/learn`
- **Verifikasi Status Real-Time:** Helper `getCurrentUser()` wajib mengecek `is_active` dari DB pada setiap endpoint terproteksi agar user yang baru dinonaktifkan admin langsung terblokir meskipun JWT belum kedaluwarsa.

### 3.3 Alur Reset Password Mandiri (`/recover`)
- Input: `username` + `recoveryCode` + `newPassword`.
- Hanya berlaku untuk akun `is_active = TRUE`. Jika cocok, server meng-update `passwordHash`, **merotasi Recovery Code baru**, dan menampilkannya sekali lagi.

### 3.4 Seeder User Admin (`src/db/seed-admin.ts`)
- Dijalankan lewat `npm run db:seed:admin` (`tsx src/db/seed-admin.ts`).
- Kredensial dibaca dari Environment Variable (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_DISPLAY_NAME`) agar tidak ada password *hardcoded* di repo GitHub.
- **Idempoten:** Menggunakan `onConflictDoNothing` sehingga aman dijalankan berulang kali.

### 3.5 Panel Manajemen User Khusus Admin (`/admin`)
Hanya bisa diakses `role === 'admin'` (`role === 'user'` mendapat redirect `/learn` atau HTTP `403`).

| Fitur Admin | Endpoint API | Spesifikasi & Aturan Keamanan |
| :--- | :--- | :--- |
| **Daftar & Cari User** | `GET /api/admin/users?q=...` | Menampilkan seluruh akun `role = 'user'` (nama, username, status Aktif/Nonaktif, `max_unlocked_level`, total XP, terakhir aktif) dengan pencarian & filter status. |
| **Aktif / Nonaktifkan User** | `PATCH /api/admin/users/[id]/status` | Toggle `is_active` (`true`/`false`). **Guard wajib:** Admin tidak bisa menonaktifkan dirinya sendiri atau sesama akun `admin`. |
| **Reset Password Darurat** | `POST /api/admin/users/[id]/reset-password` | Untuk user yang lupa password **dan** lupa Recovery Code. Admin bisa input password sementara atau klik **"Generate Otomatis"**. Server meng-hash password baru, **membuat Recovery Code baru**, dan set `must_change_password = TRUE`. Modal menampilkan Password Sementara + Recovery Code Baru **sekali tampil** (tombol Copy) untuk dikirim ke user. |

## 4. Placement Test Awal, Level Guard Ketat & Arsitektur Pedagogi

### 4.1 Tes Penentuan Level Awal Wajib (`/placement`)
Setiap user baru (`role = 'user'`, `placement_completed = FALSE`) **wajib** menyelesaikan Placement Test sebelum masuk ke `/learn`. Selama `placement_completed === false`, middleware/layout mengarahkan akses `/learn`, `/lesson/*`, atau `/exam/*` ke `/placement`.

- **Format Tes:** 20 soal berjenjang (durasi ~5–7 menit, campuran Vocabulary, Listening singkat via TTS, Grammar/Structure, dan Reading pendek):
  - Soal 1–4: Level **A1**
  - Soal 5–8: Level **A2**
  - Soal 9–12: Level **B1**
  - Soal 13–16: Level **B2**
  - Soal 17–20: Level **C1**
- **Aturan Penentuan Level Awal (`POST /api/placement/submit`):**
  - Skor **0–4** → Ditempatkan di **A1** (`max_unlocked_level = 'A1'`, `current_level = 'A1'`)
  - Skor **5–8** → Ditempatkan di **A2** (`max_unlocked_level = 'A2'`, `current_level = 'A2'`)
  - Skor **9–12** → Ditempatkan di **B1** (`max_unlocked_level = 'B1'`, `current_level = 'B1'`)
  - Skor **13–16** → Ditempatkan di **B2** (`max_unlocked_level = 'B2'`, `current_level = 'B2'`)
  - Skor **17–20** → Ditempatkan di **C1** (`max_unlocked_level = 'C1'`, `current_level = 'C1'`)
  - *Catatan:* Level **C2** tidak bisa langsung dibuka dari Placement Test; user tetap harus menaklukkan Level C1 terlebih dahulu untuk mencapai C2.
- Setelah submit, sistem menampilkan layar **Hasil Placement Test** (level yang didapat + ringkasan skor per kategori) dan meng-update `placement_completed = TRUE`, `placed_level`, `max_unlocked_level`, serta `current_level`.

### 4.2 Penjagaan Akses Level Ketat (`src/lib/level-guard.ts`)
Aturan ini wajib ditegakkan **di UI (Frontend) sekaligus di API/Server (Backend)** agar tidak bisa diakali lewat URL langsung:

```typescript
export const LEVEL_RANK: Record<LevelCode, number> = {
  A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6,
};

export function canAccessLevel(targetLevel: LevelCode, maxUnlockedLevel: LevelCode): boolean {
  return LEVEL_RANK[targetLevel] <= LEVEL_RANK[maxUnlockedLevel];
}
```

1. **Mundur ke Level Lebih Kecil (`targetRank < maxUnlockedRank`) — DIIZINKAN:**
   - User yang sudah berada di level B1 (baik hasil Placement Test maupun hasil lulus ujian) bebas berpindah ke A1 atau A2 kapan saja lewat **Level Switcher** untuk mengulang materi, melatih kosakata dasar, atau mengerjakan ulang lesson/ujian tanpa menurunkan `max_unlocked_level` miliknya.
   - Seluruh unit pada level di bawah `max_unlocked_level` berstatus terbuka (*unlocked for review*).
2. **Maju ke Level Lebih Tinggi (`targetRank > maxUnlockedRank`) — DIBLOKIR KETAT:**
   - Di **Level Switcher UI**, semua level di atas `max_unlocked_level` tampil dengan ikon gembok 🔒, status *disabled*, dan pesan: *"Selesaikan dan lulus seluruh ujian di level [max_unlocked_level] untuk membuka level ini."*
   - Di **Server/API** (`/lesson/[id]`, `/exam/[unitId]`, `/api/progress/*`, `/api/exams/*`): jika user mengakses atau mengirim jawaban untuk level yang peringkatnya lebih tinggi dari `max_unlocked_level`, server wajib menolak dengan **HTTP `403 Forbidden`** dan redirect ke `/learn`.
3. **Syarat Naik ke Level Berikutnya (`max_unlocked_level` + 1):**
   - Pada `max_unlocked_level` saat ini, unit terbuka secara berurutan (Unit 1 → lulus Unit 1 Exam → Unit 2 → ... → Unit Terakhir).
   - User baru otomatis naik ke level berikutnya setelah **lulus Unit Mastery Exam terakhir (Capstone Exam)** di `max_unlocked_level` dengan nilai minimal **80%**.

### 4.3 Struktur Hierarki Kurikulum & Ujian Unit (Exam Gate)
```text
Level (A1, A2, B1, B2, C1, C2)
 └── Unit (6–8 Unit per Level — terbuka berurutan di current max level)
      ├── Lesson 1: Kosakata Inti & Pelafalan (Vocab + Audio + IPA)
      ├── Lesson 2: Listening & Struktur Kalimat (Audio Match + Sentence Builder)
      ├── Lesson 3: Reading & Penggunaan Kontekstual (Mini Passage + Fill-in-Blank)
      ├── Lesson 4: Latihan Campuran & Penguatan (Mixed Drills)
      └── Unit Mastery Exam (Passing Grade 80% — Gerbang ke Unit / Level Berikutnya)
```

- **Syarat Membuka Unit Exam:** Menyelesaikan Lesson 1–4 pada unit tersebut.
- **Jumlah Soal Ujian:** 10 soal acak (*randomized*) dari bank soal unit (`questionPool` minimal 18–20 soal agar pengulangan ujian menyajikan variasi soal berbeda).
- **Jika Lulus (>= 80%):** Membuka unit berikutnya (atau menaikkan `max_unlocked_level` jika itu adalah unit terakhir di level tersebut), +50 Bonus XP, dan lencana unit.
- **Jika Gagal (< 80%):** Unit/level berikutnya tetap terkunci; soal yang salah masuk **Mistake Bank**; user mendapat pilihan **"Ulangi Materi Terkait"** atau **"Ulangi Ujian (Soal Baru)"**.

### 4.4 Jadwal Harian, Target & Gamifikasi
- **Target Harian (Daily Goal):** Santai (5 mnt / 20 XP), Reguler (10 mnt / 40 XP — default), Serius (15 mnt / 60 XP), Intensif (25 mnt / 100 XP).
- **Daily Streak:** Bertambah +1 setiap hari jika menyelesaikan minimal 1 lesson atau mencapai target XP harian, dengan **1 Streak Freeze gratis per minggu**.
- **XP System:** Lesson selesai (+20 XP), Perfect Lesson (+10 XP), Unit Exam lulus (+50 XP), Mistake Review (+15 XP), TOEFL Mini/Full Test (+40/+100 XP).
- **Mistake Bank (Spaced Repetition Sederhana):** Soal salah otomatis tersimpan di `mistake_bank` untuk diulang di tab **Review**; ditandai *mastered* setelah dijawab benar 2 kali berturut-turut.

## 5. Spesifikasi Audio & Pelafalan (100% Tanpa API Key)

Direalisasikan melalui `useSpeechEngine.ts` (Web Speech API `window.speechSynthesis`) dan `useSoundEffects.ts` (Web Audio API):
- **Seleksi Suara Otomatis:** Prioritas suara natural `en-US` / `en-GB` (dapat dipilih user di Profil).
- **2 Kecepatan Pemutaran:** Normal (`1.0x`) dan Slow Mode / Kura-kura (`0.68x`) di setiap kartu kata & soal listening.
- **Kartu Pelafalan Visual:** Menampilkan Kata Inggris, **Fonetik IPA** (`/ˈskedʒ.uːl/`), **Cara Baca Indonesia** (`SKE-jul`), arti Indonesia, dan contoh kalimat yang bisa diputar audionya.
- **Future-Proof Audio Override:** Field `audioUrl?: string | null` di JSON; jika diisi MP3 statis, player memutar MP3, jika `null` otomatis pakai `speechSynthesis`.
- **Synthesized SFX:** Nada benar, salah, dan fanfare kelulusan dibuat lewat `AudioContext` (0 file MP3 eksternal, ada toggle Mute).

## 6. Spesifikasi 7 Tipe Latihan Interaktif

| Tipe (`type`) | Deskripsi Interaksi UI | Cocok Untuk |
| :--- | :--- | :--- |
| `vocab_intro` | Kartu flashcard: kata, IPA, cara baca Indo, arti, contoh kalimat, tombol dengar 1.0x & 0.68x. | Awal setiap unit (A1–C2) |
| `audio_match` | Putar audio kata/kalimat, user memilih arti atau ejaan yang tepat dari 4 opsi. | Listening dasar & kosakata |
| `multiple_choice` | Pilihan ganda 4 opsi untuk grammar, vocabulary in context, atau sinonim. | Semua level & TOEFL |
| `sentence_builder` | *Tap-the-word* ala Duolingo: menyusun kata acak menjadi kalimat benar (ada kata pengecoh). | A1–B2 (struktur kalimat) |
| `fill_in_blank` | Melengkapi bagian kosong (`___`) lewat pilihan atau input teks (*case-insensitive*). | Grammar, tense, collocations |
| `listening_dialogue` | Dialog 2 orang (2 *pitch/voice* berbeda dari Web Speech API) + pertanyaan pemahaman. | A2–C2 & TOEFL Listening |
| `reading_passage` | Kartu teks bacaan (dengan glosarium kata kunci) + 1–3 pertanyaan pemahaman. | A1–C2 & TOEFL Reading |

## 7. Skema Database (Neon PostgreSQL + Drizzle ORM)

```sql
-- 1. Tabel Pengguna (RBAC, Status Aktif, Placement & Level Guard)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(32) UNIQUE NOT NULL,
  display_name VARCHAR(64) NOT NULL,
  password_hash TEXT NOT NULL,
  recovery_code_hash TEXT NOT NULL,
  role VARCHAR(16) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
  placement_completed BOOLEAN NOT NULL DEFAULT FALSE,
  placed_level VARCHAR(4),                              -- Hasil Placement Test ('A1'..'C1')
  max_unlocked_level VARCHAR(4) NOT NULL DEFAULT 'A1',  -- Batas level tertinggi yang boleh diakses
  current_level VARCHAR(4) NOT NULL DEFAULT 'A1',       -- Level yang sedang dilihat/dikerjakan (<= max_unlocked_level)
  daily_goal_xp INT NOT NULL DEFAULT 40,
  preferred_accent VARCHAR(8) NOT NULL DEFAULT 'en-US',
  sfx_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  total_xp INT NOT NULL DEFAULT 0,
  current_streak INT NOT NULL DEFAULT 0,
  longest_streak INT NOT NULL DEFAULT 0,
  streak_freezes INT NOT NULL DEFAULT 1,
  last_active_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Progress Lesson per User
CREATE TABLE lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  level_code VARCHAR(4) NOT NULL,
  unit_id VARCHAR(32) NOT NULL,
  lesson_id VARCHAR(32) NOT NULL,
  status VARCHAR(16) NOT NULL,      -- 'completed'
  best_score INT NOT NULL,          -- 0..100
  attempts INT NOT NULL DEFAULT 1,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, lesson_id)
);

-- 3. Progress & Kelulusan Ujian Unit (Gate)
CREATE TABLE unit_exam_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  level_code VARCHAR(4) NOT NULL,
  unit_id VARCHAR(32) NOT NULL,
  score_percent INT NOT NULL,       -- 0..100
  passed BOOLEAN NOT NULL,          -- true jika >= 80
  total_questions INT NOT NULL,
  correct_answers INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Bank Kesalahan (Mistake Bank / SRS)
CREATE TABLE mistake_bank (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exercise_id VARCHAR(64) NOT NULL,
  level_code VARCHAR(4) NOT NULL,
  unit_id VARCHAR(32) NOT NULL,
  wrong_count INT NOT NULL DEFAULT 1,
  consecutive_correct INT NOT NULL DEFAULT 0,
  is_mastered BOOLEAN NOT NULL DEFAULT FALSE,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, exercise_id)
);

-- 5. Log Aktivitas Harian
CREATE TABLE daily_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_date DATE NOT NULL,
  xp_earned INT NOT NULL DEFAULT 0,
  lessons_completed INT NOT NULL DEFAULT 0,
  goal_met BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE(user_id, activity_date)
);

-- 6. Histori Simulasi TOEFL ITP
CREATE TABLE toefl_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  package_id VARCHAR(32) NOT NULL,
  mode VARCHAR(16) NOT NULL,        -- 'mini' | 'full' | 'section_practice'
  s1_raw INT NOT NULL DEFAULT 0,
  s2_raw INT NOT NULL DEFAULT 0,
  s3_raw INT NOT NULL DEFAULT 0,
  s1_scaled INT NOT NULL DEFAULT 31,
  s2_scaled INT NOT NULL DEFAULT 31,
  s3_scaled INT NOT NULL DEFAULT 31,
  total_score INT NOT NULL,         -- 310..677
  duration_seconds INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## 8. Kontrak JSON Schema Kurikulum (TypeScript Interfaces)

```typescript
export type LevelCode = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface VocabItem {
  id: string;
  word: string;
  ipa: string;
  indoGuide: string;
  meaningId: string;
  partOfSpeech: string;
  exampleEn: string;
  exampleId: string;
  audioUrl?: string | null;
}

export type ExerciseType =
  | 'vocab_intro'
  | 'audio_match'
  | 'multiple_choice'
  | 'sentence_builder'
  | 'fill_in_blank'
  | 'listening_dialogue'
  | 'reading_passage';

export interface DialogueLine {
  speaker: 'A' | 'B' | 'Narrator';
  genderHint: 'female' | 'male';
  text: string;
}

export interface ExerciseItem {
  id: string;
  type: ExerciseType;
  prompt: string;
  audioText?: string;
  audioUrl?: string | null;
  dialogue?: DialogueLine[];
  passage?: string;
  vocabCard?: VocabItem;
  options?: string[];
  wordBank?: string[];
  correctAnswer: string | string[];
  explanation: string;
  skillTag: 'vocab' | 'listening' | 'reading' | 'grammar';
}

export interface LessonData {
  id: string;
  title: string;
  subtitle: string;
  focus: 'vocab' | 'listening' | 'reading' | 'mixed';
  estimatedMinutes: number;
  xpReward: number;
  exercises: ExerciseItem[];
}

export interface UnitData {
  id: string;
  order: number;
  title: string;
  description: string;
  themeColor: string;
  grammarFocus: string[];
  isLevelCapstone?: boolean;        // true pada unit terakhir level (lulus = buka level berikutnya)
  lessons: LessonData[];
  exam: {
    passingScore: number;           // Default: 80
    questionsPerAttempt: number;    // Default: 10
    questionPool: ExerciseItem[];   // Minimal 18–20 soal
  };
}

export interface LevelCurriculum {
  level: LevelCode;
  title: string;
  cefrSummary: string;
  units: UnitData[];
}
```

## 9. Sistem Desain UI/UX (Mobile-First & Menyenangkan)

### 9.1 Estetika & Palet Warna
Mengadopsi gaya **Playful Modern EdTech** (Duolingo / Binguo): bersih, kontras tinggi, sudut membulat (`rounded-2xl`), tombol 3D taktil (`border-b-4 active:border-b-0 active:translate-y-1`).

| Peran Warna | Kode Hex | Penggunaan |
| :--- | :--- | :--- |
| **Primary (Emerald)** | `#58CC02` (shadow `#46A302`) | Tombol aksi utama, jawaban benar, node selesai. |
| **Secondary (Sky Blue)** | `#1CB0F6` (shadow `#1899D6`) | Tombol audio/listening, kartu informasi, mode review level bawah. |
| **Accent (Amber/Gold)** | `#FFC800` (shadow `#E5B400`) | Streak api, XP, lencana kelulusan, unit mastery. |
| **TOEFL Accent (Indigo)** | `#6366F1` (shadow `#4F46E5`) | Modul Simulasi TOEFL ITP & analitik skor. |
| **Locked / Neutral** | `#E5E7EB` (teks `#9CA3AF`) | Level/unit terkunci (ikon gembok 🔒). |
| **Error (Coral Red)** | `#FF4B4B` (shadow `#EA2B2B`) | Jawaban salah, peringatan timer ujian. |

### 9.2 Navigasi Responsif
- **Mobile (`< 768px`):** Top Header (Level Switcher dengan status terbuka/terkunci, Streak 🔥, Daily XP Pill) + Bottom Bar 4 Tab (**Belajar**, **Review**, **TOEFL**, **Profil**). Focus mode menyembunyikan Bottom Bar saat di `/placement`, `/lesson/*`, `/exam/*`.
- **Desktop (`>= 768px`):** Left Sidebar (4 tab + pintasan **Admin Panel** khusus `admin`), Center Column (Learning Path max-width `640px`), Right Widget Panel (Daily Goal Ring, Streak Calendar, Quick Review).
- **Halaman `/admin`:** Ringkasan jumlah user (Total, Aktif, Nonaktif), pencarian, dan daftar kartu/tabel user dengan aksi cepat **Aktif/Nonaktif** dan **Reset Password**.

## 10. Roadmap Eksekusi untuk AI Coding Agent (Vibe Coding Phases)

1. **Phase 1 — Foundation, Auth, RBAC, Admin Seeder & Database**
   - Setup Next.js (App Router, TS), Tailwind CSS, Framer Motion, Drizzle ORM + Neon DB.
   - Migrasi skema DB (termasuk `role`, `is_active`, `must_change_password`, `placement_completed`, `placed_level`, `max_unlocked_level`, `current_level`).
   - Buat `src/db/seed-admin.ts` + `npm run db:seed:admin`.
   - Bangun `/register` (auto-aktif `user` + Recovery Code), `/login`, `/recover`, middleware RBAC, dan panel `/admin`.
2. **Phase 2 — Placement Test Awal, Level Guard, Audio Engine & Lesson Player**
   - Bangun `/placement` (20 soal berjenjang A1–C1) + redirect wajib bagi user baru (`placement_completed === false`).
   - Implementasi `src/lib/level-guard.ts` di UI Level Switcher dan seluruh API (boleh mundur ke level lebih kecil, blokir ketat ke level lebih tinggi).
   - Bangun `useSpeechEngine.ts`, `useSoundEffects.ts`, Learning Path UI, `ExerciseRenderer.tsx` (7 tipe soal), dan seed data lengkap A1 Unit 1.
3. **Phase 3 — Unit Exam Gate, Level Promotion, Gamification & Mistake Bank**
   - Implementasi `/exam/[unitId]` dengan *randomizer*, passing grade 80%, unlock unit berikutnya, dan promosi otomatis `max_unlocked_level` saat lulus Unit Capstone (`isLevelCapstone: true`).
   - Implementasi Daily Goal, Streak harian, grafik aktivitas 7 hari, dan `/review` (Mistake Bank).
4. **Phase 4 — Populasi Kurikulum Lengkap A1–C2**
   - Populasi `a1.json` hingga `c2.json` mengikuti brief terpisah (`01` s.d. `06`).
5. **Phase 5 — Modul Simulasi TOEFL ITP & Mobile Browser Polish**
   - Implementasi engine simulasi TOEFL ITP sesuai `07_TOEFL_ITP_SIMULATION_BRIEF.md` (Multi-voice TTS, Error Identification UI, Split-pane Reading, Timer, Konversi Skor 310–677).
   - Audit responsivitas & touch-target di mobile browser (Chrome Android & Safari iOS), optimasi performa, dan deploy ke Vercel.

## 11. Indeks Dokumen Brief Terpisah
1. `01_CURRICULUM_A1_BEGINNER.md` — Silabus lengkap, aturan akses, & contoh JSON Level A1.
2. `02_CURRICULUM_A2_ELEMENTARY.md` — Silabus lengkap, aturan akses, & contoh JSON Level A2.
3. `03_CURRICULUM_B1_INTERMEDIATE.md` — Silabus lengkap, aturan akses, & contoh JSON Level B1.
4. `04_CURRICULUM_B2_UPPER_INTERMEDIATE.md` — Silabus lengkap, aturan akses, & contoh JSON Level B2.
5. `05_CURRICULUM_C1_ADVANCED.md` — Silabus lengkap, aturan akses, & contoh JSON Level C1.
6. `06_CURRICULUM_C2_PROFICIENCY.md` — Silabus lengkap, aturan akses, & contoh JSON Level C2.
7. `07_TOEFL_ITP_SIMULATION_BRIEF.md` — Spesifikasi engine, tabel skor 310–677, & bank soal TOEFL ITP.