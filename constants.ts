
import { CPData } from './types';

export const MATA_PELAJARAN = [
  "Pendidikan Pancasila", "Bahasa Indonesia", "Matematika", "Bahasa Inggris",
  "IPAS", "IPA", "IPS", "Informatika", "PJOK", 
  "Seni Musik", "Seni Rupa", "Seni Tari", "Seni Teater",
  "Prakarya", "Prakarya dan Kewirausahaan",
  "Bahasa Arab", "Akidah Akhlak", "Al-Qur’an Hadis", "Fikih", "Sejarah Kebudayaan Islam (SKI)"
];

export const TAHUN_PEMBELAJARAN = [
  "2024/2025", "2025/2026", "2026/2027", "2027/2028"
];

const expandCP = (jenjang: string, kelasRange: string[], fase: string, cp: string): CPData[] => {
  return kelasRange.map(kelas => ({ jenjang, kelas, fase, cp }));
};

export const CP_DATABASE: Record<string, CPData[]> = {
  "Pendidikan Pancasila": [
    ...expandCP("MI", ["1", "2"], "A", "Peserta didik mengenal simbol dan sila Pancasila, aturan di keluarga dan sekolah, semboyan Bhinneka Tunggal Ika, serta karakteristik lingkungan tempat tinggal sebagai bagian dari NKRI."),
    ...expandCP("MI", ["3", "4"], "B", "Peserta didik memahami makna sila-sila Pancasila, melaksanakan aturan, hak, dan kewajiban di sekolah, serta menunjukkan sikap kerja sama dalam keberagaman."),
    ...expandCP("MI", ["5", "6"], "C", "Peserta didik memahami sejarah kelahiran Pancasila, hubungan sila-sila Pancasila, mengimplementasikan norma dan musyawarah, serta menjaga keutuhan NKRI melalui pelestarian budaya."),
    ...expandCP("MTs", ["7", "8", "9"], "D", "Peserta didik menganalisis kedudukan Pancasila sebagai dasar negara, pandangan hidup, dan ideologi negara; menerapkan norma dan peraturan perundang-undangan; serta aktif menjaga NKRI."),
    ...expandCP("MA", ["10"], "E", "Peserta didik menganalisis fungsi Pancasila sebagai ideologi negara, memahami periodisasi pemberlakuan UUD, serta menginisiasi kegiatan bersama dalam bingkai Bhinneka Tunggal Ika."),
    ...expandCP("MA", ["11", "12"], "F", "Peserta didik menganalisis keterkaitan antar sila Pancasila, dinamika demokrasi, potensi konflik dan solusinya di tengah keberagaman, serta peran Indonesia dalam perdamaian dunia.")
  ],
  "Bahasa Indonesia": [
    ...expandCP("MI", ["1", "2"], "A", "Peserta didik memahami informasi dari teks lisan; membaca kata dan teks sederhana; berbicara dengan santun; serta menulis huruf, kata, dan kalimat sederhana."),
    ...expandCP("MI", ["3", "4"], "B", "Peserta didik memahami ide pokok dan informasi teks; membaca dan memirsa berbagai teks; menyampaikan pendapat secara lisan; serta menulis teks narasi dan deskripsi sederhana."),
    ...expandCP("MI", ["5", "6"], "C", "Peserta didik menganalisis informasi dan nilai teks sastra/nonsastra; menyampaikan gagasan secara efektif; serta menulis berbagai teks untuk berbagai tujuan dengan struktur yang benar."),
    ...expandCP("MTs", ["7", "8", "9"], "D", "Peserta didik menganalisis gagasan dan pesan dari berbagai teks multimodal; menyampaikan solusi secara kritis and kreatif; serta menulis teks prosedur, eksposisi, dan fiksi secara sistematis."),
    ...expandCP("MA", ["10"], "E", "Peserta didik mengevaluasi informasi dan kualitas berbagai teks; mempresentasikan gagasan secara kreatif; serta menulis teks laporan hasil observasi dan anekdot dalam media digital."),
    ...expandCP("MA", ["11", "12"], "F", "Peserta didik mengevaluasi gagasan dari teks kompleks; menyajikan karya sastra secara kritis; serta menulis karya ilmiah atau esai dengan argumen yang logis dan referensi yang valid.")
  ],
  "Matematika": [
    ...expandCP("MI", ["1", "2"], "A", "Peserta didik menunjukkan pemahaman bilangan cacah sampai 100, operasi penjumlahan dan pengurangan sederhana, mengenal pola gambar dan bangun ruang dasar."),
    ...expandCP("MI", ["3", "4"], "B", "Peserta didik memahami bilangan cacah sampai 10.000, operasi perkalian dan pembagian, pecahan senilai, pengukuran luas dan volume, serta pengolahan data sederhana."),
    ...expandCP("MI", ["5", "6"], "C", "Peserta didik memahami bilangan desimal dan persen, operasi hitung pecahan, rasio dan proporsi, keliling dan luas bangun datar kompleks, serta penyajian data dalam diagram."),
    ...expandCP("MTs", ["7", "8", "9"], "D", "Peserta didik memahami bilangan real dan pangkat, aljabar, fungsi linear, persamaan dan pertidaksamaan, geometri transformasi, statistika, dan peluang kejadian."),
    ...expandCP("MA", ["10"], "E", "Peserta didik menggeneralisasi sifat bilangan berpangkat, sistem persamaan linear tiga variabel, fungsi eksponensial, logaritma, dan perbandingan trigonometri."),
    ...expandCP("MA", ["11", "12"], "F", "Peserta didik memahami fungsi komposisi dan invers, geometri lingkaran, matriks, transformasi geometri, serta konsep kalkulus dasar (limit, turunan, dan integral).")
  ],
  "IPAS": [
    ...expandCP("MI", ["3", "4"], "B", "Menganalisis siklus hidup makhluk hidup, perubahan wujud zat, sumber energi, serta keragaman sosial budaya di lingkungan sekitar."),
    ...expandCP("MI", ["5", "6"], "C", "Menganalisis sistem organ manusia, keseimbangan ekosistem, tata surya, serta kondisi geografis dan sejarah perjuangan bangsa Indonesia.")
  ],
  "Bahasa Arab": [
    ...expandCP("MI", ["1", "2"], "A", "Mengenal bunyi huruf hijaiyah, kosakata sangat sederhana (At-Ta'aruf, Al-Usrah), dan instruksi lisan singkat dalam lingkungan sekolah."),
    ...expandCP("MI", ["3", "4"], "B", "Memahami kosakata dan ungkapan tentang hobi, cita-cita, dan sekolah serta mampu membaca dan menulis kalimat pendek bahasa Arab."),
    ...expandCP("MI", ["5", "6"], "C", "Memahami teks lisan dan tulis tentang aktivitas harian (Al-Amal Al-Yaumi) and mampu berkomunikasi secara terbatas namun efektif."),
    ...expandCP("MTs", ["7", "8", "9"], "D", "Memahami teks deskriptif dan naratif tentang lingkungan sosial; berkomunikasi menggunakan struktur gramatikal dasar (Jumlah Ismiyah & Fi'liyah)."),
    ...expandCP("MA", ["10"], "E", "Menganalisis teks bahasa Arab tentang peradaban Islam; mengekspresikan ide secara lisan dan tulis dengan struktur bahasa yang lebih kompleks."),
    ...expandCP("MA", ["11", "12"], "F", "Mengevaluasi teks akademik dan sastra bahasa Arab; berdiskusi tentang isu global; serta menulis karya tulis singkat dengan kaidah bahasa yang benar.")
  ],
  "Fikih": [
    ...expandCP("MI", ["1", "2"], "A", "Mengenal tata cara bersuci (Wudhu, Tayammum), rukun Islam, salat fardu, dan adab berdoa sehari-hari secara benar."),
    ...expandCP("MI", ["3", "4"], "B", "Memahami ketentuan salat berjamaah, salat sunnah, puasa Ramadan, serta zakat fitrah sebagai bentuk ketaatan kepada Allah."),
    ...expandCP("MI", ["5", "6"], "C", "Memahami ketentuan haji dan umrah, makanan/minuman halal-haram, serta prinsip-pun prinsip dasar muamalah dalam Islam."),
    ...expandCP("MTs", ["7", "8", "9"], "D", "Menganalisis hukum Islam tentang thaharah, salat, jenazah, zakat, puasa, haji, serta memahami prinsip penyembelihan kurban dan aqiqah."),
    ...expandCP("MA", ["10"], "E", "Menganalisis sumber hukum Islam (Al-Qur'an, Hadis, Ijtihad) dan mengimplementasikan fikih ibadah dalam kehidupan bermasyarakat."),
    ...expandCP("MA", ["11", "12"], "F", "Menganalisis fikih muamalah kontemporer (Bank Syariah, Asuransi, Investasi), hukum keluarga (Munakahat), dan jinayah (hukum pidana Islam).")
  ],
  "Akidah Akhlak": [
    ...expandCP("MI", ["1", "2"], "A", "Mengenal rukun iman, kalimat thoyyibah, asmaul husna dasar, serta membiasakan akhlak terpuji kepada orang tua dan guru."),
    ...expandCP("MI", ["3", "4"], "B", "Memahami sifat-sifat Allah, kitab-kitab Allah, nabi dan rasul, serta menghindari akhlak tercela seperti sombong dan kikir."),
    ...expandCP("MI", ["5", "6"], "C", "Memahami hari akhir, qada dan qadar, adab berteman dan bertangga, serta meneladani keteguhan hati para rasul Ulul Azmi."),
    ...expandCP("MTs", ["7", "8", "9"], "D", "Menganalisis akidah Islam, sifat wajib/mustahil Allah, adab terhadap lingkungan, serta menghindari perilaku menyimpang di era digital."),
    ...expandCP("MA", ["10"], "E", "Menganalisis tauhid dan implementasinya; memahami tasawuf dasar; serta membiasakan akhlak mulia dalam pergaulan remaja."),
    ...expandCP("MA", ["11", "12"], "F", "Mengevaluasi aliran-aliran teologi Islam; menganalisis problematika masyarakat modern; serta konsisten menerapkan akhlakul karimah dalam kepemimpinan.")
  ],
  "Al-Qur’an Hadis": [
    ...expandCP("MI", ["1", "2"], "A", "Mengenal huruf hijaiyah bersambung; membaca surah-surah pendek (Al-Fatihah - Al-Ashr); serta mengenal hadis tentang kebersihan."),
    ...expandCP("MI", ["3", "4"], "B", "Membaca Al-Qur'an dengan tajwid dasar (Madr, Nun Sukun); menghafal surah pilihan; serta memahami hadis tentang keutamaan memberi."),
    ...expandCP("MI", ["5", "6"], "C", "Menganalisis isi kandungan surah Al-Ma'un dan Al-Fil; menerapkan hukum tajwid Idgham dan Ikhfa; serta memahami hadis tentang persaudaraan."),
    ...expandCP("MTs", ["7", "8", "9"], "D", "Menganalisis hukum bacaan Mad; memahami tafsir surah tentang kekuasaan Allah; serta mengamalkan hadis tentang menuntut ilmu."),
    ...expandCP("MA", ["10"], "E", "Menganalisis sejarah kodifikasi Al-Qur'an dan Hadis; memahami ayat tentang pelestarian lingkungan; serta fungsi Hadis terhadap Al-Qur'an."),
    ...expandCP("MA", ["11", "12"], "F", "Mengevaluasi ayat Al-Qur'an dan Hadis tentang demokrasi, toleransi, dan etos kerja; serta mampu melakukan analisis tekstual sederhana.")
  ],
  "Sejarah Kebudayaan Islam (SKI)": [
    ...expandCP("MI", ["3", "4"], "B", "Mengenal keadaan masyarakat Arab pra-Islam, sejarah kelahiran Nabi Muhammad SAW, serta perjuangan awal dakwah di Makkah."),
    ...expandCP("MI", ["5", "6"], "C", "Memahami peristiwa Hijrah ke Madinah, kepemimpinan Khulafaur Rasyidin, serta sejarah masuknya Islam di Nusantara melaui Wali Songo."),
    ...expandCP("MTs", ["7", "8", "9"], "D", "Menganalisis strategi dakwah Nabi di Madinah, sejarah Daulah Umayyah, Abbasiyah, dan Ayyubiyah serta kontribusinya pada peradaban dunia."),
    ...expandCP("MA", ["10"], "E", "Menganalisis sejarah Islam periode klasik; kemajuan peradaban Islam di Spanyol; serta peran ulama dalam penyebaran Islam di Asia Tenggara."),
    ...expandCP("MA", ["11", "12"], "F", "Mengevaluasi sejarah Islam periode modern; gerakan pembaruan Islam; serta dinamika umat Islam di Indonesia pasca kemerdekaan.")
  ],
  "IPA": [
    ...expandCP("MTs", ["7", "8", "9"], "D", "Menganalisis klasifikasi makhluk hidup, organisasi kehidupan, interaksi lingkungan, pewarisan sifat; gerak, gaya, tekanan, energi, kalor, dan gelombang."),
    ...expandCP("MA", ["10"], "E", "Menerapkan prinsip klasifikasi makhluk hidup; menganalisis perubahan lingkungan; menganalisis hukum-hukum dasar kimia; serta menganalisis gerak dan energi.")
  ],
  "IPS": [
    ...expandCP("MTs", ["7", "8", "9"], "D", "Menganalisis keberagaman geografis, konektivitas antarruang dan waktu, pemanfaatan sumber daya alam, serta dinamika aktivitas ekonomi masyarakat."),
    ...expandCP("MA", ["10"], "E", "Menganalisis fenomena geosfer melalui konsep dasar geografi; memahami hakikat ilmu ekonomi; serta menganalisis sejarah sebagai ilmu dan peristiwa.")
  ],
  "Informatika": [
    ...expandCP("MTs", ["7", "8", "9"], "D", "Menerapkan berpikir komputasional; menggunakan perangkat teknologi untuk pengolahan data; memahami konektivitas internet; serta menerapkan etika digital."),
    ...expandCP("MA", ["10"], "E", "Menerapkan algoritma dan struktur data; merancang sistem komputer sederhana; menganalisis big data; serta memahami dampak sosial informatika."),
    ...expandCP("MA", ["11", "12"], "F", "Menerapkan pemrograman berorientasi objek; merancang database; menganalisis keamanan siber; serta menciptakan solusi digital inovatif.")
  ],
  "Bahasa Inggris": [
    ...expandCP("MI", ["3", "4"], "B", "Responding to simple instructions and interacting using basic phrases about self, family, and surroundings in spoken and written forms."),
    ...expandCP("MI", ["5", "6"], "C", "Understanding main ideas and specific information from simple multimodal texts about daily routines and hobbies."),
    ...expandCP("MTs", ["7", "8", "9"], "D", "Analyzing descriptive, recount, and narrative texts; expressing opinions and ideas in simple spoken and written English for social contexts."),
    ...expandCP("MA", ["10"], "E", "Analyzing and inferring meanings from fictions and non-fictions; communicating ideas effectively in oral and written presentations."),
    ...expandCP("MA", ["11", "12"], "F", "Evaluating complex information and global issues in various genres; producing original and critical works through structured arguments.")
  ]
};
