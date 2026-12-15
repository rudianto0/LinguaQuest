# Bank Konten Listening Session — 24 Sesi Lengkap (A1 hingga C2)

Dokumen ini berisi **24 sesi Listening siap pakai** (**4 sesi per level**: 2 Cerita + 2 Percakapan untuk masing-masing level A1, A2, B1, B2, C1, dan C2) lengkap dengan terjemahan Bahasa Indonesia per baris, kosakata kunci (IPA + cara baca Indo), dan 3 pertanyaan pemahaman per sesi. AI Coding Agent dapat langsung menyalin array JSON di bawah ini ke `src/data/listening/sessions.json`.

### Ringkasan 24 Sesi Listening
| Level | Default Rate | Cerita (Story) | Percakapan (Conversation) | Total |
| :--- | :--- | :--- | :--- | :--- |
| **A1** | `0.78x` | `ls-a1-01` (My Morning Routine), `ls-a1-02` (Sunday at the Park) | `ls-a1-03` (Ordering Coffee), `ls-a1-04` (Meeting a New Neighbor) | **4 Sesi** |
| **A2** | `0.86x` | `ls-a2-01` (A Rainy Trip to Bandung), `ls-a2-02` (The Lost Wallet) | `ls-a2-03` (Booking a Hotel Room), `ls-a2-04` (Weekend Movie Plans) | **4 Sesi** |
| **B1** | `0.95x` | `ls-b1-01` (My First Job Interview), `ls-b1-02` (A Missed Train) | `ls-b1-03` (Rescheduling a Team Meeting), `ls-b1-04` (Choosing a New Laptop) | **4 Sesi** |
| **B2** | `1.00x` | `ls-b2-01` (How Coffee Changed Cities), `ls-b2-02` (The Four-Day Workweek Trial) | `ls-b2-03` (Negotiating a Project Deadline), `ls-b2-04` (Debating Remote Work) | **4 Sesi** |
| **C1** | `1.05x` | `ls-c1-01` (The Paradox of Choice), `ls-c1-02` (Resilient Urban Architecture) | `ls-c1-03` (Auditing an AI Hiring Model), `ls-c1-04` (Supply Chain Bottlenecks) | **4 Sesi** |
| **C2** | `1.10x` | `ls-c2-01` (The Art of Strategic Restraint), `ls-c2-02` (Nostalgia and Progress) | `ls-c2-03` (A Diplomatic Critique), `ls-c2-04` (Cross-Accent Editorial Debate) | **4 Sesi** |

---

## Dataset JSON Lengkap (24 Sesi)

```json
[
  {
    "id": "ls-a1-01",
    "level": "A1",
    "format": "story",
    "title": "My Morning Routine",
    "subtitle": "Cerita ringan tentang aktivitas pagi sebelum berangkat kerja",
    "topicTag": "Daily Life",
    "defaultRate": 0.78,
    "estimatedMinutes": 3,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Narrator", "genderHint": "female", "text": "Hello! My name is Rudi.", "translationId": "Halo! Nama saya Rudi." },
      { "id": "l2", "speaker": "Narrator", "genderHint": "female", "text": "I wake up at six o'clock every morning.", "translationId": "Saya bangun jam enam setiap pagi." },
      { "id": "l3", "speaker": "Narrator", "genderHint": "female", "text": "First, I drink a glass of warm water.", "translationId": "Pertama, saya minum segelas air hangat." },
      { "id": "l4", "speaker": "Narrator", "genderHint": "female", "text": "Then, I eat bread and eggs for breakfast.", "translationId": "Lalu, saya makan roti dan telur untuk sarapan." },
      { "id": "l5", "speaker": "Narrator", "genderHint": "female", "text": "At seven thirty, I take the bus to my office.", "translationId": "Jam tujuh tiga puluh, saya naik bus ke kantor saya." }
    ],
    "keyVocab": [
      { "word": "Wake up", "ipa": "/weɪk ʌp/", "indoGuide": "weik AP", "meaningId": "Bangun tidur" },
      { "word": "Breakfast", "ipa": "/ˈbrek.fəst/", "indoGuide": "BREK-fest", "meaningId": "Sarapan" },
      { "word": "Office", "ipa": "/ˈɔː.fɪs/", "indoGuide": "O-fis", "meaningId": "Kantor" }
    ],
    "questions": [
      { "id": "q1", "prompt": "What time does Rudi wake up?", "options": { "A": "At 5:00", "B": "At 6:00", "C": "At 7:00", "D": "At 7:30" }, "correctOption": "B", "explanation": "Rudi berkata: 'I wake up at six o'clock every morning.'" },
      { "id": "q2", "prompt": "What does Rudi drink first?", "options": { "A": "Coffee", "B": "Milk", "C": "Warm water", "D": "Tea" }, "correctOption": "C", "explanation": "Ia minum segelas air hangat ('a glass of warm water')." },
      { "id": "q3", "prompt": "How does Rudi go to his office?", "options": { "A": "By bus", "B": "By car", "C": "On foot", "D": "By train" }, "correctOption": "A", "explanation": "Di kalimat terakhir: 'I take the bus to my office.'" }
    ]
  },
  {
    "id": "ls-a1-02",
    "level": "A1",
    "format": "story",
    "title": "Sunday at the Park",
    "subtitle": "Cerita santai tentang hari Minggu bersama keluarga di taman",
    "topicTag": "Family",
    "defaultRate": 0.78,
    "estimatedMinutes": 3,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Narrator", "genderHint": "male", "text": "Today is Sunday, and the weather is sunny.", "translationId": "Hari ini hari Minggu, dan cuacanya cerah." },
      { "id": "l2", "speaker": "Narrator", "genderHint": "male", "text": "Siti goes to the city park with her little brother.", "translationId": "Siti pergi ke taman kota bersama adik laki-lakinya." },
      { "id": "l3", "speaker": "Narrator", "genderHint": "male", "text": "They sit under a big green tree.", "translationId": "Mereka duduk di bawah pohon hijau yang besar." },
      { "id": "l4", "speaker": "Narrator", "genderHint": "male", "text": "Siti reads a book, and her brother plays with a red ball.", "translationId": "Siti membaca buku, dan adiknya bermain bola merah." },
      { "id": "l5", "speaker": "Narrator", "genderHint": "male", "text": "They are very happy today.", "translationId": "Mereka sangat senang hari ini." }
    ],
    "keyVocab": [
      { "word": "Sunny", "ipa": "/ˈsʌn.i/", "indoGuide": "SA-ni", "meaningId": "Cerah" },
      { "word": "Tree", "ipa": "/triː/", "indoGuide": "trii", "meaningId": "Pohon" },
      { "word": "Under", "ipa": "/ˈʌn.dər/", "indoGuide": "AN-der", "meaningId": "Di bawah" }
    ],
    "questions": [
      { "id": "q1", "prompt": "How is the weather on Sunday?", "options": { "A": "Rainy", "B": "Cold", "C": "Sunny", "D": "Windy" }, "correctOption": "C", "explanation": "Teks menyebutkan: 'the weather is sunny.'" },
      { "id": "q2", "prompt": "What does Siti do at the park?", "options": { "A": "She sleeps", "B": "She reads a book", "C": "She swims", "D": "She cooks" }, "correctOption": "B", "explanation": "Siti membaca buku ('Siti reads a book')." },
      { "id": "q3", "prompt": "What color is the brother's ball?", "options": { "A": "Blue", "B": "Green", "C": "Yellow", "D": "Red" }, "correctOption": "D", "explanation": "Adiknya bermain dengan bola merah ('a red ball')." }
    ]
  },
  {
    "id": "ls-a1-03",
    "level": "A1",
    "format": "conversation",
    "title": "Ordering Coffee",
    "subtitle": "Percakapan sederhana memesan minuman di kafe",
    "topicTag": "Food & Drink",
    "defaultRate": 0.78,
    "estimatedMinutes": 3,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Barista", "genderHint": "female", "text": "Good morning! Can I help you?", "translationId": "Selamat pagi! Ada yang bisa saya bantu?" },
      { "id": "l2", "speaker": "Customer", "genderHint": "male", "text": "Yes, please. I would like one hot coffee.", "translationId": "Ya, tolong. Saya mau satu kopi panas." },
      { "id": "l3", "speaker": "Barista", "genderHint": "female", "text": "Small or large?", "translationId": "Kecil atau besar?" },
      { "id": "l4", "speaker": "Customer", "genderHint": "male", "text": "Large, please. And one cheese sandwich.", "translationId": "Besar, tolong. Dan satu roti lapis keju." },
      { "id": "l5", "speaker": "Barista", "genderHint": "female", "text": "Sure. That is five dollars.", "translationId": "Baik. Totalnya lima dolar." }
    ],
    "keyVocab": [
      { "word": "Would like", "ipa": "/wʊd laɪk/", "indoGuide": "wud laik", "meaningId": "Ingin (sopan)" },
      { "word": "Large", "ipa": "/lɑːrdʒ/", "indoGuide": "larj", "meaningId": "Besar" },
      { "word": "Cheese", "ipa": "/tʃiːz/", "indoGuide": "ciiz", "meaningId": "Keju" }
    ],
    "questions": [
      { "id": "q1", "prompt": "What drink does the customer order?", "options": { "A": "Iced tea", "B": "Hot coffee", "C": "Orange juice", "D": "Cold milk" }, "correctOption": "B", "explanation": "Pelanggan memesan 'one hot coffee'." },
      { "id": "q2", "prompt": "What size does the customer choose?", "options": { "A": "Small", "B": "Medium", "C": "Large", "D": "Extra small" }, "correctOption": "C", "explanation": "Pelanggan menjawab 'Large, please.'" },
      { "id": "q3", "prompt": "How much is the total price?", "options": { "A": "Three dollars", "B": "Four dollars", "C": "Five dollars", "D": "Six dollars" }, "correctOption": "C", "explanation": "Barista menyebutkan: 'That is five dollars.'" }
    ]
  },
  {
    "id": "ls-a1-04",
    "level": "A1",
    "format": "conversation",
    "title": "Meeting a New Neighbor",
    "subtitle": "Berkenalan dengan tetangga baru di depan rumah",
    "topicTag": "Greetings",
    "defaultRate": 0.78,
    "estimatedMinutes": 3,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Maya", "genderHint": "female", "text": "Hi! Are you our new neighbor?", "translationId": "Hai! Apakah kamu tetangga baru kami?" },
      { "id": "l2", "speaker": "Dimas", "genderHint": "male", "text": "Yes, I am! My name is Dimas.", "translationId": "Ya, benar! Nama saya Dimas." },
      { "id": "l3", "speaker": "Maya", "genderHint": "female", "text": "Nice to meet you, Dimas. I am Maya. Where are you from?", "translationId": "Senang bertemu denganmu, Dimas. Saya Maya. Kamu berasal dari mana?" },
      { "id": "l4", "speaker": "Dimas", "genderHint": "male", "text": "I am from Surabaya. I am a teacher.", "translationId": "Saya dari Surabaya. Saya seorang guru." },
      { "id": "l5", "speaker": "Maya", "genderHint": "female", "text": "Welcome to our street!", "translationId": "Selamat datang di jalan kami!" }
    ],
    "keyVocab": [
      { "word": "Neighbor", "ipa": "/ˈneɪ.bər/", "indoGuide": "NEI-ber", "meaningId": "Tetangga" },
      { "word": "Teacher", "ipa": "/ˈtiː.tʃər/", "indoGuide": "TII-cer", "meaningId": "Guru" },
      { "word": "Welcome", "ipa": "/ˈwel.kəm/", "indoGuide": "WEL-kem", "meaningId": "Selamat datang" }
    ],
    "questions": [
      { "id": "q1", "prompt": "Who is the new neighbor?", "options": { "A": "Maya", "B": "Dimas", "C": "Rudi", "D": "Siti" }, "correctOption": "B", "explanation": "Dimas menjawab bahwa ia adalah tetangga baru." },
      { "id": "q2", "prompt": "Where is Dimas from?", "options": { "A": "Jakarta", "B": "Bali", "C": "Surabaya", "D": "Medan" }, "correctOption": "C", "explanation": "Dimas berkata: 'I am from Surabaya.'" },
      { "id": "q3", "prompt": "What is Dimas's job?", "options": { "A": "Doctor", "B": "Driver", "C": "Chef", "D": "Teacher" }, "correctOption": "D", "explanation": "Dimas menyebutkan: 'I am a teacher.'" }
    ]
  },
  {
    "id": "ls-a2-01",
    "level": "A2",
    "format": "story",
    "title": "A Rainy Trip to Bandung",
    "subtitle": "Cerita perjalanan akhir pekan yang diguyur hujan",
    "topicTag": "Travel",
    "defaultRate": 0.86,
    "estimatedMinutes": 4,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Narrator", "genderHint": "female", "text": "Last Saturday, my friends and I took the morning train to Bandung.", "translationId": "Sabtu lalu, saya dan teman-teman naik kereta pagi ke Bandung." },
      { "id": "l2", "speaker": "Narrator", "genderHint": "female", "text": "We planned to walk around the botanical garden and take photos.", "translationId": "Kami berencana berjalan-jalan di kebun raya dan berfoto." },
      { "id": "l3", "speaker": "Narrator", "genderHint": "female", "text": "However, it started to rain heavily right after we arrived.", "translationId": "Namun, hujan mulai turun deras tepat setelah kami tiba." },
      { "id": "l4", "speaker": "Narrator", "genderHint": "female", "text": "So we went to a cozy cafe and ordered hot noodle soup instead.", "translationId": "Jadi kami pergi ke kafe nyaman dan memesan sup mi panas sebagai gantinya." },
      { "id": "l5", "speaker": "Narrator", "genderHint": "female", "text": "Even though our plan changed, we laughed a lot and had a great time.", "translationId": "Meskipun rencana kami berubah, kami banyak tertawa dan sangat menikmati waktu." }
    ],
    "keyVocab": [
      { "word": "Heavily", "ipa": "/ˈhev.ɪ.li/", "indoGuide": "HE-vi-li", "meaningId": "Dengan deras / berat" },
      { "word": "Cozy", "ipa": "/ˈkoʊ.zi/", "indoGuide": "KOU-zi", "meaningId": "Nyaman dan hangat" },
      { "word": "Instead", "ipa": "/ɪnˈsted/", "indoGuide": "in-STED", "meaningId": "Sebagai gantinya" }
    ],
    "questions": [
      { "id": "q1", "prompt": "How did they travel to Bandung?", "options": { "A": "By bus", "B": "By train", "C": "By plane", "D": "By car" }, "correctOption": "B", "explanation": "Mereka naik kereta pagi ('took the morning train')." },
      { "id": "q2", "prompt": "Why did they change their original plan?", "options": { "A": "The garden was closed", "B": "They lost their money", "C": "It started to rain heavily", "D": "The train was canceled" }, "correctOption": "C", "explanation": "Hujan turun deras tepat setelah mereka tiba." },
      { "id": "q3", "prompt": "What did they eat at the cafe?", "options": { "A": "Cold salad", "B": "Fried rice", "C": "Hot noodle soup", "D": "Chocolate cake" }, "correctOption": "C", "explanation": "Mereka memesan 'hot noodle soup'." }
    ]
  },
  {
    "id": "ls-a2-02",
    "level": "A2",
    "format": "story",
    "title": "The Lost Wallet",
    "subtitle": "Kisah jujur seorang sopir taksi yang mengembalikan dompet",
    "topicTag": "Everyday Life",
    "defaultRate": 0.86,
    "estimatedMinutes": 4,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Narrator", "genderHint": "male", "text": "Yesterday afternoon, Andi realized his wallet was missing after leaving a taxi.", "translationId": "Kemarin sore, Andi menyadari dompetnya hilang setelah keluar dari taksi." },
      { "id": "l2", "speaker": "Narrator", "genderHint": "male", "text": "He felt very worried because his ID card and bank cards were inside.", "translationId": "Ia merasa sangat khawatir karena KTP dan kartu banknya ada di dalam." },
      { "id": "l3", "speaker": "Narrator", "genderHint": "male", "text": "Ten minutes later, his phone rang from an unknown number.", "translationId": "Sepuluh menit kemudian, ponselnya berdering dari nomor tak dikenal." },
      { "id": "l4", "speaker": "Narrator", "genderHint": "male", "text": "It was the taxi driver, who found the wallet on the back seat.", "translationId": "Ternyata itu sopir taksi yang menemukan dompet di kursi belakang." },
      { "id": "l5", "speaker": "Narrator", "genderHint": "male", "text": "The driver drove back to return it, and Andi thanked him warmly.", "translationId": "Sopir itu menyetir kembali untuk mengembalikannya, dan Andi berterima kasih dengan hangat." }
    ],
    "keyVocab": [
      { "word": "Realized", "ipa": "/ˈriː.ə.laɪzd/", "indoGuide": "RI-e-laizd", "meaningId": "Menyadari" },
      { "word": "Worried", "ipa": "/ˈwɜːr.id/", "indoGuide": "WE-rid", "meaningId": "Khawatir" },
      { "word": "Unknown", "ipa": "/ʌnˈnoʊn/", "indoGuide": "an-NOUN", "meaningId": "Tidak dikenal" }
    ],
    "questions": [
      { "id": "q1", "prompt": "Where did Andi leave his wallet?", "options": { "A": "At a restaurant", "B": "On the back seat of a taxi", "C": "In his office", "D": "At the bus stop" }, "correctOption": "B", "explanation": "Sopir taksi menemukan dompetnya di kursi belakang ('on the back seat')." },
      { "id": "q2", "prompt": "How did Andi find out his wallet was safe?", "options": { "A": "The police visited him", "B": "The driver called his phone", "C": "He received an email", "D": "His friend found it" }, "correctOption": "B", "explanation": "Sopir taksi menelepon ponsel Andi sepuluh menit kemudian." },
      { "id": "q3", "prompt": "What happened at the end of the story?", "options": { "A": "Andi bought a new wallet", "B": "The driver returned the wallet", "C": "Andi went to the police station", "D": "The cards were gone" }, "correctOption": "B", "explanation": "Sopir taksi kembali untuk mengembalikan dompetnya." }
    ]
  },
  {
    "id": "ls-a2-03",
    "level": "A2",
    "format": "conversation",
    "title": "Booking a Hotel Room",
    "subtitle": "Percakapan memesan kamar hotel untuk dua malam",
    "topicTag": "Travel",
    "defaultRate": 0.86,
    "estimatedMinutes": 4,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Receptionist", "genderHint": "female", "text": "Good afternoon, Sunrise Hotel. How may I assist you?", "translationId": "Selamat siang, Hotel Sunrise. Ada yang bisa saya bantu?" },
      { "id": "l2", "speaker": "Guest", "genderHint": "male", "text": "Hi, I would like to book a double room for two nights starting Friday.", "translationId": "Hai, saya ingin memesan kamar double untuk dua malam mulai Jumat." },
      { "id": "l3", "speaker": "Receptionist", "genderHint": "female", "text": "Let me check. Yes, we have a quiet room on the fourth floor. It is sixty dollars per night.", "translationId": "Biar saya cek. Ya, kami punya kamar tenang di lantai empat. Harganya enam puluh dolar per malam." },
      { "id": "l4", "speaker": "Guest", "genderHint": "male", "text": "Does that price include breakfast?", "translationId": "Apakah harga itu sudah termasuk sarapan?" },
      { "id": "l5", "speaker": "Receptionist", "genderHint": "female", "text": "Yes, breakfast and free Wi-Fi are both included.", "translationId": "Ya, sarapan dan Wi-Fi gratis keduanya sudah termasuk." }
    ],
    "keyVocab": [
      { "word": "Assist", "ipa": "/əˈsɪst/", "indoGuide": "e-SIST", "meaningId": "Membantu" },
      { "word": "Quiet", "ipa": "/ˈkwaɪ.ət/", "indoGuide": "KWAI-et", "meaningId": "Tenang / sepi" },
      { "word": "Include", "ipa": "/ɪnˈkluːd/", "indoGuide": "in-KLUD", "meaningId": "Termasuk" }
    ],
    "questions": [
      { "id": "q1", "prompt": "How many nights will the guest stay?", "options": { "A": "One night", "B": "Two nights", "C": "Three nights", "D": "Four nights" }, "correctOption": "B", "explanation": "Tamu memesan untuk dua malam ('for two nights')." },
      { "id": "q2", "prompt": "Which floor is the room on?", "options": { "A": "Second floor", "B": "Third floor", "C": "Fourth floor", "D": "Fifth floor" }, "correctOption": "C", "explanation": "Resepsionis menawarkan kamar di lantai empat ('on the fourth floor')." },
      { "id": "q3", "prompt": "What is included in the room price?", "options": { "A": "Dinner and laundry", "B": "Airport shuttle", "C": "Breakfast and free Wi-Fi", "D": "Spa massage" }, "correctOption": "C", "explanation": "Resepsionis menjawab: 'breakfast and free Wi-Fi are both included.'" }
    ]
  },
  {
    "id": "ls-a2-04",
    "level": "A2",
    "format": "conversation",
    "title": "Weekend Movie Plans",
    "subtitle": "Memilih film dan jadwal nonton bersama teman",
    "topicTag": "Leisure",
    "defaultRate": 0.86,
    "estimatedMinutes": 4,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Nadia", "genderHint": "female", "text": "Are you free this Saturday evening? Let's watch a movie.", "translationId": "Apakah kamu kosong Sabtu malam ini? Ayo nonton film." },
      { "id": "l2", "speaker": "Bima", "genderHint": "male", "text": "Sounds great! Which movie do you want to see?", "translationId": "Ide bagus! Film apa yang ingin kamu tonton?" },
      { "id": "l3", "speaker": "Nadia", "genderHint": "female", "text": "There is a new comedy at seven, or an action movie at eight thirty.", "translationId": "Ada film komedi baru jam tujuh, atau film aksi jam setengah sembilan." },
      { "id": "l4", "speaker": "Bima", "genderHint": "male", "text": "I prefer the comedy because seven o'clock is earlier and I need to wake up early on Sunday.", "translationId": "Saya lebih suka komedi karena jam tujuh lebih awal dan saya harus bangun pagi hari Minggu." },
      { "id": "l5", "speaker": "Nadia", "genderHint": "female", "text": "Perfect! I will buy two tickets online tonight.", "translationId": "Sempurna! Saya akan beli dua tiket online malam ini." }
    ],
    "keyVocab": [
      { "word": "Prefer", "ipa": "/prɪˈfɜːr/", "indoGuide": "pri-FER", "meaningId": "Lebih memilih" },
      { "word": "Earlier", "ipa": "/ˈɜːr.li.ər/", "indoGuide": "ER-li-er", "meaningId": "Lebih awal" },
      { "word": "Tickets", "ipa": "/ˈtɪk.ɪts/", "indoGuide": "TI-kits", "meaningId": "Tiket" }
    ],
    "questions": [
      { "id": "q1", "prompt": "Which movie do they decide to watch?", "options": { "A": "The action movie", "B": "The comedy", "C": "A horror movie", "D": "A documentary" }, "correctOption": "B", "explanation": "Bima memilih komedi dan Nadia setuju." },
      { "id": "q2", "prompt": "Why does Bima choose the seven o'clock show?", "options": { "A": "It is cheaper", "B": "He hates action movies", "C": "He must wake up early on Sunday", "D": "The later show is sold out" }, "correctOption": "C", "explanation": "Bima mengatakan ia harus bangun pagi hari Minggu." },
      { "id": "q3", "prompt": "How will Nadia get the tickets?", "options": { "A": "Buy them at the mall", "B": "Ask Bima to buy them", "C": "Buy them online tonight", "D": "Reserve by phone" }, "correctOption": "C", "explanation": "Nadia berkata: 'I will buy two tickets online tonight.'" }
    ]
  },
  {
    "id": "ls-b1-01",
    "level": "B1",
    "format": "story",
    "title": "My First Job Interview",
    "subtitle": "Pengalaman menghadapi wawancara kerja pertama dengan tenang",
    "topicTag": "Career",
    "defaultRate": 0.95,
    "estimatedMinutes": 4,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Narrator", "genderHint": "female", "text": "Two years ago, I applied for my first full-time position as a junior analyst.", "translationId": "Dua tahun lalu, saya melamar posisi penuh waktu pertama saya sebagai analis junior." },
      { "id": "l2", "speaker": "Narrator", "genderHint": "female", "text": "Before the interview, I was so nervous that I practiced my answers in front of a mirror for hours.", "translationId": "Sebelum wawancara, saya sangat gugup hingga berlatih jawaban di depan cermin berjam-jam." },
      { "id": "l3", "speaker": "Narrator", "genderHint": "female", "text": "When I walked into the meeting room, the hiring manager smiled and offered me a cup of tea.", "translationId": "Saat saya masuk ruang rapat, manajer perekrutan tersenyum dan menawarkan secangkir teh." },
      { "id": "l4", "speaker": "Narrator", "genderHint": "female", "text": "Instead of asking tricky questions, she asked me to walk her through a college project I was proud of.", "translationId": "Alih-alih bertanya hal menjebak, ia meminta saya menjelaskan proyek kuliah yang saya banggakan." },
      { "id": "l5", "speaker": "Narrator", "genderHint": "female", "text": "Once I started talking about my work, my nervousness disappeared, and I received the offer the following week.", "translationId": "Begitu saya mulai membicarakan karya saya, rasa gugup hilang, dan saya menerima tawaran kerja minggu berikutnya." }
    ],
    "keyVocab": [
      { "word": "Nervous", "ipa": "/ˈnɜːr.vəs/", "indoGuide": "NER-ves", "meaningId": "Gugup" },
      { "word": "Walk through", "ipa": "/wɔːk θruː/", "indoGuide": "wok thru", "meaningId": "Menjelaskan langkah demi langkah" },
      { "word": "Following", "ipa": "/ˈfɑː.loʊ.ɪŋ/", "indoGuide": "FA-lou-ing", "meaningId": "Berikutnya" }
    ],
    "questions": [
      { "id": "q1", "prompt": "How did the speaker prepare for the interview?", "options": { "A": "By hiring a coach", "B": "By practicing in front of a mirror", "C": "By visiting the office early", "D": "By memorizing a textbook" }, "correctOption": "B", "explanation": "Pembicara berlatih menjawab di depan cermin berjam-jam." },
      { "id": "q2", "prompt": "What did the hiring manager ask the speaker to talk about?", "options": { "A": "Her salary expectations", "B": "A tricky math puzzle", "C": "A college project she was proud of", "D": "Her previous boss" }, "correctOption": "C", "explanation": "Manajer memintanya menjelaskan proyek kuliah yang dibanggakan." },
      { "id": "q3", "prompt": "What was the outcome of the interview?", "options": { "A": "She was rejected", "B": "She got a job offer the next week", "C": "She decided not to take the job", "D": "She had to take a second test" }, "correctOption": "B", "explanation": "Ia menerima tawaran kerja pada minggu berikutnya ('the following week')." }
    ]
  },
  {
    "id": "ls-b1-02",
    "level": "B1",
    "format": "story",
    "title": "A Missed Train",
    "subtitle": "Ketika ketinggalan kereta justru membawa pengalaman tak terduga",
    "topicTag": "Travel",
    "defaultRate": 0.95,
    "estimatedMinutes": 4,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Narrator", "genderHint": "male", "text": "By the time I reached the station platform, the express train had already pulled away.", "translationId": "Saat saya tiba di peron stasiun, kereta ekspres sudah melaju pergi." },
      { "id": "l2", "speaker": "Narrator", "genderHint": "male", "text": "I was frustrated because the next train would not depart for another ninety minutes.", "translationId": "Saya frustrasi karena kereta berikutnya baru berangkat sembilan puluh menit lagi." },
      { "id": "l3", "speaker": "Narrator", "genderHint": "male", "text": "Rather than staring at my phone, I decided to explore a small bookstore across the street.", "translationId": "Daripada menatap ponsel, saya memutuskan menjelajahi toko buku kecil di seberang jalan." },
      { "id": "l4", "speaker": "Narrator", "genderHint": "male", "text": "Inside, I found an out-of-print travel guide and had a wonderful chat with the owner.", "translationId": "Di dalam, saya menemukan buku panduan wisata langka dan mengobrol hangat dengan pemiliknya." },
      { "id": "l5", "speaker": "Narrator", "genderHint": "male", "text": "Sometimes an unexpected delay turns out to be the best part of the journey.", "translationId": "Terkadang penundaan tak terduga justru menjadi bagian terbaik dari perjalanan." }
    ],
    "keyVocab": [
      { "word": "Frustrated", "ipa": "/ˈfrʌs.treɪ.tɪd/", "indoGuide": "FRAS-trei-tid", "meaningId": "Frustrasi / kesal" },
      { "word": "Depart", "ipa": "/dɪˈpɑːrt/", "indoGuide": "di-PART", "meaningId": "Berangkat" },
      { "word": "Turns out", "ipa": "/tɜːrnz aʊt/", "indoGuide": "ternz aut", "meaningId": "Ternyata menjadi" }
    ],
    "questions": [
      { "id": "q1", "prompt": "How long did the speaker have to wait for the next train?", "options": { "A": "30 minutes", "B": "60 minutes", "C": "90 minutes", "D": "Two hours" }, "correctOption": "C", "explanation": "Kereta berikutnya baru berangkat 90 menit kemudian ('another ninety minutes')." },
      { "id": "q2", "prompt": "Where did the speaker go while waiting?", "options": { "A": "To a coffee shop", "B": "To a small bookstore", "C": "Back home", "D": "To a museum" }, "correctOption": "B", "explanation": "Ia mengunjungi toko buku kecil di seberang jalan." },
      { "id": "q3", "prompt": "What is the main message of the story?", "options": { "A": "Always arrive early at stations", "B": "Trains are often unreliable", "C": "Unexpected delays can lead to pleasant experiences", "D": "Reading is better than traveling" }, "correctOption": "C", "explanation": "Kalimat penutup menegaskan bahwa penundaan tak terduga bisa menjadi bagian terbaik perjalanan." }
    ]
  },
  {
    "id": "ls-b1-03",
    "level": "B1",
    "format": "conversation",
    "title": "Rescheduling a Team Meeting",
    "subtitle": "Diskusi kantor penuh phrasal verbs untuk mengatur ulang rapat",
    "topicTag": "Workplace",
    "defaultRate": 0.95,
    "estimatedMinutes": 4,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Rina", "genderHint": "female", "text": "Hey Fajar, are we still meeting the client at two o'clock today?", "translationId": "Hai Fajar, apakah kita masih jadi bertemu klien jam dua hari ini?" },
      { "id": "l2", "speaker": "Fajar", "genderHint": "male", "text": "Actually, they just called to put it off until Thursday morning.", "translationId": "Sebenarnya, mereka baru menelepon untuk menundanya sampai Kamis pagi." },
      { "id": "l3", "speaker": "Rina", "genderHint": "female", "text": "Oh, that's actually a relief. I haven't finished putting together the updated budget slides yet.", "translationId": "Oh, itu justru melegakan. Saya belum selesai menyusun slide anggaran terbaru." },
      { "id": "l4", "speaker": "Fajar", "genderHint": "male", "text": "Great! That gives us plenty of time to double-check the figures and run through the demo.", "translationId": "Bagus! Itu memberi kita banyak waktu untuk mengecek ulang angka dan berlatih demo." },
      { "id": "l5", "speaker": "Rina", "genderHint": "female", "text": "Let's catch up tomorrow afternoon to finalize everything.", "translationId": "Mari kita koordinasi besok sore untuk merampungkan semuanya." }
    ],
    "keyVocab": [
      { "word": "Put off", "ipa": "/pʊt ɔːf/", "indoGuide": "put OF", "meaningId": "Menunda" },
      { "word": "Relief", "ipa": "/rɪˈliːf/", "indoGuide": "ri-LIIF", "meaningId": "Kelegaan" },
      { "word": "Run through", "ipa": "/rʌn θruː/", "indoGuide": "ran thru", "meaningId": "Melatih / meninjau ulang cepat" }
    ],
    "questions": [
      { "id": "q1", "prompt": "When will the client meeting take place now?", "options": { "A": "Today at 2:00", "B": "Tomorrow afternoon", "C": "Thursday morning", "D": "Friday morning" }, "correctOption": "C", "explanation": "Klien menundanya sampai Kamis pagi ('Thursday morning')." },
      { "id": "q2", "prompt": "Why is Rina relieved about the delay?", "options": { "A": "She is feeling sick", "B": "She hasn't finished the budget slides yet", "C": "She wants to leave work early", "D": "The demo software crashed" }, "correctOption": "B", "explanation": "Rina belum selesai menyusun slide anggaran terbaru." },
      { "id": "q3", "prompt": "What do Rina and Fajar plan to do tomorrow afternoon?", "options": { "A": "Meet the client", "B": "Catch up to finalize everything", "C": "Take the afternoon off", "D": "Send an invoice" }, "correctOption": "B", "explanation": "Rina mengusulkan koordinasi besok sore untuk merampungkan persiapan." }
    ]
  },
  {
    "id": "ls-b1-04",
    "level": "B1",
    "format": "conversation",
    "title": "Choosing a New Laptop",
    "subtitle": "Membandingkan spesifikasi laptop untuk kerja dan mobilitas",
    "topicTag": "Technology",
    "defaultRate": 0.95,
    "estimatedMinutes": 4,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Kevin", "genderHint": "male", "text": "I'm torn between two laptops. One is super lightweight, and the other has a much faster processor.", "translationId": "Saya bingung antara dua laptop. Yang satu sangat ringan, satunya lagi prosesornya jauh lebih cepat." },
      { "id": "l2", "speaker": "Lina", "genderHint": "female", "text": "Well, how often do you carry it around?", "translationId": "Nah, seberapa sering kamu membawanya bepergian?" },
      { "id": "l3", "speaker": "Kevin", "genderHint": "male", "text": "Almost every day, because I commute by train and work from cafes twice a week.", "translationId": "Hampir setiap hari, karena saya naik kereta dan kerja dari kafe dua kali seminggu." },
      { "id": "l4", "speaker": "Lina", "genderHint": "female", "text": "Unless you edit heavy videos, I'd go with the lighter one. Battery life matters more on the go.", "translationId": "Kecuali kamu mengedit video berat, saya sarankan pilih yang lebih ringan. Daya tahan baterai lebih penting saat mobile." },
      { "id": "l5", "speaker": "Kevin", "genderHint": "male", "text": "That makes a lot of sense. My shoulders will definitely thank me.", "translationId": "Sangat masuk akal. Bahu saya pasti akan berterima kasih." }
    ],
    "keyVocab": [
      { "word": "Torn between", "ipa": "/tɔːrn bɪˈtwiːn/", "indoGuide": "torn bi-TWIIN", "meaningId": "Bingung memilih di antara" },
      { "word": "Lightweight", "ipa": "/ˈlaɪt.weɪt/", "indoGuide": "LAIT-weit", "meaningId": "Ringan" },
      { "word": "Commute", "ipa": "/kəˈmjuːt/", "indoGuide": "ke-MYUT", "meaningId": "Pulang-pergi kerja" }
    ],
    "questions": [
      { "id": "q1", "prompt": "What is Kevin's dilemma?", "options": { "A": "Price vs color", "B": "Portability vs processing speed", "C": "Screen size vs keyboard", "D": "Brand vs warranty" }, "correctOption": "B", "explanation": "Ia bingung antara laptop yang sangat ringan atau yang prosesornya lebih cepat." },
      { "id": "q2", "prompt": "Which laptop does Lina recommend?", "options": { "A": "The faster one", "B": "The lighter one", "C": "A desktop computer", "D": "A tablet" }, "correctOption": "B", "explanation": "Lina menyarankan yang lebih ringan karena Kevin sering bepergian." },
      { "id": "q3", "prompt": "When would Lina suggest the faster laptop instead?", "options": { "A": "If he edits heavy videos", "B": "If he only writes emails", "C": "If he travels by plane", "D": "If he works at home" }, "correctOption": "A", "explanation": "Lina berkata: 'Unless you edit heavy videos...'." }
    ]
  },
  {
    "id": "ls-b2-01",
    "level": "B2",
    "format": "story",
    "title": "How Coffee Changed Cities",
    "subtitle": "Sejarah singkat bagaimana kedai kopi memicu lahirnya ide modern",
    "topicTag": "History",
    "defaultRate": 1.0,
    "estimatedMinutes": 5,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Narrator", "genderHint": "male", "text": "When coffeehouses first appeared in seventeenth-century London, they quickly became known as 'penny universities.'", "translationId": "Ketika kedai kopi pertama kali muncul di London abad ke-17, tempat itu cepat dijuluki 'universitas satu sen'." },
      { "id": "l2", "speaker": "Narrator", "genderHint": "male", "text": "For the modest price of a single cup, anyone could enter, read newspapers, and join lively debates on science or politics.", "translationId": "Dengan harga terjangkau untuk secangkir kopi, siapa saja bisa masuk, membaca koran, dan ikut debat hangat tentang sains atau politik." },
      { "id": "l3", "speaker": "Narrator", "genderHint": "male", "text": "Unlike traditional taverns, coffeehouses promoted alertness rather than intoxication, allowing merchants and scholars to collaborate effectively.", "translationId": "Berbeda dari kedai minuman keras tradisional, kedai kopi mendorong kewaspadaan alih-alih mabuk, memungkinkan pedagang dan cendekiawan berkolaborasi." },
      { "id": "l4", "speaker": "Narrator", "genderHint": "male", "text": "In fact, several major financial institutions and scientific societies trace their origins directly to informal coffeehouse gatherings.", "translationId": "Faktanya, beberapa lembaga keuangan besar dan perkumpulan ilmiah menelusuri asal-usulnya langsung dari pertemuan kedai kopi." }
    ],
    "keyVocab": [
      { "word": "Modest", "ipa": "/ˈmɑː.dɪst/", "indoGuide": "MA-dist", "meaningId": "Sederhana / terjangkau" },
      { "word": "Alertness", "ipa": "/əˈlɜːrt.nəs/", "indoGuide": "e-LERT-nes", "meaningId": "Kewaspadaan / fokus" },
      { "word": "Origins", "ipa": "/ˈɔːr.ɪ.dʒɪnz/", "indoGuide": "O-ri-jinz", "meaningId": "Asal-usul" }
    ],
    "questions": [
      { "id": "q1", "prompt": "Why were early London coffeehouses called 'penny universities'?", "options": { "A": "Only students could enter", "B": "People could learn and debate for the low cost of a cup of coffee", "C": "Universities owned all of them", "D": "Books were sold for one penny" }, "correctOption": "B", "explanation": "Dengan harga murah secangkir kopi, siapa saja bisa membaca koran dan berdiskusi sains/politik." },
      { "id": "q2", "prompt": "How did coffeehouses differ from traditional taverns?", "options": { "A": "They were much more expensive", "B": "They encouraged alertness instead of intoxication", "C": "They banned merchants from entering", "D": "They operated only at night" }, "correctOption": "B", "explanation": "Kedai kopi mendorong kewaspadaan ('alertness') alih-alih mabuk." },
      { "id": "q3", "prompt": "What long-term impact of coffeehouses is mentioned?", "options": { "A": "They replaced public libraries", "B": "Major financial and scientific institutions grew out of them", "C": "They caused tea prices to collapse", "D": "They ended print newspapers" }, "correctOption": "B", "explanation": "Beberapa lembaga keuangan besar dan perkumpulan ilmiah berawal dari diskusi di kedai kopi." }
    ]
  },
  {
    "id": "ls-b2-02",
    "level": "B2",
    "format": "story",
    "title": "The Four-Day Workweek Trial",
    "subtitle": "Temuan uji coba 4 hari kerja terhadap produktivitas dan stres karyawan",
    "topicTag": "Business",
    "defaultRate": 1.0,
    "estimatedMinutes": 5,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Narrator", "genderHint": "female", "text": "Over the past few years, dozens of companies have experimented with a four-day workweek without cutting employee salaries.", "translationId": "Selama beberapa tahun terakhir, puluhan perusahaan menguji coba 4 hari kerja tanpa memotong gaji karyawan." },
      { "id": "l2", "speaker": "Narrator", "genderHint": "female", "text": "Critics initially predicted that shorter hours would inevitably lead to missed deadlines and declining revenue.", "translationId": "Para pengkritik awalnya memprediksi jam kerja lebih singkat pasti menyebabkan keterlambatan dan turunnya pendapatan." },
      { "id": "l3", "speaker": "Narrator", "genderHint": "female", "text": "Surprisingly, most participating firms maintained or even exceeded their previous output by eliminating unnecessary meetings.", "translationId": "Mengejutkannya, sebagian besar perusahaan peserta mempertahankan atau bahkan melampaui output sebelumnya dengan menghapus rapat tak perlu." },
      { "id": "l4", "speaker": "Narrator", "genderHint": "female", "text": "Employee burnout dropped sharply, though managers noted that customer-facing teams still required careful shift scheduling.", "translationId": "Kelelahan kerja turun tajam, meski manajer mencatat tim layanan pelanggan tetap memerlukan penjadwalan shift yang cermat." }
    ],
    "keyVocab": [
      { "word": "Inevitably", "ipa": "/ɪnˈev.ɪ.tə.bli/", "indoGuide": "in-E-vi-te-bli", "meaningId": "Tak terhindarkan / pasti" },
      { "word": "Exceeded", "ipa": "/ɪkˈsiː.dɪd/", "indoGuide": "ik-SII-did", "meaningId": "Melampaui" },
      { "word": "Burnout", "ipa": "/ˈbɜːrn.aʊt/", "indoGuide": "BERN-aut", "meaningId": "Kelelahan mental kerja" }
    ],
    "questions": [
      { "id": "q1", "prompt": "What did critics initially expect from the four-day workweek?", "options": { "A": "Higher salaries", "B": "Missed deadlines and lower revenue", "C": "More office meetings", "D": "Faster hiring" }, "correctOption": "B", "explanation": "Pengkritik memprediksi jam kerja singkat akan memicu keterlambatan dan penurunan pendapatan." },
      { "id": "q2", "prompt": "How did participating companies maintain their productivity?", "options": { "A": "By hiring twice as many staff", "B": "By cutting salaries", "C": "By eliminating unnecessary meetings", "D": "By working on Sundays" }, "correctOption": "C", "explanation": "Perusahaan mempertahankan output dengan memangkas rapat yang tidak perlu." },
      { "id": "q3", "prompt": "Which challenge was still noted by managers?", "options": { "A": "Scheduling shifts for customer-facing teams", "B": "Higher electricity bills", "C": "Employees refusing the extra day off", "D": "Software failures" }, "correctOption": "A", "explanation": "Tim layanan pelanggan tetap membutuhkan pengaturan shift yang hati-hati." }
    ]
  },
  {
    "id": "ls-b2-03",
    "level": "B2",
    "format": "conversation",
    "title": "Negotiating a Project Deadline",
    "subtitle": "Percakapan profesional menegosiasikan ruang lingkup dan tenggat rilis",
    "topicTag": "Workplace",
    "defaultRate": 1.0,
    "estimatedMinutes": 5,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Sarah", "genderHint": "female", "text": "Daniel, the stakeholders want to move the app launch up by one week. Is that realistic for engineering?", "translationId": "Daniel, para pemangku kepentingan ingin memajukan peluncuran aplikasi satu minggu. Apakah itu realistis bagi tim teknik?" },
      { "id": "l2", "speaker": "Daniel", "genderHint": "male", "text": "Honestly, if we keep the entire feature list, rushing it could compromise security testing.", "translationId": "Jujur saja, jika kita mempertahankan seluruh daftar fitur, terburu-buru bisa mengorbankan pengujian keamanan." },
      { "id": "l3", "speaker": "Sarah", "genderHint": "female", "text": "We definitely can't cut corners on security. What if we push the analytics dashboard to version 1.1?", "translationId": "Kita jelas tidak boleh memangkas kualitas keamanan. Bagaimana jika dashboard analitik kita geser ke versi 1.1?" },
      { "id": "l4", "speaker": "Daniel", "genderHint": "male", "text": "If we defer the dashboard, we can hit the earlier date comfortably and still run full QA checks.", "translationId": "Jika kita menunda dashboard itu, kita bisa mencapai tanggal lebih awal dengan nyaman sambil tetap menjalankan QA penuh." },
      { "id": "l5", "speaker": "Sarah", "genderHint": "female", "text": "Great compromise. I'll present that trade-off to leadership this afternoon.", "translationId": "Kompromi yang bagus. Saya akan sampaikan opsi itu ke manajemen sore ini." }
    ],
    "keyVocab": [
      { "word": "Compromise", "ipa": "/ˈkɑːm.prə.maɪz/", "indoGuide": "KOM-pre-maiz", "meaningId": "Mengorbankan / kompromi" },
      { "word": "Cut corners", "ipa": "/kʌt ˈkɔːr.nərz/", "indoGuide": "kat KOR-nerz", "meaningId": "Mengambil jalan pintas yang menurunkan mutu" },
      { "word": "Defer", "ipa": "/dɪˈfɜːr/", "indoGuide": "di-FER", "meaningId": "Menangguhkan / menunda" }
    ],
    "questions": [
      { "id": "q1", "prompt": "What is Daniel's main concern about launching a week earlier?", "options": { "A": "The design is unfinished", "B": "Security testing might be compromised", "C": "The budget is too low", "D": "Servers are unavailable" }, "correctOption": "B", "explanation": "Daniel khawatir jadwal terburu-buru akan mengorbankan pengujian keamanan." },
      { "id": "q2", "prompt": "What solution do Sarah and Daniel agree on?", "options": { "A": "Delay the entire launch by a month", "B": "Skip QA testing", "C": "Move the analytics dashboard to version 1.1", "D": "Hire external contractors" }, "correctOption": "C", "explanation": "Mereka sepakat menggeser fitur dashboard analitik ke versi 1.1." },
      { "id": "q3", "prompt": "What does 'cut corners' mean in this conversation?", "options": { "A": "Design rounded buttons", "B": "Do something poorly to save time", "C": "Reduce the team size", "D": "Cancel a meeting" }, "correctOption": "B", "explanation": "'Cut corners' adalah idiom yang berarti memangkas proses penting demi menghemat waktu/biaya." }
    ]
  },
  {
    "id": "ls-b2-04",
    "level": "B2",
    "format": "conversation",
    "title": "Debating Remote Work",
    "subtitle": "Dua rekan kerja menimbang kelebihan dan tantangan kerja hibrida",
    "topicTag": "Career",
    "defaultRate": 1.0,
    "estimatedMinutes": 5,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Tania", "genderHint": "female", "text": "Ever since we switched to hybrid work, I've saved nearly ten hours a week just by skipping traffic.", "translationId": "Sejak kita beralih ke kerja hibrida, saya menghemat hampir sepuluh jam seminggu hanya dari terhindar macet." },
      { "id": "l2", "speaker": "Arif", "genderHint": "male", "text": "I love the flexibility too, though I've noticed it's harder for new junior hires to pick up habits informally.", "translationId": "Saya juga suka fleksibilitasnya, meski saya perhatikan lebih sulit bagi karyawan junior baru menyerap kebiasaan kerja secara informal." },
      { "id": "l3", "speaker": "Tania", "genderHint": "female", "text": "Fair point. Spontaneous whiteboard sessions definitely happen more naturally in person.", "translationId": "Poin yang adil. Sesi papan tulis spontan jelas terjadi lebih alami saat tatap muka." },
      { "id": "l4", "speaker": "Arif", "genderHint": "male", "text": "Maybe the sweet spot is using office days strictly for brainstorming and keeping deep-focus coding at home.", "translationId": "Mungkin titik idealnya adalah memakai hari di kantor khusus untuk brainstorming dan pekerjaan fokus mendalam di rumah." }
    ],
    "keyVocab": [
      { "word": "Spontaneous", "ipa": "/spɑːnˈteɪ.ni.əs/", "indoGuide": "spon-TEI-ni-es", "meaningId": "Spontan" },
      { "word": "Sweet spot", "ipa": "/swiːt spɑːt/", "indoGuide": "swiit spot", "meaningId": "Titik keseimbangan paling ideal" },
      { "word": "Informally", "ipa": "/ɪnˈfɔːr.mə.li/", "indoGuide": "in-FOR-me-li", "meaningId": "Secara santai / tidak resmi" }
    ],
    "questions": [
      { "id": "q1", "prompt": "What benefit of hybrid work does Tania highlight?", "options": { "A": "Higher pay", "B": "Saving nearly ten hours a week from commuting", "C": "Better office coffee", "D": "Shorter workdays" }, "correctOption": "B", "explanation": "Tania menghemat hampir 10 jam seminggu karena tidak terjebak macet." },
      { "id": "q2", "prompt": "What drawback does Arif mention?", "options": { "A": "Poor home internet", "B": "Junior hires struggle to learn informally", "C": "Too many office events", "D": "Lower team morale" }, "correctOption": "B", "explanation": "Arif melihat karyawan junior lebih sulit belajar secara informal dari rekan senior." },
      { "id": "q3", "prompt": "What balance does Arif propose?", "options": { "A": "Full-time office work", "B": "Full-time remote work", "C": "Office days for brainstorming, home days for deep focus", "D": "Working weekends" }, "correctOption": "C", "explanation": "Arif mengusulkan hari kantor untuk brainstorming dan kerja fokus di rumah." }
    ]
  },
  {
    "id": "ls-c1-01",
    "level": "C1",
    "format": "story",
    "title": "The Paradox of Choice",
    "subtitle": "Kuliah mini psikologi tentang mengapa terlalu banyak pilihan menurunkan kepuasan",
    "topicTag": "Psychology",
    "defaultRate": 1.05,
    "estimatedMinutes": 5,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Narrator", "genderHint": "male", "text": "Conventional economic theory assumes that expanding consumer choice invariably increases human welfare.", "translationId": "Teori ekonomi konvensional mengasumsikan bahwa memperluas pilihan konsumen selalu meningkatkan kesejahteraan manusia." },
      { "id": "l2", "speaker": "Narrator", "genderHint": "male", "text": "Yet behavioral psychologists have repeatedly observed a counterintuitive phenomenon known as choice overload.", "translationId": "Namun psikolog perilaku berulang kali mengamati fenomena berlawanan intuisi yang disebut kelebihan pilihan." },
      { "id": "l3", "speaker": "Narrator", "genderHint": "male", "text": "In a landmark supermarket study, shoppers presented with twenty-four jam varieties were far less likely to make a purchase than those offered just six.", "translationId": "Dalam studi supermarket terkenal, pembeli yang disuguhi 24 varian selai jauh lebih jarang membeli dibanding yang hanya diberi enam pilihan." },
      { "id": "l4", "speaker": "Narrator", "genderHint": "male", "text": "Not only does excessive choice induce decision paralysis, but it also amplifies post-purchase regret as buyers fixate on the unchosen alternatives.", "translationId": "Pilihan berlebihan tidak hanya memicu kelumpuhan keputusan, tetapi juga memperbesar penyesalan pasca-beli karena pembeli terpaku pada opsi yang tidak dipilih." }
    ],
    "keyVocab": [
      { "word": "Counterintuitive", "ipa": "/ˌkaʊn.tər.ɪnˈtuː.ɪ.tɪv/", "indoGuide": "kaun-ter-in-TU-i-tiv", "meaningId": "Berlawanan dengan intuisi umum" },
      { "word": "Paralysis", "ipa": "/pəˈræl.ə.sɪs/", "indoGuide": "pe-RE-le-sis", "meaningId": "Kelumpuhan / kebuntuan" },
      { "word": "Amplifies", "ipa": "/ˈæm.plə.faɪz/", "indoGuide": "EM-ple-faiz", "meaningId": "Memperkuat / memperbesar" }
    ],
    "questions": [
      { "id": "q1", "prompt": "What did the supermarket jam study demonstrate?", "options": { "A": "Shoppers preferred expensive jam", "B": "Fewer options led to higher purchase rates", "C": "Twenty-four varieties doubled sales", "D": "Packaging mattered more than flavor" }, "correctOption": "B", "explanation": "Pembeli dengan 6 pilihan jauh lebih mungkin membeli dibanding yang disuguhi 24 pilihan." },
      { "id": "q2", "prompt": "Why does excessive choice increase post-purchase regret?", "options": { "A": "Products are lower quality", "B": "Buyers keep thinking about the alternatives they did not pick", "C": "Prices rise too fast", "D": "Stores refuse returns" }, "correctOption": "B", "explanation": "Pembeli terpaku pada alternatif yang tidak jadi mereka pilih ('unchosen alternatives')." },
      { "id": "q3", "prompt": "Which word is closest in meaning to 'invariably' in the first sentence?", "options": { "A": "Rarely", "B": "Always", "C": "Accidentally", "D": "Temporarily" }, "correctOption": "B", "explanation": "'Invariably' berarti selalu atau tanpa pengecualian." }
    ]
  },
  {
    "id": "ls-c1-02",
    "level": "C1",
    "format": "story",
    "title": "Resilient Urban Architecture",
    "subtitle": "Konsep 'kota spons' dalam menghadapi banjir perkotaan modern",
    "topicTag": "Environment",
    "defaultRate": 1.05,
    "estimatedMinutes": 5,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Narrator", "genderHint": "female", "text": "For over a century, municipal engineers relied predominantly on concrete drainage channels to expel rainwater as rapidly as possible.", "translationId": "Selama lebih dari seabad, insinyur kota mengandalkan saluran beton untuk membuang air hujan secepat mungkin." },
      { "id": "l2", "speaker": "Narrator", "genderHint": "female", "text": "Notwithstanding their initial efficiency, impermeable surfaces have exacerbated flash flooding while depleting underground aquifers.", "translationId": "Terlepas dari efisiensi awalnya, permukaan kedap air justru memperburuk banjir bandang sekaligus menguras cadangan air tanah." },
      { "id": "l3", "speaker": "Narrator", "genderHint": "female", "text": "Contemporary urban planners are therefore embracing the 'sponge city' paradigm, integrating permeable pavements, sunken parks, and restored wetlands.", "translationId": "Perencana kota kontemporer karenanya mengadopsi paradigma 'kota spons', memadukan trotoar berpori, taman cekung, dan lahan basah." },
      { "id": "l4", "speaker": "Narrator", "genderHint": "female", "text": "By absorbing and filtering runoff locally, such infrastructure mitigates flood risk while replenishing water supplies for dry seasons.", "translationId": "Dengan menyerap dan menyaring limpasan secara lokal, infrastruktur ini memitigasi risiko banjir sekaligus mengisi ulang pasokan air untuk musim kemarau." }
    ],
    "keyVocab": [
      { "word": "Impermeable", "ipa": "/ɪmˈpɜːr.mi.ə.bəl/", "indoGuide": "im-PER-mi-e-bel", "meaningId": "Kedap air / tidak dapat ditembus" },
      { "word": "Exacerbated", "ipa": "/ɪɡˈzæs.ər.beɪ.tɪd/", "indoGuide": "ig-ZE-ser-bei-tid", "meaningId": "Memperburuk" },
      { "word": "Mitigates", "ipa": "/ˈmɪt.ɪ.ɡeɪts/", "indoGuide": "MI-ti-geits", "meaningId": "Mengurangi dampak / memitigasi" }
    ],
    "questions": [
      { "id": "q1", "prompt": "What unintended consequence did concrete-heavy drainage cause?", "options": { "A": "It purified groundwater", "B": "It worsened flash floods and depleted aquifers", "C": "It lowered city temperatures", "D": "It reduced construction costs" }, "correctOption": "B", "explanation": "Permukaan kedap air memperburuk banjir bandang dan menguras cadangan air tanah." },
      { "id": "q2", "prompt": "What is a key feature of a 'sponge city'?", "options": { "A": "Wider asphalt highways", "B": "Permeable pavements and restored wetlands", "C": "Taller concrete floodwalls", "D": "Underground shopping malls" }, "correctOption": "B", "explanation": "Kota spons memanfaatkan trotoar berpori, taman cekung, dan lahan basah." },
      { "id": "q3", "prompt": "What secondary benefit does absorbing rainwater locally provide?", "options": { "A": "Faster traffic flow", "B": "Replenishing water reserves for dry seasons", "C": "Generating solar power", "D": "Eliminating humidity" }, "correctOption": "B", "explanation": "Menyerap air secara lokal sekaligus mengisi ulang pasokan air untuk musim kemarau." }
    ]
  },
  {
    "id": "ls-c1-03",
    "level": "C1",
    "format": "conversation",
    "title": "Auditing an AI Hiring Model",
    "subtitle": "Diskusi teknis tentang bias data historis pada sistem rekrutmen AI",
    "topicTag": "Technology & Ethics",
    "defaultRate": 1.05,
    "estimatedMinutes": 5,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Dr. Clara", "genderHint": "female", "text": "Before we deploy the resume-screening model, have we audited it for historical bias?", "translationId": "Sebelum kita men-deploy model penyaring CV, apakah kita sudah mengauditnya terhadap bias historis?" },
      { "id": "l2", "speaker": "Hendra", "genderHint": "male", "text": "We removed demographic fields like gender and age from the training data, so it should be neutral.", "translationId": "Kami sudah menghapus kolom demografis seperti gender dan usia dari data latih, jadi seharusnya netral." },
      { "id": "l3", "speaker": "Dr. Clara", "genderHint": "female", "text": "Not necessarily. Models often latch onto proxy variables—such as specific university clubs or postal codes—that indirectly encode the exact same bias.", "translationId": "Belum tentu. Model sering menangkap variabel proksi—seperti klub kampus tertentu atau kode pos—yang secara tidak langsung membawa bias yang sama." },
      { "id": "l4", "speaker": "Hendra", "genderHint": "male", "text": "Good catch. I recommend that we run subgroup fairness metrics and keep a human reviewer in the loop for final shortlisting.", "translationId": "Temuan bagus. Saya sarankan kita menjalankan metrik keadilan sub-kelompok dan tetap melibatkan peninjau manusia untuk seleksi akhir." }
    ],
    "keyVocab": [
      { "word": "Proxy variable", "ipa": "/ˈprɑːk.si ˈver.i.ə.bəl/", "indoGuide": "PROK-si VE-ri-e-bel", "meaningId": "Variabel pengganti/tidak langsung" },
      { "word": "Encode", "ipa": "/ɪnˈkoʊd/", "indoGuide": "in-KOUD", "meaningId": "Menyandikan / membawa pola tersembunyi" },
      { "word": "Shortlisting", "ipa": "/ˈʃɔːrt.lɪst.ɪŋ/", "indoGuide": "SYORT-list-ing", "meaningId": "Penyaringan daftar kandidat terpilih" }
    ],
    "questions": [
      { "id": "q1", "prompt": "Why does Dr. Clara doubt that removing gender and age guarantees neutrality?", "options": { "A": "The dataset is too small", "B": "Proxy variables can still indirectly capture the same bias", "C": "The algorithm runs too slowly", "D": "Candidates lie on resumes" }, "correctOption": "B", "explanation": "Variabel proksi seperti kode pos atau klub kampus dapat membawa bias yang sama secara tidak langsung." },
      { "id": "q2", "prompt": "What safeguard does Hendra propose?", "options": { "A": "Canceling the project completely", "B": "Running fairness metrics and keeping human review", "C": "Adding more demographic fields", "D": "Switching to a random lottery" }, "correctOption": "B", "explanation": "Hendra mengusulkan metrik keadilan sub-kelompok dan peninjau manusia." },
      { "id": "q3", "prompt": "What is the tone of Dr. Clara's feedback?", "options": { "A": "Hostile and dismissive", "B": "Analytical and constructive", "C": "Uncertain and hesitant", "D": "Overly optimistic" }, "correctOption": "B", "explanation": "Masukannya tajam secara teknis namun konstruktif untuk mencegah bias." }
    ]
  },
  {
    "id": "ls-c1-04",
    "level": "C1",
    "format": "conversation",
    "title": "Supply Chain Bottlenecks",
    "subtitle": "Analisis eksekutif antara efisiensi 'just-in-time' dan ketahanan stok",
    "topicTag": "Economics",
    "defaultRate": 1.05,
    "estimatedMinutes": 5,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Marcus", "genderHint": "male", "text": "Had we diversified our component suppliers last year, this port congestion wouldn't have stalled production.", "translationId": "Seandainya kita mendiversifikasi pemasok komponen tahun lalu, kemacetan pelabuhan ini tidak akan menghentikan produksi." },
      { "id": "l2", "speaker": "Elena", "genderHint": "female", "text": "True, albeit keeping lean just-in-time inventory did save us millions during stable quarters.", "translationId": "Benar, meskipun menjaga inventaris ramping just-in-time memang menghemat jutaan dolar di kuartal stabil." },
      { "id": "l3", "speaker": "Marcus", "genderHint": "male", "text": "Going forward, resilience has to outweigh marginal cost savings. A single bottleneck can erase a year's profit.", "translationId": "Ke depan, ketahanan harus lebih diutamakan daripada penghematan biaya tipis. Satu hambatan saja bisa menghapus laba setahun." },
      { "id": "l4", "speaker": "Elena", "genderHint": "female", "text": "Agreed. Let's maintain a regional buffer stock for our top ten critical parts.", "translationId": "Setuju. Mari kita siapkan stok penyangga regional untuk sepuluh komponen paling kritis kita." }
    ],
    "keyVocab": [
      { "word": "Congestion", "ipa": "/kənˈdʒes.tʃən/", "indoGuide": "ken-JES-cen", "meaningId": "Kemacetan / penumpukan" },
      { "word": "Albeit", "ipa": "/ɔːlˈbiː.ɪt/", "indoGuide": "ol-BII-it", "meaningId": "Meskipun" },
      { "word": "Outweigh", "ipa": "/ˌaʊtˈweɪ/", "indoGuide": "aut-WEI", "meaningId": "Lebih besar/penting daripada" }
    ],
    "questions": [
      { "id": "q1", "prompt": "What caused the current production halt?", "options": { "A": "A factory strike", "B": "Port congestion combined with reliance on limited suppliers", "C": "A drop in customer demand", "D": "Defective machinery" }, "correctOption": "B", "explanation": "Kemacetan pelabuhan dan kurangnya diversifikasi pemasok menghentikan produksi." },
      { "id": "q2", "prompt": "What advantage of just-in-time inventory does Elena point out?", "options": { "A": "It prevented port delays", "B": "It saved millions during stable periods", "C": "It improved product quality", "D": "It doubled warehouse space" }, "correctOption": "B", "explanation": "Stok ramping menghemat jutaan dolar saat kondisi stabil." },
      { "id": "q3", "prompt": "What concrete action do they agree to take?", "options": { "A": "Stop importing completely", "B": "Hold regional buffer stock for critical parts", "C": "Raise retail prices immediately", "D": "Close one factory" }, "correctOption": "B", "explanation": "Mereka sepakat menyiapkan stok penyangga regional untuk 10 komponen kritis." }
    ]
  },
  {
    "id": "ls-c2-01",
    "level": "C2",
    "format": "story",
    "title": "The Art of Strategic Restraint",
    "subtitle": "Esai singkat tentang mengapa menahan diri sering lebih unggul daripada ekspansi agresif",
    "topicTag": "Strategy",
    "defaultRate": 1.1,
    "estimatedMinutes": 5,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Narrator", "genderHint": "male", "accentHint": "en-GB", "text": "In an era intoxicated by relentless growth, restraint is routinely mistaken for complacency.", "translationId": "Di era yang terbuai oleh pertumbuhan tanpa henti, menahan diri sering disalahartikan sebagai rasa berpuas diri." },
      { "id": "l2", "speaker": "Narrator", "genderHint": "male", "accentHint": "en-GB", "text": "Yet corporate history is littered with Pyrrhic victories—enterprises that conquered market share only to hollow out their core competence.", "translationId": "Namun sejarah korporasi dipenuhi kemenangan semu—perusahaan yang merebut pangsa pasar namun menggerogoti kompetensi intinya." },
      { "id": "l3", "speaker": "Narrator", "genderHint": "male", "accentHint": "en-GB", "text": "Enduring craft, by contrast, hinges on the tenacity to say no to lucrative distractions that dilute identity.", "translationId": "Sebaliknya, karya yang bertahan lama bertumpu pada kegigihan untuk menolak godaan menguntungkan yang mengencerkan identitas." },
      { "id": "l4", "speaker": "Narrator", "genderHint": "male", "accentHint": "en-GB", "text": "Far from signaling timidity, disciplined selectivity is often the quiet hallmark of institutional mastery.", "translationId": "Jauh dari menandakan ketakutan, selektivitas yang disiplin sering menjadi ciri tenang dari penguasaan institusional." }
    ],
    "keyVocab": [
      { "word": "Complacency", "ipa": "/kəmˈpleɪ.sən.si/", "indoGuide": "kem-PLEI-sen-si", "meaningId": "Rasa cepat puas / lengah" },
      { "word": "Dilute", "ipa": "/daɪˈluːt/", "indoGuide": "dai-LUT", "meaningId": "Mengencerkan / melemahkan" },
      { "word": "Hallmark", "ipa": "/ˈhɔːl.mɑːrk/", "indoGuide": "HOL-mark", "meaningId": "Ciri khas utama" }
    ],
    "questions": [
      { "id": "q1", "prompt": "What central argument does the narrator make?", "options": { "A": "Companies should avoid profitability", "B": "Disciplined restraint can protect long-term excellence better than unchecked expansion", "C": "Market share is always harmful", "D": "Small firms cannot compete globally" }, "correctOption": "B", "explanation": "Esai menekankan bahwa selektivitas disiplin melindungi kompetensi inti dibanding ekspansi membabi buta." },
      { "id": "q2", "prompt": "What does the phrase 'hollow out their core competence' imply?", "options": { "A": "Weakening what the company was originally best at", "B": "Opening new headquarters", "C": "Automating customer service", "D": "Training new leaders" }, "correctOption": "A", "explanation": "'Hollow out' berarti menggerogoti atau melemahkan kekuatan inti dari dalam." },
      { "id": "q3", "prompt": "How is 'restraint' contrasted with 'complacency'?", "options": { "A": "They are presented as synonyms", "B": "Restraint is active discipline, whereas complacency is passive neglect", "C": "Complacency is praised as wiser", "D": "Restraint only applies to art" }, "correctOption": "B", "explanation": "Narator menolak anggapan bahwa menahan diri adalah kelengahan, dan menyebutnya sebagai selektivitas yang disiplin." }
    ]
  },
  {
    "id": "ls-c2-02",
    "level": "C2",
    "format": "story",
    "title": "Nostalgia and Progress",
    "subtitle": "Refleksi filosofis tentang memori selektif manusia terhadap masa lalu",
    "topicTag": "Culture & Philosophy",
    "defaultRate": 1.1,
    "estimatedMinutes": 5,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Narrator", "genderHint": "female", "accentHint": "en-US", "text": "Every generation suspects that the cultural zeitgeist has somehow deteriorated since its own youth.", "translationId": "Setiap generasi curiga bahwa semangat zaman budaya entah bagaimana telah merosot sejak masa mudanya sendiri." },
      { "id": "l2", "speaker": "Narrator", "genderHint": "female", "accentHint": "en-US", "text": "This illusion thrives on survivorship bias: we judge the past by its finest surviving masterpieces while judging the present by its unfiltered noise.", "translationId": "Ilusi ini tumbuh subur dari bias penyintas: kita menilai masa lalu dari mahakarya terbaik yang bertahan, sementara menilai masa kini dari kebisingan yang belum tersaring." },
      { "id": "l3", "speaker": "Narrator", "genderHint": "female", "accentHint": "en-US", "text": "Suffice it to say that mediocrity was just as abundant a century ago; time has simply been merciful enough to discard it.", "translationId": "Cukup dikatakan bahwa karya biasa-biasa saja sama melimpahnya seabad lalu; waktu hanya cukup bermurah hati untuk menyisihkannya." },
      { "id": "l4", "speaker": "Narrator", "genderHint": "female", "accentHint": "en-US", "text": "Recognizing this distortion does not diminish our reverence for tradition, but it does inoculate us against unwarranted cynicism.", "translationId": "Menyadari distorsi ini tidak mengurangi rasa hormat kita pada tradisi, namun membentengi kita dari sinisme yang tidak berdasar." }
    ],
    "keyVocab": [
      { "word": "Zeitgeist", "ipa": "/ˈzaɪt.ɡaɪst/", "indoGuide": "ZAIT-gaist", "meaningId": "Semangat zaman" },
      { "word": "Mediocrity", "ipa": "/ˌmiː.diˈɑː.krə.ti/", "indoGuide": "mi-di-O-kre-ti", "meaningId": "Kualitas biasa-biasa saja" },
      { "word": "Inoculate", "ipa": "/ɪˈnɑːk.jə.leɪt/", "indoGuide": "i-NOK-yu-leit", "meaningId": "Membentengi / melindungi dari" }
    ],
    "questions": [
      { "id": "q1", "prompt": "According to the passage, why do people believe past culture was superior?", "options": { "A": "Modern artists lack education", "B": "Survivorship bias filters out past mediocrity", "C": "Older media lasted physically longer", "D": "Technology erased old records" }, "correctOption": "B", "explanation": "Waktu menyaring karya buruk masa lalu sehingga hanya mahakarya yang tersisa untuk dibandingkan dengan kebisingan masa kini." },
      { "id": "q2", "prompt": "What does the narrator say about mediocrity a century ago?", "options": { "A": "It barely existed", "B": "It was equally common, just forgotten over time", "C": "It was celebrated more than mastery", "D": "It was banned by critics" }, "correctOption": "B", "explanation": "Karya biasa-biasa saja sama banyaknya seabad lalu, hanya saja sudah disisihkan oleh waktu." },
      { "id": "q3", "prompt": "What is the author's attitude toward tradition?", "options": { "A": "Completely dismissive", "B": "Respectful, yet critical of unfounded cynicism about the present", "C": "Nostalgic and pessimistic", "D": "Indifferent" }, "correctOption": "B", "explanation": "Kalimat terakhir menegaskan rasa hormat pada tradisi tetap ada sambil menghindari sinisme tak berdasar." }
    ]
  },
  {
    "id": "ls-c2-03",
    "level": "C2",
    "format": "conversation",
    "title": "A Diplomatic Critique",
    "subtitle": "Percakapan bernuansa ironi halus dan subteks diplomatis di ruang redaksi",
    "topicTag": "Nuance & Pragmatics",
    "defaultRate": 1.1,
    "estimatedMinutes": 5,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Arthur", "genderHint": "male", "accentHint": "en-GB", "text": "So, what did you make of Julian's thirty-page manifesto for rebranding the agency?", "translationId": "Jadi, bagaimana pendapatmu soal manifesto tiga puluh halaman Julian untuk rebranding agensi ini?" },
      { "id": "l2", "speaker": "Claire", "genderHint": "female", "accentHint": "en-GB", "text": "Well, it certainly doesn't suffer from a shortage of adjectives—though whether a single actionable metric survived the prose is another matter.", "translationId": "Yah, dokumen itu jelas tidak kekurangan kata sifat—meski apakah ada satu saja metrik konkret yang selamat di balik prosanya adalah persoalan lain." },
      { "id": "l3", "speaker": "Arthur", "genderHint": "male", "accentHint": "en-GB", "text": "Ah. High on rhetoric, light on execution, then?", "translationId": "Ah. Tinggi di retorika, minim di eksekusi, begitu ya?" },
      { "id": "l4", "speaker": "Claire", "genderHint": "female", "accentHint": "en-GB", "text": "Precisely. Be that as it may, his core positioning idea has merit if we strip away twenty-five pages of ornament.", "translationId": "Tepat sekali. Meskipun demikian, ide posisi intinya bernilai jika kita pangkas dua puluh lima halaman hiasannya." }
    ],
    "keyVocab": [
      { "word": "Rhetoric", "ipa": "/ˈret.ər.ɪk/", "indoGuide": "RE-te-rik", "meaningId": "Retorika / bahasa persuasif kosong" },
      { "word": "Be that as it may", "ipa": "/biː ðæt æz ɪt meɪ/", "indoGuide": "bi dzet ez it mei", "meaningId": "Meskipun demikian" },
      { "word": "Ornament", "ipa": "/ˈɔːr.nə.mənt/", "indoGuide": "OR-ne-ment", "meaningId": "Hiasan berlebih" }
    ],
    "questions": [
      { "id": "q1", "prompt": "What is Claire's underlying criticism of Julian's document?", "options": { "A": "It is too short", "B": "It is overly wordy and lacks concrete, actionable metrics", "C": "It contains factual errors about competitors", "D": "It was submitted late" }, "correctOption": "B", "explanation": "Sindiran halusnya ('shortage of adjectives', 'actionable metric') menandakan dokumen terlalu bertele-tele dan minim metrik nyata." },
      { "id": "q2", "prompt": "Does Claire think the entire proposal should be rejected?", "options": { "A": "Yes, she finds zero value in it", "B": "No, she believes the core positioning idea is worth keeping once condensed", "C": "Yes, unless Arthur rewrites it alone", "D": "She has not decided yet" }, "correctOption": "B", "explanation": "Claire menyebut 'his core positioning idea has merit' asalkan dipangkas jauh lebih ringkas." },
      { "id": "q3", "prompt": "Which stylistic device does Claire use in her first reply?", "options": { "A": "Literal praise", "B": "Understated irony", "C": "Direct anger", "D": "Metaphorical exaggeration" }, "correctOption": "B", "explanation": "Ia memakai ironi halus (*understatement*) untuk menyampaikan kritik secara diplomatis." }
    ]
  },
  {
    "id": "ls-c2-04",
    "level": "C2",
    "format": "conversation",
    "title": "Cross-Accent Editorial Debate",
    "subtitle": "Diskusi cepat lintas aksen (US & UK) tentang jurnalisme di era algoritma",
    "topicTag": "Media & Society",
    "defaultRate": 1.1,
    "estimatedMinutes": 5,
    "audioUrl": null,
    "lines": [
      { "id": "l1", "speaker": "Oliver", "genderHint": "male", "accentHint": "en-GB", "text": "Try as newsrooms might to uphold nuance, recommendation algorithms overwhelmingly reward outrage over context.", "translationId": "Sekeras apa pun ruang redaksi menjaga nuansa, algoritma rekomendasi jauh lebih mengganjar kemarahan dibanding konteks." },
      { "id": "l2", "speaker": "Maya", "genderHint": "female", "accentHint": "en-US", "text": "I wouldn't lay the blame exclusively at the feet of algorithms, Oliver. Sensationalism sold tabloids long before social feeds existed.", "translationId": "Saya tidak akan menyalahkan algoritma sepenuhnya, Oliver. Sensasionalisme sudah menjual tabloid jauh sebelum media sosial ada." },
      { "id": "l3", "speaker": "Oliver", "genderHint": "male", "accentHint": "en-GB", "text": "Granted, the appetite isn't new—what's unprecedented is the velocity and personalized precision with which it's amplified.", "translationId": "Memang benar, selera itu bukan hal baru—yang belum pernah terjadi adalah kecepatan dan presisi personalisasi yang memperkuatnya." },
      { "id": "l4", "speaker": "Maya", "genderHint": "female", "accentHint": "en-US", "text": "On that we concur. Which makes reader-funded, slow journalism less a luxury and more a civic necessity.", "translationId": "Untuk hal itu kita sepakat. Yang membuat jurnalisme mendalam berbasis pembaca bukan lagi kemewahan, melainkan kebutuhan sipil." }
    ],
    "keyVocab": [
      { "word": "Velocity", "ipa": "/vəˈlɑː.sə.ti/", "indoGuide": "ve-LO-se-ti", "meaningId": "Kecepatan tinggi" },
      { "word": "Concur", "ipa": "/kənˈkɜːr/", "indoGuide": "ken-KER", "meaningId": "Sepakat / setuju (formal)" },
      { "word": "Civic necessity", "ipa": "/ˈsɪv.ɪk nəˈses.ə.ti/", "indoGuide": "SI-vik ne-SE-se-ti", "meaningId": "Kebutuhan mendasar masyarakat" }
    ],
    "questions": [
      { "id": "q1", "prompt": "How does Maya push back against Oliver's opening claim?", "options": { "A": "She argues algorithms do not affect journalism", "B": "She notes sensationalism predates social media algorithms", "C": "She defends tabloid newspapers", "D": "She claims readers prefer long reports" }, "correctOption": "B", "explanation": "Maya mengingatkan bahwa sensasionalisme sudah ada jauh sebelum media sosial." },
      { "id": "q2", "prompt": "What does Oliver identify as truly unprecedented today?", "options": { "A": "Human curiosity", "B": "The speed and personalized precision of amplification", "C": "The cost of printing newspapers", "D": "The number of journalists" }, "correctOption": "B", "explanation": "Oliver menyoroti kecepatan ('velocity') dan presisi personalisasi yang memperkuat sensasionalisme." },
      { "id": "q3", "prompt": "What conclusion do both speakers agree upon?", "options": { "A": "Social media should be banned", "B": "Reader-funded slow journalism is a vital civic necessity", "C": "Algorithms should write news articles", "D": "Newsrooms should shorten all stories" }, "correctOption": "B", "explanation": "Keduanya sepakat bahwa jurnalisme mendalam yang didanai pembaca adalah kebutuhan sipil penting." }
    ]
  }
]
```
