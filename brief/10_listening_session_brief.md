# Feature Brief — Listening Session (Stories & Conversations)

Dokumen ini adalah spesifikasi lengkap untuk menambahkan fitur **Listening Session** (`/listening`) ke dalam aplikasi **LinguaQuest** menggunakan **Web Speech API (100% tanpa API key)**, mengikuti identitas visual **Editorial Bento Quest**, dan terhubung langsung ke **level yang sedang aktif pada dropdown Level Switcher**.

## 1. Konsep & Aturan Utama

| Parameter | Spesifikasi |
| :--- | :--- |
| **Jenis Konten** | **Cerita (*Story / Narrative*)** dan **Percakapan (*Conversation / Dialogue*)**. |
| **Sumber Level Aktif** | **Membaca level yang sedang dipilih di dropdown Level Switcher (`activeLevel` / `current_level`)**, bukan mengunci pada `max_unlocked_level`. Jika user berada di B2 lalu mengganti dropdown ke A1, daftar sesi Listening langsung menampilkan materi A1 secara real-time. |
| **Integrasi Level Guard** | Karena dropdown Level Switcher sudah dibatasi oleh `level-guard.ts` (`targetLevel <= max_unlocked_level`), user tetap bebas mundur mendengarkan cerita/percakapan di level bawah untuk melatih telinga, dan tidak bisa memilih level di atas batas yang terbuka. |
| **Jumlah Konten Awal** | **24 sesi lengkap** (**4 sesi per level**: 2 Cerita + 2 Percakapan untuk setiap level **A1, A2, B1, B2, C1, C2**) tersedia siap pakai di `11_LISTENING_CONTENT_BANK_A1_C2.md`. |
| **Kecepatan & Kompleksitas** | Kecepatan audio (TTS rate), panjang kalimat, dan kompleksitas kosakata **naik bertahap sesuai level CEFR**. |
| **Evaluasi & Gamifikasi** | Setiap sesi ditutup dengan **3 pertanyaan pemahaman (*Comprehension Check*)**. Menyelesaikan sesi memberikan **+15 XP** (pertama kali selesai) dan tercatat di `listening_progress` serta `daily_activity`. |

## 2. Matriks Kalibrasi Audio & Bahasa per Level (A1–C2)

Engine audio (`useListeningPlayer.ts`) wajib mengatur **kecepatan bicara default (`defaultRate`)** secara otomatis berdasarkan level sesi yang diputar (user tetap dapat menyesuaikannya lewat kontrol kecepatan `0.65x`, `0.85x`, `1.0x`, `1.15x`):

| Level | Default TTS Rate | Aksen Default | Gaya Kalimat & Kosakata | Panjang Teks | Karakteristik Sesi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **A1** | **`0.78x`** (Pelan & Jelas) | `en-US` | Kalimat sangat pendek (5–8 kata), kosakata harian dasar, jeda antar-kalimat `700ms`. | 45–75 kata | Rutinitas pagi, membeli kopi, memperkenalkan teman, hari Minggu di taman. |
| **A2** | **`0.86x`** (Pelan–Sedang) | `en-US` | Kalimat praktis harian, *Simple Past* & *Future*, jeda antar-kalimat `550ms`. | 75–110 kata | Liburan singkat, memesan hotel, mencari barang hilang, rencana akhir pekan. |
| **B1** | **`0.95x`** (Sedang–Natural) | `en-US` / `en-GB` | Kalimat majemuk, *phrasal verbs* umum, jeda `450ms`. | 110–150 kata | Cerita wawancara kerja, menunda rapat, perjalanan kereta, diskusi hobi & teknologi. |
| **B2** | **`1.00x`** (Natural) | `en-US` / `en-GB` | Bahasa profesional/akademik, *idioms*, makna tersirat (*inference*), jeda `350ms`. | 140–190 kata | Studi kasus startup, misteri sejarah singkat, negosiasi tenggat, diskusi energi hijau. |
| **C1** | **`1.05x`** (Natural–Cepat) | `en-US` / `en-GB` | Struktur formal, *hedging*, kuliah mini akademik & debat analitis, jeda `300ms`. | 170–220 kata | Kuliah psikologi kognitif, debat etika AI, krisis rantai pasok, esai arsitektur kota. |
| **C2** | **`1.10x`** (Cepat Lintas Aksen) | Campuran `en-US` & `en-GB` | Ironi halus, subteks diplomatis, metafora & nuansa register, jeda `250ms`. | 190–250 kata | Kritik sastra/seni, dialog diplomatis penuh subteks, paradoks inovasi, refleksi filosofis. |

## 3. Spesifikasi Interactive Audio Player (100% Web Speech API)

Bangun hook `src/hooks/useListeningPlayer.ts` yang memutar sesi **baris demi baris (*line-by-line queue*)**:

1. **Multi-Voice Synthesis:**
   - **Mode `story`:** Dibacakan oleh 1 suara `Narrator` yang tenang dan jelas (sesuai aksen & `defaultRate` level).
   - **Mode `conversation`:** Memilih 2 profil suara berbeda berdasarkan `genderHint` (`female` pitch `1.08`, `male` pitch `0.92`) dan nama pembicara (`Maya`, `Leo`, dll.) agar dialog terasa hidup.
   - **Future-Proof:** Jika properti opsional `audioUrl` diisi di masa depan, player memutar file audio tersebut; jika `null`, otomatis memakai Web Speech API.
2. **Kontrol Pemutaran Lengkap:**
   - Tombol **Play / Pause / Restart**.
   - **Click-to-Play per Kalimat:** Saat transkrip dibuka, user bisa mengklik **baris kalimat mana saja** untuk mengulang pengucapan kalimat tersebut secara spesifik!
   - **Active Line Highlighting:** Baris yang sedang dibacakan otomatis disorot (*highlight* tint Indigo `#EEF2FF`) dan ikut *auto-scroll* dengan halus.
3. **Mode Transkrip Adaptif (Melatih Telinga Sungguhan):**
   - **Default saat mulai:** Transkrip **tersembunyi** (*Listen First Mode* — hanya tampil visualisasi gelombang audio, judul sesi, dan progress baris `Kalimat 3/8`).
   - Tersedia 2 toggle bersih di bawah player:
     - **Toggle "Tampilkan Teks Inggris"** (membuka skrip baris demi baris).
     - **Toggle "Tampilkan Terjemahan Indo"** (aktif saat teks Inggris dibuka, menampilkan arti bahasa Indonesia di bawah tiap kalimat).

## 4. Kontrak Data TypeScript (`src/types/listening.ts`)

```typescript
export type ListeningFormat = 'story' | 'conversation';

export interface ListeningLine {
  id: string;
  speaker: string;                  // 'Narrator' | 'Maya' | 'Leo' | dll.
  genderHint: 'female' | 'male';
  accentHint?: 'en-US' | 'en-GB';   // Opsional, dipakai di C1/C2 lintas aksen
  text: string;
  translationId: string;
}

export interface ListeningVocabHighlight {
  word: string;
  ipa: string;
  indoGuide: string;
  meaningId: string;
}

export interface ListeningQuestion {
  id: string;
  prompt: string;
  options: { A: string; B: string; C: string; D: string };
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface ListeningSession {
  id: string;                       // Contoh: 'ls-a1-01'
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  format: ListeningFormat;          // 'story' | 'conversation'
  title: string;
  subtitle: string;
  topicTag: string;                 // 'Daily Life', 'Travel', 'Workplace', dll.
  defaultRate: number;              // 0.78 (A1) s.d. 1.10 (C2)
  estimatedMinutes: number;
  audioUrl?: string | null;
  lines: ListeningLine[];
  keyVocab: ListeningVocabHighlight[];
  questions: ListeningQuestion[];   // 3 pertanyaan pemahaman
}
```

## 5. Skema Database & API Endpoints

Tambahkan tabel `listening_progress` ke `src/db/schema.ts`:

```sql
CREATE TABLE listening_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id VARCHAR(32) NOT NULL,  -- Contoh: 'ls-a1-01'
  level_code VARCHAR(4) NOT NULL,   -- 'A1'..'C2'
  score_percent INT NOT NULL,       -- 0..100
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  attempts INT NOT NULL DEFAULT 1,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, session_id)
);
```

| Method & Endpoint | Fungsi |
| :--- | :--- |
| `GET /api/listening/progress?level=A1` | Mengambil daftar `session_id` yang sudah diselesaikan user pada level yang sedang dipilih di dropdown. |
| `POST /api/listening/complete` | Menyimpan skor kuis pemahaman sesi listening, menambah `+15 XP` (untuk penyelesaian pertama) ke `users` & `daily_activity`, dan memperbarui streak harian. |

## 6. Desain UI/UX ("Editorial Bento Quest" — Mobile & Desktop Friendly)

1. **Navigasi & Sinkronisasi Dropdown Level:**
   - Tambahkan tab **Listening** (ikon `Headphones`) pada Top Sticky Glass Navbar (Desktop) dan Floating Pill Bottom Bar (Mobile).
   - **Penting:** Halaman `/listening` membaca state **Level Dropdown (`activeLevel`)** yang sama dengan halaman `/learn`. Tampilkan indikator jelas di header: *"Menampilkan Listening Level: **[A1]**"* + dropdown selector langsung di bagian atas agar user mudah berpindah antar level yang sudah terbuka.
2. **Halaman Daftar Sesi (`/listening`):**
   - **Filter Pill:** `Semua` | `Cerita (Story)` | `Percakapan (Conversation)`.
   - **Grid Kartu Bento (2 kolom di Desktop, 1 kolom di Mobile):**
     - Setiap kartu menampilkan badge tipe (**Story** = Electric Indigo, **Conversation** = Warm Coral), badge level & kecepatan default (`A1 · 0.78x`), judul, estimasi durasi, dan tanda centang Teal (`✓ Selesai`) jika sudah ditamatkan.
3. **Halaman Pemutar & Kuis (`/listening/[sessionId]`):**
   - **Top Audio Studio Card:** Animasi *equalizer bars*, tombol Play/Pause/Restart besar ramah sentuhan jempol, pill pemilih kecepatan (`0.65x`, `Default`, `1.0x`, `1.15x`), serta tombol toggle **Teks Inggris** & **Terjemahan Indo**.
   - **Transcript Panel (Collapsible):** Daftar baris kalimat/dialog dengan nama pembicara; setiap baris bisa diklik untuk diputar ulang satu kalimat saja.
   - **Key Vocabulary Strip:** 3 kartu kosakata kunci horizontal (*scrollable* di mobile) lengkap dengan IPA, cara baca Indo, arti, dan tombol speaker mini.
   - **Comprehension Check (3 Soal):** Muncul di bawah player (atau lewat tombol **"Lanjut ke Kuis Pemahaman"**) dengan feedback langsung & layar perayaan selesai (+15 XP).

## 7. Roadmap Implementasi untuk AI Coding Agent

1. **Step 1 — Data & DB:** Salin 24 sesi lengkap dari `11_LISTENING_CONTENT_BANK_A1_C2.md` ke `src/data/listening/sessions.json`, tambahkan tabel `listening_progress` ke `src/db/schema.ts`, dan jalankan `npx drizzle-kit push`.
2. **Step 2 — Player Hook & API:** Bangun `src/hooks/useListeningPlayer.ts` (antrean baris TTS multi-suara + jeda per level + click-to-replay per baris) dan endpoint `/api/listening/progress` + `/api/listening/complete`.
3. **Step 3 — UI & Sinkronisasi Dropdown:** Bangun halaman `/listening` dan `/listening/[sessionId]` yang reaktif terhadap perubahan level pada dropdown global, tambahkan menu **Listening** di Navbar/Bottom Bar, lalu uji pergantian dropdown (misal B1 → A1) untuk memastikan daftar cerita & kecepatan audio berubah otomatis.
