export const UI_UX_GUIDES: Record<string, string> = {
  "ui-ux-interaksi-01": `## Layar Kosong Bukan Layar Jelek, Hanya Belum Dirancang
Desain interaksi adalah merancang apa yang terjadi *setelah* pengguna menyentuh sesuatu: umpan balik, transisi, dan semua keadaan layar di antara "berhasil" dan "gagal". Kesalahan pemula paling umum adalah hanya mendesain keadaan ideal — data penuh, jaringan cepat, tidak ada error.

## Empat Keadaan Wajib Setiap Layar
Setiap layar yang memuat data punya minimal empat keadaan, dan semuanya harus dirancang:

| Keadaan | Yang dilihat pengguna | Prinsip |
| :--- | :--- | :--- |
| Loading | Skeleton atau indikator | Tunjukkan struktur yang akan datang, bukan spinner kosong bila menunggu lama |
| Kosong (empty) | Ilustrasi + ajakan bertindak | Jelaskan kenapa kosong dan langkah pertama yang bisa dilakukan |
| Error | Pesan + tombol coba lagi | Bahasa manusia, penyebab seperlunya, jalan keluar yang jelas |
| Berhasil | Konten | Keadaan yang biasanya hanya ini yang didesain |

Tambahan yang sering terlupa: keadaan sebagian (sebagian data gagal dimuat), offline, dan tidak ada hasil pencarian — yang berbeda dari kosong pertama kali.

## Microcopy: Kata-Kata Kecil yang Menentukan
Teks tombol, pesan error, dan placeholder adalah desain. Aturannya: spesifik dan berorientasi tindakan. "Hapus 3 foto" lebih baik daripada "OK". Pesan error yang baik menjawab tiga hal: apa yang terjadi, kenapa, dan apa yang bisa dilakukan pengguna. "Koneksi terputus. Periksa internetmu, lalu coba lagi." jauh lebih membantu daripada "Error 500".

## Umpan Balik dan Affordance
Setiap aksi butuh respons yang terasa: tombol berubah saat ditekan, item terhapus memberi kesempatan undo, formulir menunjukkan kesalahan di dekat kolomnya — bukan hanya di atas halaman. Elemen yang bisa diklik harus terlihat bisa diklik (affordance): kontras, bentuk, dan posisi yang konsisten dengan kebiasaan platform.

Waktu respons juga bagian dari desain: di bawah 100 milidetik terasa instan; di atas 1 detik butuh indikator; di atas 10 detik butuh penjelasan dan opsi membatalkan.

## Jebakan Umum
- Mendesain hanya happy path, lalu keadaan kosong dan error jadi layar putih membingungkan.
- Pesan error menyalahkan pengguna ("Input tidak valid!") tanpa menunjukkan kolom mana.
- Menghapus data permanen tanpa konfirmasi atau undo.
- Tombol utama dan sekunder terlihat sama penting, sehingga pengguna ragu.`,

  "ui-ux-sistem-desain-01": `## Satu Sumber Kebenaran untuk Semua Pixel
Design system adalah perpustakaan keputusan desain yang dipakai ulang: warna, tipografi, jarak, dan komponen. Tujuannya bukan sekadar konsistensi visual, melainkan kecepatan — tim tidak lagi memperdebatkan biru yang mana, dan perubahan merek cukup dilakukan di satu tempat.

## Design Tokens: Keputusan yang Diberi Nama
Token adalah variabel bernama untuk nilai desain. Alih-alih menyebar kode warna #2563EB di ratusan tempat, beri nama berdasarkan maksudnya:

\`\`\`css
:root {
  --color-primary: #2563eb;
  --color-primary-hover: #1d4ed8;
  --color-text: #111827;
  --color-surface: #ffffff;
  --space-2: 8px;
  --space-4: 16px;
  --radius-md: 8px;
  --font-body: 16px;
}
\`\`\`

Token yang baik berlapis: token mentah (blue-600), token semantik (color-primary), lalu token komponen (button-bg). Dark mode kemudian tinggal menukar nilai token semantik, bukan mendesain ulang semua layar. Nama berbasis maksud ("danger", "surface") bertahan saat warna merek berubah; nama berbasis rupa ("merah-muda") tidak.

## Komponen dan Varian
Komponen adalah pola UI yang dipakai ulang: tombol, kartu, kolom input, dialog. Setiap komponen perlu varian (primary, secondary, danger), ukuran (kecil, sedang, besar), dan keadaan (normal, hover, fokus, nonaktif, loading). Matriks varian yang lengkap mencegah setiap layar mengarang tombolnya sendiri.

Aturan praktisnya: komponen baru lahir setelah pola yang sama muncul tiga kali. Terlalu dini membuat abstraksi yang salah; terlalu lambat membuat utang inkonsistensi.

## Menjaga Sistem Tetap Hidup
Design system gagal bukan karena desainnya jelek, melainkan karena tidak ada pemiliknya. Tetapkan siapa yang menyetujui komponen baru, dokumentasikan kapan memakai apa (dan kapan tidak), serta beri contoh nyata, bukan hanya gambar. Versikan perubahan besar seperti API: komponen yang berubah perilaku adalah breaking change bagi semua layar pemakainya.

## Jebakan Umum
- Token diberi nama dari rupanya, sehingga dark mode dan rebranding jadi pekerjaan besar.
- Komponen terlalu fleksibel dengan puluhan properti; yang dibutuhkan biasanya varian yang tegas.
- Sistem dibuat sekali lalu ditinggal; tanpa pemeliharaan, tim kembali mengarang sendiri-sendiri.`,

  "ui-ux-figma-01": `## Prototipe Klik-Klik Sebelum Satu Baris Kode Ditulis
Figma adalah alat desain antarmuka berbasis vektor yang berjalan di browser dan mendukung kolaborasi waktu-nyata. Kekuatan utamanya untuk belajar UI/UX: kamu bisa merancang, membuat prototipe yang bisa diklik, dan menguji alur ke pengguna sebelum pengembang menulis kode apa pun — mengubah kotak di Figma jauh lebih murah daripada mengubah aplikasi yang sudah jadi.

## Auto Layout: Komponen yang Bernapas
Auto Layout membuat frame mengatur anak-anaknya secara otomatis: arah, jarak, padding, dan perataan. Tombol dengan auto layout memanjang mengikuti teksnya; kartu menyesuaikan isi. Ini meniru cara Flexbox dan Row/Column bekerja di kode, sehingga desainmu realistis dan mudah diterjemahkan pengembang.

Kebiasaan yang membedakan file rapi dan file kacau:
- Beri nama layer dan frame yang bermakna, bukan "Rectangle 47".
- Pakai komponen dan varian untuk elemen berulang; ubah satu, semua ikut.
- Gunakan gaya (styles) untuk warna dan teks, selaras dengan design tokens.
- Susun halaman per alur: eksplorasi, desain final, arsip — jangan campur.

## Prototipe dan Pengujian Alur
Hubungkan frame dengan interaksi klik untuk membuat prototipe. Tujuannya bukan animasi indah, melainkan menjawab pertanyaan: apakah pengguna menemukan jalan dari layar A ke tujuan tanpa tersesat? Uji dengan tugas nyata ("coba pesan tiket untuk besok") dan amati dalam diam; lima pengguna biasanya cukup untuk menemukan masalah terbesar.

## Handoff ke Pengembang
Handoff yang baik menjawab pertanyaan pengembang sebelum ditanya: jarak dan ukuran persis, token warna dan tipografi, aset yang diekspor pada resolusi yang benar, serta perilaku keadaan (hover, kosong, error, loading) yang sering tidak terlihat di satu frame statis. Mode dev Figma membantu membaca spesifikasi, tetapi catatan perilaku tetap tanggung jawab desainer.

## Jebakan Umum
- Mendesain dengan posisi absolut semua elemen; begitu teks berubah panjang, tata letak runtuh.
- Hanya mendesain satu ukuran layar; uji lebar ponsel kecil dan tablet sejak awal.
- Prototipe terlalu poles sampai pengguna sungkan mengkritik; untuk uji alur, kesederhanaan justru membantu.`,

  "ui-ux-platform-01": `## Satu Desain, Dua Kebiasaan Platform
Pengguna Android dan iOS membawa kebiasaan berbeda: tombol kembali, gestur, bentuk dialog, sampai cara memilih tanggal. Desain yang memaksakan kebiasaan satu platform ke platform lain terasa asing dan menimbulkan kesalahan, walau secara visual "konsisten".

## Material 3 vs Human Interface Guidelines
| Aspek | Material 3 (Android) | HIG (iOS) |
| :--- | :--- | :--- |
| Navigasi utama | Navigation bar bawah / rail | Tab bar bawah |
| Kembali | Tombol/gestur sistem + panah atas | Gestur geser tepi + tombol kembali berlabel |
| Tombol aksi utama | FAB untuk aksi pokok layar | Jarang; aksi di navigation bar |
| Dialog | Alert dialog Material | Alert gaya iOS, action sheet dari bawah |
| Tipografi sistem | Roboto / font merek | SF Pro |

Prinsipnya: ikuti pola platform untuk navigasi dan kontrol sistem, pertahankan identitas merek pada warna, tipografi judul, dan ilustrasi. Framework lintas platform seperti Flutter dan React Native menyediakan widget bergaya masing-masing platform; memakainya dengan sadar lebih baik daripada satu gaya untuk semua.

## Desain Adaptif
Adaptif berarti tata letak berubah mengikuti ruang: ponsel satu kolom dengan navigasi bawah, tablet dua panel dengan rail samping, desktop lebar dengan konten terpusat dan batas lebar baca. Rancang dari layar terkecil, lalu tentukan titik patah (breakpoint) berdasarkan kapan konten mulai sesak — bukan berdasarkan nama perangkat.

## Dark Mode yang Benar
Dark mode bukan membalik warna. Latar gelap memakai abu sangat gelap, bukan hitam pekat di semua permukaan; teks putih murni di atas hitam menimbulkan silau. Warna merek sering perlu versi lebih terang agar kontrasnya cukup, dan bayangan digantikan perbedaan ketinggian permukaan. Inilah alasan design tokens semantik sangat membantu: satu set token untuk terang, satu untuk gelap.

## Lokalisasi ID vs EN
Teks bahasa Indonesia dan Inggris berbeda panjang; tombol yang pas untuk "Save" bisa sempit untuk "Simpan Perubahan". Beri ruang napas, hindari teks di dalam gambar, dan format tanggal/angka mengikuti lokal pengguna — 21/12/2026 dan 12/21/2026 adalah tanggal yang sama-sama masuk akal di tempat berbeda.

## Jebakan Umum
- Menyalin desain iOS persis ke Android, termasuk tombol kembali palsu.
- Dark mode hasil inversi otomatis dengan kontras yang menyakitkan mata.
- Tata letak kaku yang pecah saat teks diterjemahkan atau ukuran font sistem diperbesar.`,

  "ui-ux-evaluasi-01": `## Lima Pengguna Pertama Menemukan 85% Masalah
Desain yang terlihat bagus belum tentu mudah dipakai. Evaluasi kegunaan mengganti perdebatan selera dengan bukti: amati orang sungguhan menyelesaikan tugas, catat di mana mereka tersandung, perbaiki yang paling parah, ulangi.

## Uji Kegunaan yang Praktis
Siapkan 3–5 tugas realistis ("temukan cara mengubah kata sandi"), rekrut pengguna yang mirip target, lalu minta mereka berpikir keras-keras sambil bekerja. Tugas moderator adalah diam dan mencatat, bukan membantu. Lima pengguna pertama biasanya menemukan sebagian besar masalah besar; lebih baik menguji 5 orang tiga kali daripada 15 orang sekali, karena setiap putaran perbaikan membuka masalah berikutnya.

Catat tiga hal per tugas: berhasil atau tidak, waktu penyelesaian, dan titik kebingungan. Temuan tanpa bukti perilaku ("pengguna bilang bagus") jauh lebih lemah daripada pengamatan ("4 dari 5 tidak menemukan tombol simpan").

## Heuristik Nielsen: Pemeriksaan Cepat Tanpa Pengguna
Sepuluh heuristik Jakob Nielsen adalah daftar periksa evaluasi ahli. Yang paling sering dilanggar pemula:
- **Visibilitas status sistem:** pengguna selalu tahu apa yang sedang terjadi.
- **Kecocokan dengan dunia nyata:** bahasa pengguna, bukan istilah internal.
- **Kontrol dan kebebasan:** undo dan jalan keluar yang jelas.
- **Konsistensi dan standar:** hal yang sama terlihat dan berperilaku sama.
- **Pencegahan error:** desain yang membuat kesalahan sulit terjadi lebih baik daripada pesan error yang bagus.
- **Kenali, jangan ingat:** pilihan terlihat, bukan harus dihafal.

## Skor SUS
System Usability Scale adalah kuesioner 10 pernyataan skala 1–5 yang menghasilkan skor 0–100. Pernyataan ganjil bernada positif, genap negatif; skor tiap butir diubah (ganjil: jawaban-1, genap: 5-jawaban), dijumlahkan, lalu dikali 2,5. Rata-rata industri sekitar 68; di atas 80 tergolong sangat baik. SUS mengukur kesan kegunaan keseluruhan, bukan menemukan masalah spesifik — pasangkan dengan pengamatan tugas.

## Aksesibilitas Bukan Fitur Tambahan
Kontras teks minimal 4,5:1 untuk teks biasa, target sentuh minimal sekitar 44×44 piksel, fokus keyboard yang terlihat, label yang dibaca pembaca layar, dan jangan menyampaikan informasi hanya lewat warna. Aksesibilitas yang baik juga membantu semua orang: teks kontras tinggi terbaca di bawah matahari, tombol besar mudah disentuh di kendaraan.

## Jebakan Umum
- Menguji ke sesama desainer/pengembang yang sudah tahu alurnya.
- Bertanya "apakah desain ini bagus?" alih-alih memberi tugas.
- Memperbaiki semua temuan sekaligus tanpa prioritas dampak dan usaha.`,
};
