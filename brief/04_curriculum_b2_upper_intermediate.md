# Curriculum Content Brief — Level B2 (Upper-Intermediate / Menengah Atas)

Dokumen ini adalah panduan penyusunan materi dan pembuatan file `src/data/curriculum/b2.json` untuk **Level B2 (CEFR Upper-Intermediate)**. Level B2 adalah **jembatan langsung menuju skor TOEFL ITP 500–560+**: materi mulai bergeser ke teks akademik/profesional, struktur kalimat kompleks yang paling sering diujikan di *TOEFL Structure*, serta strategi *inference* pada Listening dan Reading.

## 1. Profil, Aturan Akses Level & Standar Pedagogi B2

| Parameter | Spesifikasi |
| :--- | :--- |
| **Aturan Masuk Level** | Terbuka jika skor Placement Test **13–16** (dari 20) ATAU setelah lulus **B1 Unit 8 Capstone Exam**. |
| **Aturan Level Guard** | User di B2 **bebas mundur ke A1, A2, atau B1** untuk review kapan saja, tetapi **diblokir maju ke C1** sebelum lulus seluruh Unit Exam B2 (termasuk Unit 8 Capstone). |
| **Bahasa Instruksi & Penjelasan** | **80% Inggris – 20% Indonesia** (soal sepenuhnya Bahasa Inggris; penjelasan feedback Bahasa Inggris jelas dengan istilah kunci dijelaskan singkat dalam Bahasa Indonesia jika perlu). |
| **Target Kosakata** | ~900–1.000 kata baru (mulai memasukkan *Academic Word List / AWL*, kosakata bisnis, sains populer, dan *idiomatic expressions*). |
| **Panjang Teks Reading** | 220–320 kata (teks akademik pendek ala TOEFL: biologi, sejarah, psikologi, teknologi, ekonomi). |
| **Audio & Pelafalan** | Fokus pada pelafalan kata akademik sering salah baca (`determine`, `archive`, `epitome`, `hierarchy`, `subtle`), intonasi keraguan vs kepastian (*modal deduction*). |
| **Passing Grade Ujian Unit** | **80%** (minimal 8 benar dari 10 soal acak, diambil dari pool **23 soal**). |

**Catatan status implementasi (14 Des 2026):** 8 unit × 4 lesson; jumlah soal L1 7, L2 7, L3 6, L4 8; pool 23 soal; **5 kartu kosakata/unit** (40 kata/level); rata-rata bacaan **108 kata** (target 220–320 belum tercapai). Prompt generate sudah English, tetapi konten seed masih Indonesian; target 80% Inggris / 20% Indonesia belum terpenuhi. Target di tabel atas tetap menjadi roadmap.

### Capaian Belajar (CEFR B2 Can-Do)
- Menguasai struktur tata bahasa inti TOEFL ITP: *Reduced Relative Clauses*, *Participle Phrases*, *Parallel Structure*, *Subject-Verb Agreement* pada kalimat panjang, dan *Gerund vs Infinitive*.
- Menggunakan *Third & Mixed Conditionals*, *Wishes/Regrets*, serta *Modals of Deduction* (`must have`, `can't have`, `might have`).
- Menganalisis teks akademik untuk menemukan *main idea*, *author's purpose*, *inference*, dan *vocabulary in context*.
- Memahami dialog kampus/kantor dengan makna tersirat (*implied meaning*) dan opini pembicara.

## 2. Silabus Lengkap Level B2 (8 Unit Berurutan)

Unit **B2-U8** memiliki flag `isLevelCapstone: true` — lulus ujian unit ini otomatis membuka **Level C1**.

| Unit | Judul Unit | Fokus Kosakata & Topik | Fokus Grammar (TOEFL-Aligned) | Target Reading & Listening |
| :--- | :--- | :--- | :--- | :--- |
| **B2-U1** | **Advanced Tenses & Timelines** | Proyek jangka panjang, inovasi, prediksi tren | `Future Continuous`, `Future Perfect` (`will have + V3`), `Subject-Verb Agreement` dengan frasa preposisi panjang | Diskusi timeline peluncuran produk; bacaan tentang tren energi terbarukan. |
| **B2-U2** | **Regrets, Wishes & Hypotheticals** | Keputusan masa lalu, studi kasus bisnis, refleksi | `Third Conditional` (`had + V3, would have + V3`), `Mixed Conditionals`, `I wish / If only` | Dialog evaluasi kegagalan proyek; teks sejarah keputusan penting. |
| **B2-U3** | **Deduction & Speculation** | Investigasi, misteri sains, analisis data | `Modals of Deduction` (Present & Past: `must have, can't have, might have, should have`) | Dialog kampus menebak alasan hasil eksperimen; bacaan arkeologi/sains. |
| **B2-U4** | **Reduced Clauses & Participles** | Bahasa akademik ringkas, laporan riset | `Reduced Relative Clauses` (*Active `-ing`* vs *Passive `-ed`*), `Dangling Modifiers` (sangat sering di TOEFL!) | Latihan membedah kalimat akademik panjang; teks biologi/geologi. |
| **B2-U5** | **Gerunds, Infinitives & Causatives** | Manajemen, layanan, kebiasaan profesional | `Gerund vs Infinitive` (*stop doing* vs *stop to do*, *remember doing* vs *to do*), `Causatives` (`have/get something done`, `make/let`) | Dialog delegasi tugas kantor; artikel produktivitas & organisasi. |
| **B2-U6** | **Academic Reading Strategies** | Kosakata AWL (`significant, emerge, hypothesis, factor, retain`) | `Pronoun Reference` (`it, they, these, the former, the latter`), *signpost words* | 2 teks akademik 280 kata dengan fokus *Main Idea*, *Inference*, dan *Reference*. |
| **B2-U7** | **Parallelism & Comparison Mastery** | Perbandingan data, riset pasar, teknologi | `Parallel Structure` (`both...and`, `not only...but also`, `either...or`), `Double Comparatives` (`The more..., the more...`) | Dialog membandingkan 2 metode riset; artikel perbandingan ekonomi. |
| **B2-U8** | **Intro to Inversion & B2 Mastery** *(Capstone)* | Bahasa formal, presentasi, persuasi | Pengenalan `Inversion` (`Never have I...`, `Not only did...`), `Error Identification` drill | Dialog kampus ala TOEFL Part B (4 pertanyaan); bacaan akademik 320 kata + **B2 Capstone Exam (Buka Level C1)**. |

## 3. Struktur Wajib 4 Lesson per Unit

1. **Lesson 1 (`focus: "vocab"`):** 3 kartu `vocab_intro` (kosakata AWL + contoh kalimat akademik), 2 soal `audio_match`, 2 soal `multiple_choice` — **7 soal**.
2. **Lesson 2 (`focus: "listening"`):** 2 kartu `vocab_intro` tambahan, 2 soal `audio_match`, 2 soal `sentence_builder`, 1 soal `listening_dialogue` — **7 soal**.
3. **Lesson 3 (`focus: "reading"`):** 2 soal `fill_in_blank`, 2 soal `sentence_builder`, 2 soal `reading_passage` — **6 soal**.
4. **Lesson 4 (`focus: "mixed"`):** 8 soal campuran (2 `multiple_choice`, 1 `audio_match`, 2 `fill_in_blank`, 1 `sentence_builder`, 1 `listening_dialogue`, 1 `reading_passage`) — **8 soal**.
5. **Unit Mastery Exam:** pool **23 soal**, 10 soal acak per percobaan, passing grade **80%**.

Varian fokus level tetap dijaga lewat isi seed; jumlah soal mengikuti struktur generik builder di atas.

## 4. Aturan Kualitas Soal & Distractor (Khusus B2)

- Targetkan jebakan TOEFL populer: *Subject-Verb Agreement* yang dipisahkan frasa panjang, *Participle* aktif vs pasif (*"written"* vs *"writing"*), *Parallelism* pincang, dan *Dangling Participle*.

## 5. Contoh Seed JSON Siap Pakai (B2 Unit 4 — Reduced Relative Clauses)

```json
{
  "id": "b2-u4-l2",
  "title": "Reduced Relative Clauses & Participles",
  "subtitle": "Kuasai pola kalimat akademik ringkas yang paling sering muncul di TOEFL Structure",
  "focus": "mixed",
  "estimatedMinutes": 8,
  "xpReward": 25,
  "exercises": [
    {
      "id": "b2-u4-l2-ex1",
      "type": "vocab_intro",
      "prompt": "Master this Academic Word List (AWL) term and its exact pronunciation",
      "vocabCard": {
        "id": "v-b2-determine",
        "word": "Determine",
        "ipa": "/dɪˈtɜːr.mɪn/",
        "indoGuide": "di-TER-min (bukan di-ter-MAIN)",
        "meaningId": "Menentukan / memastikan",
        "partOfSpeech": "verb",
        "exampleEn": "Researchers conducted tests to determine the cause of the failure.",
        "exampleId": "Para peneliti melakukan pengujian untuk menentukan penyebab kegagalan tersebut.",
        "audioUrl": null
      },
      "correctAnswer": "acknowledged",
      "explanation": "Suku kata terakhir '-mine' pada 'determine' dibaca singkat '/mɪn/', bukan '/maɪn/'.",
      "skillTag": "vocab"
    },
    {
      "id": "b2-u4-l2-ex2",
      "type": "multiple_choice",
      "prompt": "Choose the correct structure to complete the sentence: The artifacts ___ during the 1998 excavation are now displayed in the national museum.",
      "options": ["discovering", "discovered", "were discovered", "which discovering"],
      "correctAnswer": "discovered",
      "explanation": "Kalimat sudah memiliki kata kerja utama ('are now displayed'). Frasa '...discovered during...' adalah bentuk ringkas (reduced passive relative clause) dari 'which were discovered'.",
      "skillTag": "grammar"
    },
    {
      "id": "b2-u4-l2-ex3",
      "type": "listening_dialogue",
      "prompt": "Listen to the campus conversation. What can be inferred about the man?",
      "dialogue": [
        { "speaker": "A", "genderHint": "female", "text": "Did you manage to finish the chemistry lab report before the deadline?" },
        { "speaker": "B", "genderHint": "male", "text": "If my laptop hadn't crashed last night, I would have submitted it hours ago." }
      ],
      "options": [
        "He submitted the report hours ago.",
        "He did not finish or submit the report on time.",
        "He already bought a new laptop.",
        "The professor extended the deadline."
      ],
      "correctAnswer": "He did not finish or submit the report on time.",
      "explanation": "Third Conditional ('If my laptop hadn't crashed..., I would have submitted...') menyatakan fakta berlawanan di masa lalu: laptopnya rusak dan ia belum/gagal mengumpulkan tepat waktu.",
      "skillTag": "listening"
    }
  ]
}
```
