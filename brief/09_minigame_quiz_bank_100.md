# Bank 100 Soal Pilihan Ganda — Mini Games Multiplayer (`quiz-bank-100.json`)

Dokumen ini berisi **100 soal pilihan ganda (4 opsi A/B/C/D)** siap pakai untuk fitur Mini Games Multiplayer **LinguaQuest**. AI Coding Agent dapat langsung menyalin array JSON di bawah ini ke dalam file `src/data/minigames/quiz-bank-100.json`.

### Distribusi 100 Soal Berdasarkan Level CEFR
| Level CEFR | Jumlah Soal | Rentang ID | Fokus Materi |
| :--- | :--- | :--- | :--- |
| **A1 (Beginner)** | 16 Soal | `mg-001` – `mg-016` | Kosakata dasar, `to be`, `a/an`, Simple Present, preposisi dasar |
| **A2 (Elementary)** | 17 Soal | `mg-017` – `mg-033` | Simple Past, Future (`will`/`going to`), Comparatives, Modals dasar |
| **B1 (Intermediate)** | 17 Soal | `mg-034` – `mg-050` | Present Perfect, Conditionals 1–2, Passive Voice, Phrasal Verbs |
| **B2 (Upper-Intermediate)** | 17 Soal | `mg-051` – `mg-067` | Reduced Clauses, Third Conditional, Parallelism, Academic Vocab (AWL) |
| **C1 (Advanced)** | 17 Soal | `mg-068` – `mg-084` | Inversion, Subjunctive, Formal Collocations, Subtle Grammar |
| **C2 (Proficiency)** | 16 Soal | `mg-085` – `mg-100` | Lexical Precision, Connotation, Idioms, Stylistic Nuance |
| **Total** | **100 Soal** | `mg-001` – `mg-100` | Siap diacak 20 soal per room berdasarkan Midpoint Level |

---

## Dataset JSON Lengkap (100 Soal)

```json
[
  {
    "id": "mg-001",
    "level": "A1",
    "category": "grammar",
    "prompt": "She ___ a doctor at the city hospital.",
    "options": { "A": "am", "B": "is", "C": "are", "D": "be" },
    "correctOption": "B",
    "explanation": "Subjek tunggal orang ketiga (She) menggunakan 'is'."
  },
  {
    "id": "mg-002",
    "level": "A1",
    "category": "grammar",
    "prompt": "I eat ___ apple every morning.",
    "options": { "A": "a", "B": "an", "C": "the", "D": "some" },
    "correctOption": "B",
    "explanation": "Gunakan 'an' sebelum kata benda tunggal yang diawali bunyi vokal."
  },
  {
    "id": "mg-003",
    "level": "A1",
    "category": "vocab",
    "prompt": "What is the opposite of 'expensive'?",
    "options": { "A": "Heavy", "B": "Fast", "C": "Cheap", "D": "Tall" },
    "correctOption": "C",
    "explanation": "'Expensive' (mahal) berlawanan arti dengan 'cheap' (murah)."
  },
  {
    "id": "mg-004",
    "level": "A1",
    "category": "grammar",
    "prompt": "My brother ___ football every Sunday.",
    "options": { "A": "play", "B": "plays", "C": "playing", "D": "played" },
    "correctOption": "B",
    "explanation": "Simple Present dengan subjek tunggal 'My brother' (He) memerlukan akhiran '-s'."
  },
  {
    "id": "mg-005",
    "level": "A1",
    "category": "grammar",
    "prompt": "___ there two books on the desk?",
    "options": { "A": "Is", "B": "Am", "C": "Are", "D": "Do" },
    "correctOption": "C",
    "explanation": "Benda jamak ('two books') menggunakan 'Are there'."
  },
  {
    "id": "mg-006",
    "level": "A1",
    "category": "vocab",
    "prompt": "Which word is a day of the week?",
    "options": { "A": "January", "B": "Wednesday", "C": "Winter", "D": "Morning" },
    "correctOption": "B",
    "explanation": "Wednesday (Rabu) adalah nama hari dalam seminggu."
  },
  {
    "id": "mg-007",
    "level": "A1",
    "category": "grammar",
    "prompt": "They ___ live in Bandung; they live in Bogor.",
    "options": { "A": "doesn't", "B": "aren't", "C": "don't", "D": "isn't" },
    "correctOption": "C",
    "explanation": "Kalimat negatif Simple Present untuk subjek 'They' memakai 'don't'."
  },
  {
    "id": "mg-008",
    "level": "A1",
    "category": "grammar",
    "prompt": "The cat is sleeping ___ the sofa.",
    "options": { "A": "on", "B": "at", "C": "to", "D": "into" },
    "correctOption": "A",
    "explanation": "Preposisi 'on' digunakan untuk posisi di atas permukaan."
  },
  {
    "id": "mg-009",
    "level": "A1",
    "category": "vocab",
    "prompt": "My mother's sister is my ___.",
    "options": { "A": "uncle", "B": "cousin", "C": "aunt", "D": "niece" },
    "correctOption": "C",
    "explanation": "Saudara perempuan dari ibu disebut 'aunt' (bibi/tante)."
  },
  {
    "id": "mg-010",
    "level": "A1",
    "category": "grammar",
    "prompt": "Look! It ___ outside right now.",
    "options": { "A": "rains", "B": "rain", "C": "is raining", "D": "rained" },
    "correctOption": "C",
    "explanation": "'Look!' dan 'right now' menandakan kejadian sedang berlangsung (Present Continuous)."
  },
  {
    "id": "mg-011",
    "level": "A1",
    "category": "grammar",
    "prompt": "How ___ water do you drink a day?",
    "options": { "A": "many", "B": "much", "C": "any", "D": "few" },
    "correctOption": "B",
    "explanation": "'Water' adalah uncountable noun, sehingga menggunakan 'How much'."
  },
  {
    "id": "mg-012",
    "level": "A1",
    "category": "vocab",
    "prompt": "You buy medicine at a ___.",
    "options": { "A": "bakery", "B": "library", "C": "pharmacy", "D": "garage" },
    "correctOption": "C",
    "explanation": "'Pharmacy' (apotek) adalah tempat membeli obat."
  },
  {
    "id": "mg-013",
    "level": "A1",
    "category": "grammar",
    "prompt": "___ you speak English?",
    "options": { "A": "Are", "B": "Does", "C": "Can", "D": "Has" },
    "correctOption": "C",
    "explanation": "'Can you speak...' menanyakan kemampuan."
  },
  {
    "id": "mg-014",
    "level": "A1",
    "category": "grammar",
    "prompt": "This is my bag, and that one is ___ bag.",
    "options": { "A": "she", "B": "her", "C": "hers", "D": "him" },
    "correctOption": "B",
    "explanation": "Possessive adjective sebelum kata benda ('bag') adalah 'her'."
  },
  {
    "id": "mg-015",
    "level": "A1",
    "category": "grammar",
    "prompt": "We ___ at home yesterday evening.",
    "options": { "A": "was", "B": "were", "C": "are", "D": "be" },
    "correctOption": "B",
    "explanation": "Bentuk lampau 'to be' untuk subjek jamak 'We' adalah 'were'."
  },
  {
    "id": "mg-016",
    "level": "A1",
    "category": "vocab",
    "prompt": "Which meal do people usually eat in the morning?",
    "options": { "A": "Dinner", "B": "Lunch", "C": "Breakfast", "D": "Supper" },
    "correctOption": "C",
    "explanation": "'Breakfast' adalah sarapan pagi."
  },
  {
    "id": "mg-017",
    "level": "A2",
    "category": "grammar",
    "prompt": "Did you ___ to the concert last night?",
    "options": { "A": "went", "B": "go", "C": "going", "D": "gone" },
    "correctOption": "B",
    "explanation": "Setelah 'Did', kata kerja harus kembali ke bentuk dasar (V1: 'go')."
  },
  {
    "id": "mg-018",
    "level": "A2",
    "category": "grammar",
    "prompt": "Today's weather is ___ than yesterday.",
    "options": { "A": "bad", "B": "badder", "C": "worse", "D": "worst" },
    "correctOption": "C",
    "explanation": "Bentuk komparatif tidak beraturan dari 'bad' adalah 'worse'."
  },
  {
    "id": "mg-019",
    "level": "A2",
    "category": "grammar",
    "prompt": "She ___ bought a new laptop yesterday.",
    "options": { "A": "has", "B": "did", "C": "already", "D": "(no auxiliary needed)" },
    "correctOption": "D",
    "explanation": "Kalimat positif Simple Past dengan waktu spesifik 'yesterday' langsung memakai V2 ('bought')."
  },
  {
    "id": "mg-020",
    "level": "A2",
    "category": "grammar",
    "prompt": "You ___ smoke inside the hospital. It is strictly forbidden.",
    "options": { "A": "don't have to", "B": "mustn't", "C": "should", "D": "might" },
    "correctOption": "B",
    "explanation": "'Mustn't' menyatakan larangan keras, sedangkan 'don't have to' berarti tidak wajib."
  },
  {
    "id": "mg-021",
    "level": "A2",
    "category": "vocab",
    "prompt": "The train was delayed, so we arrived ___.",
    "options": { "A": "early", "B": "late", "C": "loudly", "D": "cheaply" },
    "correctOption": "B",
    "explanation": "'Delayed' berarti tertunda, sehingga menyebabkan tiba terlambat ('late')."
  },
  {
    "id": "mg-022",
    "level": "A2",
    "category": "grammar",
    "prompt": "This suitcase is ___ heavy for me to carry alone.",
    "options": { "A": "enough", "B": "too", "C": "many", "D": "much" },
    "correctOption": "B",
    "explanation": "Pola 'too + adjective + to + verb' berarti terlalu berat untuk diangkat."
  },
  {
    "id": "mg-023",
    "level": "A2",
    "category": "grammar",
    "prompt": "We ___ visit our grandparents next weekend. We already bought the tickets.",
    "options": { "A": "are going to", "B": "were", "C": "did", "D": "have" },
    "correctOption": "A",
    "explanation": "'be going to' digunakan untuk rencana masa depan yang sudah diputuskan sebelumnya."
  },
  {
    "id": "mg-024",
    "level": "A2",
    "category": "grammar",
    "prompt": "Have you ___ tried Japanese ramen?",
    "options": { "A": "never", "B": "ever", "C": "yet", "D": "since" },
    "correctOption": "B",
    "explanation": "'Ever' digunakan dalam kalimat tanya Present Perfect untuk menanyakan pengalaman."
  },
  {
    "id": "mg-025",
    "level": "A2",
    "category": "vocab",
    "prompt": "If you have a toothache, you should see a ___.",
    "options": { "A": "mechanic", "B": "dentist", "C": "chef", "D": "pilot" },
    "correctOption": "B",
    "explanation": "Sakit gigi ('toothache') ditangani oleh dokter gigi ('dentist')."
  },
  {
    "id": "mg-026",
    "level": "A2",
    "category": "grammar",
    "prompt": "Mount Everest is the ___ mountain in the world.",
    "options": { "A": "high", "B": "higher", "C": "highest", "D": "most high" },
    "correctOption": "C",
    "explanation": "Superlative untuk kata sifat 1 suku kata ('high') adalah 'the highest'."
  },
  {
    "id": "mg-027",
    "level": "A2",
    "category": "grammar",
    "prompt": "I stayed at home ___ it was raining heavily.",
    "options": { "A": "so", "B": "but", "C": "because", "D": "or" },
    "correctOption": "C",
    "explanation": "'Because' menghubungkan akibat dengan sebabnya."
  },
  {
    "id": "mg-028",
    "level": "A2",
    "category": "grammar",
    "prompt": "That blue umbrella is not yours; it is ___.",
    "options": { "A": "my", "B": "me", "C": "mine", "D": "I" },
    "correctOption": "C",
    "explanation": "Possessive pronoun yang berdiri sendiri tanpa kata benda adalah 'mine'."
  },
  {
    "id": "mg-029",
    "level": "A2",
    "category": "vocab",
    "prompt": "Could you please ___ me your pen for a second?",
    "options": { "A": "borrow", "B": "lend", "C": "spend", "D": "pay" },
    "correctOption": "B",
    "explanation": "'Lend' berarti meminjamkan kepada orang lain; 'borrow' berarti meminjam dari orang lain."
  },
  {
    "id": "mg-030",
    "level": "A2",
    "category": "grammar",
    "prompt": "She ___ dinner when the phone rang.",
    "options": { "A": "cooks", "B": "cooked", "C": "was cooking", "D": "has cooked" },
    "correctOption": "C",
    "explanation": "Past Continuous ('was cooking') menyatakan aktivitas yang sedang berlangsung saat kejadian lain menyela."
  },
  {
    "id": "mg-031",
    "level": "A2",
    "category": "grammar",
    "prompt": "You look tired. You ___ get some rest.",
    "options": { "A": "should", "B": "mustn't", "C": "can't", "D": "didn't" },
    "correctOption": "A",
    "explanation": "'Should' digunakan untuk memberikan saran yang baik."
  },
  {
    "id": "mg-032",
    "level": "A2",
    "category": "vocab",
    "prompt": "We need to check in at the airport two hours before our ___.",
    "options": { "A": "flight", "B": "platform", "C": "highway", "D": "harbor" },
    "correctOption": "A",
    "explanation": "Penerbangan di bandara disebut 'flight'."
  },
  {
    "id": "mg-033",
    "level": "A2",
    "category": "grammar",
    "prompt": "I haven't finished my homework ___.",
    "options": { "A": "already", "B": "just", "C": "yet", "D": "ever" },
    "correctOption": "C",
    "explanation": "'Yet' dipakai di akhir kalimat negatif Present Perfect ('belum selesai')."
  },
  {
    "id": "mg-034",
    "level": "B1",
    "category": "grammar",
    "prompt": "___ the heavy traffic, we arrived at the meeting on time.",
    "options": { "A": "Although", "B": "Despite", "C": "However", "D": "Because" },
    "correctOption": "B",
    "explanation": "'Despite' diikuti frasa kata benda ('the heavy traffic'), bukan klausa lengkap."
  },
  {
    "id": "mg-035",
    "level": "B1",
    "category": "grammar",
    "prompt": "Could you tell me where ___?",
    "options": { "A": "is the nearest bank", "B": "the nearest bank is", "C": "does the nearest bank", "D": "was the nearest bank" },
    "correctOption": "B",
    "explanation": "Indirect question menggunakan urutan kalimat berita: subjek ('the nearest bank') lalu kata kerja ('is')."
  },
  {
    "id": "mg-036",
    "level": "B1",
    "category": "vocab",
    "prompt": "The manager decided to 'put off' the presentation until Friday. What does 'put off' mean?",
    "options": { "A": "Cancel permanently", "B": "Postpone", "C": "Finish early", "D": "Present loudly" },
    "correctOption": "B",
    "explanation": "'Put off' adalah phrasal verb yang berarti menunda ('postpone')."
  },
  {
    "id": "mg-037",
    "level": "B1",
    "category": "grammar",
    "prompt": "If I ___ more free time, I would learn to play the piano.",
    "options": { "A": "have", "B": "had", "C": "will have", "D": "am having" },
    "correctOption": "B",
    "explanation": "Second Conditional untuk situasi imajiner saat ini: 'If + Simple Past (had), would + V1'."
  },
  {
    "id": "mg-038",
    "level": "B1",
    "category": "grammar",
    "prompt": "This bridge ___ in 1985 by a famous architect.",
    "options": { "A": "built", "B": "is building", "C": "was built", "D": "has built" },
    "correctOption": "C",
    "explanation": "Kalimat pasif lampau (Past Simple Passive): 'was + V3 (built)'."
  },
  {
    "id": "mg-039",
    "level": "B1",
    "category": "grammar",
    "prompt": "By the time we reached the cinema, the movie ___ already started.",
    "options": { "A": "has", "B": "was", "C": "had", "D": "did" },
    "correctOption": "C",
    "explanation": "Past Perfect ('had + V3') menyatakan kejadian yang selesai lebih dulu sebelum kejadian lampau lain."
  },
  {
    "id": "mg-040",
    "level": "B1",
    "category": "grammar",
    "prompt": "The colleague ___ laptop was stolen reported it to security.",
    "options": { "A": "who", "B": "which", "C": "whose", "D": "whom" },
    "correctOption": "C",
    "explanation": "'Whose' adalah relative pronoun yang menunjukkan kepemilikan ('laptop miliknya')."
  },
  {
    "id": "mg-041",
    "level": "B1",
    "category": "vocab",
    "prompt": "We have ___ milk, so we need to buy some on the way home.",
    "options": { "A": "run out of", "B": "looked after", "C": "turned up", "D": "broken into" },
    "correctOption": "A",
    "explanation": "'Run out of' berarti kehabisan persediaan."
  },
  {
    "id": "mg-042",
    "level": "B1",
    "category": "grammar",
    "prompt": "She has worked for this company ___ five years.",
    "options": { "A": "since", "B": "for", "C": "during", "D": "from" },
    "correctOption": "B",
    "explanation": "'For' digunakan untuk durasi waktu ('five years'), sedangkan 'since' untuk titik awal waktu."
  },
  {
    "id": "mg-043",
    "level": "B1",
    "category": "grammar",
    "prompt": "He told me that he ___ call me the next day.",
    "options": { "A": "will", "B": "would", "C": "can", "D": "shall" },
    "correctOption": "B",
    "explanation": "Dalam Reported Speech lampau ('told'), 'will' berubah menjadi 'would'."
  },
  {
    "id": "mg-044",
    "level": "B1",
    "category": "vocab",
    "prompt": "Which collocation is correct?",
    "options": { "A": "make a decision", "B": "do a decision", "C": "make a homework", "D": "do a mistake" },
    "correctOption": "A",
    "explanation": "Kolokasi yang benar adalah 'make a decision', 'do homework', dan 'make a mistake'."
  },
  {
    "id": "mg-045",
    "level": "B1",
    "category": "grammar",
    "prompt": "I ___ live in Surabaya when I was a child, but now I live in Jakarta.",
    "options": { "A": "use to", "B": "used to", "C": "am used to", "D": "using to" },
    "correctOption": "B",
    "explanation": "'Used to + V1' menyatakan kebiasaan atau keadaan di masa lalu yang kini tidak lagi terjadi."
  },
  {
    "id": "mg-046",
    "level": "B1",
    "category": "grammar",
    "prompt": "You won't pass the driving test ___ you practice regularly.",
    "options": { "A": "if", "B": "unless", "C": "because", "D": "so that" },
    "correctOption": "B",
    "explanation": "'Unless' berarti 'jika tidak' (if not)."
  },
  {
    "id": "mg-047",
    "level": "B1",
    "category": "vocab",
    "prompt": "I'm really looking forward to ___ you at the conference.",
    "options": { "A": "meet", "B": "meeting", "C": "met", "D": "meets" },
    "correctOption": "B",
    "explanation": "'Look forward to' diikuti oleh kata benda atau gerund ('V-ing')."
  },
  {
    "id": "mg-048",
    "level": "B1",
    "category": "grammar",
    "prompt": "The email ___ yet, so please wait a few minutes.",
    "options": { "A": "hasn't sent", "B": "hasn't been sent", "C": "didn't send", "D": "isn't sending" },
    "correctOption": "B",
    "explanation": "Email adalah objek yang dikirim → Present Perfect Passive: 'hasn't been sent'."
  },
  {
    "id": "mg-049",
    "level": "B1",
    "category": "vocab",
    "prompt": "Can you help me 'figure out' how this software works?",
    "options": { "A": "Delete", "B": "Understand/solve", "C": "Purchase", "D": "Ignore" },
    "correctOption": "B",
    "explanation": "'Figure out' berarti memahami atau menemukan solusi atas sesuatu."
  },
  {
    "id": "mg-050",
    "level": "B1",
    "category": "grammar",
    "prompt": "She is interested ___ learning data science.",
    "options": { "A": "on", "B": "at", "C": "in", "D": "for" },
    "correctOption": "C",
    "explanation": "Pasangan preposisi tetap untuk 'interested' adalah 'in'."
  },
  {
    "id": "mg-051",
    "level": "B2",
    "category": "grammar",
    "prompt": "The artifacts ___ during the 1998 excavation are now displayed in the museum.",
    "options": { "A": "discovering", "B": "discovered", "C": "were discovered", "D": "which discovering" },
    "correctOption": "B",
    "explanation": "Reduced passive relative clause dari 'which were discovered' cukup memakai past participle 'discovered'."
  },
  {
    "id": "mg-052",
    "level": "B2",
    "category": "grammar",
    "prompt": "If she had checked the schedule earlier, she ___ the flight.",
    "options": { "A": "wouldn't miss", "B": "wouldn't have missed", "C": "didn't miss", "D": "won't miss" },
    "correctOption": "B",
    "explanation": "Third Conditional (pengandaian masa lalu): 'If + had + V3, would(n't) have + V3'."
  },
  {
    "id": "mg-053",
    "level": "B2",
    "category": "grammar",
    "prompt": "The collection of rare manuscripts ___ insured for two million dollars.",
    "options": { "A": "are", "B": "were", "C": "is", "D": "have been" },
    "correctOption": "C",
    "explanation": "Subjek intinya adalah 'The collection' (tunggal), bukan 'manuscripts', sehingga memakai 'is'."
  },
  {
    "id": "mg-054",
    "level": "B2",
    "category": "grammar",
    "prompt": "The street is completely wet this morning. It ___ heavily last night.",
    "options": { "A": "must rain", "B": "must have rained", "C": "can't rain", "D": "should have rained" },
    "correctOption": "B",
    "explanation": "'Must have + V3' menyatakan deduksi kuat tentang kejadian di masa lalu berdasarkan bukti saat ini."
  },
  {
    "id": "mg-055",
    "level": "B2",
    "category": "grammar",
    "prompt": "She enjoys hiking, photography, and ___ local cuisines.",
    "options": { "A": "to taste", "B": "tastes", "C": "tasting", "D": "tasted" },
    "correctOption": "C",
    "explanation": "Parallel structure menuntut bentuk gramatikal seragam: 'hiking, photography, and tasting'."
  },
  {
    "id": "mg-056",
    "level": "B2",
    "category": "vocab",
    "prompt": "The new policy had a 'significant' impact on reducing carbon emissions. Closest synonym:",
    "options": { "A": "trivial", "B": "considerable", "C": "temporary", "D": "unnoticed" },
    "correctOption": "B",
    "explanation": "'Significant' bermakna besar/berarti, bersinonim erat dengan 'considerable'."
  },
  {
    "id": "mg-057",
    "level": "B2",
    "category": "grammar",
    "prompt": "By next December, our team ___ the entire platform migration.",
    "options": { "A": "will complete", "B": "will have completed", "C": "completes", "D": "has completed" },
    "correctOption": "B",
    "explanation": "'By + waktu masa depan' menggunakan Future Perfect ('will have + V3')."
  },
  {
    "id": "mg-058",
    "level": "B2",
    "category": "grammar",
    "prompt": "I had my laptop ___ at the service center yesterday.",
    "options": { "A": "repair", "B": "repairing", "C": "repaired", "D": "to repair" },
    "correctOption": "C",
    "explanation": "Causative pasif ('have + object + V3') berarti menyuruh orang lain memperbaiki laptop."
  },
  {
    "id": "mg-059",
    "level": "B2",
    "category": "grammar",
    "prompt": "He stopped ___ coffee because it was affecting his sleep.",
    "options": { "A": "to drink", "B": "drinking", "C": "drink", "D": "drank" },
    "correctOption": "B",
    "explanation": "'Stop + V-ing' berarti menghentikan kebiasaan; 'stop + to V1' berarti berhenti sejenak untuk melakukan sesuatu."
  },
  {
    "id": "mg-060",
    "level": "B2",
    "category": "grammar",
    "prompt": "The more you practice listening, ___ it becomes to catch native speakers.",
    "options": { "A": "the easy", "B": "the easier", "C": "easier", "D": "the easiest" },
    "correctOption": "B",
    "explanation": "Double comparative menggunakan pola 'The + comparative..., the + comparative...'."
  },
  {
    "id": "mg-061",
    "level": "B2",
    "category": "vocab",
    "prompt": "Scientists formed a ___ to explain the sudden rise in ocean temperatures.",
    "options": { "A": "hypothesis", "B": "receipt", "C": "luggage", "D": "commute" },
    "correctOption": "A",
    "explanation": "'Hypothesis' adalah dugaan ilmiah awal yang diuji melalui penelitian."
  },
  {
    "id": "mg-062",
    "level": "B2",
    "category": "grammar",
    "prompt": "I wish I ___ spoken more politely during the negotiation.",
    "options": { "A": "have", "B": "had", "C": "would", "D": "was" },
    "correctOption": "B",
    "explanation": "'I wish + Past Perfect (had + V3)' menyatakan penyesalan atas masa lalu."
  },
  {
    "id": "mg-063",
    "level": "B2",
    "category": "grammar",
    "prompt": "Not only ___ late, but he also forgot to bring the slides.",
    "options": { "A": "he arrived", "B": "did he arrive", "C": "arrived he", "D": "he did arrive" },
    "correctOption": "B",
    "explanation": "'Not only' di awal kalimat memicu inversi auxiliary + subjek: 'did he arrive'."
  },
  {
    "id": "mg-064",
    "level": "B2",
    "category": "vocab",
    "prompt": "The startup managed to 'retain' 90% of its subscribers after the price change. What does 'retain' mean?",
    "options": { "A": "Lose", "B": "Keep", "C": "Replace", "D": "Ignore" },
    "correctOption": "B",
    "explanation": "'Retain' berarti mempertahankan atau menjaga agar tetap ada ('keep')."
  },
  {
    "id": "mg-065",
    "level": "B2",
    "category": "grammar",
    "prompt": "___ the instructions carefully, the technician assembled the device in ten minutes.",
    "options": { "A": "Followed", "B": "Following", "C": "Follow", "D": "Follows" },
    "correctOption": "B",
    "explanation": "Subjek ('the technician') melakukan aksi secara aktif → Present Participle 'Following'."
  },
  {
    "id": "mg-066",
    "level": "B2",
    "category": "vocab",
    "prompt": "Which sentence uses 'affect' / 'effect' correctly?",
    "options": {
      "A": "Lack of sleep can effect your focus.",
      "B": "The new law had a positive affect.",
      "C": "Lack of sleep can affect your focus.",
      "D": "The affect of rain was obvious."
    },
    "correctOption": "C",
    "explanation": "'Affect' umumnya kata kerja (memengaruhi), sedangkan 'effect' umumnya kata benda (dampak)."
  },
  {
    "id": "mg-067",
    "level": "B2",
    "category": "grammar",
    "prompt": "Neither the director nor the engineers ___ satisfied with the test results.",
    "options": { "A": "was", "B": "were", "C": "is", "D": "has been" },
    "correctOption": "B",
    "explanation": "Pada 'Neither... nor...', kata kerja mengikuti subjek terdekat ('the engineers' = jamak → 'were')."
  },
  {
    "id": "mg-068",
    "level": "C1",
    "category": "grammar",
    "prompt": "Seldom ___ such a rapid transformation in global supply chains.",
    "options": { "A": "analysts have witnessed", "B": "have analysts witnessed", "C": "did analysts witnessed", "D": "witnessed analysts" },
    "correctOption": "B",
    "explanation": "Adverb negatif/restriktif di awal kalimat ('Seldom') mewajibkan inversi: 'have analysts witnessed'."
  },
  {
    "id": "mg-069",
    "level": "C1",
    "category": "grammar",
    "prompt": "The ethics committee recommended that the clinical trial ___ suspended immediately.",
    "options": { "A": "is", "B": "was", "C": "be", "D": "been" },
    "correctOption": "C",
    "explanation": "Mandative subjunctive setelah 'recommend that' memakai bentuk bare infinitive 'be'."
  },
  {
    "id": "mg-070",
    "level": "C1",
    "category": "grammar",
    "prompt": "___ the board approved the budget earlier, the prototype would already be live.",
    "options": { "A": "If", "B": "Were", "C": "Had", "D": "Should" },
    "correctOption": "C",
    "explanation": "Inverted Third Conditional tanpa 'if' menggunakan 'Had + subject + V3'."
  },
  {
    "id": "mg-071",
    "level": "C1",
    "category": "vocab",
    "prompt": "Cloud computing has become 'ubiquitous' in enterprise software. What does 'ubiquitous' mean?",
    "options": { "A": "Obsolete", "B": "Present everywhere", "C": "Controversial", "D": "Unreliable" },
    "correctOption": "B",
    "explanation": "'Ubiquitous' berarti ada di mana-mana atau sangat lumrah ditemukan."
  },
  {
    "id": "mg-072",
    "level": "C1",
    "category": "grammar",
    "prompt": "Little ___ that the small patch would trigger a system-wide outage.",
    "options": { "A": "the engineers knew", "B": "did the engineers know", "C": "knew the engineers", "D": "have the engineers know" },
    "correctOption": "B",
    "explanation": "'Little' bermakna negatif di awal kalimat memicu inversi 'did + subject + V1'."
  },
  {
    "id": "mg-073",
    "level": "C1",
    "category": "vocab",
    "prompt": "Additional experiments were conducted to ___ the team's initial findings.",
    "options": { "A": "corroborate", "B": "deteriorate", "C": "procrastinate", "D": "evaporate" },
    "correctOption": "A",
    "explanation": "'Corroborate' berarti menguatkan atau mengonfirmasi temuan dengan bukti tambahan."
  },
  {
    "id": "mg-074",
    "level": "C1",
    "category": "grammar",
    "prompt": "The proposal was accepted, ___ with several strict financial conditions.",
    "options": { "A": "albeit", "B": "whereas", "C": "unless", "D": "despite" },
    "correctOption": "A",
    "explanation": "'Albeit' (meskipun) secara tepat menghubungkan frasa pendek tanpa kata kerja ('with several strict conditions')."
  },
  {
    "id": "mg-075",
    "level": "C1",
    "category": "vocab",
    "prompt": "Which collocation best expresses reducing the severity of a risk?",
    "options": { "A": "mitigate risk", "B": "aggravate risk", "C": "fabricate risk", "D": "violate risk" },
    "correctOption": "A",
    "explanation": "'Mitigate risk' adalah kolokasi profesional standar untuk meminimalkan/mengurangi risiko."
  },
  {
    "id": "mg-076",
    "level": "C1",
    "category": "grammar",
    "prompt": "___ you require further documentation, please contact our legal department.",
    "options": { "A": "Had", "B": "Were", "C": "Should", "D": "Did" },
    "correctOption": "C",
    "explanation": "Inverted First Conditional formal ('If you should require...') ditulis 'Should you require...'."
  },
  {
    "id": "mg-077",
    "level": "C1",
    "category": "grammar",
    "prompt": "Hardly had the lecture begun ___ the fire alarm went off.",
    "options": { "A": "than", "B": "when", "C": "then", "D": "while" },
    "correctOption": "B",
    "explanation": "Pasangan korelatif baku untuk 'Hardly / Scarcely' adalah 'when' (sedangkan 'No sooner' berpasangan dengan 'than')."
  },
  {
    "id": "mg-078",
    "level": "C1",
    "category": "vocab",
    "prompt": "A judge must remain completely ___ when evaluating evidence from both parties.",
    "options": { "A": "uninterested", "B": "disinterested", "C": "indifferent", "D": "apathetic" },
    "correctOption": "B",
    "explanation": "'Disinterested' berarti tidak memihak/netral (impartial), sedangkan 'uninterested' berarti tidak tertarik/bosan."
  },
  {
    "id": "mg-079",
    "level": "C1",
    "category": "grammar",
    "prompt": "___ caused the sudden drop in latency was the upgraded caching layer.",
    "options": { "A": "That", "B": "What", "C": "Which", "D": "Who" },
    "correctOption": "B",
    "explanation": "Wh-cleft sentence menggunakan 'What' ('Hal yang menyebabkan...') sebagai subjek klausa."
  },
  {
    "id": "mg-080",
    "level": "C1",
    "category": "vocab",
    "prompt": "Prolonged drought will only ___ the existing water shortage in the region.",
    "options": { "A": "alleviate", "B": "exacerbate", "C": "rectify", "D": "substantiate" },
    "correctOption": "B",
    "explanation": "'Exacerbate' berarti memperburuk masalah yang sudah ada."
  },
  {
    "id": "mg-081",
    "level": "C1",
    "category": "grammar",
    "prompt": "No sooner had the merger been announced ___ the stock price surged.",
    "options": { "A": "when", "B": "than", "C": "that", "D": "before" },
    "correctOption": "B",
    "explanation": "'No sooner' selalu berpasangan dengan 'than'."
  },
  {
    "id": "mg-082",
    "level": "C1",
    "category": "vocab",
    "prompt": "There was a noticeable ___ between the projected revenue and the audited figures.",
    "options": { "A": "discrepancy", "B": "harmony", "C": "consensus", "D": "redundancy" },
    "correctOption": "A",
    "explanation": "'Discrepancy' berarti ketidaksesuaian atau selisih antar dua data/laporan."
  },
  {
    "id": "mg-083",
    "level": "C1",
    "category": "grammar",
    "prompt": "Were the company ___ its pricing model, enterprise adoption might accelerate.",
    "options": { "A": "revise", "B": "to revise", "C": "revised", "D": "revising" },
    "correctOption": "B",
    "explanation": "Formal inverted Second Conditional memakai pola 'Were + subject + to + V1'."
  },
  {
    "id": "mg-084",
    "level": "C1",
    "category": "vocab",
    "prompt": "The new regulation applies to all financial institutions, ___ their country of origin.",
    "options": { "A": "notwithstanding", "B": "moreover", "C": "consequently", "D": "thereby" },
    "correctOption": "A",
    "explanation": "'Notwithstanding' adalah preposisi formal yang berarti 'terlepas dari / meskipun'."
  },
  {
    "id": "mg-085",
    "level": "C2",
    "category": "vocab",
    "prompt": "Despite three failed prototypes, the founder remained remarkably ___ in pursuing a viable design.",
    "options": { "A": "obstinate", "B": "tenacious", "C": "pedantic", "D": "complacent" },
    "correctOption": "B",
    "explanation": "'Tenacious' berkonotasi positif (gigih & pantang menyerah), cocok dengan nada kagum kalimat; 'obstinate' berkonotasi negatif (keras kepala)."
  },
  {
    "id": "mg-086",
    "level": "C2",
    "category": "vocab",
    "prompt": "Winning the price war proved to be a ___ that drained the firm's cash reserves.",
    "options": { "A": "silver lining", "B": "Pyrrhic victory", "C": "watershed moment", "D": "carte blanche" },
    "correctOption": "B",
    "explanation": "'Pyrrhic victory' adalah kemenangan yang memakan biaya/pengorbanan terlalu besar hingga terasa seperti kekalahan."
  },
  {
    "id": "mg-087",
    "level": "C2",
    "category": "grammar",
    "prompt": "So ___ was the author's prose that even seasoned critics struggled to unpack its allusions.",
    "options": { "A": "lucid", "B": "recondite", "C": "banal", "D": "transparent" },
    "correctOption": "B",
    "explanation": "'Recondite' berarti sangat rumit/obscure sehingga sulit dipahami bahkan oleh kritikus berpengalaman."
  },
  {
    "id": "mg-088",
    "level": "C2",
    "category": "vocab",
    "prompt": "Her diplomatic remark—'The budget is certainly optimistic'—is an example of ___.",
    "options": { "A": "hyperbole", "B": "understatement", "C": "onomatopoeia", "D": "alliteration" },
    "correctOption": "B",
    "explanation": "Mengatakan 'optimistic' untuk menyindir anggaran yang sama sekali tidak realistis adalah bentuk 'understatement'."
  },
  {
    "id": "mg-089",
    "level": "C2",
    "category": "grammar",
    "prompt": "Suffice it ___ that the committee's final verdict caught everyone off guard.",
    "options": { "A": "saying", "B": "to say", "C": "said", "D": "say" },
    "correctOption": "B",
    "explanation": "Ungkapan idiomatik formal baku adalah 'Suffice it to say that...' (cukup dikatakan bahwa...)."
  },
  {
    "id": "mg-090",
    "level": "C2",
    "category": "vocab",
    "prompt": "The contract was declared ___ after the court discovered a fraudulent signature.",
    "options": { "A": "part and parcel", "B": "null and void", "C": "by and large", "D": "rank and file" },
    "correctOption": "B",
    "explanation": "Binomial hukum 'null and void' berarti tidak sah dan batal demi hukum."
  },
  {
    "id": "mg-091",
    "level": "C2",
    "category": "vocab",
    "prompt": "Unlike his ___ colleague who wastes hours on minor formatting rules, Leo focuses on substance.",
    "options": { "A": "pragmatic", "B": "pedantic", "C": "magnanimous", "D": "ebullient" },
    "correctOption": "B",
    "explanation": "'Pedantic' menggambarkan seseorang yang terlalu terobsesi pada detail kecil atau aturan sepele."
  },
  {
    "id": "mg-092",
    "level": "C2",
    "category": "grammar",
    "prompt": "Be that ___, we cannot postpone the product launch for a third consecutive quarter.",
    "options": { "A": "as it may", "B": "as it might be", "C": "what it may", "D": "how it is" },
    "correctOption": "A",
    "explanation": "Ungkapan konsesif formal yang tepat adalah 'Be that as it may' (meskipun demikian)."
  },
  {
    "id": "mg-093",
    "level": "C2",
    "category": "vocab",
    "prompt": "The novel captures the anxious ___ of post-industrial society with startling accuracy.",
    "options": { "A": "faux pas", "B": "zeitgeist", "C": "panacea", "D": "caveat" },
    "correctOption": "B",
    "explanation": "'Zeitgeist' adalah kata serapan yang berarti semangat zaman atau iklim intelektual/budaya suatu era."
  },
  {
    "id": "mg-094",
    "level": "C2",
    "category": "vocab",
    "prompt": "While automation boosts efficiency, it is no ___ for poor organizational leadership.",
    "options": { "A": "panacea", "B": "anathema", "C": "dichotomy", "D": "epiphany" },
    "correctOption": "A",
    "explanation": "'Panacea' berarti obat mujarab atau solusi serba bisa untuk segala masalah."
  },
  {
    "id": "mg-095",
    "level": "C2",
    "category": "grammar",
    "prompt": "Try ___ she might, the negotiator could not reconcile the two factions.",
    "options": { "A": "although", "B": "as", "C": "like", "D": "so" },
    "correctOption": "B",
    "explanation": "Struktur fronting konsesif tingkat lanjut: 'Try as + subject + might/may' (sekeras apa pun ia mencoba)."
  },
  {
    "id": "mg-096",
    "level": "C2",
    "category": "vocab",
    "prompt": "His reputation for being ___ earned him admiration, whereas his brother was criticized for being stingy.",
    "options": { "A": "frugal", "B": "profligate", "C": "miserly", "D": "avaricious" },
    "correctOption": "A",
    "explanation": "'Frugal' berkonotasi positif (hemat/bijak mengelola uang), berkontras dengan 'stingy' (pelit)."
  },
  {
    "id": "mg-097",
    "level": "C2",
    "category": "vocab",
    "prompt": "The spokesperson's ___ answers only fueled journalists' suspicions of a cover-up.",
    "options": { "A": "candid", "B": "equivocal", "C": "forthright", "D": "unequivocal" },
    "correctOption": "B",
    "explanation": "'Equivocal' berarti ambigu atau sengaja menghindar dari jawaban jelas."
  },
  {
    "id": "mg-098",
    "level": "C2",
    "category": "grammar",
    "prompt": "Far from ___ the dispute, the memo inadvertently escalated tensions across departments.",
    "options": { "A": "resolve", "B": "resolving", "C": "resolved", "D": "to resolve" },
    "correctOption": "B",
    "explanation": "'Far from' diikuti oleh gerund ('V-ing') untuk menyatakan hasil yang berlawanan dari harapan."
  },
  {
    "id": "mg-099",
    "level": "C2",
    "category": "vocab",
    "prompt": "A single unpatched legacy server proved to be the network's ___.",
    "options": { "A": "Achilles' heel", "B": "Trojan horse", "C": "Midas touch", "D": "swan song" },
    "correctOption": "A",
    "explanation": "'Achilles' heel' berarti satu titik kelemahan fatal pada sistem yang secara keseluruhan kuat."
  },
  {
    "id": "mg-100",
    "level": "C2",
    "category": "vocab",
    "prompt": "The essay presents a ___ critique of algorithmic bias, balancing technical rigor with clarity.",
    "options": { "A": "trenchant", "B": "vacuous", "C": "hackneyed", "D": "desultory" },
    "correctOption": "A",
    "explanation": "'Trenchant' berarti tajam, jernih, dan sangat mengena dalam menyampaikan analisis atau kritik."
  }
]
```
