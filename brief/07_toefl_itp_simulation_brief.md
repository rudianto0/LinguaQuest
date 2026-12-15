# TOEFL ITP Simulation Engine & Content Brief

Dokumen ini adalah spesifikasi lengkap untuk membangun modul **Simulasi TOEFL ITP** (`/toefl`) yang 100% gratis tanpa API key, *auto-gradable*, mobile-friendly, dan menggunakan sistem konversi skor skala resmi **310–677** untuk melacak perkembangan user dari waktu ke waktu.

## 1. Akses Modul & Mode Simulasi

- **Aturan Akses:** Modul `/toefl` dapat diakses kapan saja oleh seluruh `user` yang sudah **menyelesaikan onboarding** (baik jalur Placement Test maupun langsung mulai A1; `placement_completed === true`) sebagai tolok ukur (*benchmark*) progres independen — tidak mengubah `max_unlocked_level` CEFR, namun menampilkan rekomendasi level belajar yang relevan di dashboard.
- Karena aplikasi juga diakses lewat HP (mobile web), modul `/toefl` menyediakan **3 mode**:

| Mode | Total Soal | Durasi | Komposisi | Kegunaan |
| :--- | :--- | :--- | :--- | :--- |
| **Mini Diagnostic Test** | 35 Soal | 30 Menit | S1: 12 soal (9 mnt), S2: 11 soal (8 mnt), S3: 12 soal (13 mnt) | Cek progres cepat di HP/sela kesibukan; skor diproyeksikan ke skala 310–677. |
| **Full TOEFL ITP Simulation** | 140 Soal | 115 Menit | S1: 50 soal (35 mnt), S2: 40 soal (25 mnt), S3: 50 soal (55 mnt) | Simulasi kondisi ujian sebenarnya (ketat, tidak bisa mundur antar-seksi). |
| **Section Practice Mode** | Per Seksi | Bebas / Timer Opsional | Pilih khusus Listening, Structure, atau Reading | Latihan terfokus pada seksi yang skornya paling lemah; audio boleh diputar ulang. |

Implementasi aktual:
- **Mini Diagnostic:** Listening **8 Part A + 4 Part B**, Structure **6 Part A + 5 Part B**, Reading **2 passage × 6 soal = 12**.
- **Full Simulation:** Listening **30 Part A + 8 Part B + 12 Part C**, Structure **15 Part A + 25 Part B**, Reading **5 passage × 10 soal**.
- **Section Practice:** timer **menghitung naik** (elapsed) tanpa batas; audio boleh diputar ulang.
- Mini & Full memakai aturan **satu kali putar** per grup audio; transcript hanya terbuka di halaman review.

## 2. Spesifikasi 3 Seksi Resmi TOEFL ITP

### Section 1: Listening Comprehension (50 Soal — 35 Menit)
- **Part A — Short Dialogues (Soal 1–30):** Percakapan singkat 2 orang (2–3 baris) + 1 pertanyaan oleh Narrator.
- **Part B — Longer Conversations (Soal 31–38):** 2 percakapan panjang (8–12 baris) di lingkungan kampus, masing-masing 4 pertanyaan.
- **Part C — Talks / Mini-Lectures (Soal 39–50):** 3 monolog kuliah/pengumuman kampus (~150–200 kata), masing-masing 4 pertanyaan.
- **Implementasi Multi-Voice (Tanpa API Key):**
  - **Sumber utama: MP3 natural pre-generated (Piper)** di `public/audio/` + `manifest.json`, dipilih per baris dialog berdasarkan role `female` / `male` / `narrator` lewat hash deterministik `speechAudioKey(text, role)` (`src/lib/speech/audio.ts`). Generator offline: `scripts/generate-audio.ts` + `scripts/piper_worker.py` dengan voice `en_US-amy-medium` (female/narrator) dan `en_US-ryan-medium` (male). Detail di brief 00 §5.
  - **Fallback: Web Speech API** — `src/lib/speech/voices.ts` memilih voice asli bergender sesuai role berdasarkan nama voice; pitch shift ringan hanya dipakai bila device tidak memiliki voice gender tersebut (`0.88` male / `1.12` female; selain itu `1.0`). Bila user memilih voice browser sendiri di Profil, audio statis diabaikan dan Web Speech dipakai untuk semua teks. File yang gagal diputar otomatis jatuh ke sintesis (termasuk sisa dialog pada `speakSequence`).
  - Tampilkan indikator gelombang suara + label pembicara aktif (`Man`, `Woman`, `Narrator`), **tanpa transkrip saat ujian berlangsung** (transkrip baru terbuka di halaman *Post-Exam Review*).
  - **Aturan Pemutaran:** Mode *Full Simulation* dan *Mini Diagnostic* hanya mengizinkan **1 kali putar** per grup audio; mode *Section Practice* boleh diputar ulang.
  - **Gap:** field `pauseAfterMs` sudah diisi pemanggil (`ToeflTestRunner`: 250 ms; `ExerciseRenderer`: 600 ms untuk Narrator) tetapi belum diproses `useSpeechEngine.ts` — jeda antar-segmen belum berlaku (target, bukan perilaku saat ini).

### Section 2: Structure & Written Expression (40 Soal — 25 Menit)
- **Part A — Structure / Sentence Completion (Soal 1–15):** Kalimat rumpang (`___`), pilih 1 dari 4 opsi (A/B/C/D).
- **Part B — Written Expression / Error Identification (Soal 16–40):** Kalimat lengkap dengan **4 segmen bergaris bawah** berlabel `(A)`, `(B)`, `(C)`, `(D)`. User memilih satu segmen yang salah.
- **UI Khusus Part B:** Segmen bergaris bawah di dalam kalimat **bisa diklik langsung**, selain 4 tombol pilihan A/B/C/D di bawahnya agar nyaman di layar HP.

### Section 3: Reading Comprehension (50 Soal — 55 Menit)
- **Komposisi:** 5 bacaan akademik (280–400 kata, bernomor baris tiap 5 baris) × 10 pertanyaan per bacaan (*Main Idea*, *Stated Detail*, *Unstated Detail*, *Pronoun Reference*, *Vocabulary in Context*, *Inference*, *Author's Tone*).
- **UI Responsif:** Desktop memakai *split-pane* 50/50; Mobile memakai tombol melayang **"Lihat Teks Bacaan"** yang membuka *bottom sheet / drawer* teks tanpa menghilangkan posisi soal.

**Status implementasi:** 5 passage (282–313 kata) × 10 soal sudah sesuai. **Nomor baris tiap 5 baris belum diimplementasikan** pada tipe `ToeflReadingPassage`/UI; ini masih gap dan dipertahankan sebagai target brief.

## 3. Sistem Konversi Skor Resmi TOEFL ITP (310–677)

Implementasikan di `src/lib/toefl/scoring.ts` menggunakan tabel interpolasi resmi berikut:

### Rumus Skor Total
$$\text{Total Score} = \text{round}\left(\frac{\text{Scaled}_{S1} + \text{Scaled}_{S2} + \text{Scaled}_{S3}}{3} \times 10\right)$$

Implementasi aktual:
- Nilai di antara anchor **diinterpolasi linear** (`Math.round`), bukan hanya lookup tabel.
- Skor total **di-clamp ke 310–677**.
- Untuk Mini Test, raw tiap seksi diproyeksikan ke total seksi penuh lebih dulu (`raw / total × 50/40/50`), baru dikonversi ke scaled.

*Proyeksi untuk Mini Test (35 soal):*
- `projectedS1 = Math.round((rawS1 / totalS1) * 50)`
- `projectedS2 = Math.round((rawS2 / totalS2) * 40)`
- `projectedS3 = Math.round((rawS3 / totalS3) * 50)`

### Tabel Referensi Konversi (Raw → Scaled Score)

| Persentase Benar | S1 Raw (dari 50) → Scaled | S2 Raw (dari 40) → Scaled | S3 Raw (dari 50) → Scaled |
| :--- | :--- | :--- | :--- |
| **0%** | 0 → **31** | 0 → **31** | 0 → **31** |
| **20%** | 10 → **35** | 8 → **31** | 10 → **31** |
| **40%** | 20 → **45** | 16 → **40** | 20 → **40** |
| **50%** | 25 → **48** | 20 → **44** | 25 → **44** |
| **60%** | 30 → **51** | 24 → **48** | 30 → **48** |
| **70%** | 35 → **54** | 28 → **52** | 35 → **52** |
| **80%** | 40 → **57** | 32 → **56** | 40 → **55** |
| **90%** | 45 → **62** | 36 → **61** | 45 → **60** |
| **96%** | 48 → **66** | 38 → **65** | 48 → **65** |
| **100%** | 50 → **68** | 40 → **68** | 50 → **67** |

### Pemetaan Skor ke Level CEFR & Rekomendasi Belajar

| Rentang Skor TOEFL ITP | Estimasi Level CEFR | Rekomendasi Sistem di Dashboard |
| :--- | :--- | :--- |
| **310 – 459** | A2 (Elementary) | Fokus selesaikan Level A2 & B1 + latihan Structure dasar. |
| **460 – 542** | B1 (Intermediate) | Fokus Level B2 (Reduced Clauses, Parallelism, Academic Reading). |
| **543 – 626** | B2 (Upper-Intermediate) | Fokus Level C1 (Inversion, Subjunctive, Academic Lectures). |
| **627 – 677** | C1+ (Advanced / Mastery) | Pertahankan ketajaman di Level C2 & Full Simulation rutin. |

## 4. Fitur UX Ujian & Analitik Progres

1. **Auto-Save Lokal (`localStorage`):** Jika browser HP ter-refresh saat ujian, jawaban dan sisa timer tetap tersimpan.
2. **Timer Peringatan:** Warna timer berubah menjadi Amber saat sisa 5 menit dan Merah saat sisa 1 menit; waktu habis otomatis lanjut ke seksi berikutnya / submit.
3. **Grafik Progres TOEFL (`/toefl` Dashboard):** Grafik garis riwayat skor total, breakdown 3 seksi, serta tombol **"Tinjau Pembahasan & Transkrip"** dengan opsi menambahkan soal salah ke **Mistake Bank**.
4. **XP:** Mini **+40**, Full **+100**, Section Practice **+15** (diberikan saat submit).
5. **Review:** halaman `/toefl/review/[attemptId]` menampilkan skor, transcript, explanation, dan aksi "tambahkan ke Mistake Bank"; salah satu soal TOEFL juga dapat diulang lewat alur Review biasa.

## 5. Kontrak JSON & Contoh Seed Paket TOEFL ITP (`src/data/toefl/mini-1.json`)

```json
{
  "packageId": "toefl-mini-1",
  "title": "TOEFL ITP Mini Diagnostic Test #1",
  "mode": "mini",
  "sections": {
    "listening": {
      "durationMinutes": 9,
      "items": [
        {
          "id": "t1-s1-q1",
          "part": "A",
          "dialogue": [
            { "speaker": "A", "genderHint": "male", "text": "Have you had a chance to look over the physics notes I lent you?" },
            { "speaker": "B", "genderHint": "female", "text": "I meant to, but my history paper took way longer than I expected." },
            { "speaker": "Narrator", "genderHint": "male", "text": "What does the woman mean?" }
          ],
          "options": {
            "A": "She has already returned the physics notes.",
            "B": "She has not read the physics notes yet.",
            "C": "She finished her history paper ahead of schedule.",
            "D": "She prefers physics to history."
          },
          "correctOption": "B",
          "explanation": "'I meant to, but...' mengindikasikan niat yang belum terlaksana karena terhambat tugas sejarah."
        }
      ]
    },
    "structure": {
      "durationMinutes": 8,
      "items": [
        {
          "id": "t1-s2-q1",
          "part": "A",
          "prompt": "___ of the Earth's surface is covered by water.",
          "options": {
            "A": "Approximately seventy percent",
            "B": "There is approximately seventy percent",
            "C": "It is approximately seventy percent",
            "D": "That approximately seventy percent"
          },
          "correctOption": "A",
          "explanation": "Kalimat sudah memiliki kata kerja utama ('is covered'). Kita hanya membutuhkan frasa subjek (noun phrase), bukan klausa tambahan."
        },
        {
          "id": "t1-s2-q8",
          "part": "B",
          "sentenceSegments": [
            { "text": "The museum's latest exhibition " },
            { "label": "A", "text": "features", "underlined": true },
            { "text": " rare manuscripts " },
            { "label": "B", "text": "that was", "underlined": true },
            { "text": " carefully " },
            { "label": "C", "text": "preserved", "underlined": true },
            { "text": " for " },
            { "label": "D", "text": "centuries", "underlined": true },
            { "text": "." }
          ],
          "correctOption": "B",
          "correction": "that were",
          "explanation": "Antecedent dari 'that' adalah 'rare manuscripts' (jamak/plural), sehingga kata kerjanya harus 'were', bukan 'was'."
        }
      ]
    },
    "reading": {
      "durationMinutes": 13,
      "passages": [
        {
          "id": "t1-s3-p1",
          "title": "Urban Heat Islands",
          "text": "Metropolitan areas are frequently several degrees warmer than their surrounding rural landscapes, a phenomenon known as the urban heat island effect. This temperature disparity arises primarily because dark surfaces such as asphalt roads and concrete rooftops absorb solar radiation throughout the day and release it slowly after sunset. In contrast, rural regions contain abundant vegetation and soil moisture, which cool the air through evapotranspiration. Urban planners increasingly mitigate this effect by installing reflective 'cool roofs' and expanding shaded green corridors.",
          "questions": [
            {
              "id": "t1-s3-q1",
              "questionType": "vocabulary",
              "prompt": "The word 'disparity' in the second sentence is closest in meaning to:",
              "options": {
                "A": "similarity",
                "B": "difference",
                "C": "forecast",
                "D": "benefit"
              },
              "correctOption": "B",
              "explanation": "'Disparity' berarti perbedaan atau kesenjangan yang mencolok (difference) antara suhu kota dan pedesaan."
            },
            {
              "id": "t1-s3-q2",
              "questionType": "detail",
              "prompt": "According to the passage, why do rural areas stay cooler than cities?",
              "options": {
                "A": "They receive less direct sunlight during the day.",
                "B": "They rely on reflective rooftops.",
                "C": "Vegetation and soil moisture cool the surrounding air.",
                "D": "Wind speeds are always lower in rural landscapes."
              },
              "correctOption": "C",
              "explanation": "Teks menyatakan: 'rural regions contain abundant vegetation and soil moisture, which cool the air through evapotranspiration.'"
            }
          ]
        }
      ]
    }
  }
}
```