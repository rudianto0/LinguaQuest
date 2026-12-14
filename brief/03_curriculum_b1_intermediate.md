# Curriculum Content Brief — Level B1 (Intermediate / Menengah)

Dokumen ini adalah panduan penyusunan materi dan pembuatan file `src/data/curriculum/b1.json` untuk **Level B1 (CEFR Intermediate)**. Level B1 adalah titik balik penting: pembelajar mulai lepas dari kalimat pendek dan mampu memahami ide utama dari bacaan kerja/kuliah, cerita kompleks, kalimat pengandaian, kalimat pasif, serta *phrasal verbs* yang sangat sering muncul di dunia nyata maupun **TOEFL ITP**.

## 1. Profil, Aturan Akses Level & Standar Pedagogi B1

| Parameter | Spesifikasi |
| :--- | :--- |
| **Aturan Masuk Level** | Terbuka jika skor Placement Test **9–12** (dari 20) ATAU setelah lulus **A2 Unit 8 Capstone Exam**. |
| **Aturan Level Guard** | User di B1 **bebas mundur ke A1 atau A2** untuk review kapan saja, tetapi **diblokir maju ke B2** sebelum lulus seluruh Unit Exam B1 (termasuk Unit 8 Capstone). |
| **Bahasa Instruksi & Penjelasan** | **50% Inggris – 50% Indonesia** (soal dalam Bahasa Inggris, penjelasan feedback dalam Bahasa Indonesia yang ringkas). |
| **Target Kosakata** | ~800–900 kata & frasa baru (termasuk *phrasal verbs* dan *collocations* inti). |
| **Panjang Teks Reading** | 130–220 kata (artikel populer, email profesional, opini singkat, berita teknologi/budaya). |
| **Audio & Pelafalan** | Fokus pada *connected speech*, *weak forms* (`to`, `for`, `of`), dan pelafalan kata bersuku kata banyak. |
| **Passing Grade Ujian Unit** | **80%** (minimal 8 benar dari 10 soal acak, diambil dari pool **23 soal**). |

**Catatan status implementasi (14 Des 2026):** 8 unit × 4 lesson; jumlah soal L1 7, L2 7, L3 6, L4 8; pool 23 soal; **5 kartu kosakata/unit** (40 kata/level); rata-rata bacaan **99 kata** (target 130–220 belum tercapai). Prompt hasil generate untuk B1+ sudah Bahasa Inggris, tetapi prompt/penjelasan dari seed (grammar, dialogue, reading) masih Bahasa Indonesia, sehingga target 50/50 belum konsisten. Target di tabel atas tetap menjadi roadmap.

### Capaian Belajar (CEFR B1 Can-Do)
- Membedakan penggunaan `Present Perfect` vs `Simple Past` serta menggabungkan *narrative tenses* (`Past Continuous` & `Past Perfect`).
- Menggunakan kalimat pengandaian (`Zero, First, Second Conditional`) untuk situasi nyata dan imajiner.
- Memahami dan membentuk `Passive Voice` pada teks berita dan proses kerja.
- Menggunakan `Relative Clauses` (`who, which, that, where, whose`) dan `Reported Speech`.
- Memahami makna 50+ *phrasal verbs* paling sering dipakai dalam percakapan dan listening TOEFL.

## 2. Silabus Lengkap Level B1 (8 Unit Berurutan)

Unit **B1-U8** memiliki flag `isLevelCapstone: true` — lulus ujian unit ini otomatis membuka **Level B2**.

| Unit | Judul Unit | Fokus Kosakata & Topik | Fokus Grammar | Target Reading & Listening |
| :--- | :--- | :--- | :--- | :--- |
| **B1-U1** | **Time & Experience** | Karier, proyek, pencapaian, durasi waktu (`for`, `since`) | `Present Perfect` vs `Simple Past`, `Present Perfect Continuous` (`have been + V-ing`) | Wawancara singkat tentang perjalanan karier; membaca profil tokoh/startup. |
| **B1-U2** | **Telling Detailed Stories** | Kronologi kejadian, berita, pengalaman berkesan | `Narrative Tenses`: `Simple Past` + `Past Continuous` + `Past Perfect` (`had + V3`), `used to` | Dialog menceritakan insiden perjalanan; membaca artikel cerita kejadian nyata. |
| **B1-U3** | **What If? (Conditionals)** | Pengambilan keputusan, keuangan pribadi, skenario kerja | `Zero`, `First` (`if + present, will`), dan `Second Conditional` (`if + past, would`), `unless` | Diskusi 2 rekan tentang rencana bisnis; membaca artikel "What if we worked 4 days a week?". |
| **B1-U4** | **How Things Are Made** | Teknologi, manufaktur, lingkungan, berita sains populer | `Passive Voice` (`Present, Past, Future, Modal Passive`), `by + agent` | Monolog singkat tentang proses daur ulang/kopi; membaca teks informatif ala ensiklopedia. |
| **B1-U5** | **Sharing What Others Said** | Komunikasi kantor, rapat, klarifikasi informasi | `Reported Speech` (*statements, questions, commands*), `say` vs `tell`, `Indirect Questions` (`Could you tell me where...`) | Percakapan telepon kantor & pesan yang diteruskan; membaca ringkasan hasil rapat. |
| **B1-U6** | **Describing with Precision** | Produk, tempat, inovasi, definisi konsep | `Defining` & `Non-Defining Relative Clauses` (`who, which, that, whose, where`) | Audio ulasan kota/teknologi; membaca teks deskriptif ilmiah populer. |
| **B1-U7** | **Phrasal Verbs & Collocations** | Frasa kerja sehari-hari (`give up, figure out, put off, run out of, look forward to`), `make` vs `do` | Separable vs Inseparable `Phrasal Verbs`, *prepositional verbs* | Dialog kasual kampus/kantor penuh *phrasal verbs* (persiapan TOEFL Listening Part A); membaca email tim. |
| **B1-U8** | **Opinions, Contrast & B1 Mastery** *(Capstone)* | Debat ringan, pro-kontra, kerja jarak jauh, pendidikan | Connectors tingkat menengah (`however, although, despite, in spite of, whereas, therefore`) | Dialog dua pendapat berbeda; membaca artikel opini 200 kata + **B1 Capstone Exam (Buka Level B2)**. |

## 3. Struktur Wajib 4 Lesson per Unit

1. **Lesson 1 (`focus: "vocab"`):** 3 kartu `vocab_intro` (IPA, contoh kalimat akademik/kerja), 2 soal `audio_match`, 2 soal `multiple_choice` — **7 soal**.
2. **Lesson 2 (`focus: "listening"`):** 2 kartu `vocab_intro` tambahan, 2 soal `audio_match`, 2 soal `sentence_builder`, 1 soal `listening_dialogue` — **7 soal**.
3. **Lesson 3 (`focus: "reading"`):** 2 soal `fill_in_blank`, 2 soal `sentence_builder`, 2 soal `reading_passage` — **6 soal**.
4. **Lesson 4 (`focus: "mixed"`):** 8 soal campuran (2 `multiple_choice`, 1 `audio_match`, 2 `fill_in_blank`, 1 `sentence_builder`, 1 `listening_dialogue`, 1 `reading_passage`) — **8 soal**.
5. **Unit Mastery Exam:** pool **23 soal**, 10 soal acak per percobaan, passing grade **80%**.

Varian fokus level tetap dijaga lewat isi seed; jumlah soal mengikuti struktur generik builder di atas.

## 4. Aturan Kualitas Soal & Distractor (Khusus B1)

- Targetkan kesalahan klasik B1 & jebakan awal TOEFL: `Despite` + noun vs `Although` + clause, `Indirect Questions` tanpa inversi (*"where the station is"*), `Present Perfect` tidak memakai waktu lampau spesifik (*"yesterday"*), serta *phrasal verbs* bermiripan (`put off` vs `put out`).

## 5. Contoh Seed JSON Siap Pakai (B1 Unit 7 — Phrasal Verbs & Listening)

```json
{
  "id": "b1-u7-l2",
  "title": "Phrasal Verbs dalam Percakapan",
  "subtitle": "Memahami makna idiomatik phrasal verbs yang sering muncul di dialog kerja & TOEFL",
  "focus": "listening",
  "estimatedMinutes": 7,
  "xpReward": 20,
  "exercises": [
    {
      "id": "b1-u7-l2-ex1",
      "type": "vocab_intro",
      "prompt": "Pelajari phrasal verb penting ini dan dengarkan pelafalannya",
      "vocabCard": {
        "id": "v-b1-put-off",
        "word": "Put off",
        "ipa": "/pʊt ɔːf/",
        "indoGuide": "put OF",
        "meaningId": "Menunda (postpone)",
        "partOfSpeech": "phrase",
        "exampleEn": "We had to put off the meeting until Friday.",
        "exampleId": "Kami harus menunda rapatnya sampai hari Jumat.",
        "audioUrl": null
      },
      "correctAnswer": "acknowledged",
      "explanation": "'Put off' adalah sinonim kasual dari 'postpone' dan sangat sering muncul di TOEFL Listening Part A.",
      "skillTag": "vocab"
    },
    {
      "id": "b1-u7-l2-ex2",
      "type": "listening_dialogue",
      "prompt": "Listen to the conversation. What does the woman imply?",
      "dialogue": [
        { "speaker": "A", "genderHint": "male", "text": "Are we still presenting the quarterly report this afternoon?" },
        { "speaker": "B", "genderHint": "female", "text": "The manager just called. She wants us to put it off until Monday so we can double-check the numbers." }
      ],
      "options": [
        "The presentation has been canceled permanently.",
        "The presentation will be delayed until Monday.",
        "The manager will present the report herself.",
        "The numbers are already completely verified."
      ],
      "correctAnswer": "The presentation will be delayed until Monday.",
      "explanation": "'Put it off until Monday' berarti menunda presentasi sampai hari Senin (delayed).",
      "skillTag": "listening"
    },
    {
      "id": "b1-u7-l2-ex3",
      "type": "fill_in_blank",
      "prompt": "Complete the sentence: ___ the heavy rain, the outdoor event continued as planned.",
      "options": ["Although", "Despite", "However", "Because"],
      "correctAnswer": "Despite",
      "explanation": "'the heavy rain' adalah frasa kata benda (noun phrase), sehingga wajib memakai 'Despite', bukan 'Although' (yang butuh subjek + kata kerja).",
      "skillTag": "grammar"
    }
  ]
}
```
