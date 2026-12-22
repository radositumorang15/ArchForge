export const FONDASI_GUIDES: Record<string, string> = {
  "fondasi-cpu-memori-01": `## Analogi Cepat: Dapur Koki
Bayangkan **CPU** adalah seorang **koki** yang sangat cepat, tetapi hanya bisa memasak satu langkah kecil per detik. **RAM (memori utama)** adalah meja kerja sementara di dapur: jauh lebih cepat dijangkau daripada gudang besar (**SSD/Hard Disk**).

Di dalam RAM, program memakai dua area utama:
- **Stack (Meja Kerja):** rapi seperti tumpukan piring. Variabel lokal di dalam fungsi ditaruh paling atas dan **langsung dibereskan otomatis** begitu fungsi selesai.
- **Heap (Gudang Sewa):** luas dan fleksibel untuk data besar atau yang ukurannya berubah saat aplikasi berjalan (misalnya daftar pengguna atau teks panjang).

## Bagaimana Program Berjalan?
1. Saat kamu menjalankan program, sistem operasi memuat kode dari **Disk → RAM**.
2. **CPU** menjalankan siklus berulang: *Fetch* (ambil instruksi) → *Decode* (pahami) → *Execute* (kerjakan).
3. Variabel lokal berukuran tetap masuk ke **Stack** dalam satu *stack frame* milik fungsi tersebut.
4. Data dinamis dialokasikan di **Heap**, dan alamat lokasinya (**pointer**) disimpan di Stack.

\`\`\`text
Stack (cepat, otomatis, LIFO)      Heap (fleksibel, dinamis)
┌──────────────────────────┐       ┌────────────────────────┐
│ umur: 21 (4 byte)        │       │                        │
│ nama_ptr: 0x55A1  ───────┼──────▶│ "ArchForge" (9 byte)   │
└──────────────────────────┘       └────────────────────────┘
\`\`\`

## Kenapa Ini Penting untuk Programmer?
- **Stack jauh lebih cepat** daripada Heap karena tidak perlu mencari ruang kosong di memori.
- Rekursi tanpa batas bisa memenuhi Stack dan memicu **Stack Overflow**.
- Data di Heap yang tidak pernah dibersihkan menyebabkan **memory leak**. Python/Dart/Kotlin membersihkannya dengan *Garbage Collector*; **Rust** menjaganya lewat aturan *Ownership*.

## Kesalahan Umum Pemula
> **Miskonsepsi:** "Menyimpan semua hal di Stack pasti lebih baik."
> **Faktanya:** Stack ukurannya kecil (biasanya beberapa MB) dan hanya cocok untuk data berukuran tetap.

## Ringkasan
- **CPU** mengeksekusi instruksi; **RAM** menyimpan data aktif sementara.
- **Stack** = cepat, LIFO, otomatis bersih saat fungsi selesai.
- **Heap** = dinamis, diakses lewat pointer, cocok untuk data berukuran berubah.`,

  "fondasi-proses-thread-01": `## Analogi Cepat: Rumah vs Orang di Dalam Rumah
- **Proses (*Process*)** seperti sebuah **rumah** terpisah: punya halaman, listrik, dan ruang memori sendiri. Jika satu rumah mati lampu (aplikasi *crash*), rumah sebelah tetap aman menyala.
- **Thread** seperti beberapa **orang di dalam satu rumah**: bekerja bersama dan berbagi dapur/ruang tamu (**memori/heap yang sama**).

## Perbandingan Singkat
| Aspek | Proses | Thread |
| :--- | :--- | :--- |
| Memori | Terpisah (terisolasi) | Berbagi heap dalam 1 proses |
| Kecepatan buat/pindah | Lebih lambat (butuh *context switch* berat) | Lebih cepat & ringan |
| Komunikasi antar unit | Lewat IPC / socket / pipe | Langsung lewat variabel bersama |
| Risiko | Lebih aman (crash tidak menular) | Rawan *race condition* & *deadlock* |
| Contoh nyata | Tab Chrome terpisah vs Spotify | Render UI & download file dalam 1 app |

## Concurrency vs Parallelism (Jangan Tertukar!)
- **Concurrency:** menangani banyak tugas *bergantian* dengan cepat (1 koki memasak 3 masakan sekaligus).
- **Parallelism:** menjalankan banyak tugas *benar-benar bersamaan* di banyak core CPU (3 koki masing-masing memasak 1 masakan).

## Kenapa Muncul Bug Saat Pakai Banyak Thread?
Bayangkan dua orang membaca saldo \`100.000\`, lalu keduanya menambahkan \`50.000\` tanpa koordinasi. Hasilnya bisa tertulis \`150.000\`, bukan \`200.000\`! Inilah **race condition**.

Solusi umumnya:
- **Lock / Mutex:** hanya satu thread boleh mengubah data bersama pada satu waktu.
- **Deadlock:** hati-hati saat thread A mengunci kunci-1 menunggu kunci-2, sementara thread B melakukan kebalikannya — keduanya macet selamanya!
- **Message passing (*channel*):** thread saling mengirim pesan daripada berebut memori yang sama (filosofi Rust & Go).

## Ringkasan
- **Proses** mengutamakan isolasi & keamanan.
- **Thread** mengutamakan efisiensi & kerja paralel, tetapi perlu disiplin sinkronisasi.
- Bahasa modern seperti **Rust** mencegah *data race* langsung saat *compile time* lewat trait \`Send\` dan \`Sync\`.`,

  "fondasi-bit-byte-01": `## Analogi Cepat: Saklar Lampu
Komputer hanya mengerti dua kondisi listrik: **mati (\`0\`)** dan **nyala (\`1\`)**. Satu saklar ini disebut **bit** (*binary digit*).
Kalau kita mengelompokkan **8 saklar berjajar**, kita mendapat **1 byte** — bisa membentuk \`2^8 = 256\` kombinasi nilai (0 sampai 255).

## Cara Membaca Bilangan Biner
Di desimal (basis 10), tiap posisi bernilai kelipatan 10 (\`100, 10, 1\`). Di biner (basis 2), tiap posisi bernilai kelipatan 2 (\`128, 64, 32, 16, 8, 4, 2, 1\`):

\`\`\`text
Biner:   0   0   0   0   1   1   0   1
Nilai: 128  64  32  16   8   4   2   1
Hitung: 8 + 4 + 1 = 13
\`\`\`

## Bilangan Negatif & Integer Overflow
- Untuk menyimpan angka negatif, komputer modern memakai **Two's Complement** (balik semua bit lalu tambah \`1\`) agar sirkuit penjumlahan dan pengurangan di CPU sama persis.
- Tipe integer punya batas! Misalnya \`uint8\` hanya menampung \`0..255\`, \`int32\` sekitar \`-2,1 miliar .. +2,1 miliar\`.
- Jika angka melewati batas maksimumnya, terjadilah **integer overflow** (nilainya membungkus balik atau error di Rust debug mode).

## Ringkasan
- **1 byte = 8 bit** (256 kemungkinan nilai).
- Biner memakai basis 2; heksadesimal (basis 16) sering dipakai agar biner lebih pendek dibaca (contoh warna \`#EE833A\`).
- Selalu pilih ukuran integer yang cukup besar untuk data (mis. \`int64\` untuk ID atau jumlah uang besar).`,

  "fondasi-float-unicode-01": `## Kenapa \`0.1 + 0.2\` Tidak Sama Dengan \`0.3\`?
Di sistem desimal, \`1/3\` tidak pernah habis (\`0.33333...\`). Di sistem **biner**, angka sederhana seperti \`0.1\` juga **tidak pernah habis**!
Karena komputer menyimpan bilangan desimal (**float**, standar IEEE 754) dalam ruang bit terbatas (32-bit atau 64-bit), terjadi pembulatan sangat kecil:

\`\`\`python
print(0.1 + 0.2)        # 0.30000000000000004
print(0.1 + 0.2 == 0.3) # False!
\`\`\`

> **Aturan Emas:** **Jangan pernah** menyimpan nilai uang dalam \`float\`! Simpan dalam satuan terkecil memakai integer (misalnya sen/rupiah utuh) atau tipe \`Decimal\`. Untuk membandingkan dua float, cek apakah selisihnya sangat kecil (\`abs(a - b) < 1e-9\`).

## Bagaimana Komputer Menyimpan Teks & Emoji? (Unicode / UTF-8)
- Dulu ada **ASCII** (7-bit, 128 karakter) — cukup untuk huruf Inggris, tapi tidak muat huruf Arab, Jepang, atau emoji.
- **Unicode** memberi nomor unik (*code point*) untuk **semua** aksara & emoji di dunia.
- **UTF-8** adalah cara paling populer menyimpannya ke byte: huruf Inggris tetap 1 byte (hemat & kompatibel ASCII), huruf lain 2–3 byte, emoji biasanya **4 byte**.

## Ringkasan
- Float memakai pendekatan biner (IEEE 754) → hindari untuk uang & perbandingan \`==\` persis.
- UTF-8 adalah standar encoding teks modern di web, Linux, Rust, Python, Kotlin, dan Dart.`,

  "fondasi-pseudocode-alur-01": `## Analogi Cepat: Resep Masakan Sebelum Memasak
**Pseudocode** adalah cara menulis langkah logika program dalam bahasa sehari-hari sebelum diubah menjadi Python, Rust, Kotlin, atau Dart. Tujuannya agar otak fokus **memecahkan masalah**, bukan bingung tanda titik koma atau aturan sintaks.

## Tiga Alur Kontrol Dasar
1. **Urutan (*Sequence*):** kerjakan baris 1, lalu baris 2, lalu baris 3 dari atas ke bawah.
2. **Percabangan (*Selection*):** \`JIKA kondisi MAKA aksi A LAINNYA aksi B\`.
3. **Perulangan (*Loop*):** \`UNTUK SETIAP item\` atau \`SELAMA kondisi benar\`.

## Contoh Lengkap: Mencari Angka Terbesar + Trace Manual
\`\`\`text
max ← item pertama
untuk setiap item dalam daftar
    jika item > max
        max ← item
tampilkan max
\`\`\`

Telusuri manual (*dry-run*) dengan daftar \`[4, 9, 2, 7]\`:
| Langkah | \`item\` | \`item > max?\` | Nilai \`max\` baru |
| :--- | :---: | :---: | :---: |
| Awal | — | — | \`4\` |
| Iterasi 1 | \`9\` | Ya (\`9 > 4\`) | \`9\` |
| Iterasi 2 | \`2\` | Tidak | \`9\` |
| Iterasi 3 | \`7\` | Tidak | \`9\` |

Hasil akhir: \`9\` ✓

## Rubber Duck Debugging & Strategi Memecah Masalah
Saat kode error dan kamu buntu, **jelaskan kodemu baris demi baris dengan suara pelan** (seolah mengajari bebek karet atau teman). Biasanya sebelum selesai menjelaskan, kamu akan langsung menyadari asumsi yang salah!

Biasakan juga teknik **Divide & Conquer**: pecah masalah besar menjadi sub-masalah kecil (baca input → validasi → proses inti → tampilkan hasil) dan uji satu per satu.

## Kesalahan Umum Pemula
- Menginisialisasi \`max = 0\` — kalau semua angka negatif (\`[-5, -2, -9]\`), hasilnya malah \`0\` yang tidak ada di daftar! Selalu mulai dari **item pertama**.
- Lupa kasus batas (*edge case*): daftar kosong \`[]\`, 1 elemen, atau semua nilai sama.`,

  "fondasi-terminal-git-01": `## Kenapa Developer Tetap Memakai Terminal?
GUI (klik ikon) mudah di awal, tapi **terminal** jauh lebih cepat, bisa diotomatisasi, dan wajib dipakai saat mengelola server Linux, Docker, atau Git.

## 6 Perintah Terminal Paling Sering Dipakai
| Perintah | Fungsi |
|---|---|
| \`pwd\` | Menampilkan lokasi folder saat ini |
| \`ls\` | Melihat daftar file & folder |
| \`cd nama_folder\` | Masuk ke folder (\`cd ..\` untuk mundur 1 tingkat) |
| \`mkdir nama\` | Membuat folder baru |
| \`cat file.txt\` | Melihat isi file teks |
| \`grep "kata" file.txt\` | Mencari teks tertentu di dalam file |

## Git dalam 4 Konsep Sederhana
Bayangkan Git seperti **mesin waktu / save point** untuk proyekmu:
1. **Working Directory:** file yang sedang kamu edit.
2. **Staging (\`git add\`):** memilih file mana yang ingin dimasukkan ke *save point*.
3. **Commit (\`git commit -m "pesan"\`):** menyimpan snapshot permanen dengan keterangan.
4. **Branch & Push (\`git push\`):** membuat cabang eksperimen aman dan mengirimnya ke GitHub.

## Cara Membaca Pesan Error Tanpa Panik
1. **Jangan langsung scroll ke tengah!** Cari jenis errornya dulu (mis. \`SyntaxError\`, \`TypeError\`, \`FileNotFoundError\`).
2. **Temukan nama file & nomor baris** (mis. \`main.py:12\`).
3. **Baca baris paling bawah** (*Python*) atau paling atas (*Java/JS*) — di situ biasanya inti penyebabnya.`,

  "fondasi-ip-dns-tcp-01": `## Analogi Cepat: Mengirim Paket ke Alamat Rumah
Saat kamu membuka \`archforge.dev\` di browser, ada 4 langkah cepat di belakang layar:
1. **IP Address** adalah *alamat rumah numerik* komputer tujuan (mis. \`104.21.10.5\` untuk IPv4, atau alamat heksadesimal panjang untuk IPv6).
2. **DNS** adalah *buku telepon internet* yang menerjemahkan nama ramah manusia (\`archforge.dev\`) menjadi IP Address — hasilnya di-*cache* agar kunjungan berikutnya instan.
3. **Port** adalah *nomor pintu* di dalam satu komputer (mis. \`80\` untuk HTTP, \`443\` untuk HTTPS, \`5432\` untuk PostgreSQL).
4. **TCP vs UDP** adalah dua cara kurir mengantar paket datanya:

| Aspek | TCP | UDP |
| :--- | :--- | :--- |
| Keandalan | **Tinggi:** paket dijamin sampai, urut, dan dikirim ulang jika hilang | **Rendah:** kirim lalu lupa (*fire and forget*) |
| Kecepatan | Sedikit lebih lambat (ada *3-way handshake*: \`SYN → SYN-ACK → ACK\`) | **Sangat cepat** & latensi rendah |
| Overhead header | Lebih besar (20+ byte) | Sangat kecil (8 byte) |
| Contoh pakai | Website, REST API, login, download file, database | Streaming video live, game online, voice call, DNS lookup |

\`\`\`text
Client                 Server
  │ ──── SYN ──────────► │  "Boleh terhubung?"
  │ ◄─── SYN-ACK ─────── │  "Boleh, siap!"
  │ ──── ACK ──────────► │  "Oke, mulai kirim data!"
\`\`\`

## Ringkasan & Tips Debugging Jaringan
- Gunakan \`ping\` atau \`dig\` / \`nslookup\` di terminal untuk memeriksa apakah masalah berasal dari DNS atau server tujuan.
- **DNS** mengubah domain → IP; **Port** memilih aplikasi tujuan; **TCP** menjaga keutuhan data sedangkan **UDP** mengejar kecepatan real-time.
- Untuk koneksi modern yang butuh keamanan sekaligus kecepatan, **HTTP/3 (QUIC)** menggabungkan keandalan di atas UDP!`,

  "fondasi-http-rest-ws-01": `## Analogi Cepat: Pelayan Restoran (HTTP & REST)
**HTTP** adalah bahasa standar antara **Client** (browser/HP) dan **Server**:
- Client mengirim **Request** (pesanan): *method + URL + header + body*.
- Server membalas **Response** (makanan): *status code + header + body* (biasanya JSON).
- **HTTPS** = HTTP yang dibungkus enkripsi **TLS** agar password dan token tidak bisa disadap di jaringan Wi-Fi publik.

\`\`\`http
POST /api/orders HTTP/1.1
Host: api.contoh.dev
Content-Type: application/json
Authorization: Bearer <token>

{ "produkId": "ban-01", "qty": 2 }
\`\`\`

### 4 Method REST Paling Umum
| Method | Aksi CRUD | Idempoten? | Contoh |
| :--- | :--- | :---: | :--- |
| **\`GET\`** | Baca data | Ya | \`GET /api/products\` |
| **\`POST\`** | Buat data baru | Tidak* | \`POST /api/orders\` |
| **\`PUT\` / \`PATCH\`** | Ubah penuh / sebagian | Ya (\`PUT\`) | \`PATCH /api/orders/7\` |
| **\`DELETE\`** | Hapus data | Ya | \`DELETE /api/orders/7\` |

### Status Code yang Wajib Hafal
- **\`2xx\` (Sukses):** \`200 OK\`, \`201 Created\`, \`204 No Content\`
- **\`3xx\` (Alihkan):** \`301 Permanent Redirect\`, \`302 Temporary Redirect\`, \`304 Not Modified\`
- **\`4xx\` (Salah dari client):** \`400 Bad Request\`, \`401 Unauthorized\` (belum login), \`403 Forbidden\` (sudah login tapi tak punya izin), \`404 Not Found\`, \`429 Too Many Requests\`
- **\`5xx\` (Error server):** \`500 Internal Server Error\`, \`502 Bad Gateway\`, \`503 Service Unavailable\`

## Kapan Pakai WebSocket vs SSE?
HTTP normal bersifat **tanya-jawab**: client harus bertanya dulu sebelum server membalas.
- **SSE (*Server-Sent Events*):** aliran **1 arah** (server → client), ringan untuk notifikasi live atau progres render.
- **WebSocket:** koneksi tetap terbuka **2 arah penuh (*full-duplex*)** — ideal untuk chat 1-ke-1, kolaborasi dokumen, atau *multiplayer game*.`,
};
