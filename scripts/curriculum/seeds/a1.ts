import { fib, l, mc, q, v, type LevelSeed } from "../types";

export const a1: LevelSeed = {
  level: "A1",
  title: "A1 Beginner",
  cefrSummary:
    "Fondasi bahasa Inggris: sapaan, keluarga, rutinitas, makanan, tempat, cuaca, hobi, dan cerita sederhana.",
  units: [
    {
      id: "a1-u1",
      title: "First Words & Greetings",
      description: "Belajar menyapa, memperkenalkan diri, dan mengenal kata benda dasar dengan pelafalan yang benar.",
      themeColor: "#58CC02",
      grammarFocus: ["Subject Pronouns", "To Be (am/is/are)", "Articles a/an"],
      vocab: [
        v("Hello", "/həˈloʊ/", "he-LOU", "Halo", "interjection", "Hello, my name is Rina.", "Halo, nama saya Rina."),
        v("Good morning", "/ɡʊd ˈmɔːr.nɪŋ/", "gud MOR-ning", "Selamat pagi", "phrase", "Good morning, Mrs. Ana.", "Selamat pagi, Bu Ana."),
        v("student", "/ˈstuː.dənt/", "STU-dent", "Pelajar", "noun", "I am a student.", "Saya adalah seorang pelajar."),
        v("teacher", "/ˈtiː.tʃər/", "TI-cer", "Guru", "noun", "She is a teacher.", "Dia adalah seorang guru."),
        v("book", "/bʊk/", "buk", "Buku", "noun", "This is my book.", "Ini adalah buku saya."),
        v("water", "/ˈwɔː.tər/", "WO-ter", "Air", "noun", "I drink water every morning.", "Saya minum air setiap pagi."),
      ],
      grammar: [
        mc("___ a student.", ["I am", "I is", "I are", "I be"], "I am", "Subjek 'I' selalu berpasangan dengan 'am'."),
        mc("She ___ a teacher.", ["is", "am", "are", "be"], "is", "Subjek tunggal orang ketiga (he/she/it) memakai 'is'."),
        mc("___ is my book.", ["This", "These", "Those", "They"], "This", "Untuk benda tunggal yang dekat, gunakan 'This'."),
        fib("My name ___ Budi.", ["is", "am", "are", "be"], "is", "Nama (name) adalah subjek tunggal, sehingga memakai 'is'."),
        fib("I ___ from Bandung.", ["am", "is", "are", "be"], "am", "Subjek 'I' selalu memakai 'am'."),
        fib("We ___ friends.", ["are", "is", "am", "be"], "are", "Subjek jamak 'We' memakai 'are'."),
      ],
      dialogue: {
        lines: [
          l("A", "female", "Hello, I'm Maya. Are you a new student?"),
          l("B", "male", "Yes, I am. My name is Budi. I am from Surabaya."),
        ],
        questions: [
          q("Siapa nama siswa baru dalam percakapan?", ["Budi", "Maya", "Rina", "Ana"], "Budi", "Pembicara B memperkenalkan diri: 'My name is Budi'."),
          q("Dari kota mana Budi berasal?", ["Surabaya", "Jakarta", "Bandung", "Medan"], "Surabaya", "Budi berkata: 'I am from Surabaya'."),
        ],
      },
      reading: {
        title: "Rina's Introduction",
        text: "Hello! My name is Rina. I am from Jakarta. I am a designer. I drink coffee and water every morning. This is my book. I am happy to meet you.",
        questions: [
          q("Apa pekerjaan Rina?", ["Designer", "Teacher", "Doctor", "Student"], "Designer", "Rina berkata: 'I am a designer'."),
          q("Dari mana Rina berasal?", ["Jakarta", "Bandung", "Surabaya", "Medan"], "Jakarta", "Rina berkata: 'I am from Jakarta'."),
          q("Apa yang Rina minum setiap pagi?", ["Coffee and water", "Milk and tea", "Juice", "Only water"], "Coffee and water", "Teks menyebut 'I drink coffee and water every morning'."),
        ],
      },
    },
    {
      id: "a1-u2",
      title: "People, Family & Objects",
      description: "Mengenal anggota keluarga, benda di sekitar, dan cara menunjukkan benda tunggal atau jamak.",
      themeColor: "#1CB0F6",
      grammarFocus: ["Possessive Adjectives", "Plural Nouns", "This/That/These/Those"],
      vocab: [
        v("family", "/ˈfæm.əl.i/", "FA-me-li", "Keluarga", "noun", "My family lives in Bandung.", "Keluarga saya tinggal di Bandung."),
        v("mother", "/ˈmʌð.ər/", "MA-der", "Ibu", "noun", "My mother is a nurse.", "Ibu saya seorang perawat."),
        v("father", "/ˈfɑː.ðər/", "FA-der", "Ayah", "noun", "My father works in a bank.", "Ayah saya bekerja di bank."),
        v("brother", "/ˈbrʌð.ər/", "BRA-der", "Saudara laki-laki", "noun", "My brother is ten years old.", "Saudara laki-laki saya berusia sepuluh tahun."),
        v("sister", "/ˈsɪs.tər/", "SIS-ter", "Saudara perempuan", "noun", "My sister likes music.", "Saudara perempuan saya suka musik."),
        v("chair", "/tʃer/", "cer", "Kursi", "noun", "The chair is in the living room.", "Kursi itu ada di ruang tamu."),
      ],
      grammar: [
        mc("This is ___ mother.", ["my", "me", "I", "mine"], "my", "Possessive adjective untuk 'I' adalah 'my' di depan kata benda."),
        mc("These ___ my books.", ["are", "is", "am", "be"], "are", "'These' menunjukkan jamak, sehingga memakai 'are'."),
        mc("___ is my sister.", ["She", "He", "They", "It"], "She", "Untuk perempuan gunakan pronoun 'She'."),
        fib("My father ___ a doctor.", ["is", "are", "am", "be"], "is", "'My father' adalah subjek tunggal, jadi memakai 'is'."),
        fib("Those ___ my shoes.", ["are", "is", "am", "be"], "are", "'Those' adalah jamak dan berpasangan dengan 'are'."),
        fib("Her name ___ Sinta.", ["is", "are", "am", "be"], "is", "Nama tunggal memakai 'is'."),
      ],
      dialogue: {
        lines: [
          l("A", "male", "Who is the woman in this photo?"),
          l("B", "female", "She is my mother. Her name is Lina. She is a nurse."),
        ],
        questions: [
          q("Siapa perempuan dalam foto itu?", ["Ibu pembicara", "Guru pembicara", "Saudara perempuan pembicara", "Teman pembicara"], "Ibu pembicara", "Pembicara B berkata: 'She is my mother'."),
          q("Apa pekerjaan ibu Lina?", ["Nurse", "Teacher", "Doctor", "Designer"], "Nurse", "Pembicara B berkata: 'She is a nurse'."),
        ],
      },
      reading: {
        title: "Dita's Family",
        text: "My name is Dita. This is my family. My father is a teacher. My mother is a nurse. I have one brother and two sisters. We live in a small house in Bandung. My favorite chair is near the window.",
        questions: [
          q("Apa pekerjaan ayah Dita?", ["Teacher", "Nurse", "Doctor", "Driver"], "Teacher", "Teks menyebut 'My father is a teacher'."),
          q("Berapa jumlah saudara perempuan Dita?", ["Two", "One", "Three", "Four"], "Two", "Teks menyebut 'two sisters'."),
          q("Di mana Dita tinggal?", ["Bandung", "Jakarta", "Surabaya", "Medan"], "Bandung", "Teks menyebut 'We live in a small house in Bandung'."),
        ],
      },
    },
    {
      id: "a1-u3",
      title: "Daily Routines & Habits",
      description: "Menceritakan aktivitas harian, hari dalam seminggu, dan waktu dengan Simple Present.",
      themeColor: "#FFC800",
      grammarFocus: ["Simple Present", "Do/Does Questions", "Third-person -s/-es"],
      vocab: [
        v("wake up", "/weɪk ʌp/", "weik AP", "Bangun tidur", "phrasal verb", "I wake up at six o'clock.", "Saya bangun tidur pukul enam."),
        v("breakfast", "/ˈbrek.fəst/", "BREK-fest", "Sarapan", "noun", "She eats breakfast every morning.", "Dia sarapan setiap pagi."),
        v("work", "/wɜːrk/", "werk", "Bekerja / pekerjaan", "verb", "My father works in a bank.", "Ayah saya bekerja di bank."),
        v("study", "/ˈstʌd.i/", "STA-di", "Belajar", "verb", "They study English every night.", "Mereka belajar bahasa Inggris setiap malam."),
        v("sleep", "/sliːp/", "slip", "Tidur", "verb", "He sleeps at ten o'clock.", "Dia tidur pukul sepuluh."),
        v("o'clock", "/əˈklɑːk/", "e-KLOK", "Pukul (tepat)", "adverb", "The class starts at seven o'clock.", "Kelas dimulai pukul tujuh tepat."),
      ],
      grammar: [
        mc("She ___ to school every day.", ["goes", "go", "going", "went"], "goes", "Subjek 'She' memerlukan akhiran -es: goes."),
        mc("___ you like coffee?", ["Do", "Does", "Is", "Are"], "Do", "Pertanyaan dengan subjek 'you' memakai 'Do'."),
        mc("He ___ not work on Sunday.", ["does", "do", "is", "are"], "does", "Untuk he/she/it, negatif memakai 'does not'."),
        fib("I ___ up at six o'clock.", ["wake", "wakes", "waking", "woke"], "wake", "Subjek 'I' memakai bentuk dasar 'wake'."),
        fib("My father ___ at seven o'clock.", ["works", "work", "working", "worked"], "works", "Subjek 'My father' = he, sehingga verb mendapat -s."),
        fib("They ___ English every night.", ["study", "studies", "studying", "studied"], "study", "Subjek jamak 'They' memakai bentuk dasar 'study'."),
      ],
      dialogue: {
        lines: [
          l("A", "female", "What time do you wake up every day?"),
          l("B", "male", "I wake up at five o'clock. Then I eat breakfast and go to work at seven."),
        ],
        questions: [
          q("Pukul berapa pembicara B bangun?", ["Five o'clock", "Six o'clock", "Seven o'clock", "Eight o'clock"], "Five o'clock", "Pembicara B berkata: 'I wake up at five o'clock'."),
          q("Apa yang dilakukan pembicara B setelah sarapan?", ["Go to work", "Go to school", "Go to sleep", "Study English"], "Go to work", "Pembicara B berkata: '...and go to work at seven'."),
        ],
      },
      reading: {
        title: "Rudi's Day",
        text: "Every morning, Rudi wakes up at five o'clock. He eats breakfast with his family. At seven o'clock, he goes to work. He works in a bank. In the evening, he studies English for one hour. He sleeps at ten o'clock.",
        questions: [
          q("Di mana Rudi bekerja?", ["In a bank", "In a school", "In a hospital", "In a restaurant"], "In a bank", "Teks menyebut 'He works in a bank'."),
          q("Apa yang Rudi lakukan di malam hari?", ["Studies English", "Plays football", "Cooks dinner", "Watches television"], "Studies English", "Teks menyebut 'he studies English for one hour'."),
          q("Pukul berapa Rudi tidur?", ["Ten o'clock", "Nine o'clock", "Eleven o'clock", "Eight o'clock"], "Ten o'clock", "Teks menyebut 'He sleeps at ten o'clock'."),
        ],
      },
    },
    {
      id: "a1-u4",
      title: "Food, Drinks & Ordering",
      description: "Memesan makanan dan minuman, menyebut jumlah, serta memahami menu sederhana.",
      themeColor: "#FF9600",
      grammarFocus: ["Countable vs Uncountable", "some/any", "How much/How many"],
      vocab: [
        v("coffee", "/ˈkɔː.fi/", "KO-fi", "Kopi", "noun", "I would like a cup of coffee.", "Saya ingin secangkir kopi."),
        v("rice", "/raɪs/", "rais", "Nasi", "noun", "We eat rice every day.", "Kami makan nasi setiap hari."),
        v("chicken", "/ˈtʃɪk.ɪn/", "CIK-in", "Ayam", "noun", "The chicken is delicious.", "Ayamnya lezat."),
        v("apple", "/ˈæp.əl/", "E-pel", "Apel", "noun", "I would like an apple, please.", "Saya ingin sebuah apel."),
        v("menu", "/ˈmen.juː/", "MEN-yu", "Menu", "noun", "Can I see the menu, please?", "Bisakah saya melihat menunya?"),
        v("delicious", "/dɪˈlɪʃ.əs/", "di-LI-ses", "Lezat", "adjective", "This soup is delicious.", "Sup ini lezat."),
      ],
      grammar: [
        mc("I would like ___ water, please.", ["some", "any", "many", "a"], "some", "Untuk permintaan sopan dengan uncountable noun, gunakan 'some'."),
        mc("How ___ eggs do you need?", ["many", "much", "some", "any"], "many", "'Eggs' dapat dihitung, jadi memakai 'How many'."),
        mc("There isn't ___ milk in the fridge.", ["any", "some", "many", "a"], "any", "Kalimat negatif memakai 'any' untuk uncountable noun."),
        fib("How ___ money do you have?", ["much", "many", "some", "any"], "much", "'Money' tidak dapat dihitung, jadi memakai 'How much'."),
        fib("I would like ___ apple, please.", ["an", "a", "some", "any"], "an", "'Apple' dimulai dengan bunyi vokal, jadi memakai 'an'."),
        fib("There are ___ apples on the table.", ["some", "any", "much", "a"], "some", "Kalimat positif dengan benda jamak memakai 'some'."),
      ],
      dialogue: {
        lines: [
          l("A", "male", "Good afternoon. Can I take your order?"),
          l("B", "female", "Yes, I would like some fried rice and an apple juice, please."),
          l("A", "male", "Sure. Anything else?"),
          l("B", "female", "No, thank you. How much is it?"),
        ],
        questions: [
          q("Apa yang dipesan pembicara B?", ["Fried rice and apple juice", "Chicken and coffee", "Rice and water", "Soup and tea"], "Fried rice and apple juice", "Pembicara B berkata: 'some fried rice and an apple juice'."),
          q("Apa yang ditanyakan pembicara B di akhir?", ["Harga pesanan", "Menu restoran", "Alamat restoran", "Nama pelayan"], "Harga pesanan", "Pembicara B bertanya: 'How much is it?' yang berarti berapa harganya."),
        ],
      },
      reading: {
        title: "At the Cafe",
        text: "Welcome to Sunny Cafe. Today we have fried rice, chicken soup, and fresh salad. Our coffee is famous, and the apple juice is very popular. A cup of coffee is twenty thousand rupiah. The chicken soup is delicious and cheap. Please ask our waiter for the menu.",
        questions: [
          q("Minuman apa yang sangat populer?", ["Apple juice", "Coffee", "Tea", "Milk"], "Apple juice", "Teks menyebut 'the apple juice is very popular'."),
          q("Berapa harga secangkir kopi?", ["Twenty thousand rupiah", "Fifteen thousand rupiah", "Ten thousand rupiah", "Thirty thousand rupiah"], "Twenty thousand rupiah", "Teks menyebut 'A cup of coffee is twenty thousand rupiah'."),
          q("Bagaimana rasa sup ayam menurut teks?", ["Delicious and cheap", "Too expensive", "Cold and sweet", "Spicy"], "Delicious and cheap", "Teks menyebut 'The chicken soup is delicious and cheap'."),
        ],
      },
    },
    {
      id: "a1-u5",
      title: "Places & Getting Around",
      description: "Menyebut tempat umum, memberi arah, dan menjelaskan lokasi dengan preposisi.",
      themeColor: "#1CB0F6",
      grammarFocus: ["There is/There are", "Prepositions of Place", "Imperatives"],
      vocab: [
        v("hospital", "/ˈhɑː.spɪ.təl/", "HOS-pi-tel", "Rumah sakit", "noun", "The hospital is near the station.", "Rumah sakit itu dekat stasiun."),
        v("station", "/ˈsteɪ.ʃən/", "STEI-syen", "Stasiun", "noun", "The train station is very busy.", "Stasiun kereta itu sangat ramai."),
        v("bank", "/bæŋk/", "bengk", "Bank", "noun", "I need to go to the bank.", "Saya perlu pergi ke bank."),
        v("left", "/left/", "left", "Kiri", "direction", "Turn left at the bank.", "Belok kiri di bank."),
        v("right", "/raɪt/", "rait", "Kanan", "direction", "The school is on the right.", "Sekolah itu di sebelah kanan."),
        v("straight", "/streɪt/", "streit", "Lurus", "adverb", "Go straight for two hundred meters.", "Jalan lurus sejauh dua ratus meter."),
      ],
      grammar: [
        mc("There ___ a bank near my house.", ["is", "are", "am", "be"], "is", "Untuk satu tempat (tunggal), gunakan 'There is'."),
        mc("The hospital is ___ the left.", ["on", "in", "at", "to"], "on", "Ungkapan lokasi yang benar: 'on the left'."),
        mc("___ left at the traffic light.", ["Turn", "Turning", "Turns", "Turned"], "Turn", "Kalimat perintah dimulai dengan verb dasar: 'Turn left'."),
        fib("There ___ two stations in this city.", ["are", "is", "am", "be"], "are", "Dua stasiun (jamak) memakai 'There are'."),
        fib("The book is ___ the table.", ["on", "in", "at", "to"], "on", "'On' dipakai untuk benda yang berada di atas permukaan."),
        fib("Go ___ ahead until you see the bank.", ["straight", "left", "right", "between"], "straight", "Petunjuk arah untuk terus lurus adalah 'go straight'."),
      ],
      dialogue: {
        lines: [
          l("A", "female", "Excuse me, where is the nearest hospital?"),
          l("B", "male", "Go straight for two hundred meters, then turn left. The hospital is on your right."),
        ],
        questions: [
          q("Apa yang dicari pembicara A?", ["The nearest hospital", "The train station", "The bank", "The school"], "The nearest hospital", "Pembicara A bertanya: 'Where is the nearest hospital?'"),
          q("Setelah berjalan lurus, apa yang harus dilakukan?", ["Turn left", "Turn right", "Go back", "Stop at the bank"], "Turn left", "Pembicara B berkata: 'then turn left'."),
        ],
      },
      reading: {
        title: "My Neighborhood",
        text: "I live in a quiet neighborhood. There is a small park near my house. There are two shops and a bank on the main street. The hospital is between the bank and the station. My school is on the right, next to the park. I always walk to school.",
        questions: [
          q("Apa yang ada di dekat rumah penulis?", ["A small park", "A big hospital", "A train station", "A university"], "A small park", "Teks menyebut 'There is a small park near my house'."),
          q("Di mana rumah sakit berada?", ["Between the bank and the station", "Next to the school", "Behind the park", "On the left of the bank"], "Between the bank and the station", "Teks menyebut 'The hospital is between the bank and the station'."),
          q("Bagaimana penulis pergi ke sekolah?", ["Walks", "Takes a bus", "Rides a bicycle", "Drives a car"], "Walks", "Teks menyebut 'I always walk to school'."),
        ],
      },
    },
    {
      id: "a1-u6",
      title: "Right Now & Weather",
      description: "Membicarakan cuaca, pakaian, dan aktivitas yang sedang berlangsung.",
      themeColor: "#1CB0F6",
      grammarFocus: ["Present Continuous", "Simple Present vs Present Continuous", "Weather Expressions"],
      vocab: [
        v("sunny", "/ˈsʌn.i/", "SA-ni", "Cerah", "adjective", "It is sunny today.", "Hari ini cerah."),
        v("rainy", "/ˈreɪ.ni/", "REI-ni", "Hujan", "adjective", "The rainy season starts in November.", "Musim hujan dimulai pada bulan November."),
        v("cloud", "/klaʊd/", "klaud", "Awan", "noun", "There is a dark cloud in the sky.", "Ada awan gelap di langit."),
        v("jacket", "/ˈdʒæk.ɪt/", "JEK-it", "Jaket", "noun", "She is wearing a blue jacket.", "Dia sedang memakai jaket biru."),
        v("wearing", "/ˈwer.ɪŋ/", "WE-ring", "Sedang memakai", "verb", "He is wearing a red shirt.", "Dia sedang memakai kemeja merah."),
        v("season", "/ˈsiː.zən/", "SI-zen", "Musim", "noun", "Summer is my favorite season.", "Musim panas adalah musim favorit saya."),
      ],
      grammar: [
        mc("Look! It ___ now.", ["is raining", "rains", "rain", "rained"], "is raining", "Kejadian yang sedang berlangsung memakai Present Continuous: is raining."),
        mc("She usually ___ a jacket in winter.", ["wears", "wearing", "wear", "wore"], "wears", "Kebiasaan memakai Simple Present; subjek 'She' mendapat -s."),
        mc("They ___ football right now.", ["are playing", "play", "plays", "played"], "are playing", "'Right now' menandakan Present Continuous: are playing."),
        fib("I ___ reading a book now.", ["am", "is", "are", "be"], "am", "Subjek 'I' pada Present Continuous memakai 'am'."),
        fib("The sun ___ shining today.", ["is", "am", "are", "be"], "is", "Subjek 'The sun' tunggal, jadi memakai 'is shining'."),
        fib("We wear jackets in the rainy ___.", ["season", "cloud", "sunny", "wearing"], "season", "Frasa yang benar adalah 'rainy season' (musim hujan)."),
      ],
      dialogue: {
        lines: [
          l("A", "male", "What is the weather like today?"),
          l("B", "female", "It is rainy and cold. I am wearing a jacket right now."),
        ],
        questions: [
          q("Bagaimana cuaca hari ini?", ["Rainy and cold", "Sunny and hot", "Cloudy and warm", "Windy and dry"], "Rainy and cold", "Pembicara B berkata: 'It is rainy and cold'."),
          q("Apa yang sedang dipakai pembicara B?", ["A jacket", "A hat", "A coat", "A scarf"], "A jacket", "Pembicara B berkata: 'I am wearing a jacket right now'."),
        ],
      },
      reading: {
        title: "A Message from Sari",
        text: "Hi, Budi! I am in Bandung now. It is rainy and cold today. I am wearing a thick jacket and drinking hot tea. My brother is playing chess in the living room. My mother is cooking soup. We are staying at home because of the weather. See you soon!",
        questions: [
          q("Di kota mana Sari berada?", ["Bandung", "Jakarta", "Surabaya", "Yogyakarta"], "Bandung", "Teks menyebut 'I am in Bandung now'."),
          q("Apa yang sedang dilakukan saudara laki-laki Sari?", ["Playing chess", "Cooking soup", "Drinking tea", "Watching TV"], "Playing chess", "Teks menyebut 'My brother is playing chess'."),
          q("Mengapa mereka tinggal di rumah?", ["Because of the weather", "Because it is Sunday", "Because they are sick", "Because the house is new"], "Because of the weather", "Teks menyebut 'We are staying at home because of the weather'."),
        ],
      },
    },
    {
      id: "a1-u7",
      title: "Abilities, Likes & Free Time",
      description: "Membicarakan hobi, olahraga, kemampuan, dan seberapa sering melakukannya.",
      themeColor: "#CE82FF",
      grammarFocus: ["Can/Can't", "like/love/hate + V-ing", "Adverbs of Frequency"],
      vocab: [
        v("swim", "/swɪm/", "swim", "Berenang", "verb", "I can swim very well.", "Saya bisa berenang dengan baik."),
        v("guitar", "/ɡɪˈtɑːr/", "gi-TAR", "Gitar", "noun", "She plays the guitar every weekend.", "Dia bermain gitar setiap akhir pekan."),
        v("hobby", "/ˈhɑː.bi/", "HO-bi", "Hobi", "noun", "My hobby is reading books.", "Hobi saya adalah membaca buku."),
        v("weekend", "/ˌwiːkˈend/", "wik-END", "Akhir pekan", "noun", "We go to the beach on the weekend.", "Kami pergi ke pantai pada akhir pekan."),
        v("always", "/ˈɔːl.weɪz/", "OL-weiz", "Selalu", "adverb", "He always plays tennis on Sunday.", "Dia selalu bermain tenis pada hari Minggu."),
        v("never", "/ˈnev.ər/", "NE-ver", "Tidak pernah", "adverb", "I never drink coffee at night.", "Saya tidak pernah minum kopi di malam hari."),
      ],
      grammar: [
        mc("She can ___ very well.", ["swim", "swims", "swimming", "swam"], "swim", "Setelah 'can', gunakan verb bentuk dasar: can swim."),
        mc("I love ___ music.", ["listening", "listen", "listens", "listened"], "listening", "'Love' diikuti verb-ing: love listening."),
        mc("I ___ drink coffee at night. I hate it.", ["never", "always", "usually", "often"], "never", "Kalimat 'I hate it' menunjukkan kebiasaan negatif: never."),
        fib("They can ___ English.", ["speak", "speaks", "speaking", "spoke"], "speak", "Setelah 'can' selalu gunakan bentuk dasar 'speak'."),
        fib("My hobby ___ reading.", ["is", "are", "am", "be"], "is", "Subjek 'My hobby' tunggal, jadi memakai 'is'."),
        fib("We go to the beach ___ the weekend.", ["on", "in", "at", "to"], "on", "Frasa waktu yang benar: 'on the weekend'."),
      ],
      dialogue: {
        lines: [
          l("A", "female", "What do you usually do on the weekend?"),
          l("B", "male", "I always play the guitar on Saturday, and I sometimes swim on Sunday. What about you?"),
          l("A", "female", "I love reading. I never go out on Sunday."),
        ],
        questions: [
          q("Apa yang selalu dilakukan pembicara B pada hari Sabtu?", ["Plays the guitar", "Swims", "Reads books", "Goes out"], "Plays the guitar", "Pembicara B berkata: 'I always play the guitar on Saturday'."),
          q("Apa hobi pembicara A?", ["Reading", "Swimming", "Playing guitar", "Playing tennis"], "Reading", "Pembicara A berkata: 'I love reading'."),
        ],
      },
      reading: {
        title: "Rina's Weekend",
        text: "Rina is a university student. She has many hobbies. She can play the guitar and swim very well. On Saturday, she usually goes to the music club. On Sunday, she always visits her grandmother. Rina never plays video games because she prefers reading. Her favorite hobby is reading English books.",
        questions: [
          q("Kemampuan apa yang dimiliki Rina?", ["Play guitar and swim", "Cook and dance", "Sing and draw", "Play tennis and chess"], "Play guitar and swim", "Teks menyebut 'She can play the guitar and swim very well'."),
          q("Apa yang selalu dilakukan Rina pada hari Minggu?", ["Visits her grandmother", "Goes to the music club", "Plays video games", "Reads at home"], "Visits her grandmother", "Teks menyebut 'On Sunday, she always visits her grandmother'."),
          q("Mengapa Rina tidak bermain video game?", ["She prefers reading", "She cannot play", "She has no time", "Her mother forbids it"], "She prefers reading", "Teks menyebut 'she prefers reading'."),
        ],
      },
    },
    {
      id: "a1-u8",
      title: "Yesterday & Simple Stories",
      description: "Menceritakan kejadian kemarin dengan Simple Past dan kata kerja umum.",
      themeColor: "#FF4B4B",
      isCapstone: true,
      grammarFocus: ["Simple Past (was/were)", "Regular & Irregular Verbs", "did/didn't"],
      vocab: [
        v("yesterday", "/ˈjes.tər.deɪ/", "YES-ter-dei", "Kemarin", "adverb", "I went to the market yesterday.", "Saya pergi ke pasar kemarin."),
        v("last week", "/læst wiːk/", "last wik", "Minggu lalu", "phrase", "We watched a movie last week.", "Kami menonton film minggu lalu."),
        v("went", "/went/", "went", "Pergi (lampau)", "verb", "She went to Bali last month.", "Dia pergi ke Bali bulan lalu."),
        v("ate", "/eɪt/", "eit", "Makan (lampau)", "verb", "They ate dinner at a restaurant.", "Mereka makan malam di restoran."),
        v("saw", "/sɔː/", "so", "Melihat (lampau)", "verb", "I saw my teacher at the mall.", "Saya melihat guru saya di mal."),
        v("bought", "/bɔːt/", "bot", "Membeli (lampau)", "verb", "He bought a new phone.", "Dia membeli ponsel baru."),
      ],
      grammar: [
        mc("I ___ to the market yesterday.", ["went", "go", "going", "gone"], "went", "'Yesterday' menandakan Simple Past; bentuk lampau 'go' adalah 'went'."),
        mc("She ___ happy last night.", ["was", "were", "is", "are"], "was", "Subjek tunggal 'She' pada masa lampau memakai 'was'."),
        mc("___ you watch the movie last night?", ["Did", "Do", "Does", "Are"], "Did", "Pertanyaan Simple Past dimulai dengan 'Did'."),
        fib("They ___ dinner at a restaurant last night.", ["ate", "eat", "eats", "eating"], "ate", "Bentuk lampau dari 'eat' adalah 'ate'."),
        fib("He ___ a new phone last week.", ["bought", "buy", "buys", "buying"], "bought", "Bentuk lampau dari 'buy' adalah 'bought'."),
        fib("We ___ our teacher at the mall.", ["saw", "see", "sees", "seeing"], "saw", "Bentuk lampau dari 'see' adalah 'saw'."),
      ],
      dialogue: {
        lines: [
          l("A", "male", "What did you do last weekend?"),
          l("B", "female", "I went to the beach with my family. We swam and ate fresh fish. In the evening, we watched the sunset."),
        ],
        questions: [
          q("Ke mana pembicara B pergi akhir pekan lalu?", ["To the beach", "To the market", "To the mall", "To the mountains"], "To the beach", "Pembicara B berkata: 'I went to the beach with my family'."),
          q("Apa yang mereka lakukan pada malam hari?", ["Watched the sunset", "Bought a phone", "Visited a teacher", "Went to a restaurant"], "Watched the sunset", "Pembicara B berkata: 'we watched the sunset'."),
        ],
      },
      reading: {
        title: "A Short Diary",
        text: "Yesterday was a busy day. I woke up at six o'clock and ate breakfast with my family. Then I went to the market with my mother. We bought fruit and vegetables. In the afternoon, I saw my friend at the park. We played football and drank water. I went home at five o'clock and slept early.",
        questions: [
          q("Apa yang penulis lakukan setelah sarapan?", ["Went to the market", "Played football", "Saw a movie", "Slept early"], "Went to the market", "Teks menyebut 'Then I went to the market with my mother'."),
          q("Apa yang mereka beli di pasar?", ["Fruit and vegetables", "Bread and milk", "A new phone", "Football shoes"], "Fruit and vegetables", "Teks menyebut 'We bought fruit and vegetables'."),
          q("Pukul berapa penulis pulang ke rumah?", ["Five o'clock", "Six o'clock", "Four o'clock", "Seven o'clock"], "Five o'clock", "Teks menyebut 'I went home at five o'clock'."),
        ],
      },
    },
  ],
};
