# Curriculum Content Brief — Level C2 (Proficiency / Kemahiran Penuh)

Dokumen ini adalah panduan penyusunan materi dan pembuatan file `src/data/curriculum/c2.json` untuk **Level C2 (CEFR Mastery / Proficiency)**. Level ini adalah puncak kurikulum: fokus bukan lagi pada aturan grammar dasar, melainkan pada **nuansa stilistika, subteks, ironi, register formal vs kolokial, bacaan sastra/filosofis, dan pemahaman audio cepat lintas aksen**.

## 1. Profil, Aturan Akses Level & Standar Pedagogi C2

| Parameter | Spesifikasi |
| :--- | :--- |
| **Aturan Masuk Level** | **Hanya** terbuka setelah user lulus **C1 Unit 8 Capstone Exam** (tidak bisa langsung dibuka dari Placement Test awal). |
| **Aturan Level Guard** | User di C2 **bebas mundur ke seluruh level A1–C1** kapan saja untuk review atau penguatan. Lulus Unit 6 Capstone menganugerahkan lencana puncak **CEFR C2 Master**. |
| **Bahasa Instruksi & Penjelasan** | **100% Bahasa Inggris** dengan gaya analitis dan presisi tingkat penutur mahir. |
| **Target Kosakata** | ~700–800 kata/frasa tingkat profisiensi (nuansa sinonim halus, *literary & journalistic vocabulary*, *advanced idioms*, *euphemisms*, *metaphors*). |
| **Panjang Teks Reading** | 380–550 kata (esai opini berkelas, kritik sastra, tulisan ilmiah mendalam, kolom editorial). |
| **Audio & Pelafalan** | Memanfaatkan switching aksen Web Speech API (`en-US`, `en-GB`, `en-AU` jika tersedia) pada kecepatan **1.0x–1.15x**; pelafalan kata pinjaman/asing (`bourgeois`, `ennui`, `schadenfreude`, `faux pas`, `zeitgeist`). |
| **Jumlah Unit** | **6 Unit Intensif** (lebih padat dan mendalam). |
| **Passing Grade Ujian Unit** | **80%** (minimal 8 benar dari 10 soal acak, diambil dari pool **23 soal**). |

**Catatan status implementasi (14 Des 2026):** 6 unit × 4 lesson; jumlah soal L1 7, L2 7, L3 6, L4 8; pool 23 soal; **5 kartu kosakata/unit** (30 kata/level); rata-rata bacaan **130 kata** (target 380–550 belum tercapai). Konten seed masih campuran Indonesian; target 100% Inggris belum terpenuhi. Kecepatan audio baru mendukung **1.0× dan 0.68×** (rate 1.15× belum ada). Target di tabel atas tetap menjadi roadmap.

### Capaian Belajar (CEFR C2 Can-Do)
- Memahami hampir segala sesuatu yang dibaca atau didengar secara akurat, termasuk humor halus, sarkasme, dan implikasi budaya.
- Membedakan nuansa tipis antar sinonim (*connotation*, *collocation*, *register*).
- Mengurai sintaksis panjang, elipsis (*ellipsis*), substitusi (*substitution*), dan ambiguitas kalimat.
- Menangkap inti dan argumen tersirat dari monolog atau diskusi cepat lintas aksen Inggris.

## 2. Silabus Lengkap Level C2 (6 Unit Intensif)

Unit **C2-U6** memiliki flag `isLevelCapstone: true` — lulus ujian unit ini menyelesaikan seluruh jalur CEFR dan memberikan lencana **CEFR C2 Master**.

| Unit | Judul Unit | Fokus Kosakata & Topik | Fokus Struktur & Stilistika | Target Reading & Listening |
| :--- | :--- | :--- | :--- | :--- |
| **C2-U1** | **Subtext, Irony & Register Shifting** | *Understatement*, *euphemisms*, nada ironis, transisi formal ↔ idiomatik | *Register appropriateness*, *hedging vs assertion*, *pragmatic implication* | Dialog dengan sarkasme halus atau kritik diplomatis; esai editorial satir ringan. |
| **C2-U2** | **Nuance & Lexical Precision** | Sinonim berkonotasi berbeda (`frugal` vs `stingy`, `stubborn` vs `tenacious`, `notorious` vs `renowned`) | *Fixed expressions*, *binomials* (`by and large`, `part and parcel`, `null and void`) | Latihan memilih kata dengan konotasi paling presisi dalam konteks jurnalistik/akademik. |
| **C2-U3** | **Syntactic Mastery & Ellipsis** | Bahasa hukum populer, esai analitis, narasi kompleks | `Ellipsis & Substitution` (`so`, `not`, `one/ones`, *reduced clauses*), `Fronting`, *resolving syntactic ambiguity* | Bedah paragraf kompleks; memilih parafrasa paling setia secara makna. |
| **C2-U4** | **Cross-Accent & Rapid Listening** | Perbedaan leksikal US vs UK (`trunk/boot`, `resume/CV`, *slang* sopan) | Memahami *fast connected speech* dan perubahan sikap pembicara di tengah argumen | Audio dialog & monolog bergantian aksen `en-US` dan `en-GB` (rate `1.1x`). |
| **C2-U5** | **Metaphors, Idioms & Literary Prose** | Metafora konseptual, alusi budaya/mitologi (`Achilles' heel`, `Pyrrhic victory`, `Pandora's box`) | *Figurative language analysis*, *parallel rhetoric*, *tone shifts* | Kutipan esai sastra/filosofis 450 kata; analisis efek retoris pilihan kata penulis. |
| **C2-U6** | **C2 Capstone & Near-Native Mastery** *(Capstone)* | Sintesis isu global (AI, etika, geopolitik, budaya) | Integrasi seluruh ketajaman sintaksis, leksikal, dan pragmatis | Paket ujian komprehensif akhir untuk meraih lencana **CEFR C2 Master**. |

## 3. Struktur Wajib 4 Lesson per Unit

1. **Lesson 1 (`focus: "vocab"`):** 3 kartu `vocab_intro` (kata/idiom C2, IPA, konotasi), 2 soal `audio_match`, 2 soal `multiple_choice` — **7 soal**.
2. **Lesson 2 (`focus: "listening"`):** 2 kartu `vocab_intro` tambahan, 2 soal `audio_match`, 2 soal `sentence_builder`, 1 soal `listening_dialogue` — **7 soal**.
3. **Lesson 3 (`focus: "reading"`):** 2 soal `fill_in_blank`, 2 soal `sentence_builder`, 2 soal `reading_passage` — **6 soal**.
4. **Lesson 4 (`focus: "mixed"`):** 8 soal campuran (2 `multiple_choice`, 1 `audio_match`, 2 `fill_in_blank`, 1 `sentence_builder`, 1 `listening_dialogue`, 1 `reading_passage`) — **8 soal**.
5. **Unit Mastery Exam:** pool **23 soal**, 10 soal acak per percobaan, passing grade **80%**.

Varian fokus level tetap dijaga lewat isi seed; jumlah soal mengikuti struktur generik builder di atas.

## 4. Aturan Kualitas Soal & Distractor (Khusus C2)

- Hindari soal hafalan definisi mentah: keempat opsi jawaban bisa saja benar secara tata bahasa, tetapi hanya **satu** yang tepat secara **konotasi, kolokasi, atau register**.
- Berikan penjelasan analitis yang menerangkan alasan distractor lain tidak cocok secara nada atau register.

## 5. Contoh Seed JSON Siap Pakai (C2 Unit 2 — Lexical Precision & Subtext)

```json
{
  "id": "c2-u2-l1",
  "title": "Connotation & Precision of Meaning",
  "subtitle": "Distinguish subtle shades of meaning, register, and idiomatic expressions",
  "focus": "vocab",
  "estimatedMinutes": 9,
  "xpReward": 35,
  "exercises": [
    {
      "id": "c2-u2-l1-ex1",
      "type": "vocab_intro",
      "prompt": "Examine this proficiency-level expression and its pronunciation",
      "vocabCard": {
        "id": "v-c2-pyrrhic",
        "word": "Pyrrhic victory",
        "ipa": "/ˌpɪr.ɪk ˈvɪk.tər.i/",
        "indoGuide": "PI-rik VIK-te-ri",
        "meaningId": "Kemenangan yang diperoleh dengan pengorbanan terlalu besar hingga terasa seperti kekalahan",
        "partOfSpeech": "phrase",
        "exampleEn": "Winning the price war proved to be a Pyrrhic victory that drained the company's reserves.",
        "exampleId": "Memenangkan perang harga terbukti menjadi kemenangan semu yang menguras cadangan dana perusahaan.",
        "audioUrl": null
      },
      "correctAnswer": "acknowledged",
      "explanation": "Derived from King Pyrrhus of Epirus. Used in business, journalism, and formal debate to describe a ruinously costly success.",
      "skillTag": "vocab"
    },
    {
      "id": "c2-u2-l1-ex2",
      "type": "multiple_choice",
      "prompt": "Choose the word that best fits the admiring tone of the sentence: Despite three failed prototypes, the founder remained remarkably ___ in pursuing a viable battery design.",
      "options": ["obstinate", "tenacious", "pedantic", "complacent"],
      "correctAnswer": "tenacious",
      "explanation": "'Tenacious' carries a positive, admiring connotation of persistent determination, whereas 'obstinate' implies unreasonable stubbornness.",
      "skillTag": "vocab"
    },
    {
      "id": "c2-u2-l1-ex3",
      "type": "listening_dialogue",
      "prompt": "Listen to the exchange between two colleagues. What is the woman's true opinion of the proposal?",
      "dialogue": [
        { "speaker": "A", "genderHint": "male", "text": "So, what did you think of Marcus's new marketing proposal?" },
        { "speaker": "B", "genderHint": "female", "text": "Well, it certainly doesn't lack ambition—though whether our budget exists in the same universe is another matter entirely." }
      ],
      "options": [
        "She believes the proposal is realistic and well-budgeted.",
        "She thinks the proposal is overly ambitious and financially unrealistic.",
        "She wants Marcus to expand the scope even further.",
        "She has not read the proposal yet."
      ],
      "correctAnswer": "She thinks the proposal is overly ambitious and financially unrealistic.",
      "explanation": "Her understated irony ('whether our budget exists in the same universe') diplomatically signals that the proposal is far too expensive to execute.",
      "skillTag": "listening"
    }
  ]
}
```
