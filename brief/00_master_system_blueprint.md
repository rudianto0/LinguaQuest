# Master System Blueprint & PRD: Gamified English Learning Web App

Dokumen ini adalah **spesifikasi induk (Single Source of Truth)** untuk membangun aplikasi belajar bahasa Inggris berbasis web (*mobile-first responsive web app*, tanpa instalasi PWA) yang interaktif, menyenangkan, 100% gratis tanpa API key, dan siap di-deploy di infrastruktur gratisan. Dokumen ini dirancang khusus agar dapat langsung dieksekusi secara bertahap oleh AI Coding Agent.

> **Status dokumen (14 Des 2026):** sudah disinkronkan dengan implementasi aktual di repo `LinguaQuest`. Perubahan utama dibanding versi awal: onboarding dengan pilihan jalur belajar, sesi server-side, modul Bank Kata 1.000 kosakata, TOEFL Section Practice, Mini Games Multiplayer "Quest Arena", dan skema database baru. Target pedagogis yang belum terpenuhi (volume kosakata, panjang bacaan, progresi bahasa) **tetap dipertahankan** dan ditandai sebagai *gap* di setiap brief level.

## 1. Visi Produk & Ruang Lingkup (Scope)

### 1.1 Tujuan Utama

Membangun aplikasi web belajar bahasa Inggris (**LinguaQuest**) dengan identitas visual orisinal yang ramah, modern, dan menyenangkan (*Nordic Calm — Ergonomic Focus UI*, *bite-sized lessons*, responsif di HP dan desktop) dengan kurikulum terstruktur dari **CEFR A1 hingga C2**, **onboarding awal** (pilihan mengikuti Placement Test atau langsung mulai dari A1), **penjagaan progres level ketat**, **Bank Kata 1.000 kosakata**, **Mini Games Multiplayer "Quest Arena"**, serta modul **Simulasi TOEFL ITP**.

### 1.2 Keputusan Arsitektur & Batasan Wajib

| Aspek | Keputusan Final | Alasan Teknis | 
| ----- | ----- | ----- | 
| **Platform** | Responsive Web App (Mobile-First, Non-PWA) | Satu *codebase* web murni yang nyaman dan responsif di desktop maupun mobile browser (Chrome Android/Safari iOS) tanpa perlu instalasi/service worker. | 
| **Target Skala** | Personal & orang terdekat (< 50 user aktif) | Sangat aman di dalam kuota *free tier* selamanya. | 
| **Fitur Audio** | **Listening + Word Pronunciation** (100% tanpa API key, tanpa rekaman manusia) | Audio natural **pre-generated offline dengan Piper** (MP3 statis di `public/audio` + `manifest.json`, di-commit ke repo) untuk dialog TOEFL, lesson, dan kosakata; **fallback Web Speech API (`speechSynthesis`)** dengan pemilihan suara sadar-gender untuk teks tanpa file; plus panduan fonetik **IPA** & **cara baca Indonesia** + mode lambat (0.68x). | 
| **Fitur Speaking** | **Di luar ruang lingkup (Out of Scope v1)** | Menghindari ketergantungan STT API berbayar dan inkonsistensi browser mobile/iOS. | 
| **Onboarding & Level Guard** | **Onboarding wajib** dengan 2 pilihan: ikut **Placement Test** (menentukan level awal `A1`–`C1`) atau **mulai dari A1** tanpa tes; **Penjagaan Level Ketat** | User **boleh mundur** ke level lebih rendah untuk review, tetapi **diblokir maju** ke level lebih tinggi sebelum lulus `current_level`. Pilihan disimpan di `onboarding_path`; setelah `placement_completed = TRUE`, jalur tidak dapat diubah lagi. | 
| **Simulasi Ujian** | **TOEFL ITP Only** (Listening, Structure, Reading) + mode latihan per seksi | 100% dapat dinilai otomatis (*auto-gradable*) dengan konversi skor resmi 310–677. | 
| **Mini Games Multiplayer** | **Quest Arena**: create/join room dengan kode, 2–4 pemain, 20 soal dari bank 100, timer 12 detik, bonus jawaban benar tercepat, jawaban terkunci, auto-start saat semua pemain siap | Sinkronisasi **Server-Authoritative Smart Polling** (tanpa WebSocket) agar tetap berjalan di Vercel Free Tier; skor baru dibuka saat game selesai. | 
| **Autentikasi & Role** | Username + Password + Display Name + **Recovery Code**; **2 Role (`admin` & `user`)**; **sesi server-side** | Tanpa email/data sensitif; password & recovery code di-hash (`bcryptjs`). User daftar langsung aktif; admin dibuat lewat **seeder** untuk manajemen status & reset password darurat. JWT dibacking tabel `sessions` sehingga bisa dicabut kapan saja. | 
| **Infrastruktur** | 100% Free Tier tanpa VPS | **Vercel Hobby** (hosting & API) + **Neon PostgreSQL** (production). Untuk pengembangan lokal tersedia **Docker Compose** PostgreSQL 17 pada port 5433. | 

## 2. Tech Stack & Infrastruktur 100% Gratisan

Stack ini dipilih karena paling stabil, dokumentasinya sangat matang untuk *vibe coding*, dan tidak memerlukan server VPS.

| Lapisan | Teknologi | Peran & Alasan Pemilihan | 
| ----- | ----- | ----- | 
| **Framework Fullstack** | **Next.js 15.5+ (App Router, TypeScript, Route Handlers)** | Frontend + Serverless API Routes dalam satu repo GitHub. | 
| **Styling** | **Tailwind CSS v4** + font self-hosted **Plus Jakarta Sans** & **Inter** (atau transisi dari `@fontsource/nunito`) | Cepat untuk desain *mobile-first*, kartu *bento* ergonomis rendah-silau, dan micro-interaction taktil yang halus tanpa kesan kloningan. | 
| **Animasi & Micro-UX** | **Framer Motion** | Transisi kartu soal, progres bar mulus, modal, dan umpan balik jawaban. | 
| **Ikon** | **Lucide React** | Ringan, konsisten, dan bersih. | 
| **Database** | **PostgreSQL 17** (Docker lokal port 5433) + **Neon** (production) | Free tier Neon 0.5 GB; Docker memudahkan pengembangan lokal tanpa akun cloud. | 
| **ORM & Driver** | **Drizzle ORM + `pg` driver** | *Type-safe*, ringan untuk serverless, migrasi SQL sederhana; `pg` mendukung Neon maupun Postgres lokal. | 
| **Auth & Security** | **`bcryptjs` + `jose` (JWT HTTP-Only Cookie) + tabel `sessions`** | Custom auth ringan tanpa email; JWT berisi `sid` sehingga sesi bisa dicabut, dibatasi idle timeout, dan dibatasi per user. Mendukung RBAC (`admin`/`user`). | 
| **Validasi** | **Zod** | Validasi payload request di semua API route. | 
| **Audio Engine** | **MP3 statis (Piper, pre-generated) + Web Speech API (`speechSynthesis`) + Web Audio API** | Pipeline offline `npm run audio:generate` (Piper neural voices `en_US-amy-medium` female/narrator, `en_US-ryan-medium` male) menulis `public/audio/manifest.json`; player memutar MP3 statis bila ada dan jatuh ke Web Speech API (gender-aware) bila tidak; *synthesized SFX* (ding/buzz/fanfare) dibuat via `AudioContext`. | 
| **Runtime** | **Node.js 22+** | Versi yang diuji pada repo (22.22.2). | 
| **Hosting & CI/CD** | **Vercel (Hobby Free Tier)** | Terhubung langsung ke GitHub, otomatis deploy setiap `git push`. | 

### Struktur Folder Proyek (aktual)

```
/
├── brief/                     # Dokumen spesifikasi ini (00–09)
├── drizzle/                   # Migrasi SQL + snapshot (0000–0005)
├── public/                    # favicon, aset statis + audio/ (MP3 Piper + manifest.json)
├── scripts/                   # Seed/validate/build/smoke-test/browser-test
│   ├── curriculum/            # Seed + builder A1–C2
│   ├── toefl/                 # Seed paket TOEFL
│   ├── build-curriculum.ts
│   ├── build-toefl.ts
│   ├── setup-db.ts
│   ├── validate-content.ts
│   ├── validate-toefl.ts
│   ├── validate-vocab.ts
│   ├── validate-minigames.ts
│   ├── validate-speech.ts     # Validasi gender voice, ranking natural, audio key, manifest
│   ├── generate-audio.ts      # Generator MP3 Piper + public/audio/manifest.json
│   ├── piper_worker.py        # Worker sintesis Piper (Python, dev machine)
│   ├── smoke-test.ts
│   ├── browser-test.mjs
│   ├── audio-browser-test.mjs
│   └── games-browser-test.mjs
├── src/
│   ├── app/
│   │   ├── (auth)/            # /login, /register, /recover
│   │   ├── (app)/             # /learn, /games, /vocab, /toefl, /profile (memakai AppShell)
│   │   ├── (focus)/           # /onboarding, /placement, /lesson/[id], /exam/[unitId],
│   │   │                      # /review, /toefl/test/[packageId], /vocab/practice
│   │   ├── (admin)/           # /admin (role admin)
│   │   └── api/               # auth, onboarding, placement, lessons, exams,
│   │                          # progress, review, vocab, toefl, games, profile, admin
│   ├── components/
│   │   ├── ui/                # Modal, Logo, ProgressBar, dll.
│   │   ├── lesson/            # ExerciseRenderer, AudioButton
│   │   ├── path/              # LevelSwitcher, peta unit
│   │   ├── admin/             # User management
│   │   ├── toefl/             # ToeflTestRunner, ToeflReviewClient
│   │   ├── vocab/             # VocabExplorer, VocabPractice
│   │   ├── games/             # GameHub, GameRoom (Quest Arena)
│   │   ├── placement/         # PlacementRunner
│   │   ├── onboarding/        # OnboardingChoice
│   │   ├── session/           # IdleSessionGuard
│   │   ├── profile/           # ProfileClient
│   │   └── auth/              # Login/Register/Recover/Logout
│   ├── data/
│   │   ├── curriculum/        # a1.json … c2.json
│   │   ├── placement.json     # 20 soal placement (English, 4 opsi)
│   │   ├── toefl/             # mini-1.json, full-1.json
│   │   ├── minigames/         # quiz-bank-100.json
│   │   └── vocab/             # bank-1000.json
│   ├── db/
│   │   ├── index.ts           # Pool `pg` + Drizzle client
│   │   ├── schema.ts          # Sumber kebenaran skema (Drizzle)
│   │   └── seed-admin.ts      # Seeder admin idempoten
│   ├── hooks/
│   │   ├── useSpeechEngine.ts # MP3 statis (manifest) → fallback Web Speech API (gender-aware, 1.0x/0.68x, 3 role)
│   │   └── useSoundEffects.ts # Web Audio API SFX
│   └── lib/
│       ├── auth.ts            # JWT + validasi sesi + RBAC
│       ├── session.ts         # Sesi server-side (idle, absolut, revoke)
│       ├── onboarding.ts      # Jalur onboarding & redirect
│       ├── level-guard.ts     # Aturan level
│       ├── grading.ts         # Penilaian jawaban
│       ├── gamification.ts    # XP, streak, badge, mistake bank
│       ├── progress.ts        # Snapshot progres & path
│       ├── speech/
│       │   ├── audio.ts       # Normalisasi teks + hash key audio (role|text) + URL manifest
│       │   └── voices.ts      # Klasifikasi gender voice, ranking natural, preferensi user
│       ├── toefl/             # tipe, scoring, review
│       ├── vocab/             # tipe, progress SRS, util
│       ├── minigame-engine.ts # Aturan game, midpoint level, pemilihan soal
│       ├── minigame-service.ts # Query/mutasi room, timer, skor, XP
│       └── minigame-types.ts  # Kontrak state/leaderboard
├── docker-compose.yml
├── drizzle.config.ts
├── .env.example
└── package.json

```

## 3. Sistem Autentikasi, Role (RBAC) & Manajemen Admin

Aplikasi memiliki **2 Role** yang dipisahkan secara tegas:

* **`user` (Student/Pengguna):** Dapat mendaftar mandiri, langsung aktif, wajib menyelesaikan **onboarding** (Placement Test atau mulai dari A1), mengakses materi sesuai aturan Level Guard, Mistake Bank, Simulasi TOEFL ITP, Bank Kata, Mini Games Arena, dan reset password mandiri lewat Recovery Code.

* **`admin` (Pengelola User):** Dibuat melalui **script seeder** (tidak bisa didaftarkan dari `/register`), bertugas khusus mengelola status aktif/nonaktif akun `user` serta melakukan reset password darurat bagi `user` yang lupa password sekaligus lupa Recovery Code.

### 3.1 Alur Registrasi Publik (`/register`)

1. User mengisi **Display Name** (2–64 karakter), **Username** (unik, huruf kecil/angka/underscore, 3–20 karakter), dan **Password** (minimal 6 karakter, maksimal 128).

2. Server secara paksa menetapkan **`role = 'user'`**, **`is_active = TRUE`**, **`placement_completed = FALSE`**, dan **`onboarding_path = NULL`** (langsung aktif tanpa persetujuan admin; abaikan field `role` dari payload client).

3. Server meng-hash password dengan `bcryptjs` (salt rounds: 10).

4. Server menghasilkan **Recovery Code** acak format `XXXX-XXXX-XXXX` (12 karakter tanpa huruf ambigu `0/O`, `1/I/L`), lalu menyimpan hash-nya di `recovery_code_hash`.

5. Client menampilkan **Modal Wajib Simpan Recovery Code** (tombol Copy + checkbox konfirmasi). Setelah dikonfirmasi, user diarahkan ke **`/onboarding`** untuk memilih cara memulai belajar.

6. Sebelum submit, client dapat mengecek ketersediaan username lewat `GET /api/auth/username-availability` (di-rate-limit per IP; unique index tetap menjadi sumber kebenaran).

### 3.2 Alur Login (`/login`) & Proteksi Status Aktif

* Server memverifikasi hash password **dan** mengecek `is_active`:

  * Jika `is_active === false`: tolak dengan HTTP `403` (*"Akun Anda sedang dinonaktifkan oleh admin."*).

  * Jika valid dan aktif: buat baris baru di tabel **`sessions`**, lalu terbitkan JWT (`jose`) berisi `{ userId, username, role, sid }` di **HTTP-Only, Secure (production), SameSite=Lax Cookie**.

  * Login baru di browser yang sama mencabut sesi sebelumnya (`revoked_reason = 'superseded'`).

* **Kebijakan sesi (default, dapat diatur lewat env):**

  * Idle timeout **60 menit** tanpa aktivitas (`SESSION_IDLE_MINUTES`).

  * Peringatan modal **60 detik** sebelum logout (`SESSION_WARNING_SECONDS`).

  * Batas absolut **30 hari** (`SESSION_ABSOLUTE_DAYS`).

  * Maksimal **5 sesi aktif per user** (`SESSION_MAX_PER_USER`); sesi tertua dicabut otomatis.

  * `last_seen_at` diperbarui maksimal sekali per 60 detik untuk mengurangi write ke DB.

* **Heartbeat & logout multi-tab:** `IdleSessionGuard` mengirim heartbeat ke `POST /api/auth/session` selama tab aktif; logout disinkronkan antar-tab lewat `BroadcastChannel`.

* **Redirect otomatis setelah login (`redirectTargetForUser`):**

  * `role === 'admin'` → `/admin`

  * user dengan `placement_completed === false` dan `onboarding_path === 'placement'` → `/placement`

  * user dengan `placement_completed === false` dan path belum dipilih → `/onboarding`

  * user dengan `must_change_password === true` → `/profile?forceChange=1`

  * selain itu → `/learn`

* **Verifikasi Status Real-Time:** Helper `getCurrentUser()` / `getApiUser()` wajib mengecek `is_active` dari DB pada setiap request terproteksi agar user yang baru dinonaktifkan admin langsung terblokir meskipun JWT belum kedaluwarsa.

* **Pencabutan sesi:** logout, ganti password mandiri (sesi lain), reset password admin, reset via recovery code, dan deaktivasi akun menghapus/mencabut baris `sessions` terkait.

### 3.3 Alur Reset Password Mandiri (`/recover`)

* Input: `username` + `recoveryCode` + `newPassword`.

* Hanya berlaku untuk akun `is_active = TRUE`. Jika cocok, server meng-update `passwordHash`, **merotasi Recovery Code baru**, menampilkannya sekali lagi, dan **mencabut seluruh sesi aktif** user tersebut (karena recovery code lama dianggap berpotensi bocor).

### 3.4 Seeder User Admin (`src/db/seed-admin.ts`)

* Dijalankan lewat `npm run db:seed:admin` (`tsx src/db/seed-admin.ts`), atau `npm run db:setup` untuk **migrasi + seed admin sekaligus**.

* Kredensial dibaca dari Environment Variable (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_DISPLAY_NAME`) agar tidak ada password *hardcoded* di repo GitHub.

* **Idempoten:** Menggunakan `onConflictDoNothing` sehingga aman dijalankan berulang kali.

* Admin wajib mengganti password default setelah login pertama.

### 3.5 Panel Manajemen User Khusus Admin (`/admin`)

Hanya bisa diakses `role === 'admin'` (`role === 'user'` mendapat redirect `/learn` atau HTTP `403`).

| Fitur Admin | Endpoint API | Spesifikasi & Aturan Keamanan | 
| ----- | ----- | ----- | 
| **Daftar & Cari User** | `GET /api/admin/users?q=...` | Menampilkan seluruh akun `role = 'user'` (nama, username, status Aktif/Nonaktif, `max_unlocked_level`, total XP, terakhir aktif) dengan pencarian & filter status. | 
| **Aktif / Nonaktifkan User** | `PATCH /api/admin/users/[id]/status` | Toggle `is_active` (`true`/`false`). **Guard wajib:** Admin tidak bisa menonaktifkan dirinya sendiri atau sesama akun `admin`. Deaktivasi langsung **mencabut semua sesi aktif** user tersebut. | 
| **Reset Password Darurat** | `POST /api/admin/users/[id]/reset-password` | Untuk user yang lupa password **dan** lupa Recovery Code. Admin bisa input password sementara atau klik **"Generate Otomatis"** (format `Lq-XXXXXXXX`). Server meng-hash password baru, **membuat Recovery Code baru**, set `must_change_password = TRUE`, dan **mencabut semua sesi aktif**. Modal menampilkan Password Sementara + Recovery Code Baru **sekali tampil** (tombol Copy) untuk dikirim ke user. | 

Catatan implementasi:

* Pencarian & filter status tersedia di panel (`GET /api/admin/users?q=...`).

* Endpoint admin memakai `getApiAdmin()` + same-origin check + Zod.

* Akun admin tidak dapat di-reset atau diubah statusnya dari panel; gunakan halaman profil sendiri.

## 4. Onboarding Awal, Placement Test, Level Guard Ketat & Arsitektur Pedagogi

### 4.1 Onboarding & Placement Test (`/onboarding`, `/placement`)

Setiap user baru (`role = 'user'`, `placement_completed = FALSE`) **wajib menyelesaikan onboarding** sebelum masuk ke `/learn`. Layout memeriksa `onboardingTarget(user)` dan mengarahkan ke `/onboarding` (belum memilih jalur) atau `/placement` (sudah memilih jalur placement). Ada 2 pilihan:

1. **Cek levelku dulu (Placement Test).** Menyimpan `onboarding_path = 'placement'`, lalu membuka `/placement`.

2. **Mulai dari A1.** Langsung menetapkan `placement_completed = TRUE`, `placed_level = NULL`, `max_unlocked_level = 'A1'`, `current_level = 'A1'`, tanpa tes.

**Format Placement Test:**

* 20 soal berjenjang, **4 opsi jawaban**, konten & UI **100% Bahasa Inggris** (durasi tidak ketat; timer hanya menampilkan waktu berjalan):

  * Soal 1–4: Level **A1**

  * Soal 5–8: Level **A2**

  * Soal 9–12: Level **B1**

  * Soal 13–16: Level **B2**

  * Soal 17–20: Level **C1**

* **Aturan Penentuan Level Awal (`POST /api/placement/submit`):**

  * Skor **0–4** → **A1**

  * Skor **5–8** → **A2**

  * Skor **9–12** → **B1**

  * Skor **13–16** → **B2**

  * Skor **17–20** → **C1**

  * *Catatan:* Level **C2** tidak bisa langsung dibuka dari Placement Test; C2 hanya terbuka setelah lulus C1 Capstone.

* Teks jawaban benar dan explanation **tidak pernah dikirim ke browser**; client hanya menerima `prompt`, `options`, `passage`/`audioText`, lalu hasil agregat (skor, level, breakdown per skill).

* Setelah submit, sistem menampilkan layar **Hasil Placement Test**: level, skor, persentase, breakdown per skill (Vocabulary/Grammar/Listening/Reading), dan skill terkuat. Data yang di-update: `placement_completed = TRUE`, `placed_level`, `max_unlocked_level`, `current_level`.

* Placement test **hanya bisa dikerjakan sekali**; submit kedua ditolak `409`.

### 4.2 Penjagaan Akses Level Ketat (`src/lib/level-guard.ts`)

Aturan ini wajib ditegakkan **di UI (Frontend) sekaligus di API/Server (Backend)** agar tidak bisa diakali lewat URL langsung:

```
export const LEVEL_RANK: Record<LevelCode, number> = {
  A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6,
};

export function canAccessLevel(targetLevel: LevelCode, maxUnlockedLevel: LevelCode): boolean {
  return LEVEL_RANK[targetLevel] <= LEVEL_RANK[maxUnlockedLevel];
}

```

1. **Mundur ke Level Lebih Kecil (`targetRank < maxUnlockedRank`) — DIIZINKAN:**

   * User yang sudah berada di level B1 (baik hasil Placement Test maupun hasil lulus ujian) bebas berpindah ke A1 atau A2 kapan saja lewat **Level Switcher** untuk mengulang materi, melatih kosakata dasar, atau mengerjakan ulang lesson/ujian tanpa menurunkan `max_unlocked_level` miliknya.

   * Seluruh unit pada level di bawah `max_unlocked_level` berstatus terbuka (*unlocked for review*).

2. **Maju ke Level Lebih Tinggi (`targetRank > maxUnlockedRank`) — DIBLOKIR KETAT:**

   * Di **Level Switcher UI**, semua level di atas `max_unlocked_level` tampil dengan ikon gembok 🔒, status *disabled*, dan pesan: *"Selesaikan dan lulus seluruh ujian di level \[max_unlocked_level\] untuk membuka level ini."*

   * Di **Server/API** (`/lesson/[id]`, `/exam/[unitId]`, `/api/progress/*`, `/api/exams/*`): jika user mengakses atau mengirim jawaban untuk level yang peringkatnya lebih tinggi dari `max_unlocked_level`, server wajib menolak dengan **HTTP `403 Forbidden`** dan redirect ke `/learn`.

3. **Syarat Naik ke Level Berikutnya (`max_unlocked_level` + 1):**

   * Pada `max_unlocked_level` saat ini, unit terbuka secara berurutan (Unit 1 → lulus Unit 1 Exam → Unit 2 → ... → Unit Terakhir).

   * User baru otomatis naik ke level berikutnya setelah **lulus Unit Mastery Exam terakhir (Capstone Exam)** di `max_unlocked_level` dengan nilai minimal **80%**.

### 4.3 Struktur Hierarki Kurikulum & Ujian Unit (Exam Gate)

```
Level (A1, A2, B1, B2, C1, C2)
 └── Unit (A1–C1: 8 unit, C2: 6 unit — terbuka berurutan di current max level)
      ├── Lesson 1: Kosakata Inti & Pelafalan (3 vocab_intro + 2 audio_match + 2 multiple_choice = 7)
      ├── Lesson 2: Listening & Struktur Kalimat (2 vocab_intro + 2 audio_match + 2 sentence_builder + 1 listening_dialogue = 7)
      ├── Lesson 3: Reading & Penggunaan Kontekstual (2 fill_in_blank + 2 sentence_builder + 2 reading_passage = 6)
      ├── Lesson 4: Latihan Campuran & Penguatan (8 soal campuran)
      └── Unit Mastery Exam (Passing Grade 80% — Gerbang ke Unit / Level Berikutnya)

```

* **Total konten terpasang:** **46 unit** (A1–C1 masing-masing 8, C2 6), **1.288 exercise lesson**, dan **pool 23 soal per unit**.

* **Syarat Membuka Unit Exam:** Menyelesaikan Lesson 1–4 pada unit tersebut.

* **Jumlah Soal Ujian:** 10 soal acak dari bank soal unit (**`questionPool` berisi 23 soal**). Client memilih 10 id soal; server memvalidasi jumlah, keunikan, dan bahwa setiap id berasal dari pool unit tersebut.

* **Jika Lulus (>= 80%):** Membuka unit berikutnya (atau menaikkan `max_unlocked_level` jika itu adalah unit terakhir di level tersebut), +50 XP (hanya pada kelulusan pertama), dan lencana unit.

* **Jika Gagal (< 80%):** Unit/level berikutnya tetap terkunci; soal yang salah masuk **Mistake Bank**; user mendapat pilihan **"Ulangi Materi Terkait"** atau **"Ulangi Ujian (Soal Baru)"**.

* **Capstone:** Unit terakhir setiap level memiliki `isLevelCapstone: true`. Lulus ujiannya mempromosikan `max_unlocked_level` dan `current_level` ke level berikutnya. Lulus C2 Capstone memberikan badge **CEFR C2 Master**.

### 4.4 Jadwal Harian, Target & Gamifikasi

* **Target Harian (Daily Goal):** Santai (5 mnt / 20 XP), Reguler (10 mnt / 40 XP — default), Serius (15 mnt / 60 XP), Intensif (25 mnt / 100 XP). Dapat diubah di Profil.

* **Daily Streak:** Bertambah +1 untuk **setiap aktivitas belajar pada hari berbeda** (lesson, exam, review, TOEFL, Bank Kata — termasuk pengulangan lesson tanpa XP), dengan **1 Streak Freeze gratis per minggu** (refill otomatis tiap ISO week). Perhitungan tanggal memakai timezone **Asia/Jakarta**.

* **XP System (`src/lib/xp.ts`):**

| Aktivitas | XP | 
| ----- | ----- | 
| Lesson selesai (pertama kali) | +20 | 
| Perfect Lesson (bonus, pertama kali) | +10 | 
| Unit Exam lulus (pertama kali) | +50 | 
| Review / Mistake Bank (sesi pertama hari itu) | +15 | 
| TOEFL Mini Diagnostic | +40 | 
| TOEFL Full Simulation | +100 | 
| TOEFL Section Practice | +15 | 
| Bank Kata — flashcard 20 kata (maks. 1×/hari) | +10 | 
| Bank Kata — quiz ≥70% (maks. 2×/hari) | +15 | 
| Mini Games — peserta | +25 | 
| Mini Games — juara (mahkota) | +40 | 
| Placement Test | 0 | 

* **Anti-farming:** mengulang lesson/exam tetap menyimpan best score tetapi tidak memberi XP lagi; attempt Bank Kata dicatat di `vocab_quiz_attempts` dan dibatasi per hari.

* **Mistake Bank (Spaced Repetition Sederhana):** Soal salah dari lesson, unit exam, dan TOEFL otomatis tersimpan di `mistake_bank` untuk diulang di tab **Review**; ditandai *mastered* setelah dijawab benar 2 kali berturut-turut.

* **Badge:** lencana unit (`unit:<unitId>`), `cefr:c2` (C2 Master), dan `vocab-100` / `vocab-500` / `vocab-1000` untuk Bank Kata.

### 4.5 Bank Kata — 1.000 Kosakata

* Dataset: `src/data/vocab/bank-1000.json` (ID `v0001`–`v1000`), 5 kategori, dibagi **50 grup × 20 kata**.

* Setiap kata: teks Inggris, IPA, panduan baca Indonesia, arti, part of speech, contoh kalimat EN/ID, audio natural (MP3 Piper bila tersedia di manifest, fallback Web Speech API) normal (1.0×) & lambat (0.68×).

* **Mode:** flashcard (tandai hafal/belum; attempt 20 kata dicatat sebagai `flashcard`, sesi parsial sebagai `flashcard-partial`), quiz `word → meaning` 10 soal, dan listening (dengar kata → pilih arti).

* **Kontrak mode kuis:** UI menamai mode kuis sebagai `"quiz"`, tetapi client memetakannya ke mode kanonik API `"word-to-meaning"` sebelum `POST /api/vocab/quiz` (schema API menerima `word-to-meaning` | `listening`). Attempt tersimpan di `vocab_quiz_attempts.mode` dengan nilai `flashcard`, `flashcard-partial`, `word-to-meaning`, atau `listening`. Validasi payload mengembalikan pesan error Indonesia yang ramah (bukan raw Zod error).

* **SRS ringan:** status `new → learning → mastered`; benar 3× berturut-turut menjadi `mastered`; jawaban salah mengembalikan kata dalam 10 menit; interval review 1/3/7 hari.

* Progress tersimpan server-side di `vocab_progress`; attempt tersimpan di `vocab_quiz_attempts`.

### 4.6 Mini Games Multiplayer — "Quest Arena"

Spesifikasi lengkap ada di `08_mini_games_multiplayer_brief.md` dan bank soal di `09_minigame_quiz_bank_100.md`.

* **Room:** `/games` (hub) dan `/games/[code]` (lobby → arena → podium). Host membuat room (kode 6 karakter tanpa `0/O/1/I/L`), pemain lain join. Minimal **2**, maksimal **4** pemain; game tidak bisa dimulai sendirian.

* **Soal:** **20 soal** unik diacak dari bank **100 soal** (`src/data/minigames/quiz-bank-100.json`; distribusi A1 16, A2 17, B1 17, B2 17, C1 17, C2 16).

* **Level tengah room:** `targetRank = round(rata-rata LEVEL_RANK pemain)`; komposisi soal:

  * rank 2–5: 12 soal level target + 4 lebih mudah + 4 lebih sulit;

  * rank 1: 14 A1 + 6 A2; rank 6: 14 C2 + 6 C1.

  * Urutan 20 soal di-shuffle dan disimpan di `game_rooms.question_ids` agar identik untuk semua pemain.

* **Timer:** **12 detik** per soal, lalu **reveal 3 detik**, otomatis lanjut. Timer dihitung server (`question_started_at` / `phase_ends_at`) dan hanya menampilkan sisa waktu di client.

* **Skor:** jawaban benar **+10**; bonus **+1** hanya untuk **submission pertama secara absolut** pada soal itu **dan** jawabannya benar (total **11**). Jika submission pertama salah, bonus hangus untuk soal tersebut.

* **Leaderboard:** skor, `correctCount`, dan `firstBonusCount` **disembunyikan selama `status === 'playing'`**; baru dikirim saat `status === 'finished'`. Peringkat: skor desc, lalu bonus tercepat desc. Pemain dengan skor tertinggi (termasuk seri) mendapat **mahkota**; jika semua skor 0, tidak ada mahkota.

* **XP:** peserta **+25**, juara **+40**, diberikan sekali saat game selesai (guard `finished_at` + `xp_awarded_at`).

* **Lifecycle:** `waiting` → `playing` → `finished`, atau `closed` (host menutup / host keluar dari lobby / lobby >2 jam). Pemain non-host boleh keluar; jika pemain aktif tersisa <2 saat bermain, game langsung selesai.

* **Sinkronisasi:** client polling `GET /api/games/rooms/[code]/state` setiap **800 ms** (`MINIGAME_RULES.pollMs`, tanpa WebSocket); nilai `questionMs` / `revealMs` / `pollMs` dibaca client dari `room.rules` di response `/state`. Server melakukan *lazy auto-advance* di endpoint state/answer: `/state` memakai **lock-free fast path** dan hanya membuka transaksi ber-row-lock saat transisi fase/soal benar-benar dibutuhkan, sehingga polling tidak memblokir write answer/ready. Client mengabaikan response `/state` yang datang tidak berurutan (dikoalesi per sequence), mengunci pilihan jawaban secara lokal per soal, memakai in-flight guard sinkron untuk answer/ready, menonaktifkan opsi saat timer lokal habis, dan resync diam-diam untuk race benign.

* **Kontrak jawaban & error ter-kode:** `POST /api/games/rooms/[code]/answer` menerima body `{ option, questionIndex }`; jawaban untuk soal yang sudah lewat ditolak `409 QUESTION_CHANGED`. Seluruh konflik game memakai HTTP 409 dengan kode: `ROOM_CLOSED`, `ROOM_FULL`, `GAME_ALREADY_STARTED`, `GAME_FINISHED`, `ROOM_NOT_WAITING`, `GAME_NOT_PLAYING`, `QUESTION_CLOSED`, `QUESTION_CHANGED`, `ANSWER_LOCKED`, `TIME_UP`. `POST /ready` idempoten saat room sudah `playing`.

* **Anti-cheat:** `correctOption` dan explanation tidak dikirim saat fase question; skor tidak dikirim saat playing; satu jawaban per pemain per soal (unique index); bonus pertama dijamin **partial unique index** `(room_id, question_index) WHERE is_first_submission`.

## 5. Spesifikasi Audio & Pelafalan (100% Tanpa API Key)

Direalisasikan melalui `src/hooks/useSpeechEngine.ts`, `src/lib/speech/*` (`audio.ts`, `voices.ts`), `src/hooks/useSoundEffects.ts` (Web Audio API), dan pipeline generator `scripts/generate-audio.ts` + `scripts/piper_worker.py`.

### 5.1 Pipeline Audio Natural (Piper, pre-generated offline)

* `npm run audio:generate` memindai `src/data/toefl/*.json`, `src/data/curriculum/*.json`, dan `src/data/vocab/bank-1000.json`, menormalisasi teks, lalu membuat kunci deterministik `speechAudioKey(text, role)` = hash FNV-1a dari `role|text` (role: `female` | `male` | `narrator`).

* Piper (open-source, berjalan lokal di mesin dev; `pip install piper-tts lameenc`) menyintesis MP3 32 kbps ke `public/audio/` memakai `en_US-amy-medium` (female & narrator) dan `en_US-ryan-medium` (male), lalu menulis `public/audio/manifest.json` (`{ version, generatedAt, voices, files }`).

* **Aktual:** **1.896 baris unik / 1.896 MP3 (± 14,8 MB)** sudah di-commit di `public/audio/` dan tercatat di manifest (129 baris TOEFL, 842 baris curriculum, 925 kata vocab bank setelah dedupe lintas dataset). Tidak ada master storage rekaman manusia, tidak ada tabel DB audio, tidak ada API TTS berbayar.

* Regenerasi inkremental secara default (hanya file yang belum ada); `--force` menulis ulang semua file (diff biner besar); `--dry-run` hanya menghitung. Aset statis dilayani langsung oleh Next.js dari `public/`.

### 5.2 Urutan Pemilihan Audio di Runtime

1. Jika user memilih voice browser sendiri di Profil (`readPreferredVoiceURI()`, disimpan di `localStorage`), audio statis diabaikan dan seluruh audio memakai Web Speech API dengan voice tersebut.

2. Jika tidak, `useSpeechEngine.speak()` / `speakSequence()` mencari file di manifest via `speechAudioKey`. Untuk dialog, **semua** segmen harus ada di manifest agar diputar berurutan sebagai MP3; jika satu segmen saja tidak ada, seluruh dialog disintesis. Jika file gagal diputar (`onerror` / `play()` ditolak), sisa dialog otomatis jatuh ke sintesis.

3. Jika teks tidak ada di manifest → Web Speech API (`speechSynthesis`).

* **Seleksi Suara (fallback Web Speech):** `voices.ts` mengklasifikasi gender dari nama voice, meranking suara natural `en-US` / `en-GB`, lalu memilih per role (`female` / `male` / `narrator`); voice asli bergender diprioritaskan sehingga pembicara tidak pernah tertukar. Pitch shift ringan hanya dipakai bila device tidak punya voice gender yang diminta (`0.88` male / `1.12` female; pitch `1.0` normal). Accent & voice dapat dipilih di Profil.

* **2 Kecepatan Pemutaran:** Normal (`1.0x`) dan Mode Pelan (`0.68x` single, `0.72x` dialog) dengan ikon kecepatan/gelombang audio — diterapkan via `playbackRate` pada MP3 statis maupun `utterance.rate` pada sintesis.

* **Kartu Pelafalan Visual:** Menampilkan Kata Inggris, **Fonetik IPA** (`/ˈskedʒ.uːl/`), **Cara Baca Indonesia** (`SKE-jul`), arti Indonesia, dan contoh kalimat yang bisa diputar audionya.

* **Synthesized SFX:** Nada benar, salah, dan fanfare kelulusan dibuat lewat `AudioContext` (0 file MP3 eksternal, ada toggle Mute).

### 5.3 Catatan Kontrak & Gap

* **`audioUrl?: string | null`** tetap ada di tipe/JSON (`VocabItem`, `ExerciseItem`) sebagai field reserved, tetapi **tidak dibaca oleh engine audio saat ini**; override audio aktif dilakukan lewat manifest hash di atas. Jangan andalkan `audioUrl` untuk memutar MP3.

* **`pauseAfterMs`** (`SpeechSegment`) dideklarasikan di tipe dan diisi pemanggil (`ExerciseRenderer`: 600 ms untuk Narrator / 250 ms lainnya; `ToeflTestRunner`: 250 ms), tetapi **belum diproses** di `useSpeechEngine.ts` — masih gap implementasi. Brief 07 masih menyebut jeda 600 ms; perlakukan sebagai target, bukan perilaku saat ini.

* Tombol audio memiliki label yang bisa dilokalkan (dipakai Placement Test versi English). Transkrip dialog tidak ditampilkan saat ujian TOEFL berlangsung dan baru tersedia di halaman review.

* Verifikasi audio: `npm run speech:validate` dan `npm run test:audio:browser` (lihat §10.1).

## 6. Spesifikasi 7 Tipe Latihan Interaktif

| Tipe (`type`) | Deskripsi Interaksi UI | Cocok Untuk | 
| ----- | ----- | ----- | 
| `vocab_intro` | Kartu flashcard: kata, IPA, cara baca Indo, arti, contoh kalimat, tombol dengar 1.0x & 0.68x. | Awal setiap unit (A1–C2) | 
| `audio_match` | Putar audio kata/kalimat, user memilih arti atau ejaan yang tepat dari 4 opsi. | Listening dasar & kosakata | 
| `multiple_choice` | Pilihan ganda 4 opsi untuk grammar, vocabulary in context, atau sinonim. | Semua level & TOEFL | 
| `sentence_builder` | *Interactive Token Composer*: mengetuk kepingan kata acak untuk menyusun kalimat benar (ada kata pengecoh). | A1–B2 (struktur kalimat) | 
| `fill_in_blank` | Melengkapi bagian kosong (`___`) lewat pilihan atau input teks (*case-insensitive*). | Grammar, tense, collocations | 
| `listening_dialogue` | Dialog 2 orang dengan 2 role suara berbeda (`female`/`male`) — MP3 Piper bila tersedia di manifest, fallback voice Web Speech API yang dipilih berdasarkan gender — + pertanyaan pemahaman. | A2–C2 & TOEFL Listening | 
| `reading_passage` | Kartu teks bacaan (dengan glosarium kata kunci) + 1–3 pertanyaan pemahaman. | A1–C2 & TOEFL Reading | 

Ketujuh tipe sudah diimplementasikan di `src/components/lesson/ExerciseRenderer.tsx` dan dipakai oleh lesson, unit exam, review, placement, dan (subset) TOEFL. Varian UI tambahan: `hidePrompt`, `revealed`, dan `uiLocale` (label audio EN/ID).

## 7. Skema Database (PostgreSQL 17 + Drizzle ORM)

```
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
  onboarding_path VARCHAR(16),                          -- NULL | 'placement' | 'beginner'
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
  streak_freeze_refilled_at DATE,
  last_active_date DATE,
  last_review_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Progress Lesson per User
CREATE TABLE lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  level_code VARCHAR(4) NOT NULL,
  unit_id VARCHAR(32) NOT NULL,
  lesson_id VARCHAR(32) NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'completed',
  best_score INT NOT NULL DEFAULT 0,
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
  mode VARCHAR(16) NOT NULL,        -- 'mini' | 'full' | 'practice'
  section VARCHAR(16),              -- 'listening' | 'structure' | 'reading' (khusus practice)
  s1_raw INT NOT NULL DEFAULT 0,
  s2_raw INT NOT NULL DEFAULT 0,
  s3_raw INT NOT NULL DEFAULT 0,
  s1_scaled INT NOT NULL DEFAULT 31,
  s2_scaled INT NOT NULL DEFAULT 31,
  s3_scaled INT NOT NULL DEFAULT 31,
  total_score INT NOT NULL,         -- 310..677
  duration_seconds INT NOT NULL,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Sesi server-side (dibacking JWT; mendukung idle timeout & revoke)
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  revoked_reason VARCHAR(32),
  user_agent VARCHAR(255),
  ip VARCHAR(64)
);

-- 8. Progress Bank Kata (SRS ringan per user)
CREATE TABLE vocab_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  word_id VARCHAR(8) NOT NULL,                  -- 'v0001'..'v1000'
  status VARCHAR(16) NOT NULL DEFAULT 'new',    -- 'new' | 'learning' | 'mastered'
  correct_count INT NOT NULL DEFAULT 0,
  wrong_count INT NOT NULL DEFAULT 0,
  streak INT NOT NULL DEFAULT 0,
  last_reviewed_at TIMESTAMPTZ,
  next_review_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, word_id)
);

-- 9. Riwayat attempt Bank Kata (untuk XP anti-farming)
CREATE TABLE vocab_quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode VARCHAR(24) NOT NULL,       -- 'flashcard' | 'word-to-meaning' | 'listening' | ...
  total INT NOT NULL,
  correct INT NOT NULL,
  duration_seconds INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Lencana yang dimiliki user
CREATE TABLE user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_code VARCHAR(64) NOT NULL,
  title VARCHAR(128) NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, badge_code)
);

-- 11. Room Mini Games (Quest Arena)
CREATE TABLE game_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code VARCHAR(8) UNIQUE NOT NULL,
  host_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(16) NOT NULL DEFAULT 'waiting'
    CHECK (status IN ('waiting', 'playing', 'finished', 'closed')),
  target_level VARCHAR(4),                     -- 'A1'..'C2'
  question_ids JSONB NOT NULL DEFAULT '[]',    -- 20 id soal teracak
  current_question_index INT NOT NULL DEFAULT 0,
  phase VARCHAR(16) NOT NULL DEFAULT 'question'
    CHECK (phase IN ('question', 'reveal')),
  question_started_at TIMESTAMPTZ,
  phase_ends_at TIMESTAMPTZ,
  closed_reason VARCHAR(32),
  finished_at TIMESTAMPTZ,                     -- tambahan implementasi (guard XP)
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (current_question_index >= 0 AND current_question_index < 20)
);

-- 12. Pemain dalam room
CREATE TABLE game_players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES game_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_host BOOLEAN NOT NULL DEFAULT FALSE,
  score INT NOT NULL DEFAULT 0,
  correct_count INT NOT NULL DEFAULT 0,
  first_bonus_count INT NOT NULL DEFAULT 0,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  left_at TIMESTAMPTZ,
  ready_at TIMESTAMPTZ,                        -- NULL = belum siap; migrasi 0005
  xp_awarded_at TIMESTAMPTZ,                   -- tambahan implementasi (guard XP)
  UNIQUE(room_id, user_id)
);

-- 13. Jawaban per soal
CREATE TABLE game_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES game_rooms(id) ON DELETE CASCADE,
  question_index INT NOT NULL,
  question_id VARCHAR(32) NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  selected_option VARCHAR(1) NOT NULL CHECK (selected_option IN ('A', 'B', 'C', 'D')),
  is_correct BOOLEAN NOT NULL,
  is_first_submission BOOLEAN NOT NULL DEFAULT FALSE,
  points_awarded INT NOT NULL DEFAULT 0 CHECK (points_awarded IN (0, 10, 11)),
  answered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(room_id, question_index, user_id)
);

CREATE UNIQUE INDEX idx_one_first_submission
  ON game_answers (room_id, question_index)
  WHERE is_first_submission = TRUE;

```

> **Sumber kebenaran skema:** `src/db/schema.ts` (Drizzle). Blok SQL di atas adalah ringkasan; **13 tabel** aktual, dan migrasi aktual ada di `drizzle/0000`–`drizzle/0005` (`0005_acoustic_blob.sql` menambah `game_players.ready_at`). `npm run db:generate` dipakai untuk membuat migrasi baru.

## 8. Kontrak JSON Schema Kurikulum (TypeScript Interfaces)

```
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
  audioUrl?: string | null; // reserved: tidak dibaca engine audio (lihat §5.3)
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
  audioUrl?: string | null; // reserved: tidak dibaca engine audio (lihat §5.3)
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
    questionPool: ExerciseItem[];   // Saat ini 23 soal per unit
  };
}

export interface LevelCurriculum {
  level: LevelCode;
  title: string;
  cefrSummary: string;
  units: UnitData[];
}

```

Tipe tambahan yang dipakai UI/server (lihat `src/lib/curriculum/types.ts`):

```
export type PublicExercise = Omit<ExerciseItem, 'correctAnswer' | 'explanation'>;

export interface PublicLesson {
  id: string;
  title: string;
  subtitle: string;
  focus: LessonData['focus'];
  estimatedMinutes: number;
  xpReward: number;
  level: LevelCode;
  unitId: string;
  unitTitle: string;
  exercises: PublicExercise[];
}

export interface UnitExamData {
  passingScore: number;
  questionsPerAttempt: number;
  questionPool: ExerciseItem[];
}

export interface PublicUnit {
  id: string;
  order: number;
  title: string;
  description: string;
  themeColor: string;
  grammarFocus: string[];
  isLevelCapstone: boolean;
  level: LevelCode;
  levelTitle: string;
}

```

Tipe placement: `PlacementQuestion extends ExerciseItem` + `level`, dan `PublicPlacementQuestion = PublicExercise`. Answer/explanation di-strip sebelum dikirim ke client.

## 9. Sistem Desain UI/UX Orisinal — "Nordic Calm" (Ergonomic Focus UI)

Untuk membangun **identitas brand LinguaQuest sendiri** yang ramah, modern, menyenangkan, dan **nyaman di mata untuk sesi belajar 30–60 menit** (tanpa terasa seperti tiruan Duolingo dan tanpa perpaduan warna yang norak/melelahkan), sistem desain ini dirumuskan berdasarkan prinsip **ergonomi visual & riset aksesibilitas UI/UX**: harmoni warna *analogous* (satu keluarga rona dingin yang tenang), pembatasan jumlah aksen saturasi tinggi, penghindaran kontras ekstrem hitam-murni di atas putih-murni, serta verifikasi matematis kontras **WCAG 2.1 AA/AAA**.

### 9.1 Landasan Riset Ergonomi Visual & Aturan Anti-Clone

* **Mengapa palet dengan banyak warna jenuh membuat mata cepat lelah:** Mencampur banyak warna berkompetisi (misalnya teal + kuning + biru terang + indigo + hijau + merah sekaligus) di atas kanvas bernuansa kekuningan menciptakan *chromatic noise* dan menuntut otot mata beradaptasi terus-menerus. Untuk aplikasi belajar dewasa & remaja, riset UI/UX menyarankan **maksimal 1–2 keluarga warna utama yang selaras**, ditopang permukaan netral lembut dan **hanya 1 aksen reward kecil**.

* **Prinsip Ergonomi Visual LinguaQuest (Nordic Calm):**

  * **Harmoni Analogous Cool Slate-Blue:** Token `brand` (Nordic Cobalt), `sky` (Calm Slate Blue), dan `toefl` (Muted Slate Indigo) berada dalam satu spektrum biru-slate yang harmonis sehingga transisi antar-tab terasa mulus dan menenangkan.

  * **Anti-Glare & Anti-Halation:** Kanvas utama memakai **Cool Alabaster (`#F4F6F9`)** yang lembut (bukan putih menyilaukan penuh) dan teks utama memakai **Deep Slate (`#1E293B`)** (bukan hitam murni `#000000`) untuk mengurangi efek silau (*halation*) saat membaca teks panjang B2–C2 dan TOEFL.

  * **Aturan 70-20-10 & Single Reward Accent:** 70% permukaan netral sejuk (`#F4F6F9` & `#FFFFFF`), 20% tipografi slate & elemen struktural, 10% aksen fungsional. Aksen hangat **Muted Honey Amber (`#C27803`)** hanya digunakan terbatas pada elemen *reward* kecil (Streak, XP, Lencana, Mahkota Juara Arena) — tidak pernah sebagai blok latar besar.

  * **Aksesibilitas Buta Warna (*Color-Blind Safe*):** Status benar (`success`) dan salah (`coral`) memakai rona terdesaturasi (tidak menyengat) dan **wajib selalu dipasangkan dengan ikon (`CheckCircle2` / `XCircle`) + label teks eksplisit**, tidak pernah mengandalkan warna semata.

* **Aturan Anti-Clone Duolingo (TIDAK digunakan):** warna hijau neon `#58CC02`, palet mainan mencolok, jalur bulatan zig-zag (*winding circular nodes*), maskot kartun besar, ikon kura-kura, atau tombol 3D plastik ber-border bawah tebal 4px (`.btn-3d` / `border-b-4`). Sebagai gantinya, gunakan **Tombol Soft-Lift Tactile** (`rounded-xl`, border tipis presisi, *hover lift* halus, dan umpan balik tekan `active:scale-[0.98]`).

### 9.2 Palet Warna Ergonomis — Light Mode (Default, Terverifikasi WCAG 2.1)

Nama token Tailwind utama (`brand`, `sky`, `gold`, `toefl`, `coral`, `ink`, `muted`, `locked`, `canvas`) **dipertahankan** agar refactor CSS di repo berjalan cepat dan aman tanpa memecah kelas yang ada; cukup perbarui nilai warnanya:

| Token | Nama Warna | Kode Hex (Utama / Hover / Tint) | Kontras WCAG 2.1 | Penggunaan |
| ----- | ----- | ----- | ----- | ----- |
| **`brand`** | **Nordic Cobalt** | `#3B5BDB` / `#364FC7` / `#EDF2FF` | **5.67:1** (AA+, teks putih) | Aksi utama, tombol lanjut/cek, indikator tab aktif, progres belajar, node selesai. |
| **`sky`** | **Calm Slate Blue** | `#2B6CB0` / `#2C5282` / `#EBF4FF` | **5.42:1** (AA+, teks putih) | Tombol audio/listening, mode review level bawah, info kartu sekunder. |
| **`toefl`** | **Muted Slate Indigo** | `#4C51BF` / `#434190` / `#EEF0FF` | **6.49:1** (AA+, teks putih) | Identitas visual khusus modul Simulasi TOEFL ITP & analitik skor. |
| **`gold`** | **Muted Honey Amber** | `#C27803` / `#9A5B04` (teks) / `#FEF7E6` | **5.08:1** (AA, `#9A5B04` di `#FEF7E6`) | Khusus elemen reward kecil: Daily Streak, XP pill, lencana unit, Mahkota Juara Arena. |
| **`success`** | **Calm Forest Sage** | `#1E7E5A` / `#166547` / `#ECFDF5` | **5.02:1** (AA, teks putih) | Feedback jawaban benar, status lulus ujian, user aktif di `/admin` (+ ikon ✓). |
| **`coral`** | **Soft Terracotta Rose** | `#C53030` / `#9B2C2C` / `#FFF5F5` | **5.47:1** (AA+, teks putih) | Feedback jawaban salah, peringatan timer ujian/arena, aksi nonaktifkan user (+ ikon ✕). |
| **`ink` / `muted`** | **Deep Slate / Cool Slate** | `#1E293B` / `#526075` | **14.63:1** (AAA) / **6.39:1** (AA+) | Teks utama dan teks sekunder di atas `#FFFFFF` (13.51:1 di atas `#F4F6F9`). |
| **`locked`** | **Mist Slate** | `#E2E8F0` (teks `#94A3B8`) | — | Level/unit terkunci (ikon gembok 🔒) & state *disabled*. |
| **`canvas` / `surface`** | **Cool Alabaster / Crisp White** | `#F4F6F9` / `#FFFFFF` (border `#E2E8F0`) | — | Latar halaman rendah-silau dan permukaan kartu modular bersih. |

### 9.3 Mode Gelap Opsional — Night Study Toggle (`localStorage`, Tanpa Perubahan DB)

Berdasarkan riset ergonomi layar, *Light Mode* optimal untuk akurasi membaca & belajar siang hari, sedangkan *Dark Mode* mengurangi kelelahan mata di ruangan redup/malam hari. LinguaQuest menyediakan toggle **Tema (Terang / Gelap)** di halaman `/profile` yang disimpan di `localStorage` (dengan fallback `prefers-color-scheme`, **0 perubahan skema database**). Permukaan gelap memakai *dark charcoal* (bukan hitam murni `#000000`) dan aksen terdesaturasi untuk mencegah *optical vibration*:

| Token (Dark Mode) | Kode Hex | Kontras WCAG 2.1 | Catatan Ergonomi |
| ----- | ----- | ----- | ----- |
| `canvas` / `surface` / `border` | `#0F141E` / `#171E2C` / `#263043` | — | Elevasi lembut antar-kartu tanpa kontras silau hitam murni. |
| `ink` / `muted` | `#E2E8F0` / `#94A3B8` | **13.54:1** (AAA) / **6.51:1** (AA+) | Teks putih-abu lembut di atas `#171E2C` (anti-*halation*). |
| `brand` (Dark) | `#748FFC` (teks `#0F141E`) | **6.21:1** (AA+) | Biru kobalt terdesaturasi agar tidak bergetar di atas latar gelap. |
| `gold` / `success` / `coral` (Dark) | `#F59E0B` / `#34D399` / `#F87171` | AA+ | Dipakai khusus teks/ikon/border tipis di atas tint transparan (`bg-*/15`). |

### 9.4 Tipografi & Ergonomi Bacaan Panjang

* **Heading & Angka Skor:** **`Plus Jakarta Sans`** (SemiBold / Bold) — geometris modern, ramah, dan bersih (menggantikan kesan bulat kartun).

* **Body & Teks Bacaan (Reading / TOEFL):** **`Inter`** (Regular / Medium) dengan standar ergonomi bacaan: ukuran font **`16px`–`17px` (`text-base` / `text-[17px]`)**, *line-height* lega **`1.6` (`leading-[1.6]`)**, dan batas lebar paragraf **`max-w-[65ch]`** agar mata tidak lelah berpindah baris saat membaca teks B2–C2 maupun *reading passage* TOEFL.

* **Transkrip IPA & Timer Ujian:** **`JetBrains Mono`** (atau `ui-monospace`) — membuat fonetik `/ˈskedʒ.uːl/` dan hitungan mundur TOEFL/Arena tampak tajam dan presisi.

### 9.5 Tata Letak Halaman Utama `/learn` (Bento Journey — Menggantikan Winding Path)

1. **Hero Focus Card ("Lanjutkan Belajar"):** Kartu sorotan bersih di bagian atas berisi sapaan personal, ring progres Daily Goal + Streak (aksen Muted Honey Amber), info level aktif, dan 1 tombol utama **"Lanjutkan Lesson"** (`#3B5BDB`) agar user bisa langsung belajar dalam 1 klik.

2. **Bento Unit Cards:** Setiap Unit tampil sebagai kartu modular putih yang rapi (bukan barisan bulatan zig-zag):

   * **Header Kartu:** Badge nomor unit (`UNIT 01`), judul unit, tag *grammar focus*, dan progress bar tipis (`h-1.5 rounded-full bg-[#EDF2FF]` dengan isi `#3B5BDB`).

   * **Body Kartu (Grid 2×2 di Desktop / 2 kolom kompak di Mobile):** 4 mini-card lesson dengan ikon skill eksplisit (**Vocab**, **Listening**, **Reading**, **Mixed**), estimasi menit, dan status visual jelas (Selesai ✓ Calm Forest Sage / Aktif Nordic Cobalt / Terkunci Mist Slate).

   * **Footer Kartu (Unit Mastery Exam Bar):** Strip khusus di bawah kartu unit yang menyala lembut (`#EDF2FF` / border `#3B5BDB`) saat Lesson 1–4 selesai, menampilkan syarat lulus (`Min. 80%`) dan tombol **"Mulai Ujian Unit"**.

3. **Kartu Daily Goal & Streak Calendar:** Tetap berada di halaman `/learn` dalam gaya Bento Card serasi (border `#E2E8F0`, aksen Muted Honey Amber `#C27803` pada pill/ikon kecil).

### 9.6 Gaya Interaksi Lesson, Ujian, Bank Kata & Quest Arena (Card-Stage UI)

* **Header Fokus:** Progress bar tipis lembut (`#3B5BDB`), tombol keluar `×`, dan pill kategori soal (`Vocab`, `Listening`, `Reading`, `Grammar`).

* **Kartu Pilihan Jawaban:** Kartu putih bersih ber-border `1.5px` (`#E2E8F0`), badge huruf `A / B / C / D` di kiri (mendukung klik & shortcut keyboard di desktop), border menyala Nordic Cobalt (`#3B5BDB`) + tint `#EDF2FF` saat dipilih.

* **Audio Player Pill:** Kontrol bersih (`sky` `#2B6CB0` / `#EBF4FF`) dengan tombol **Normal (1.0×)**, tombol **Pelan (0.68×)**, dan animasi 3–4 bar gelombang suara halus saat audio Piper / Web Speech diputar.

* **Feedback Drawer:** Panel meluncur halus dari bawah dengan garis aksen kiri + ikon eksplisit **Calm Forest Sage** (`#1E7E5A`, benar) atau **Soft Terracotta Rose** (`#C53030`, salah), penjelasan ringkas (`16px`, `leading-[1.6]`), dan tombol **"Lanjut"** yang ramah jempol.

* **Quest Arena (`/games`), Bank Kata (`/vocab`), & TOEFL (`/toefl`):** Menggunakan sistem kartu Nordic Calm yang seragam — aksen Muted Slate Indigo (`#4C51BF`) untuk TOEFL, aksen Muted Honey Amber (`#C27803` / `#FEF7E6`) khusus Mahkota Juara Leaderboard Arena, dan kartu flashcard bersih ber-border `#E2E8F0` untuk Bank Kata.

### 9.7 Navigasi Responsif (Mempertahankan Seluruh 6 Tab & Focus Mode)

* **Mobile (`< 768px`):**

  * **Top Header 2 baris** di atas latar `rgba(244, 246, 249, 0.92)` (`backdrop-blur-md`, border bawah `#E2E8F0`): baris 1 berisi Logo LinguaQuest; baris 2 berisi Level Switcher pill (dengan Level Guard), Streak, Daily XP, dan Logout agar tidak saling menimpa.

  * **Floating Bottom Navigation Bar:** Bar mengambang lembut (`rounded-2xl`, `bg-white/95 backdrop-blur-md`, *soft shadow*, border `#E2E8F0`) menampung **6 tab** (`grid-cols-6`: **Belajar**, **Arena**, **Bank Kata**, **Review**, **TOEFL**, **Profil**) dengan ikon `Lucide` dan label ringkas agar tetap nyaman di layar 320px (pagination Bank Kata tetap dipadatkan untuk 320px). Tab aktif ditandai pill tint `#EDF2FF` + ikon/teks `#3B5BDB`.

* **Focus mode (`(focus)` group):** Tetap menyembunyikan AppShell sepenuhnya untuk `/onboarding`, `/placement`, `/lesson/[id]`, `/exam/[unitId]`, `/review`, `/toefl/test/[packageId]`, dan `/vocab/practice`.

* **Desktop (`>= 768px`):**

  * **Left Rail Sidebar** bersih (`bg-white`, border kanan `#E2E8F0`) berisi Logo + **6 tab** + **Admin Panel** khusus `role === 'admin'`, dengan indikator aktif berupa *Soft Cobalt Pill* (`bg-[#EDF2FF] text-[#3B5BDB] font-semibold`), dan area konten utama `max-width: 1180px` di atas kanvas Cool Alabaster (`#F4F6F9`).

* **Halaman `/admin`:** Kartu metrik ringkas (Total User, Aktif, Nonaktif), pencarian, filter status, dan tabel/kartu user dengan gaya Nordic Calm yang bersih dan konsisten.

## 10. Roadmap Eksekusi & Status Implementasi

1. **Phase 1 — Foundation, Auth, RBAC, Admin Seeder & Database — SELESAI**

   * Next.js 15 (App Router, TS), Tailwind v4, Framer Motion, Drizzle + `pg`, migrasi 0000–0005.

   * `/register`, `/login`, `/recover`, middleware RBAC, `/admin`.

   * **Sesi server-side** (`sessions`): idle timeout, peringatan, batas sesi, revoke, logout multi-tab.

   * Recovery code hashing + rotasi + pencabutan sesi.

2. **Phase 2 — Onboarding, Placement Test, Level Guard, Audio Engine & Lesson Player — SELESAI**

   * `/onboarding` (pilih placement atau mulai A1) + `/placement` 20 soal English.

   * `src/lib/level-guard.ts` ditegakkan di UI dan API (lesson/exam/progress).

   * `useSpeechEngine`, `useSoundEffects`, Learning Path, `ExerciseRenderer` (7 tipe).

3. **Phase 3 — Unit Exam Gate, Level Promotion, Gamifikasi & Mistake Bank — SELESAI**

   * `/exam/[unitId]`: 10 soal acak, 80%, unlock unit berikutnya, promosi capstone.

   * Daily goal, streak + freeze, grafik aktivitas, `/review` (SRS 2× benar).

4. **Phase 4 — Populasi Kurikulum A1–C2 — SELESAI (subset konten)**

   * 46 unit, 1.288 exercise lesson, pool 23 soal/unit.

   * **Gap konten:** 5 kartu kosakata/unit (target 60–70), reading B1–C2 lebih pendek, progresi bahasa B1–C2 belum penuh. Lihat catatan di brief 01–06 dan README “Known limitations”.

5. **Phase 5 — Modul Simulasi TOEFL ITP & Mobile Polish — SELESAI**

   * Mini 35 soal, Full 140 soal, Section Practice, one-play audio, Error Identification, split-pane/bottom-sheet reading, konversi 310–677, review + Mistake Bank, autosave `localStorage`.

6. **Phase 6 — Bank Kata 1.000 Kosakata — SELESAI**

   * Dataset 1.000 kata, 50 grup, flashcard/quiz/listening, SRS, XP caps, 3 badge.

7. **Phase 7 — Mini Games Multiplayer "Quest Arena" — SELESAI**

   * Hub `/games`, lobby room 2-4 pemain dengan kode 6 karakter (siap semua → mulai otomatis), arena 20 soal, timer 12 detik + reveal 3 detik, jawaban terkunci, leaderboard akhir dengan mahkota + rekap jawaban salah.

   * Bank 100 soal (`09_minigame_quiz_bank_100.md`) dengan pemilihan *Midpoint Band*; skor server-side (+10 benar, +1 bonus submission pertama yang benar).

   * Sinkronisasi polling **800 ms** dengan lock-free `/state` + row lock hanya saat transisi, auto-advance, partial unique index untuk bonus, skor tersembunyi sampai selesai, kode error 409 ter-kode (`QUESTION_CHANGED`, `ANSWER_LOCKED`, dll).

   * XP +25 peserta / +40 juara.

8. **Phase 8 — Natural Listening Audio (Piper, 15 Des) — SELESAI**

   * Generator offline `npm run audio:generate` (`scripts/generate-audio.ts` + `scripts/piper_worker.py`); 1.896 MP3 di `public/audio/` + `manifest.json` dengan role `female` / `male` / `narrator` (hash `role|text`).

   * `useSpeechEngine` memutar MP3 statis lebih dulu lalu fallback Web Speech API gender-aware; voice settings di Profil (`localStorage`); verifikasi via `npm run speech:validate` dan `npm run test:audio:browser`.

   * **Gap:** `pauseAfterMs` belum diproses engine; `audioUrl` reserved/unused (lihat §5.3).

### 10.1 Verifikasi & Testing

* `npm run typecheck` — TypeScript strict.

* `npm run build` — production build.

* `npx tsx scripts/validate-content.ts`, `validate-toefl.ts`, `validate-vocab.ts`, `validate-minigames.ts` — validasi konten.

* `npx tsx scripts/smoke-test.ts` — seluruh smoke checks (jumlah dicetak dinamis di akhir; saat ini ±170 situs assertion mencakup auth, onboarding, placement, level guard, lesson, exam, mistake bank, TOEFL, mini games termasuk concurrency & race 409, vocab quiz, admin, session/recovery).

* `node scripts/browser-test.mjs` — headless Chrome untuk alur utama.

* `node scripts/audio-browser-test.mjs` — uji audio statis Piper + voice settings Profil.

* `node scripts/games-browser-test.mjs` - uji 2 pemain (create/join/ready/answer/reveal/podium/rekap) + screenshot.

* `npm run speech:validate` dan `npm run audio:generate` — validasi/regenerasi audio (lihat §5).

* Migration & seed: `npm run db:setup`.

## 11. Indeks Dokumen Brief Terpisah

1. `01_curriculum_a1_beginner.md` — Silabus lengkap, aturan akses, & contoh JSON Level A1.

2. `02_curriculum_a2_elementary.md` — Silabus lengkap, aturan akses, & contoh JSON Level A2.

3. `03_curriculum_b1_intermediate.md` — Silabus lengkap, aturan akses, & contoh JSON Level B1.

4. `04_curriculum_b2_upper_intermediate.md` — Silabus lengkap, aturan akses, & contoh JSON Level B2.

5. `05_curriculum_c1_advanced.md` — Silabus lengkap, aturan akses, & contoh JSON Level C1.

6. `06_curriculum_c2_proficiency.md` — Silabus lengkap, aturan akses, & contoh JSON Level C2.

7. `07_toefl_itp_simulation_brief.md` — Spesifikasi engine, tabel skor 310–677, & bank soal TOEFL ITP.

8. `08_mini_games_multiplayer_brief.md` — Aturan, arsitektur polling, skema, API, dan UX Quest Arena.

9. `09_minigame_quiz_bank_100.md` — Bank 100 soal pilihan ganda untuk Mini Games.

## 12. Riwayat Perubahan Brief

* **14 Des 2026** — Sinkronisasi dengan implementasi: onboarding 2 jalur (placement opsional), sesi server-side + revocation, Placement Test English, Bank Kata 1.000 kosakata, TOEFL Section Practice, skema DB aktual (10 tabel saat itu; menjadi 13 setelah Quest Arena), struktur kurikulum 46 unit/pool 23/L4 8 soal, navigasi 5 tab (menjadi 6 setelah Quest Arena), dan status testing. Target konten yang belum terpenuhi ditandai sebagai *gap* di brief 01–06 dan 07.

* **14 Des 2026** — Implementasi Mini Games Multiplayer "Quest Arena" (brief 08 & 09): 3 tabel baru, bank 100 soal, API `/api/games/rooms/*`, halaman `/games`, navigasi 6 tab, dan testing 2 pemain.

* **15 Des 2026** — Sinkronisasi dengan perbaikan pasca-`782ec51`: pipeline audio natural Piper + fallback Web Speech gender-aware + voice settings Profil (§1.2, §2, §5), kontrak mode kuis Bank Kata (`word-to-meaning`, pesan validasi Indonesia, §4.5), hardening Quest Arena (polling 800 ms, lock-free `/state`, kode error 409, body answer `{ option, questionIndex }`, §4.6), kolom `game_players.ready_at` + migrasi `0005` (total 13 tabel), header mobile 2 baris (§9.2), Phase 8 audio, serta daftar verifikasi/testing (§10.1). `audioUrl` ditandai reserved dan `pauseAfterMs` dicatat sebagai gap.

* **15 Des 2026 (UI/UX Redesign — Nordic Calm)** — Merombak total §9 (dan penyesuaian istilah UI di §1.1, §2, §5.2, §6) dari gaya tiruan Duolingo ke identitas visual orisinal **Nordic Calm (Ergonomic Focus UI)** berbasis riset ergonomi visual & WCAG 2.1: harmoni analogous cool slate-blue (Nordic Cobalt `#3B5BDB`, Calm Slate Blue `#2B6CB0`, Muted Slate Indigo `#4C51BF`), kanvas rendah-silau Cool Alabaster `#F4F6F9` + teks Deep Slate `#1E293B` (AAA 13.5:1–14.6:1), satu aksen reward kecil Muted Honey Amber `#C27803`, feedback terdesaturasi + ikon wajib, standar bacaan `16–17px` / `leading-[1.6]` / `65ch`, opsi Night Study Dark Mode (`localStorage`), serta layout **Bento Unit Cards** & tombol *Soft-Lift Tactile* tanpa mengubah satu pun fitur, kontrak API, maupun skema database.