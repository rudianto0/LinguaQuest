# Curriculum Content Brief — Level A2 (Elementary / Dasar Lanjutan)

Dokumen ini adalah panduan penyusunan materi dan pembuatan file `src/data/curriculum/a2.json` untuk **Level A2 (CEFR Elementary)**. Level ini menjembatani pembelajar dari kalimat tunggal sederhana menuju komunikasi praktis sehari-hari: menceritakan kejadian lampau, merencanakan masa depan, membandingkan pilihan, dan memahami dialog pendek natural.

## 1. Profil, Aturan Akses Level & Standar Pedagogi A2

| Parameter | Spesifikasi |
| :--- | :--- |
| **Aturan Masuk Level** | Terbuka jika skor Placement Test **5–8** (dari 20) ATAU setelah lulus **A1 Unit 8 Capstone Exam**. |
| **Aturan Level Guard** | User di A2 **bebas mundur ke A1** untuk review kapan saja, tetapi **diblokir maju ke B1** sebelum lulus seluruh Unit Exam A2 (termasuk Unit 8 Capstone). |
| **Bahasa Instruksi & Penjelasan** | **80% Bahasa Indonesia, 20% Instruksi Inggris Dasar** (membiasakan istilah seperti *Choose the best answer*). |
| **Target Kosakata** | ~600–700 kata baru (total kumulatif ~1.100–1.200 kata). |
| **Panjang Teks Reading** | 70–120 kata per bacaan (email singkat, iklan, ulasan tempat, cerita pendek). |
| **Audio & Pelafalan** | Fokus pada pelafalan akhiran `-ed` (`/t/`, `/d/`, `/ɪd/`), *contractions* (`I'm`, `won't`, `didn't`), dan penekanan kata (*word stress*). |
| **Passing Grade Ujian Unit** | **80%** (minimal 8 benar dari 10 soal acak, diambil dari pool **23 soal**). |

**Catatan status implementasi (14 Des 2026):** 8 unit × 4 lesson; jumlah soal L1 7, L2 7, L3 6, L4 8; pool 23 soal; **5 kartu kosakata/unit** (40 kata/level); rata-rata bacaan **82 kata** (masih dalam rentang 70–120). Prompt & penjelasan masih dominan Bahasa Indonesia, sehingga target 80% Indonesia / 20% instruksi Inggris belum terpenuhi. Target kosakata di tabel atas tetap menjadi roadmap.

### Capaian Belajar (CEFR A2 Can-Do)
- Menceritakan pengalaman masa lalu dengan kata kerja reguler dan ireguler umum.
- Membicarakan rencana masa depan (`be going to` vs `will`).
- Membandingkan benda, harga, dan layanan (`comparatives` & `superlatives`).
- Memberi saran, kewajiban, dan izin dasar (`should`, `must`, `have to`, `could`).
- Memahami poin utama dari pengumuman singkat, percakapan transaksi, dan pesan tertulis sehari-hari.

## 2. Silabus Lengkap Level A2 (8 Unit Berurutan)

Unit **A2-U8** memiliki flag `isLevelCapstone: true` — lulus ujian unit ini otomatis membuka **Level B1**.

| Unit | Judul Unit | Fokus Kosakata & Topik | Fokus Grammar | Target Reading & Listening |
| :--- | :--- | :--- | :--- | :--- |
| **A2-U1** | **Stories from the Past** | Liburan, kejadian tak terduga, 30 *irregular verbs* penting (`took, made, felt, knew, left`) | `Simple Past` penuh (pertanyaan `Wh-` + `did`), pelafalan akhiran `-ed` | Dialog cerita akhir pekan; membaca blog perjalanan singkat. |
| **A2-U2** | **Plans & Predictions** | Jadwal, target pribadi, acara, janji temu | `be going to` (rencana) vs `will` (keputusan spontan & prediksi), `Present Continuous` untuk jadwal pasti | Audio diskusi rencana akhir pekan; membaca undangan acara/email kerja singkat. |
| **A2-U3** | **Shopping & Comparing** | Belanja online/offline, gadget, harga, kualitas, ukuran | `Comparatives` (`-er / more ... than`), `Superlatives` (`the -est / the most ...`), `too / enough` | Dialog membandingkan 2 produk di toko; membaca ulasan produk (*product review*). |
| **A2-U4** | **Travel & Rules** | Bandara, hotel, tiket, aturan tempat umum, keselamatan | Modal Verbs: `must / have to` (kewajiban), `mustn't` vs `don't have to`, `can / could` (permintaan sopan) | Pengumuman bandara/kereta; membaca aturan check-in hotel. |
| **A2-U5** | **Health & Giving Advice** | Gejala sakit ringan, gaya hidup sehat, olahraga, nutrisi | `should / shouldn't`, `Why don't you...?`, kalimat sebab-akibat dasar (`because`, `so`) | Dialog pasien & apoteker/teman; membaca artikel tips tidur sehat. |
| **A2-U6** | **Life Experiences** | Pencapaian, tempat yang pernah dikunjungi, pekerjaan | `Present Perfect` dasar (`have/has + V3`), `ever / never`, `already / yet / just` | Wawancara singkat pengalaman kerja; membaca profil profesional pendek. |
| **A2-U7** | **Connecting Ideas** | Berita ringan, teknologi sehari-hari, media sosial | Kata hubung (`and, but, or, because, so, although, when, while`), `Object Pronouns` & `Possessive Pronouns` (`mine, yours`) | Percakapan tentang aplikasi/film favorit; membaca artikel berita pendek. |
| **A2-U8** | **Everyday Problem Solving** *(Capstone)* | Komplain sopan, janji temu tertunda, meminta bantuan | Review gabungan Tenses A2 (`Present`, `Past`, `Future`, `Present Perfect` dasar) | Dialog menyelesaikan masalah pesanan salah; membaca email konfirmasi jadwal ulang + **A2 Capstone Exam (Buka Level B1)**. |

## 3. Struktur Wajib 4 Lesson per Unit

1. **Lesson 1 (`focus: "vocab"`):** 3 kartu `vocab_intro` (IPA, cara baca Indonesia, catatan *word stress*), 2 soal `audio_match`, 2 soal `multiple_choice` — **7 soal**.
2. **Lesson 2 (`focus: "listening"`):** 2 kartu `vocab_intro` tambahan, 2 soal `audio_match`, 2 soal `sentence_builder`, 1 soal `listening_dialogue` — **7 soal**.
3. **Lesson 3 (`focus: "reading"`):** 2 soal `fill_in_blank`, 2 soal `sentence_builder`, 2 soal `reading_passage` — **6 soal**.
4. **Lesson 4 (`focus: "mixed"`):** 8 soal campuran (2 `multiple_choice`, 1 `audio_match`, 2 `fill_in_blank`, 1 `sentence_builder`, 1 `listening_dialogue`, 1 `reading_passage`) — **8 soal**.
5. **Unit Mastery Exam:** pool **23 soal**, 10 soal acak per percobaan, passing grade **80%**.

Varian fokus level tetap dijaga lewat isi seed; jumlah soal mengikuti struktur generik builder di atas.

## 4. Aturan Kualitas Soal & Distractor (Khusus A2)

- Targetkan jebakan umum A2: double past tense (*"Did you went?"*), double comparative (*"more cheaper"*), perbedaan `mustn't` vs `don't have to`, dan tertukar `V2`/`V3` pada `Present Perfect`.
- Jelaskan bunyi akhir `-ed` (`worked` `/wɜːrkt/`, `played` `/pleɪd/`, `decided` `/dɪˈsaɪ.dɪd/`) secara eksplisit di `indoGuide` dan `explanation`.

## 5. Contoh Seed JSON Siap Pakai (A2 Unit 3 — Comparatives & Shopping)

```json
{
  "id": "a2-u3-l2",
  "title": "Membandingkan Produk & Harga",
  "subtitle": "Latihan mendengar perbandingan dan menyusun kalimat komparatif",
  "focus": "listening",
  "estimatedMinutes": 6,
  "xpReward": 20,
  "exercises": [
    {
      "id": "a2-u3-l2-ex1",
      "type": "vocab_intro",
      "prompt": "Pelajari kata baru ini dan perhatikan penekanan suku katanya",
      "vocabCard": {
        "id": "v-a2-comfortable",
        "word": "Comfortable",
        "ipa": "/ˈkʌmf.tə.bəl/",
        "indoGuide": "KAMF-te-bel (bukan kom-for-te-bel)",
        "meaningId": "Nyaman",
        "partOfSpeech": "adjective",
        "exampleEn": "This chair is more comfortable than the old one.",
        "exampleId": "Kursi ini lebih nyaman daripada yang lama.",
        "audioUrl": null
      },
      "correctAnswer": "acknowledged",
      "explanation": "Kata 'comfortable' dalam percakapan natural diucapkan 3 suku kata: KAMF-te-bel.",
      "skillTag": "vocab"
    },
    {
      "id": "a2-u3-l2-ex2",
      "type": "listening_dialogue",
      "prompt": "Dengarkan percakapan di toko sepatu lalu jawab pertanyaannya: Mengapa pembicara A memilih sepatu biru?",
      "dialogue": [
        { "speaker": "A", "genderHint": "female", "text": "Which shoes do you like better, the black ones or the blue ones?" },
        { "speaker": "B", "genderHint": "male", "text": "The black ones look nicer, but the blue ones are much lighter and cheaper." },
        { "speaker": "A", "genderHint": "female", "text": "You are right. I walk a lot every day, so I will take the blue ones." }
      ],
      "options": [
        "Karena warnanya lebih formal",
        "Karena lebih ringan dan lebih murah",
        "Karena sepatu hitam habis ukurannya",
        "Karena sepatu biru lebih mahal dan awet"
      ],
      "correctAnswer": "Karena lebih ringan dan lebih murah",
      "explanation": "Pembicara B menyebut sepatu biru 'much lighter and cheaper' (jauh lebih ringan dan lebih murah).",
      "skillTag": "listening"
    },
    {
      "id": "a2-u3-l2-ex3",
      "type": "fill_in_blank",
      "prompt": "Lengkapi kalimat: Today's traffic is much ___ than yesterday.",
      "options": ["bad", "badder", "worse", "worst"],
      "correctAnswer": "worse",
      "explanation": "Bentuk komparatif dari 'bad' bersifat tidak beraturan (irregular): bad -> worse -> worst.",
      "skillTag": "grammar"
    },
    {
      "id": "a2-u3-l2-ex4",
      "type": "sentence_builder",
      "prompt": "Susun kalimat: 'Laptop ini terlalu mahal untuk dibeli sekarang.'",
      "audioText": "This laptop is too expensive to buy now",
      "wordBank": ["expensive", "This", "too", "laptop", "is", "to", "buy", "now", "enough"],
      "correctAnswer": ["This", "laptop", "is", "too", "expensive", "to", "buy", "now"],
      "explanation": "Gunakan pola 'too + adjective + to + verb' untuk menyatakan sesuatu yang terlalu berlebihan.",
      "skillTag": "grammar"
    }
  ]
}
```
