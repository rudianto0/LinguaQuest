# Mini Games Brief — Multiplayer English Quiz Arena ("Quest Arena")

Dokumen ini adalah spesifikasi lengkap untuk menambahkan fitur **Mini Games Multiplayer** (`/games`) ke dalam aplikasi **LinguaQuest** menggunakan arsitektur yang **100% kompatibel dengan Vercel Free Tier + Neon PostgreSQL** (tanpa VPS dan tanpa WebSocket server berbayar), serta mengikuti identitas visual orisinal **Editorial Bento Quest**.

## 1. Konsep & Aturan Main (Game Rules)

| Parameter | Spesifikasi |
| :--- | :--- |
| **Mode Permainan** | Multiplayer Real-Time Quiz (kompetisi cepat & tepat menjawab soal Bahasa Inggris). |
| **Kapasitas Room** | Minimal **2 pemain** untuk memulai, maksimal **4 pemain** per room. |
| **Format Soal** | Pilihan ganda **4 opsi jawaban** (`A`, `B`, `C`, `D`). |
| **Jumlah Soal per Sesi** | **20 soal acak** yang dipilih dari bank awal **100 soal** (`09_MINIGAME_QUIZ_BANK_100.md` → `src/data/minigames/quiz-bank-100.json`). |
| **Penentuan Tingkat Kesulitan** | **Level Tengah-Tengah (Midpoint CEFR)** dari seluruh pemain di dalam room. |
| **Timer per Soal** | **12 detik** (sinkron berdasarkan timestamp server) + jeda *reveal* hasil **3 detik** sebelum lanjut soal berikutnya. |
| **Jawaban Terkunci** | Jawaban yang sudah dipilih **tidak bisa diganti**. Aturan ini di-highlight di lobby sebelum pemain menekan **"Saya sudah baca & siap"**. |
| **Skor Dasar (Base Score)** | **`+10 poin`** untuk setiap pemain yang menjawab **benar** (sama untuk semua pemain). |
| **First-Answer Bonus (`+1`)** | **`+1 poin` tambahan** (total `+11`) **hanya** untuk pemain yang mengirim jawaban **pertama kali secara absolut** pada soal tersebut **DAN jawabannya benar**. Jika pemain pertama menjawab **salah**, bonus `+1` **hangus** untuk soal itu (pemain ke-2 dst. yang menjawab benar tetap hanya mendapat `+10`). |
| **Visibilitas Skor & Leaderboard** | **Skor disembunyikan selama pertandingan berlangsung** (membangun ketegangan). Skor & **Leaderboard akhir** baru dibuka seluruhnya saat game selesai (`status === 'finished'`), dan **pemain dengan skor tertinggi mendapat ikon Mahkota (👑)** di leaderboard. |
| **Kontrol Room** | Player dapat **Create Room** (menjadi Host, mendapat Room Code 6 karakter, standby di lobby) atau **Join Room** (masukkan Room Code valid & aktif). Tidak ada tombol start milik Host: setiap pemain menekan **"Saya sudah baca & siap"** (`ready_at`) dan game **otomatis dimulai** saat semua pemain aktif siap (minimal 2). Jika Host menekan **Tutup Room**, semua pemain otomatis dikeluarkan dari room. |

## 2. Algoritma Level Tengah-Tengah & Pengacakan 20 Soal

### 2.1 Menghitung Level Tengah-Tengah Room (`targetRank`)
Setiap pemain memiliki `max_unlocked_level` di tabel `users` dengan peringkat:
`A1 = 1, A2 = 2, B1 = 3, B2 = 4, C1 = 5, C2 = 6`.

Saat semua pemain aktif menekan **"Saya sudah baca & siap"** (game otomatis dimulai):
1. Hitung rata-rata peringkat seluruh pemain yang ada di room:
   `targetRank = Math.round(sum(playerRanks) / playerCount)`
   - Contoh 1: Player A (`A1`=1) & Player B (`B1`=3) → rata-rata `2` → **Level Target: `A2`**.
   - Contoh 2: Player A (`A2`=2), Player B (`B1`=3), Player C (`C1`=5) → rata-rata `3.33` → dibulatkan ke `3` → **Level Target: `B1`**.

### 2.2 Pemilihan 20 Soal Unik dari Bank 100 Soal (Midpoint Band)
Karena bank awal berisi **100 soal** yang tersebar merata di 6 level (`A1: 16, A2: 17, B1: 17, B2: 17, C1: 17, C2: 16`), mengambil hanya 1 level eksak tidak cukup untuk 20 soal unik. Oleh karena itu, sistem menggunakan **Midpoint Band** agar selalu ada ~50 kandidat soal yang diacak (sehingga setiap room baru selalu mendapat kombinasi berbeda):

- **Jika `targetRank` di antara `A2` s.d. `C1` (rank 2–5):**
  - Ambil acak **12 soal** dari level `targetRank` (60% — inti level tengah)
  - Ambil acak **4 soal** dari level `targetRank - 1` (20% — pemanasan)
  - Ambil acak **4 soal** dari level `targetRank + 1` (20% — tantangan)
- **Jika `targetRank === A1` (rank 1):** Ambil acak **14 soal `A1`** + **6 soal `A2`**.
- **Jika `targetRank === C2` (rank 6):** Ambil acak **14 soal `C2`** + **6 soal `C1`**.
- Acak urutan akhir ke-20 soal (*Fisher-Yates shuffle*), lalu simpan array `question_ids` (JSONB) ke tabel `game_rooms` agar seluruh pemain di room mengerjakan urutan soal yang identik.

## 3. Arsitektur Sinkronisasi Real-Time di Vercel Free Tier (Tanpa VPS)

Karena Vercel Serverless Functions tidak mendukung *persistent WebSocket server*, sinkronisasi multiplayer menggunakan **Server-Authoritative Smart Polling**:

1. **Polling Interval:** Client memanggil `GET /api/games/rooms/[code]/state` setiap **0.8 detik** (`MINIGAME_RULES.pollMs`) selama di Lobby atau saat pertandingan berlangsung.
2. **Server-Authoritative Timer:** Server menyimpan `question_started_at` di tabel `game_rooms`. Client menghitung sisa waktu (`12 - elapsedSeconds`) berdasarkan waktu server agar semua perangkat tetap sinkron.
3. **Auto-Advance Soal:** Saat endpoint `/state` atau `/answer` dipanggil, server mengecek:
   - Apakah **semua pemain aktif** di room sudah menjawab soal `current_question_index`, **ATAU** waktu `12 detik` sudah habis?
   - Jika ya dan `phase === 'question'`, server memindahkan `phase` menjadi `'reveal'` selama **3 detik** (`phase_ends_at = now + 3s`) untuk menampilkan jawaban benar (tanpa membocorkan total skor pemain).
   - Setelah 3 detik berlalu, server otomatis menaikkan `current_question_index + 1` dan mengubah `phase = 'question'` (atau mengubah `status = 'finished'` jika soal ke-20 selesai).
4. **Anti-Race Condition untuk Bonus `+1` (Atomic First-Submission Guard):**
   - Gunakan **PostgreSQL Partial Unique Index** pada tabel `game_answers`:
     `CREATE UNIQUE INDEX idx_one_first_submission ON game_answers (room_id, question_index) WHERE is_first_submission = TRUE;`
   - Saat player mengirim jawaban (`POST /api/games/rooms/[code]/answer`), server mencoba `INSERT` dengan `is_first_submission = TRUE` jika belum ada jawaban pada `(room_id, question_index)`. Jika terjadi konflik *unique index* (karena ada player lain klik di milidetik yang sama), otomatis *fallback* `INSERT` dengan `is_first_submission = FALSE`.
   - **Perhitungan Poin Server:**
     - `is_correct === false` → `points_awarded = 0` (meskipun `is_first_submission === true`, bonus `+1` **hangus**).
     - `is_correct === true && is_first_submission === true` → `points_awarded = 11` (`10 + 1` bonus tercepat).
     - `is_correct === true && is_first_submission === false` → `points_awarded = 10`.

## 4. Siklus Hidup Room (Room Lifecycle)

1. **Create Room (`POST /api/games/rooms`):**
   - Menghasilkan `room_code` 6 karakter huruf besar & angka tanpa karakter ambigu (`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`, contoh: `K7M9P2`).
   - Memasukkan pembuat room sebagai `host` dan otomatis menambahkannya ke `game_players`.
   - Status room: `'waiting'`.
2. **Join Room (`POST /api/games/rooms/[code]/join`):**
   - Validasi: room ada, `status === 'waiting'`, jumlah pemain `< 4`, dan user belum berada di room.
   - Jika tidak memenuhi syarat, kembalikan pesan error jelas (*"Room tidak ditemukan"*, *"Room sudah penuh (4/4)"*, *"Game sudah dimulai"*, atau *"Room telah ditutup"*).
3. **Player Ready (`POST /api/games/rooms/[code]/ready`):**
   - Body `{ "ready": true | false }`; dapat dipanggil semua pemain aktif selama `status === 'waiting'` (toggle siap / batalkan siap).
   - Menyimpan `ready_at` pada `game_players`. Jika semua pemain aktif (`>= 2`) sudah siap, server langsung memulai game secara atomik (row lock `game_rooms`): menghitung `target_level`, mengacak 20 `question_ids`, mengatur `status = 'playing'`, `current_question_index = 0`, `phase = 'question'`, dan `question_started_at = NOW()`.
   - Jika pemain keluar saat lobby dan sisa pemain semuanya siap (`>= 2`), game juga otomatis dimulai.
4. **Host Menutup Room (`POST /api/games/rooms/[code]/close`):**
   - Hanya boleh dipanggil oleh `host_user_id`.
   - Mengubah `status = 'closed'` dan `closed_reason = 'host_closed'`.
   - Pada siklus polling berikutnya (maks ±0.8 detik, satu interval `MINIGAME_RULES.pollMs`), semua pemain lain langsung menerima status `'closed'`, melihat toast notifikasi *"Host telah menutup room"*, dan diarahkan kembali ke `/games`.
5. **Player Non-Host Keluar (`POST /api/games/rooms/[code]/leave`):**
   - Jika masih di lobby (`'waiting'`): hapus baris dari `game_players` agar slot terbuka kembali.
   - Jika sedang bermain (`'playing'`): tandai `left_at = NOW()` (tidak lagi dihitung dalam syarat *all-answered*). Jika pemain aktif tersisa `< 2`, game otomatis diselesaikan (`status = 'finished'`).
6. **Cleanup Room Kedaluwarsa:** Room `'waiting'` yang tidak dimulai lebih dari 2 jam otomatis dianggap kedaluwarsa saat dicari.

## 5. Skema Database Tambahan (Neon PostgreSQL + Drizzle ORM)

Tambahkan 3 tabel berikut ke `src/db/schema.ts`:

```sql
-- 1. Tabel Room Mini Game
CREATE TABLE game_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code VARCHAR(8) UNIQUE NOT NULL,
  host_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(16) NOT NULL DEFAULT 'waiting'
    CHECK (status IN ('waiting', 'playing', 'finished', 'closed')),
  target_level VARCHAR(4),                     -- 'A1'..'C2' (dihitung saat Start)
  question_ids JSONB NOT NULL DEFAULT '[]',    -- Array 20 ID soal acak
  current_question_index INT NOT NULL DEFAULT 0,
  phase VARCHAR(16) NOT NULL DEFAULT 'question'
    CHECK (phase IN ('question', 'reveal')),
  question_started_at TIMESTAMPTZ,
  phase_ends_at TIMESTAMPTZ,
  closed_reason VARCHAR(32),
  finished_at TIMESTAMPTZ,                     -- guard XP (idempotensi hadiah)
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Pemain dalam Room (Maks 4 per Room)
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
  ready_at TIMESTAMPTZ,                         -- NULL = belum siap; game mulai otomatis saat semua terisi
  xp_awarded_at TIMESTAMPTZ,                    -- guard XP (idempotensi hadiah)
  UNIQUE(room_id, user_id)
);

-- 3. Tabel Jawaban per Soal (Dengan Atomic First-Submission Guard)
CREATE TABLE game_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES game_rooms(id) ON DELETE CASCADE,
  question_index INT NOT NULL,
  question_id VARCHAR(32) NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  selected_option VARCHAR(1) NOT NULL CHECK (selected_option IN ('A', 'B', 'C', 'D')),
  is_correct BOOLEAN NOT NULL,
  is_first_submission BOOLEAN NOT NULL DEFAULT FALSE,
  points_awarded INT NOT NULL DEFAULT 0,       -- 0, 10, atau 11
  answered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(room_id, question_index, user_id)
);

-- Index parsial wajib untuk menjamin maksimal 1 first_submission per soal per room
CREATE UNIQUE INDEX idx_one_first_submission
  ON game_answers (room_id, question_index)
  WHERE is_first_submission = TRUE;
```

## 6. Spesifikasi API Endpoints

Semua endpoint wajib memverifikasi sesi login aktif (`is_active === true` dan `placement_completed === true`).

| Method & Endpoint | Fungsi |
| :--- | :--- |
| `POST /api/games/rooms` | Membuat room baru, mengembalikan `roomCode` dan detail room. |
| `POST /api/games/rooms/[code]/join` | Bergabung ke room yang sedang `'waiting'` dan belum penuh (< 4 pemain). |
| `GET /api/games/rooms/[code]/state` | Mengambil state real-time room (daftar pemain & status sudah menjawab, fase, sisa timer, `room.rules` berisi `questionMs`/`revealMs`/`pollMs`, soal aktif **tanpa `correctOption`** selama `phase === 'question'`). **Selama `status === 'playing'`, field `score`, `correctCount`, dan `firstBonusCount` WAJIB disembunyikan (`null`/dihilangkan)**; seluruh skor & urutan leaderboard baru dikirim saat `status === 'finished'`. Path `/state` memakai **lock-free fast path** (tanpa row lock) dan hanya membuka transaksi ber-row-lock saat auto-advance/transisi benar-benar diperlukan, sehingga polling 800 ms tidak memblokir write answer/ready. |
| `POST /api/games/rooms/[code]/ready` | Semua pemain aktif: menandai siap/batal siap (`{ ready: boolean }`). Saat semua pemain aktif siap (`>= 2`), game otomatis dimulai secara atomik. **Idempoten** bila room sudah `'playing'` (tidak error). |
| `POST /api/games/rooms/[code]/answer` | Mengirim jawaban dengan body `{ option: "A"\|"B"\|"C"\|"D", questionIndex: number }`. Hanya sekali per soal: jawaban berikutnya ditolak `409 ANSWER_LOCKED`; `questionIndex` yang tidak cocok dengan soal aktif ditolak `409 QUESTION_CHANGED`. Menghitung poin secara atomik (`0`, `10`, atau `11`), dan update total skor `game_players`. |
| `POST /api/games/rooms/[code]/close` | Khusus Host: menutup room (`status = 'closed'`) sehingga semua pemain otomatis keluar. |
| `POST /api/games/rooms/[code]/leave` | Khusus Non-Host: keluar dari room. |

*Catatan Keamanan Anti-Cheat & Blind Score:* Endpoint `/state` **TIDAK BOLEH** mengirim `correctOption`/`explanation` selama `phase === 'question'`, dan **TIDAK BOLEH** mengirim `score`/`correctCount`/`firstBonusCount` selama `status === 'playing'`. Seluruh rincian skor & ranking baru dikirim server ketika `status === 'finished'`.

*Kontrak Error 409 Ter-kode:* seluruh konflik game memakai HTTP `409` dengan `code` yang stabil: `ROOM_CLOSED`, `ROOM_FULL`, `GAME_ALREADY_STARTED`, `GAME_FINISHED`, `ROOM_NOT_WAITING`, `GAME_NOT_PLAYING`, `QUESTION_CLOSED`, `QUESTION_CHANGED`, `ANSWER_LOCKED`, `TIME_UP`. Client menangani kode race yang benign (mis. `QUESTION_CHANGED`/`QUESTION_CLOSED`/`ANSWER_LOCKED`/`TIME_UP`) dengan resync diam-diam, bukan banner error merah. Client juga: mengabaikan response `/state` yang datang tidak berurutan (dikoalesi per sequence), mengunci opsi terpilih secara lokal per soal, memakai in-flight guard sinkron untuk answer/ready, dan menonaktifkan opsi saat timer lokal mencapai nol.

## 7. Desain UI/UX ("Editorial Bento Quest" — Mobile & Desktop Friendly)

Tambahkan menu **Arena** (ikon `Swords` / `Gamepad2`) di Top Navbar (Desktop) dan Floating Pill Bottom Bar (Mobile).

1. **Halaman Hub (`/games`):**
   - 2 kartu Bento berdampingan (stack vertikal di mobile):
     - **Buat Room Baru (Electric Indigo):** 1 klik langsung membuat room dan masuk Lobby.
     - **Gabung Room (Warm Coral):** Input kode 6 karakter huruf besar otomatis + tombol **"Gabung"**.
   - Riwayat 5 pertandingan terakhir user (peringkat, skor, level room).
2. **Halaman Lobby (`/games/[code]` saat `waiting`):**
   - Kotak besar menampilkan **Room Code** + tombol **Copy Kode**.
   - Grid 2×2 **Slot Pemain (1/4 s.d. 4/4)**: menampilkan nama, badge level CEFR masing-masing pemain, badge mahkota untuk Host, dan status **Siap / Belum siap**.
   - Preview otomatis **"Estimasi Level Soal Room: B1"** yang langsung berubah secara dinamis setiap ada pemain baru bergabung!
   - Kartu **Aturan Main** (highlight): jawaban terkunci setelah dipilih, 12 detik per soal, bonus +1 tercepat, dan game mulai otomatis saat semua pemain siap.
   - Tombol **"Saya sudah baca & siap"** (berubah menjadi **"Batalkan siap"**) + progres `n/m pemain siap`; tidak ada tombol "Mulai Game" milik Host. Host tetap memiliki tombol **"Tutup Room"**, non-Host memiliki **"Keluar Room"**.
3. **Halaman Arena Pertandingan (`/games/[code]` saat `playing`):**
   - **Top Bar:** Nomor soal (`Soal 4/20`), badge level soal (`B1`), dan **Countdown Bar 12 detik** (Indigo → Coral → Rose).
   - **Player Status Strip (Tanpa Skor):** Baris kompak 2–4 chip pemain yang **hanya** menampilkan nama/avatar dan indikator status (centang ✓ = sudah menjawab, titik berdenyut = sedang memilih) — **angka skor sengaja disembunyikan** sampai game berakhir.
   - **Kartu Soal & 4 Opsi (`A/B/C/D`):** Gaya kartu bersih Editorial Bento; setelah user klik opsi, opsi terpilih bertanda kunci dan semua opsi `disabled` menunggu pemain lain atau waktu habis.
   - **Reveal Banner (3 detik):** Menyorot jawaban benar (Teal Mint) dan status jawaban user sendiri (Benar/Salah) tanpa menampilkan total skor klasemen.
4. **Halaman Final Leaderboard (`/games/[code]` saat `finished`):**
   - **Pengungkapan Skor & Leaderboard Akhir:** Seluruh pemain diurutkan dari skor tertinggi ke terendah (`score DESC`, tie-breaker `first_bonus_count DESC`).
   - **Mahkota Juara (👑):** Pemain dengan skor tertinggi di peringkat #1 tampil dengan **ikon Mahkota (👑 `Crown` Warm Coral/Gold)** yang menonjol di avatar & kartu leaderboard-nya (jika skor tertinggi seri, pemain yang seri sama-sama mendapat mahkota).
   - Setiap baris leaderboard menampilkan: Peringkat, Nama, **Total Skor**, Jumlah Benar (`/20`), dan Jumlah Bonus Tercepat (`+1`).
   - Pemberian **+25 XP** (untuk peserta) dan **+40 XP** (untuk peraih Mahkota / Juara 1) ke tabel `users` & `daily_activity`.
   - Tombol **"Rekap & Pembahasan 20 Soal"** (collapsible): ringkasan Benar/Salah/Kosong, filter **Semua / Salah / Kosong**, dan tiap soal menampilkan **jawaban pemain sendiri** (atau "Kamu tidak menjawab"), **jawaban benar**, serta **penjelasan ("Kenapa?")**. Ditutup dengan tombol **"Kembali ke Hub Arena"**.

## 8. Roadmap Implementasi untuk AI Coding Agent

1. **Step 1 — Data & Database:** Salin bank 100 soal dari `09_MINIGAME_QUIZ_BANK_100.md` ke `src/data/minigames/quiz-bank-100.json`, tambahkan 3 tabel (`game_rooms`, `game_players`, `game_answers` + partial unique index) ke `src/db/schema.ts`, dan jalankan `npx drizzle-kit push`.
2. **Step 2 — Game Engine & API:** Bangun helper `src/lib/minigame-engine.ts` (hitung level tengah, acak 20 soal, auto-advance state) dan seluruh endpoint `/api/games/rooms/*` dengan proteksi anti-cheat & atomic first-submission bonus.
3. **Step 3 — UI Hub, Lobby, Arena & Podium:** Bangun `/games` dan `/games/[code]` mengikuti gaya **Editorial Bento Quest**, tambahkan link menu **Arena** di Navbar/Bottom Bar, lalu uji skenario 2–4 tab browser secara bersamaan (create, join, start guard < 2 player, first-answer benar vs salah, dan host close room).

## 9. Catatan Implementasi (14 Des 2026)
- Endpoint jawaban menerima body `{ "option": "A" | "B" | "C" | "D", "questionIndex": number }` (`questionIndex` wajib sejak hardening `739c828`).
- Dua kolom tambahan dipakai untuk idempotensi hadiah: `game_rooms.finished_at` dan `game_players.xp_awarded_at`.
- Migrasi dibuat dengan `npm run db:generate` → `drizzle/0004_amused_bloodstrike.sql`, lalu diterapkan dengan `npm run db:migrate` (bukan `drizzle-kit push`).
- Verifikasi implementasi: `npm run minigame:validate`, `npm run test:smoke` (termasuk skenario bonus jawaban pertama & mahkota), dan `npm run test:games:browser` (2 pemain + screenshot lobby/arena/podium).

## 10. Catatan Implementasi (15 Des 2026)
- Timer soal dipersingkat menjadi **12 detik** (`MINIGAME_RULES.questionMs`) dan poll interval menjadi **800 ms** (`MINIGAME_RULES.pollMs`); client membaca nilai dari `room.rules` pada response `/state`.
- Jawaban **terkunci** setelah submit pertama (`409`); tidak ada revisi jawaban.
- Lobby memakai mekanisme **ready** (`game_players.ready_at`, `POST /api/games/rooms/[code]/ready`); endpoint `/start` dihapus. Semua pemain aktif siap (`>= 2`) → game mulai otomatis (row lock + transaksi).
- Rekap akhir memuat jawaban pemain sendiri per soal (`yourSelectedOption`, `yourCorrect`, `yourPoints`), ringkasan benar/salah/kosong, dan filter.
- Migrasi: `drizzle/0005_acoustic_blob.sql` (`game_players.ready_at`).
- **Skema aktual juga memuat** `game_rooms.finished_at` dan `game_players.xp_awarded_at` (guard idempotensi hadiah XP) — sudah tercantum di snippet §5.

## 11. Catatan Implementasi (15 Des 2026 — Hardening Sinkronisasi)
- `/state` memakai **lock-free fast path** dan hanya membuka transaksi ber-row-lock saat transisi fase/soal diperlukan; polling 800 ms tidak lagi memblokir write `answer`/`ready`.
- Client mengabaikan response `/state` yang datang tidak berurutan (dikoalesi per sequence), menjaga pilihan jawaban terkunci secara lokal per soal, memakai in-flight guard sinkron untuk `answer`/`ready`, dan menonaktifkan opsi saat timer lokal habis.
- `answer` sekarang mengirim `questionIndex`; server menolak jawaban untuk soal yang sudah lewat dengan `409 QUESTION_CHANGED`.
- Semua konflik game mengembalikan HTTP 409 dengan `code` stabil (`ROOM_CLOSED`, `ROOM_FULL`, `GAME_ALREADY_STARTED`, `GAME_FINISHED`, `ROOM_NOT_WAITING`, `GAME_NOT_PLAYING`, `QUESTION_CLOSED`, `QUESTION_CHANGED`, `ANSWER_LOCKED`, `TIME_UP`). Client menangani kode race benign dengan resync diam-diam (tanpa red banner).
- `POST /ready` idempoten saat room sudah `playing`.
- Verifikasi: `npm run minigame:validate`, `npm run test:smoke`, `npm run test:games:browser`.
