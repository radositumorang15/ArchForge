export const ARSITEK_GUIDES: Record<string, string> = {
  "arsitek-peran-01": `## Tiga Topi, Tiga Jarak Pandang
Kata "arsitek" di dunia software sebenarnya menaungi tiga peran berbeda. Bedanya bukan senioritas, melainkan **jarak pandang dan horizon waktu** keputusannya.

| Peran | Fokus | Horizon | Pertanyaan khas |
| :--- | :--- | :--- | :--- |
| Enterprise Architect (EA) | Seluruh organisasi: bisnis, data, aplikasi, teknologi | 2–5 tahun | Sistem apa yang kita punya, mana yang tumpang tindih, mau ke mana portofolio ini? |
| Solution Architect | Satu solusi/proyek lintas sistem | Bulan–1 tahun | Bagaimana aplikasi baru ini terhubung ke pembayaran, CRM, dan gudang data yang sudah ada? |
| Software Architect | Struktur internal satu sistem/aplikasi | Minggu–bulan | Modul apa saja, batasnya di mana, pola apa yang dipakai, bagaimana menguji dan men-deploy-nya? |

## Contoh Nyata: Bank Meluncurkan Aplikasi Dompet Digital
- **EA** memutuskan dompet digital masuk peta kapabilitas perusahaan, tidak boleh ada dua sistem saldo, dan semua produk wajib memakai platform identitas yang sama.
- **Solution Architect** merancang alur top-up lewat payment gateway, notifikasi, rekonsiliasi ke core banking, dan migrasi data pengguna lama.
- **Software Architect** menentukan struktur layanan dompet: modul ledger, modul limit, cara idempotensi transaksi, dan strategi caching saldo.

Ketiganya bertemu di tengah: keputusan EA membatasi pilihan solusi, dan temuan teknis software architect bisa memaksa EA mengubah peta jalannya.

## Jalur Karier yang Umum
Tidak ada tangga resmi, tapi pola yang sering terlihat: senior engineer → tech lead → software architect → solution architect → enterprise architect. Modal utamanya bukan hafal semua teknologi, melainkan **komunikasi, penulisan keputusan, dan memahami bisnis**. Arsitek yang tidak bisa menjelaskan trade-off ke non-teknisi biasanya kalah pengaruh dari yang bisa.

## Jebakan Umum
- **Menara gading:** menggambar diagram indah tanpa pernah menyentuh kode atau operasional. Obatnya: tetap ikut review, insiden, dan prototipe.
- **Arsitek sebagai polisi:** hanya melarang, tidak membantu tim mencapai tujuan. Peran yang sehat adalah membuat jalan yang benar menjadi jalan yang paling mudah.
- **Gelar tanpa konteks:** di perusahaan kecil, satu orang merangkap ketiganya. Yang penting bukan gelarnya, tapi kejelasan siapa memutuskan apa.`,

  "arsitek-c4-adr-01": `## C4: Peta yang Bisa Di-Zoom
Diagram arsitektur sering gagal karena mencampur semua level detail dalam satu gambar. Model C4 memisahkannya menjadi empat level zoom:

1. **Context** — sistemmu sebagai satu kotak, siapa penggunanya, sistem eksternal apa yang terhubung. Untuk semua orang, termasuk non-teknisi.
2. **Container** — aplikasi dan penyimpanan data yang bisa di-deploy terpisah: web app, API, database, worker, mobile app. Ini level paling berguna sehari-hari.
3. **Component** — komponen besar di dalam satu container, misalnya modul pembayaran dan modul notifikasi di dalam API.
4. **Code** — kelas/fungsi. Jarang digambar manual; biarkan IDE yang membuatnya.

## Contoh: Level Container Aplikasi E-Commerce
- Pelanggan membuka **Web App** (Next.js) dan **Mobile App**.
- Keduanya memanggil **API** (satu container) yang membaca **PostgreSQL** dan mengantre pekerjaan ke **Redis Queue**.
- **Worker** mengambil antrean untuk mengirim email dan memproses pembayaran.
- API terhubung keluar ke **Payment Gateway** dan **layanan pengiriman**.

Dari gambar sesederhana itu, pertanyaan penting langsung muncul: apa yang terjadi kalau worker mati? Di mana data kartu disimpan? Siapa yang boleh mengakses database?

## ADR: Buku Harian Keputusan
Architecture Decision Record adalah catatan pendek untuk keputusan yang sulit dibalik. Formatnya cukup lima bagian:

- **Judul dan status:** ADR-007: Pakai PostgreSQL untuk ledger — diterima.
- **Konteks:** butuh transaksi ACID, tim sudah berpengalaman, volume 500 transaksi/detik.
- **Keputusan:** ledger memakai PostgreSQL, bukan MongoDB.
- **Alternatif yang ditolak:** MongoDB (transaksi multi-dokumen lebih rumit), DynamoDB (kunci vendor, biaya tak terduga).
- **Konsekuensi:** perlu strategi partisi saat data melewati 500 GB; diterima.

ADR disimpan di repo, misalnya folder docs/adr, bernomor urut, dan tidak diedit setelah diterima — keputusan baru membuat ADR baru yang menggantikan yang lama.

## Jebakan Umum
- Menggambar level Code untuk semua hal sampai diagram tidak pernah diperbarui.
- ADR hanya berisi keputusan tanpa konteks dan alternatif, sehingga enam bulan kemudian tidak ada yang tahu kenapa.
- Diagram tanpa legenda: setiap kotak dan panah harus jelas artinya, termasuk protokolnya.`,

  "arsitek-gaya-arsitektur-01": `## Jangan Pecah Monolit Kalau Belum Sakit
Monolit bukan kata kotor. Satu aplikasi yang terstruktur baik (modular monolith) adalah pilihan tercepat untuk sebagian besar produk: satu deploy, transaksi database sederhana, debugging mudah, dan refactoring murah karena semua kode ada di satu tempat.

Microservices membayar kompleksitas jaringan — latensi, kegagalan parsial, konsistensi data terdistribusi, observability — demi **skala organisasi**: banyak tim bisa deploy mandiri tanpa saling menunggu.

## Perbandingan Cepat
| Gaya | Cocok saat | Harga yang dibayar |
| :--- | :--- | :--- |
| Modular monolith | Tim kecil, domain belum stabil | Deploy bersama, skala vertikal |
| Microservices | Banyak tim, batas domain jelas, kebutuhan skala beda-beda | Operasional dan konsistensi jauh lebih rumit |
| Event-driven | Proses asinkron, integrasi banyak sistem, audit trail penting | Urutan dan duplikasi event harus ditangani |
| CQRS | Beban baca jauh lebih besar dari tulis, model baca sangat berbeda | Dua model data yang harus disinkronkan |

## Tanda Monolit Mulai Sakit
- Deploy satu fitur kecil harus menunggu pengujian seluruh aplikasi dan sering konflik antar-tim.
- Satu modul memakan 90% CPU, tapi menskalakan aplikasi berarti menskalakan semuanya.
- Batas modul bocor ke mana-mana sehingga perubahan kecil menyentuh banyak tempat.

Kalau tanda itu muncul, pecah **satu** bagian yang paling sakit dulu (strangler fig pattern): buat layanan baru di samping monolit, alihkan trafik bertahap, baru matikan bagian lama. Jangan menulis ulang semuanya sekaligus.

## Event-Driven dan CQRS Secara Singkat
Event-driven berarti komponen berkomunikasi lewat peristiwa yang sudah terjadi, misalnya PesananDibuat, bukan perintah langsung. Konsumen bisa bertambah tanpa mengubah produsen, tapi kamu wajib menangani event duplikat (idempotensi) dan urutan yang tidak terjamin.

CQRS memisahkan model tulis (command) dari model baca (query). Berguna misalnya untuk katalog produk: tulis jarang dan ketat aturannya, baca jutaan kali dengan bentuk data yang sudah dirakit untuk tampilan. Untuk CRUD biasa, CQRS adalah kerumitan yang tidak perlu.

## Jebakan Umum
- Memecah berdasarkan tabel database, bukan batas bisnis, sehingga satu transaksi berubah menjadi saga lintas lima layanan.
- Microservices tapi satu database bersama: dapat kerumitan jaringan tanpa kemandirian.
- Memilih gaya karena tren, bukan karena masalah yang terukur.`,

  "arsitek-ddd-api-01": `## Bahasa Bersama Dulu, Kode Kemudian
Domain-Driven Design (DDD) mulai dari satu ide sederhana: orang bisnis dan programmer harus memakai **bahasa yang sama** (Ubiquitous Language). Kalau bisnis bilang "pesanan dibatalkan sebelum dikirim masih bisa refund penuh", kode, nama tabel, dan API harus memakai istilah yang sama persis, bukan terjemahan kreatif masing-masing.

## Bounded Context: Batas Makna
Kata yang sama bisa berarti beda di konteks berbeda, dan itu wajar. "Produk" di konteks Katalog berarti nama, foto, dan harga tampil. "Produk" di konteks Gudang berarti SKU, berat, dan lokasi rak. "Produk" di konteks Penagihan berarti kode pajak dan harga kontrak.

Bounded context adalah batas di mana satu model berlaku konsisten. Di dalam batas, model dijaga ketat. Antar batas, komunikasi lewat kontrak eksplisit: API, event, atau antikorupsi layer yang menerjemahkan model luar agar tidak mencemari model dalam.

## Contoh Memecah E-Commerce
- **Katalog:** produk, kategori, pencarian.
- **Pemesanan:** keranjang, checkout, status pesanan.
- **Pembayaran:** otorisasi, refund, rekonsiliasi.
- **Pengiriman:** label, kurir, pelacakan.

Setiap konteks boleh punya database dan tim sendiri. Yang tidak boleh: konteks Pemesanan langsung membaca tabel Pembayaran untuk mengecek status refund.

## Desain API yang Menghormati Domain
Kontrak OpenAPI yang baik mencerminkan bahasa domain, bukan struktur tabel:

- Gunakan kata benda jamak untuk sumber daya: POST /orders, GET /orders/{id}.
- Aksi domain yang bukan CRUD sederhana dibuat eksplisit: POST /orders/{id}/cancel, bukan PATCH status sembarangan.
- Kesalahan memakai format konsisten dengan kode yang bisa diprogram klien, misalnya ORDER_ALREADY_SHIPPED.
- Versi API sejak awal, dan perubahan yang mematahkan klien hanya lewat versi baru.
- Idempotency-Key untuk operasi yang tidak boleh dobel, terutama pembayaran.

## Jebakan Umum
- Membuat satu model raksasa untuk seluruh perusahaan sampai semua tim saling mengunci.
- API yang membocorkan struktur database mentah, sehingga skema tidak bisa berubah tanpa mematahkan klien.
- Menganggap DDD berarti wajib microservices. Bounded context bisa hidup sebagai modul rapi di dalam monolit.`,

  "arsitek-nfr-tradeoff-01": `## Cepat, Murah, Aman: Pilih Dua, Jelaskan Harganya
Atribut kualitas (Non-Functional Requirements) adalah sifat sistem di luar fitur: kinerja, ketersediaan, keamanan, biaya, kemudahan diubah, dan sebagainya. Arsitektur pada dasarnya adalah seni memilih atribut mana yang dimenangkan dan mana yang dikorbankan, lalu **menuliskan alasannya**.

## NFR Harus Terukur
" Sistem harus cepat dan aman" bukan NFR, itu harapan. NFR yang bisa diuji berbunyi:

- P95 latensi halaman produk di bawah 300 ms pada 1.000 RPS.
- Ketersediaan 99,9% per bulan, diukur dari keberhasilan request API.
- Data pembayaran terenkripsi saat transit dan tersimpan, kunci dirotasi tiap 90 hari.
- Biaya infrastruktur di bawah Rp150 juta/bulan pada trafik saat ini.
- Fitur baru rata-rata bisa dirilis dalam 2 minggu tanpa downtime.

Angka membuat trade-off bisa didiskusikan. Tanpa angka, semua orang merasa atribut favoritnya yang paling penting.

## Contoh Trade-off Nyata
Menambah cache Redis membuat halaman produk jauh lebih cepat dan murah di database, tapi data harga bisa basi beberapa detik dan ada komponen baru yang harus dioperasikan. Multi-region aktif-aktif menaikkan ketersediaan, tapi menggandakan biaya dan membuat konsistensi data jauh lebih sulit. Enkripsi ujung-ke-ujung melindungi privasi, tapi menghilangkan kemampuan server mencari isi pesan.

Tidak ada pilihan yang gratis. Tugas arsitek adalah membuat harga itu terlihat sebelum keputusan diambil.

## ATAM Secara Ringkas
Architecture Tradeoff Analysis Method adalah cara terstruktur mengevaluasi arsitektur terhadap skenario kualitas:

1. Kumpulkan skenario dari pemangku kepentingan, misalnya "trafik naik 5x saat flash sale".
2. Petakan keputusan arsitektur yang memengaruhi skenario itu.
3. Tandai titik sensitivitas (keputusan yang sangat memengaruhi satu atribut) dan titik trade-off (keputusan yang memengaruhi dua atribut berlawanan).
4. Catat risiko dan keputusan yang perlu diubah.

Untuk tim kecil, versi ringannya cukup: daftar 5 skenario terpenting, nilai arsitektur saat ini terhadapnya, tulis hasilnya sebagai ADR.

## Jebakan Umum
- Mengejar 99,99% ketersediaan untuk aplikasi internal yang dipakai 20 orang di jam kerja.
- Mengoptimalkan biaya sampai tidak ada ruang untuk insiden.
- NFR ditulis sekali di awal proyek lalu tidak pernah diukur lagi.`,

  "arsitek-platform-rilis-01": `## Rilis Hari Jumat Tanpa Keringat Dingin
Tujuan platform engineering sederhana: membuat rilis menjadi peristiwa membosankan. Kalau deploy masih butuh keberanian, yang kurang bukan orangnya, tapi otomatisasinya.

## CI/CD: Pipa yang Menjaga Kualitas
- **Continuous Integration:** setiap commit menjalankan build, tes, dan pemeriksaan statis. Cabang utama selalu dalam keadaan bisa dirilis.
- **Continuous Delivery:** artefak yang lulus CI siap dirilis kapan saja dengan satu persetujuan.
- **Continuous Deployment:** artefak lulus langsung naik ke produksi otomatis, cocok bila tes dan pemantauan sangat kuat.

Artefak yang sama harus mengalir dari staging ke produksi. Membangun ulang untuk produksi berarti yang diuji bukan yang dirilis.

## Container dan IaC
Container mengemas aplikasi beserta dependensinya sehingga "di laptop saya jalan" berhenti jadi alasan. Infrastructure as Code (Terraform, Pulumi, atau sejenisnya) melakukan hal yang sama untuk server, jaringan, dan database: infrastruktur dinyatakan dalam kode, direview seperti kode, dan bisa dibuat ulang persis sama.

Prinsip 12-factor yang paling terasa manfaatnya: konfigurasi dari environment variable, proses stateless, log sebagai aliran peristiwa, dan kesetaraan dev/prod.

## Strategi Rilis
| Strategi | Cara kerja | Kelebihan | Kekurangan |
| :--- | :--- | :--- | :--- |
| Blue/green | Dua lingkungan identik, trafik dialihkan sekaligus | Rollback secepat membalik saklar | Biaya dua lingkungan |
| Canary | Versi baru menerima 1–5% trafik dulu | Dampak bug kecil, terdeteksi dari metrik nyata | Butuh pemantauan dan pemisahan trafik |
| Rolling | Instance diganti bertahap | Hemat sumber daya | Dua versi hidup bersamaan lebih lama |
| Feature flag | Kode rilis duluan, fitur dinyalakan belakangan | Rilis dan peluncuran terpisah | Flag lama menumpuk jadi utang |

Apa pun strateginya, tiga hal wajib ada: health check yang jujur, migrasi database yang kompatibel mundur, dan rencana rollback yang pernah dilatih, bukan hanya ditulis.

## Jebakan Umum
- Pipeline panjang 45 menit sehingga tim menumpuk perubahan besar-besaran.
- Rahasia (secret) masuk ke repo atau image container.
- Deploy berhasil dianggap selesai, padahal tidak ada yang memantau error rate setelahnya.`,

  "arsitek-cloud-finops-01": `## Tagihan Cloud Juga Bagian dari Arsitektur
Cloud mengubah biaya infrastruktur dari belanja modal menjadi biaya operasional yang mengikuti pemakaian. Itu fleksibel, tapi juga berarti arsitektur yang boros langsung terlihat di tagihan bulanan.

## Shared Responsibility: Siapa Menjaga Apa
Penyedia cloud menjaga keamanan **dari** cloud: gedung data center, perangkat keras, hipervisor. Kamu menjaga keamanan **di dalam** cloud: konfigurasi jaringan, hak akses, enkripsi data, patch sistem operasi di VM, dan siapa yang boleh membuka bucket penyimpanan.

Sebagian besar insiden cloud bukan karena penyedia diretas, melainkan bucket publik yang tidak sengaja, kunci akses yang bocor, atau izin IAM yang terlalu luas. Semakin terkelola layanannya (dari VM ke container ke serverless), semakin banyak yang dijaga penyedia, tapi data dan akses tetap tanggung jawabmu.

## Menghitung Biaya Dasar
Contoh kasar aplikasi web kecil:
- 2 instance aplikasi kecil: 2 × $30 = $60/bulan.
- Database terkelola kecil: $50/bulan.
- Penyimpanan objek 500 GB: sekitar $12/bulan.
- Transfer data keluar 1 TB: sekitar $90/bulan. Sering jadi pos terbesar yang tidak disangka.
- Load balancer, backup, dan pemantauan: $30/bulan.
Total sekitar $242/bulan sebelum diskon komitmen.

Pelajaran pentingnya: biaya keluar data (egress) dan sumber daya yang menyala 24 jam adalah dua sumber pemborosan paling umum.

## FinOps: Kebiasaan, Bukan Proyek Sekali Jalan
- **Tagging** setiap sumber daya dengan tim dan produk, supaya tagihan bisa dipecah per pemilik.
- **Right-sizing:** instance yang CPU-nya rata-rata 5% hampir pasti bisa diturunkan kelasnya.
- **Jadwal mati:** lingkungan dev/staging mati di malam hari dan akhir pekan bisa menghemat 60% lebih.
- **Komitmen diskon** untuk beban yang stabil, on-demand untuk yang berfluktuasi.
- **Anggaran dan alarm** per tim, ditinjau bulanan seperti meninjau kinerja produk.

## Jebakan Umum
- Memindahkan server apa adanya (lift-and-shift) lalu kaget tagihannya lebih mahal dari data center lama.
- Semua orang jadi admin karena "biar cepat".
- Mengoptimalkan biaya sampai mengorbankan backup dan ketersediaan. Hemat yang menghapus jaring pengaman bukan hemat.`,

  "arsitek-kepemimpinan-01": `## Arsitek yang Baik Membuat Tim Lebih Pintar
Kepemimpinan teknis bukan soal menjadi orang paling pintar di ruangan. Ukurannya adalah apakah tim mengambil keputusan yang lebih baik, lebih cepat, dan dengan lebih sedikit penyesalan setelah kamu terlibat.

## Mengelola Utang Teknis Seperti Utang Sungguhan
Utang teknis adalah pinjaman: kamu mendapat kecepatan sekarang dengan membayar bunga berupa perubahan yang makin lambat dan bug yang makin sering. Utang tidak selalu buruk; yang buruk adalah utang yang tidak tercatat dan bunganya tidak diketahui.

Praktik yang sehat:
- Catat utang besar dalam daftar yang terlihat, lengkap dengan biaya bunganya: bagian mana yang menyakitkan, seberapa sering disentuh.
- Bedakan utang yang disengaja (kejar tenggat, rencana bayar jelas) dari utang karena kecerobohan.
- Sisihkan kapasitas tetap, misalnya 15–20% tiap sprint, untuk membayar utang yang bunganya paling tinggi.
- Lunasi utang saat menyentuh area itu untuk fitur baru (boy scout rule), bukan proyek penulisan ulang terpisah yang tidak pernah diprioritaskan.

## Memimpin Design Review yang Berguna
Design review yang baik bukan panggung untuk menunjukkan kepintaran. Struktur sederhana yang bekerja:

1. Penulis membagikan dokumen pendek sebelum pertemuan: masalah, batasan, usulan, alternatif, risiko.
2. Pertemuan fokus pada pertanyaan dan trade-off, bukan membaca dokumen bersama.
3. Keputusan dan alasannya dicatat sebagai ADR, termasuk keberatan yang belum terjawab.
4. Ada pemilik dan tenggat untuk tindak lanjut.

Kritik diarahkan ke desain, bukan orangnya. Kalimat "apa yang terjadi kalau komponen ini mati di jam sibuk?" jauh lebih berguna daripada "ini salah".

## Pengaruh Tanpa Wewenang Formal
Arsitek sering tidak punya bawahan langsung. Pengaruh datang dari kejelasan tulisan, prototipe yang membuktikan ide, dan rekam jejak membantu tim keluar dari masalah. Sebaliknya, mandat dari atas tanpa penjelasan hanya menghasilkan kepatuhan semu.

## Jebakan Umum
- Menjadi bottleneck: semua keputusan harus lewat satu orang.
- Mengejar kesempurnaan arsitektur untuk masalah yang belum tentu ada.
- Tidak pernah menuliskan keputusan, sehingga perdebatan yang sama berulang tiap kuartal.`,
};
