# Curriculum Content Brief — Level C1 (Advanced / Mahir)

Dokumen ini adalah panduan penyusunan materi dan pembuatan file `src/data/curriculum/c1.json` untuk **Level C1 (CEFR Advanced)**. Level C1 menargetkan kemahiran akademik & profesional tinggi (setara **TOEFL ITP 580–630+**): pembelajar mampu mengurai kalimat majemuk bertingkat, mengenali nuansa sikap/nada penulis, memahami kuliah pendek akademik (*lectures*), dan menguasai struktur gramatikal preskriptif tingkat lanjut.

## 1. Profil, Aturan Akses Level & Standar Pedagogi C1

| Parameter | Spesifikasi |
| :--- | :--- |
| **Aturan Masuk Level** | Terbuka jika skor Placement Test **17–20** (dari 20 — level tertinggi yang bisa didapat dari Placement Test) ATAU setelah lulus **B2 Unit 8 Capstone Exam**. |
| **Aturan Level Guard** | User di C1 **bebas mundur ke A1, A2, B1, atau B2** kapan saja untuk review, tetapi **diblokir maju ke C2** sebelum lulus seluruh Unit Exam C1 (termasuk Unit 8 Capstone). |
| **Bahasa Instruksi & Penjelasan** | **95% Bahasa Inggris** (penjelasan ringkas, presisi, menggunakan terminologi grammar standar; Bahasa Indonesia hanya untuk padanan nuansa idiom bila relevan). |
| **Target Kosakata** | ~1.000+ kata tingkat lanjut (AWL Sublist 5–10, *formal verbs*, *hedging language*, *academic collocations*, *idioms*). |
| **Panjang Teks Reading** | 320–450 kata (teks akademik padat: antropologi, astronomi, ekonomi makro, sejarah seni, ilmu lingkungan). |
| **Audio & Pelafalan** | Fokus pada pelafalan kata akademik sulit (`ubiquitous`, `dichotomy`, `albeit`, `paradigm`, `phenomenon`), *stress shift* antara noun vs verb (`REcord` vs `reCORD`, `CONtrast` vs `conTRAST`). |
| **Passing Grade Ujian Unit** | **80%** (minimal 8 benar dari 10 soal acak, diambil dari pool **23 soal**). |

**Catatan status implementasi (14 Des 2026):** 8 unit × 4 lesson; jumlah soal L1 7, L2 7, L3 6, L4 8; pool 23 soal; **5 kartu kosakata/unit** (40 kata/level); rata-rata bacaan **118 kata** (target 320–450 belum tercapai). Konten seed masih dominan Indonesian; target 95% Inggris belum terpenuhi. Target di tabel atas tetap menjadi roadmap.

### Capaian Belajar (CEFR C1 Can-Do)
- Menguasai *Negative & Adverbial Inversion*, *Cleft Sentences*, *Subjunctive Mood*, dan *Appositives* kompleks.
- Mengidentifikasi kesalahan struktur halus (*subtle syntax errors*) seperti yang diujikan pada soal tersulit TOEFL Written Expression.
- Memahami kuliah akademik pendek (150–250 kata via Web Speech API) termasuk tujuan retoris pembicara dan hubungan antar-ide.
- Mengevaluasi argumen, nada (*tone*), bias, dan implikasi tersirat dalam bacaan akademik panjang.

## 2. Silabus Lengkap Level C1 (8 Unit Berurutan)

Unit **C1-U8** memiliki flag `isLevelCapstone: true` — lulus ujian unit ini otomatis membuka **Level C2**.

| Unit | Judul Unit | Fokus Kosakata & Topik | Fokus Grammar | Target Reading & Listening |
| :--- | :--- | :--- | :--- | :--- |
| **C1-U1** | **Inversion & Emphasis** | Retorika, penekanan argumen, pidato profesional | `Negative Inversion` (`Rarely, Seldom, Not until, Little did..., Hardly...when`), `Cleft Sentences` (`It was...that`, `What...is`) | Kuliah singkat tentang sejarah penemuan; analisis kalimat berpenekanan. |
| **C1-U2** | **Subjunctive & Formal Registers** | Kebijakan publik, hukum dasar, komunikasi eksekutif | `Mandative Subjunctive` (`recommend that he be...`, `insist that she submit...`), `Formal Conditionals` (`Had I known...`, `Were they to...`, `Should you need...`) | Dialog diskusi kebijakan kampus/perusahaan; teks dokumen rekomendasi formal. |
| **C1-U3** | **Complex Clauses & Appositives** | Teks ilmiah & teknis berstruktur padat | `Appositives`, `Noun Clauses` (`That he succeeded surprised...`, `Whether...or`), `Adverbial Clause Reduction` | Bedah kalimat kompleks ala TOEFL 600+; teks astronomi/geologi. |
| **C1-U4** | **Academic Listening & Lectures** | Bahasa kuliah (*signposting*: *turning to*, *bearing this in mind*), sikap pembicara | *Rhetorical questions*, *hedging* (`arguably, seemingly, tend to, by and large`) | Monolog kuliah 180–220 kata (ala TOEFL Listening Part C) + 3–4 pertanyaan analitis. |
| **C1-U5** | **Critical Academic Reading** | Kosakata argumentatif (`corroborate, refute, contend, plausible, discrepancy`) | *Cohesion & Reference chains*, *paraphrasing complex claims* | Bacaan akademik 400 kata: mengidentifikasi *author's tone*, *organization*, dan *implied argument*. |
| **C1-U6** | **Collocational Precision & Idioms** | *Strong collocations* (`mitigate risk`, `exacerbate a crisis`, `draw a distinction`), idiom formal/semi-formal | *Confusable words* (`affect/effect`, `principal/principle`, `emigrate/immigrate`, `disinterested/uninterested`) | Dialog negosiasi/diskusi; soal ketepatan diksi akademik. |
| **C1-U7** | **Discourse Markers & Cohesion** | Esai, laporan analisis, transisi logis tingkat lanjut | `Notwithstanding, Albeit, Conversely, Furthermore, Thereby, Insofar as` | Bacaan perbandingan dua teori ilmiah; latihan melengkapi transisi paragraf. |
| **C1-U8** | **Synthesis & C1 Mastery** *(Capstone)* | Integrasi lintas disiplin (teknologi, etika, ekonomi) | Review preskriptif tingkat lanjut | Simulasi mini gabungan *Lecture Listening*, *Hard Structure*, dan *Dense Academic Reading* + **C1 Capstone Exam (Buka Level C2)**. |

## 3. Struktur Wajib 4 Lesson per Unit

1. **Lesson 1 (`focus: "vocab"`):** 3 kartu `vocab_intro` (kata C1/AWL + catatan kolokasi), 2 soal `audio_match`, 2 soal `multiple_choice` — **7 soal**.
2. **Lesson 2 (`focus: "listening"`):** 2 kartu `vocab_intro` tambahan, 2 soal `audio_match`, 2 soal `sentence_builder`, 1 soal `listening_dialogue` — **7 soal**.
3. **Lesson 3 (`focus: "reading"`):** 2 soal `fill_in_blank`, 2 soal `sentence_builder`, 2 soal `reading_passage` — **6 soal**.
4. **Lesson 4 (`focus: "mixed"`):** 8 soal campuran (2 `multiple_choice`, 1 `audio_match`, 2 `fill_in_blank`, 1 `sentence_builder`, 1 `listening_dialogue`, 1 `reading_passage`) — **8 soal**.
5. **Unit Mastery Exam:** pool **23 soal**, 10 soal acak per percobaan, passing grade **80%**.

Varian fokus level tetap dijaga lewat isi seed; jumlah soal mengikuti struktur generik builder di atas.

## 4. Aturan Kualitas Soal & Distractor (Khusus C1)

- Distractor harus masuk akal secara semantis, namun salah secara presisi gramatikal atau kolokasi (*Subjunctive* `be revised` vs `is revised`, *Inversion* `did he solve` vs `he solved`, *Conditional Inversion* `Had the researchers collected...`).
- Setiap `vocab_intro` wajib menyertakan minimal 1 pasangan kolokasi alami di `explanation`.

## 5. Contoh Seed JSON Siap Pakai (C1 Unit 1 — Negative Inversion & Academic Vocab)

```json
{
  "id": "c1-u1-l2",
  "title": "Negative Inversion & Emphatic Syntax",
  "subtitle": "Master inverted sentence structures used in formal writing and high-level TOEFL tests",
  "focus": "mixed",
  "estimatedMinutes": 9,
  "xpReward": 30,
  "exercises": [
    {
      "id": "c1-u1-l2-ex1",
      "type": "vocab_intro",
      "prompt": "Study this advanced academic term and listen to its syllable stress",
      "vocabCard": {
        "id": "v-c1-ubiquitous",
        "word": "Ubiquitous",
        "ipa": "/juːˈbɪk.wɪ.təs/",
        "indoGuide": "yu-BIK-wi-tes",
        "meaningId": "Ada di mana-mana (sangat umum ditemui)",
        "partOfSpeech": "adjective",
        "exampleEn": "Smartphones have become ubiquitous in modern urban life.",
        "exampleId": "Ponsel pintar telah menjadi hal yang ada di mana-mana dalam kehidupan kota modern.",
        "audioUrl": null
      },
      "correctAnswer": "acknowledged",
      "explanation": "Common collocations: 'ubiquitous presence', 'become ubiquitous'. Tekanan jatuh pada suku kata kedua (-BIK-).",
      "skillTag": "vocab"
    },
    {
      "id": "c1-u1-l2-ex2",
      "type": "multiple_choice",
      "prompt": "Select the grammatically accurate completion: Seldom ___ such a dramatic shift in consumer behavior within a single quarter.",
      "options": [
        "economists have observed",
        "have economists observed",
        "did economists observed",
        "observed economists"
      ],
      "correctAnswer": "have economists observed",
      "explanation": "When a negative or restrictive adverb ('Seldom', 'Rarely', 'Never') begins a sentence, invert the auxiliary verb and subject: 'Seldom have economists observed...'.",
      "skillTag": "grammar"
    },
    {
      "id": "c1-u1-l2-ex3",
      "type": "fill_in_blank",
      "prompt": "Complete the formal conditional without 'if': ___ the board approved the funding earlier, the prototype would already be in testing.",
      "options": ["If", "Were", "Had", "Should"],
      "correctAnswer": "Had",
      "explanation": "'Had the board approved...' is the formal inverted form of the Third Conditional ('If the board had approved...').",
      "skillTag": "grammar"
    }
  ]
}
```
