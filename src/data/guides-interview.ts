export const INTERVIEW_GUIDES: Record<string, string> = {
  "interview-alur-01": `## Interview Adalah Permainan dengan Aturan
Interview coding dan system design bukan ujian hafalan. Pewawancara menilai cara kamu berpikir, berkomunikasi, dan mengambil keputusan dengan informasi yang tidak lengkap — persis pekerjaan sehari-hari. Kabar baiknya: alurnya bisa diprediksi dan dilatih.

## Fase Interview Coding (45–60 Menit)
1. **Klarifikasi (3–5 menit).** Ulangi soal dengan bahasamu, tanyakan batasan: ukuran input, nilai negatif, duplikat, format keluaran. Jangan langsung mengetik.
2. **Contoh dan pendekatan (5 menit).** Buat contoh kecil, sebutkan pendekatan brute force beserta kompleksitasnya, lalu usulkan perbaikan. Pewawancara ingin mendengar alasanmu memilih struktur data tertentu.
3. **Implementasi (20–25 menit).** Tulis kode sambil menjelaskan. Nama variabel yang jelas lebih bernilai daripada trik cerdik yang tidak terbaca.
4. **Pengujian (5–10 menit).** Jalankan mental dengan contoh tadi, lalu kasus tepi: input kosong, satu elemen, nilai ekstrem.
5. **Penutup (3 menit).** Ringkas kompleksitas waktu dan ruang, sebutkan apa yang akan kamu perbaiki bila ada waktu lebih.

## Fase Interview System Design
Urutannya mirip di hampir semua perusahaan: klarifikasi kebutuhan fungsional dan non-fungsional, estimasi skala, API dan model data, rancangan tingkat tinggi, lalu pendalaman pada satu-dua komponen yang paling menarik, dan terakhir trade-off serta titik kegagalan. Kesalahan terbesar adalah langsung menggambar kotak tanpa menyepakati masalahnya.

## Rubrik yang Umum Dipakai
| Aspek | Yang dicari pewawancara |
| :--- | :--- |
| Pemecahan masalah | Memecah soal, mengenali pola, tidak terpaku satu jalan |
| Kualitas kode | Benar, terbaca, menangani kasus tepi |
| Komunikasi | Menjelaskan pikiran, menerima petunjuk dengan baik |
| Kedalaman teknis | Memahami trade-off, bukan sekadar menyebut teknologi |
| Kolaborasi | Enak diajak kerja sama, tidak defensif |

Perhatikan baris komunikasi dan kolaborasi: kandidat yang diam seribu bahasa lalu menyerahkan kode sempurna sering kalah dari kandidat yang berpikir keras-keras dan mengajak pewawancara ikut serta.

## Jebakan Umum
- Langsung coding tanpa klarifikasi, lalu menyelesaikan soal yang salah.
- Diam lama saat buntu. Ucapkan apa yang kamu pertimbangkan; petunjuk biasanya datang setelah pewawancara tahu kamu tersangkut di mana.
- Menghafal solusi tanpa memahami pola. Satu perubahan kecil pada soal akan membongkarnya.
- Tidak menyisakan waktu untuk menguji. Kode yang belum diuji dianggap belum selesai.`,

  "interview-behavioral-01": `## Ceritakan Kegagalanmu dengan Bangga
Sesi behavioral menilai bagaimana kamu bekerja dengan manusia: konflik, kegagalan, kepemimpinan, dan cara menerima umpan balik. Pewawancara tidak mencari cerita sempurna; mereka mencari bukti perilaku nyata, karena perilaku masa lalu adalah prediktor terbaik perilaku berikutnya.

## Metode STAR
Susun setiap cerita dalam empat bagian:

- **Situation:** konteks singkat. "Di proyek pembayaran, kami menemukan bug yang menggandakan transaksi refund."
- **Task:** tanggung jawabmu. "Saya yang memimpin investigasi dan komunikasinya ke tim support."
- **Action:** apa yang **kamu** lakukan, bukan tim secara umum. "Saya membekukan rilis, menulis query rekonsiliasi, dan membuat laporan harian sampai bersih."
- **Result:** hasil terukur dan pelajaran. "Tidak ada pelanggan yang dirugikan, dan kami menambah tes idempotensi yang mencegah kejadian serupa."

Batasi cerita 2–3 menit. Detail teknis secukupnya; fokus pada keputusan dan dampakmu.

## Siapkan Bank Cerita
Siapkan lima sampai tujuh cerita yang bisa dipakai bergantian: konflik dengan rekan, tenggat yang mustahil, kesalahanmu sendiri, memimpin tanpa jabatan, menerima kritik keras, dan proyek yang paling kamu banggakan. Satu cerita yang kuat bisa menjawab banyak pertanyaan berbeda dengan penekanan yang digeser.

Untuk cerita kegagalan, pilih kegagalan sungguhan yang sudah kamu proses pelajarannya. Jawaban klise seperti "kelemahan saya adalah perfeksionis" terdengar seperti menghindar.

## Negosiasi dengan Tenang
- Tunda membahas angka sampai ada tawaran tertulis; fokus dulu pada kecocokan peran.
- Riset rentang pasar untuk peran dan kota itu, lalu sebutkan rentang, bukan satu angka mati.
- Paket total bukan hanya gaji pokok: bonus, saham, cuti, fleksibilitas, dan jalur pertumbuhan ikut dihitung.
- Minta waktu mempertimbangkan, misalnya 2–3 hari. Perusahaan yang baik menghormatinya.
- Semua kesepakatan akhir minta dalam bentuk tertulis.

## Jebakan Umum
- Bercerita dengan kata "kami" terus-menerus sampai peranmu tidak terlihat.
- Menyalahkan mantan atasan atau perusahaan. Pewawancara akan membayangkan kamu bercerita tentang mereka nanti.
- Berbohong atau membesar-besarkan hasil. Pertanyaan lanjutan yang spesifik akan membongkarnya.
- Tidak menyiapkan pertanyaan balik. Tanyakan tantangan tim, cara keputusan teknis diambil, dan seperti apa sukses di 6 bulan pertama.`,

  "interview-simulasi-01": `## Boss Terakhir: Timer Berjalan, Penonton Diam
Simulasi penuh adalah latihan interview dengan kondisi semirip mungkin dengan aslinya: soal yang belum pernah dilihat, batas waktu tegas, dan ada orang (atau rekaman) yang menilai. Tujuannya bukan sekadar bisa menyelesaikan soal, tapi membiasakan otak bekerja di bawah tekanan waktu.

## Format Simulasi yang Efektif
1. **Pilih soal acak** sesuai target perusahaan: satu coding 45 menit atau satu system design 60 menit. Jangan mengintip solusi sebelumnya.
2. **Nyalakan timer dan rekam layar/suara.** Berpikirlah keras-keras seperti interview sungguhan, termasuk saat buntu.
3. **Dilarang berhenti di tengah.** Kalau macet, ucapkan pendekatan brute force dan lanjutkan; itu juga yang harus dilakukan di interview asli.
4. **Nilai dengan rubrik** segera setelah selesai, selagi ingatan segar: klarifikasi, pendekatan, kualitas kode, pengujian, komunikasi.
5. **Tulis tiga perbaikan spesifik** untuk sesi berikutnya, misalnya "tanyakan batasan input sebelum coding" bukan "harus lebih baik".

## Contoh Jadwal 60 Menit System Design
- Menit 0–5: klarifikasi kebutuhan dan skala.
- Menit 5–10: estimasi dan API.
- Menit 10–25: rancangan tingkat tinggi dan model data.
- Menit 25–45: pendalaman komponen tersulit, titik kegagalan, trade-off.
- Menit 45–55: pertanyaan lanjutan dari pewawancara, misalnya trafik naik 10x.
- Menit 55–60: ringkasan dan pertanyaan balik.

Kalau satu fase molor, sadari dan potong. Mengelola waktu adalah bagian dari yang dinilai.

## Menerima Umpan Balik Terstruktur
Minta penilai memakai rubrik yang sama tiap sesi supaya kemajuan terlihat. Pisahkan umpan balik menjadi tiga ember: yang sudah kuat (pertahankan), yang bisa diperbaiki minggu ini (latih terarah), dan yang butuh fondasi baru (masuk rencana belajar). Dengarkan tanpa membela diri; catat dulu, cerna kemudian.

Frekuensi yang realistis: dua simulasi per minggu selama persiapan intensif, diselingi latihan pola soal. Lebih dari itu biasanya kelelahan, bukan kemajuan.

## Jebakan Umum
- Simulasi selalu dengan soal yang sudah dikenal, sehingga rasa percaya dirinya palsu.
- Menilai hanya benar/salahnya jawaban, mengabaikan komunikasi dan manajemen waktu.
- Tidak pernah menonton rekaman sendiri, padahal di situlah kebiasaan buruk terlihat jelas.
- Berlatih tanpa jeda sampai hari-H. Tidur cukup malam sebelumnya bernilai lebih dari satu soal tambahan.`,
};
