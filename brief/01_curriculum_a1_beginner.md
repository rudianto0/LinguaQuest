# Curriculum Content Brief — Level A1 (Beginner / Pemula)

Dokumen ini adalah panduan penyusunan materi dan pembuatan file `src/data/curriculum/a1.json` untuk **Level A1 (CEFR Beginner)**. Fokus utama level ini adalah membangun fondasi dari nol: pengenalan kata dasar, cara baca/pelafalan per kata, kalimat sederhana sehari-hari, serta pemahaman audio pelan dan teks sangat pendek.

## 1. Profil, Aturan Akses Level & Standar Pedagogi A1

| Parameter | Spesifikasi |
| :--- | :--- |
| **Aturan Masuk Level** | Level awal default bagi user dengan skor Placement Test **0–4** (dari 20). |
| **Aturan Level Guard** | User di level A2–C2 **boleh mundur** ke A1 kapan saja untuk mengulang fondasi. User di A1 **diblokir maju** ke A2 sebelum lulus seluruh Unit Exam A1 (termasuk Unit 8 Capstone). |
| **Bahasa Instruksi & Penjelasan** | **100% Bahasa Indonesia** agar ramah dan tidak mengintimidasi. |
| **Target Kosakata** | ~480–550 kata inti frekuensi tinggi (60–70 kata per unit). |
| **Panjang Teks Reading** | 30–60 kata per bacaan (kalimat pendek 5–9 kata). |
| **Kecepatan Audio Default** | Normal (1.0x) tersedia, tombol **Slow Mode (0.68x)** ditonjolkan di setiap kartu kata dan soal listening. |
| **Wajib di Setiap Kata Baru** | Menyertakan `ipa` (US English) dan `indoGuide` (panduan baca suku kata Indonesia). |
| **Passing Grade Ujian Unit** | **80%** (minimal 8 benar dari 10 soal acak, diambil dari pool **23 soal**). |

**Catatan status implementasi (14 Des 2026):** struktur 8 unit × 4 lesson sudah terpasang. Jumlah soal aktual: L1 7, L2 7, L3 6, L4 8; pool ujian 23 soal. Konten saat ini berisi **5 kartu kosakata per unit** (40 kata/level) dan rata-rata bacaan **45 kata**; target kosakata 480–550 kata/level dan komposisi pool 40% Listening/Vocab : 35% Grammar : 25% Reading **belum terpenuhi** (pool aktual ±7 listening, 11 grammar, 3 reading, 2 vocab per unit). Target di tabel atas tetap dipertahankan sebagai roadmap konten.

### Capaian Belajar (CEFR A1 Can-Do)
- Memahami dan menggunakan ekspresi dasar sehari-hari (sapaan, perkenalan, angka, waktu, harga).
- Membaca kata dasar dengan panduan fonetik dan membedakan bunyi vokal/konsonan penting.
- Menyusun kalimat positif, negatif, dan tanya dasar (`To Be`, `Simple Present`, `Present Continuous`, `Simple Past` dasar).
- Memahami dialog pendek yang diucapkan dengan jelas dan teks pendek (profil diri, menu, jadwal harian).

## 2. Silabus Lengkap Level A1 (8 Unit Berurutan)

Setiap unit terdiri dari **4 Lesson (masing-masing 6–8 soal/kartu, ~5 menit)** + **1 Unit Mastery Exam (10 soal)**. Unit **A1-U8** memiliki flag `isLevelCapstone: true` — lulus ujian unit ini otomatis membuka **Level A2**.

| Unit | Judul Unit | Fokus Kosakata & Topik | Fokus Grammar | Target Reading & Listening |
| :--- | :--- | :--- | :--- | :--- |
| **A1-U1** | **First Words & Greetings** | Sapaan (`Hello`, `Good morning`), perkenalan, angka 1–20, kata benda sangat dasar (`water`, `book`, `phone`, `house`) | `Subject Pronouns` (`I, You, He, She, It`), `To Be` (`am/is/are`), artikel `a / an` | Audio perkenalan 2 baris; membaca kartu nama/biodata singkat. |
| **A1-U2** | **People, Family & Objects** | Anggota keluarga, profesi dasar, warna, benda di rumah/kantor | `Possessive Adjectives` (`my, your, his, her`), bentuk jamak (`-s/-es`), `This/That/These/Those` | Mendengar deskripsi benda di meja; membaca paragraf pendek tentang keluarga. |
| **A1-U3** | **Daily Routines & Habits** | Aktivitas harian (`wake up`, `eat`, `work`, `sleep`), hari dalam seminggu, waktu (`o'clock`, `half past`) | `Simple Present` positif, negatif (`don't/doesn't`), tanya (`Do/Does`), akhiran `-s/-es` untuk `he/she/it` | Mendengar jadwal harian seseorang; membaca rutinitas pagi pekerja/pelajar. |
| **A1-U4** | **Food, Drinks & Ordering** | Makanan, minuman, buah, rasa, ungkapan memesan di kafe/restoran | `Countable vs Uncountable`, `some / any`, `How much / How many`, `I would like...` | Dialog memesan kopi & makanan; membaca daftar menu sederhana. |
| **A1-U5** | **Places & Getting Around** | Tempat umum (`hospital`, `station`, `bank`), arah (`left, right, straight`), transportasi | `There is / There are`, preposisi tempat (`in, on, under, next to, between`), kalimat perintah (`Turn left`) | Audio petunjuk arah singkat; membaca deskripsi lingkungan tempat tinggal. |
| **A1-U6** | **Right Now & Weather** | Cuaca, musim, pakaian, aktivitas yang sedang berlangsung | `Present Continuous` (`am/is/are + V-ing`), perbedaan `Simple Present` vs `Present Continuous` | Laporan cuaca singkat; membaca pesan chat tentang aktivitas saat ini. |
| **A1-U7** | **Abilities, Likes & Free Time** | Hobi, olahraga, musik, kemampuan | `Can / Can't` (kemampuan & izin), `like / love / hate + V-ing`, `Frequency Adverbs` (`always, usually, never`) | Dialog tentang hobi akhir pekan; membaca profil singkat teman baru. |
| **A1-U8** | **Yesterday & Simple Stories** *(Capstone)* | Keterangan waktu lampau (`yesterday`, `last week`), kata kerja lampau reguler & 15 kata kerja ireguler inti (`went, ate, saw, bought`) | `Simple Past` (`was/were`, `V-ed`, `did / didn't`) | Audio cerita pendek liburan kemarin; membaca catatan harian singkat + **A1 Capstone Exam (Buka Level A2)**. |

## 3. Struktur Wajib 4 Lesson per Unit

1. **Lesson 1 (`focus: "vocab"`):** 3 kartu `vocab_intro` (IPA, cara baca Indonesia, audio normal & lambat), 2 soal `audio_match`, 2 soal `multiple_choice` — **7 soal**.
2. **Lesson 2 (`focus: "listening"`):** 2 kartu `vocab_intro` tambahan, 2 soal `audio_match`, 2 soal `sentence_builder`, 1 soal `listening_dialogue` — **7 soal**.
3. **Lesson 3 (`focus: "reading"`):** 2 soal `fill_in_blank`, 2 soal `sentence_builder`, 2 soal `reading_passage` — **6 soal**.
4. **Lesson 4 (`focus: "mixed"`):** 8 soal campuran (2 `multiple_choice`, 1 `audio_match`, 2 `fill_in_blank`, 1 `sentence_builder`, 1 `listening_dialogue`, 1 `reading_passage`) — **8 soal**.
5. **Unit Mastery Exam:** pool **23 soal**, 10 soal acak per percobaan, passing grade **80%**.

Varian fokus tiap level tetap dijaga lewat **isi seed** (kosakata, grammar, dialogue, reading), bukan lewat jumlah soal. Komposisi pool aktual saat ini condong ke grammar (target 40/35/25 belum tercapai).

## 4. Aturan Kualitas Soal & Distractor (Khusus A1)

- Targetkan kesalahan umum penutur Indonesia: tertukar `am/is/are`, lupa artikel `a/an` (*"a apple"*), lupa akhiran `-s` untuk `he/she/it` (*"He go"*), serta *minimal pairs* pelafalan (`ship` vs `sheep`, `live` vs `leave`).
- Feedback wajib maksimal 2 kalimat Bahasa Indonesia yang langsung menjelaskan polanya.

## 5. Contoh Seed JSON Siap Pakai (A1 Unit 1 — Lesson 1)

```json
{
  "id": "a1-u1-l1",
  "title": "Kata Pertama & Sapaan",
  "subtitle": "Belajar menyapa dan mengenal kata benda dasar dengan pelafalannya",
  "focus": "vocab",
  "estimatedMinutes": 5,
  "xpReward": 20,
  "exercises": [
    {
      "id": "a1-u1-l1-ex1",
      "type": "vocab_intro",
      "prompt": "Pelajari kata baru ini dan dengarkan pelafalannya",
      "vocabCard": {
        "id": "v-a1-morning",
        "word": "Good morning",
        "ipa": "/ɡʊd ˈmɔːr.nɪŋ/",
        "indoGuide": "gud MOR-ning",
        "meaningId": "Selamat pagi",
        "partOfSpeech": "phrase",
        "exampleEn": "Good morning, Maya! How are you?",
        "exampleId": "Selamat pagi, Maya! Apa kabar?",
        "audioUrl": null
      },
      "correctAnswer": "acknowledged",
      "explanation": "Digunakan untuk menyapa dari pagi hingga pukul 12 siang.",
      "skillTag": "vocab"
    },
    {
      "id": "a1-u1-l1-ex2",
      "type": "vocab_intro",
      "prompt": "Pelajari kata baru ini dan dengarkan pelafalannya",
      "vocabCard": {
        "id": "v-a1-water",
        "word": "Water",
        "ipa": "/ˈwɔː.tər/",
        "indoGuide": "WO-ter (US) / WO-ta (UK)",
        "meaningId": "Air",
        "partOfSpeech": "noun",
        "exampleEn": "I drink water every morning.",
        "exampleId": "Saya minum air setiap pagi.",
        "audioUrl": null
      },
      "correctAnswer": "acknowledged",
      "explanation": "Huruf 'a' pada 'water' dibaca mendekati bunyi 'o', bukan 'wa-ter'.",
      "skillTag": "vocab"
    },
    {
      "id": "a1-u1-l1-ex3",
      "type": "audio_match",
      "prompt": "Dengarkan audio lalu pilih arti yang tepat",
      "audioText": "Good morning",
      "audioUrl": null,
      "options": ["Selamat malam", "Selamat pagi", "Sampai jumpa", "Terima kasih"],
      "correctAnswer": "Selamat pagi",
      "explanation": "'Good morning' berarti Selamat pagi.",
      "skillTag": "listening"
    },
    {
      "id": "a1-u1-l1-ex4",
      "type": "sentence_builder",
      "prompt": "Susun kata-kata ini menjadi: 'Saya adalah seorang pelajar.'",
      "audioText": "I am a student",
      "wordBank": ["student", "am", "I", "a", "is", "are"],
      "correctAnswer": ["I", "am", "a", "student"],
      "explanation": "Subjek 'I' selalu berpasangan dengan 'am', dan gunakan 'a' sebelum kata benda tunggal berbunyi konsonan.",
      "skillTag": "grammar"
    },
    {
      "id": "a1-u1-l1-ex5",
      "type": "fill_in_blank",
      "prompt": "Lengkapi kalimat berikut: She ___ an engineer.",
      "options": ["am", "is", "are", "be"],
      "correctAnswer": "is",
      "explanation": "Subjek tunggal orang ketiga (He, She, It) selalu menggunakan 'is'.",
      "skillTag": "grammar"
    },
    {
      "id": "a1-u1-l1-ex6",
      "type": "reading_passage",
      "prompt": "Baca perkenalan singkat ini lalu jawab pertanyaannya: Apa pekerjaan Rina?",
      "passage": "Hello! My name is Rina. I am from Jakarta. I am a designer. I drink coffee and water every morning.",
      "options": ["Teacher", "Designer", "Doctor", "Student"],
      "correctAnswer": "Designer",
      "explanation": "Di kalimat ketiga tertulis jelas: 'I am a designer.'",
      "skillTag": "reading"
    }
  ]
}
```
