/**
 * Materi lengkap & ramah pemula (Bahasa Indonesia + istilah teknis Inggris)
 * untuk lesson-lesson inti di jalur awal (Fondasi, Python, Rust, Kotlin, Dart/Flutter, DSA, System Design).
 * Setiap materi mengikuti pola: Analogi → Konsep Bertahap → Contoh Kode → Kesalahan Umum → Ringkasan.
 */
export const BEGINNER_LESSON_GUIDES: Record<string, string> = {
  // =========================
  // TRACK 0 — FONDASI KOMPUTASI
  // =========================
  "fondasi-cpu-memori-01": `## Analogi Cepat: Dapur Koki
Bayangkan **CPU** adalah seorang **koki** yang sangat cepat, tetapi hanya bisa memasak satu resep kecil dalam satu detik. **RAM (memori utama)** adalah rak bahan dan meja kerja sementara di dapur: jauh lebih cepat dijangkau daripada gudang besar (**SSD/Hard Disk**).

Di dalam RAM, program biasanya memakai dua area utama:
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
- Jika sebuah fungsi memanggil dirinya sendiri tanpa henti (rekursi tanpa batas), Stack bisa penuh dan menyebabkan **Stack Overflow**.
- Jika data di Heap tidak pernah dibersihkan, memori membengkak (**memory leak**). Di Python/Java/Dart dibersihkan oleh *Garbage Collector*; di **Rust** dijaga oleh *Ownership*.

## Kesalahan Umum Pemula
> **Miskonsepsi:** "Menyimpan semua hal di Stack lebih baik."
> **Faktanya:** Stack ukurannya kecil (biasanya beberapa MB) dan hanya cocok untuk data berukuran tetap. Data besar atau yang panjangnya belum diketahui saat compile lebih tepat di Heap.

## Ringkasan
- **CPU** mengeksekusi instruksi; **RAM** menyimpan data sementara yang sedang aktif.
- **Stack** = cepat, LIFO, dibersihkan otomatis saat fungsi selesai.
- **Heap** = dinamis, diakses lewat pointer, cocok untuk data berukuran berubah.`,

  "fondasi-proses-thread-01": `## Analogi Cepat: Rumah vs Kamar
- **Proses (Process)** seperti sebuah **rumah** terpisah: punya halaman, listrik, dan ruang memori sendiri. Jika satu rumah mati lampu (aplikasi *crash*), rumah sebelah tetap menyala.
- **Thread** seperti beberapa **orang di dalam satu rumah**: mereka bekerja bersama dan berbagi dapur/ruang tamu (**memori/heap yang sama**).

## Perbandingan Singkat
| Aspek | Proses | Thread |
|---|---|---|
| Memori | Terpisah (terisolasi) | Berbagi heap dalam 1 proses |
| Kecepatan buat/pindah | Lebih lambat | Lebih cepat (ringan) |
| Risiko | Lebih aman (crash tidak menular) | Rawan *race condition* jika akses data bersamaan |
| Contoh | Chrome vs Spotify | Tab render & download dalam 1 browser |

## Kenapa Muncul Bug Saat Pakai Banyak Thread?
Bayangkan dua orang sama-sama melihat saldo \`100.000\` di meja, lalu keduanya menambahkan \`50.000\` tanpa berkoordinasi. Hasilnya bisa tercatat \`150.000\`, bukan \`200.000\`! Inilah **race condition**.

Solusi umumnya:
- **Lock / Mutex:** hanya satu thread boleh mengakses data bersama pada satu waktu.
- **Message passing (channel):** thread mengirim pesan satu sama lain daripada berbagi memori.

## Ringkasan
- Proses mengutamakan **isolasi & keamanan**.
- Thread mengutamakan **efisiensi & kerja paralel**, tetapi butuh disiplin agar tidak terjadi *race condition*.`,

  "fondasi-pseudocode-alur-01": `## Analogi Cepat: Resep Masakan Sebelum Memasak
**Pseudocode** adalah cara menulis langkah logika program dalam bahasa sehari-hari sebelum diubah menjadi Python, Rust, Kotlin, atau Dart. Tujuannya agar otak fokus **memecahkan masalah**, bukan bingung tanda titik koma atau titik dua.

## Tiga Alur Kontrol Dasar
Hampir semua program di dunia hanya dibangun dari 3 blok ini:
1. **Urutan (Sequence):** kerjakan baris 1, lalu baris 2, lalu baris 3.
2. **Percabangan (Selection):** \`JIKA ... MAKA ... LAINNYA ...\`.
3. **Perulangan (Loop):** \`UNTUK SETIAP ...\` atau \`SELAMA ...\`.

## Contoh: Mencari Angka Terbesar
\`\`\`text
max ← item pertama
untuk setiap item dalam daftar
    jika item > max
        max ← item
tampilkan max
\`\`\`

Coba telusuri manual (*dry-run*) dengan daftar \`[4, 9, 2, 7]\`:
- Awal: \`max = 4\`
- Cek \`4\`: tidak lebih besar dari 4
- Cek \`9\`: \`9 > 4\` → \`max = 9\`
- Cek \`2\`: tidak lebih besar dari 9
- Cek \`7\`: tidak lebih besar dari 9
- Hasil akhir: \`9\` ✓

## Kesalahan Umum Pemula
> **Pitfall:** Menginisialisasi \`max = 0\`.
> Jika semua angka dalam daftar bernilai negatif \`[-5, -2, -9]\`, hasilnya malah \`0\` yang bahkan tidak ada di dalam daftar! Selalu mulai dari **item pertama** (setelah memastikan daftar tidak kosong).`,

  // =========================
  // TRACK A — PYTHON
  // =========================
  "python-var-tipe-01": `## Analogi Cepat: Kotak Berlabel
Bayangkan **variabel** seperti kotak penyimpanan yang kamu beri label. Di Python, kamu cukup menulis \`nama_kotak = isi\` — Python otomatis tahu jenis isinya.

## 4 Tipe Data Dasar yang Wajib Hafal
| Tipe | Contoh | Kegunaan |
|---|---|---|
| \`int\` | \`25\`, \`-3\` | Bilangan bulat (umur, jumlah barang) |
| \`float\` | \`19.5\`, \`3.14\` | Bilangan desimal (suhu, harga pecahan) |
| \`str\` | \`"Dieng"\` | Teks / karakter (selalu pakai tanda kutip) |
| \`bool\` | \`True\`, \`False\` | Logika benar atau salah |

\`\`\`python
kota = "Dieng"      # str (teks)
suhu_c = 12         # int (bilangan bulat)
hujan = False       # bool (ya/tidak)
suhu_f = suhu_c * 9 / 5 + 32  # hasil pembagian '/' selalu float: 53.6
print(f"Di {kota}, suhunya {suhu_f}°F")
\`\`\`

## Konversi Tipe (Type Casting)
Input dari pengguna (\`input()\`) di Python **selalu berupa teks (\`str\`)**. Sebelum dihitung, ubah dulu tipenya:
\`\`\`python
angka_teks = "15"
print(angka_teks + "5")     # "155"  (teks digabung, bukan ditambah!)
print(int(angka_teks) + 5)  # 20     (sudah diubah ke int)
\`\`\`

## Kesalahan Umum Pemula
1. **Lupa kutip pada string:** \`print(Halo)\` memicu \`NameError\` karena Python mengira \`Halo\` adalah nama variabel.
2. **Mencampur teks dan angka dengan \`+\`:** gunakan **f-string** \`f"Umur: {umur}"\` — jauh lebih rapi dan aman!
3. **Salah rumus/urutan operasi:** ingat perkalian & pembagian dikerjakan sebelum penjumlahan. Gunakan kurung \`(...)\` bila ragu.

## Cara Mengerjakan Latihan di Bawah
Kamu akan menulis fungsi \`celsius_to_fahrenheit(c)\` dan **mengembalikan (\`return\`)** angkanya — bukan mencetaknya dengan \`print()\`. Tekan **Jalankan** untuk mengeksekusi Python asli langsung di browser!`,

  "python-kontrol-alur-01": `## Analogi Cepat: Lampu Lalu Lintas & Checklist
- **\`if / elif / else\`** seperti lampu lalu lintas: program memilih **satu cabang** yang kondisinya paling dulu bernilai \`True\`.
- **\`for\`** seperti mengecek satu per satu barang di daftar belanja.
- **\`while\`** seperti terus mengaduk teh *selama* gulanya belum larut.

## Penulisan yang Bersih di Python
Python tidak memakai kurung kurawal \`{}\` untuk blok kode — ia memakai **indentasi (4 spasi)**. Baris yang menjorok ke dalam dianggap bagian dari \`if\`, \`for\`, atau \`def\`.

\`\`\`python
nilai = 82

if nilai >= 85:
    grade = "A"
elif nilai >= 70:
    grade = "B"
else:
    grade = "C"

total = 0
for angka in [10, 20, 30]:
    total += angka   # sama dengan total = total + angka
print(grade, total)  # B 60
\`\`\`

## Kesalahan Umum Pemula
> 1. **Lupa titik dua (\`:\`)** di akhir baris \`if\`, \`elif\`, \`else\`, \`for\`, \`while\`, \`def\`.
> 2. **Pakai \`=\` (mengisi nilai) alih-alih \`==\` (membandingkan)** di dalam kondisi \`if\`.
> 3. **Indentasi tidak konsisten** (campur tab dan spasi) yang memicu \`IndentationError\`.`,

  "python-fungsi-01": `## Analogi Cepat: Mesin Jus
**Fungsi (\`function\`)** seperti mesin jus:
- **Parameter** = bahan yang kamu masukkan (misal: mangga, es).
- **Isi fungsi** = proses di dalam blender.
- **\`return\`** = gelas jus yang keluar dari mesin.

\`\`\`python
def hitung_diskon(harga, persen):
    potongan = harga * (persen / 100)
    return harga - potongan

bayar = hitung_diskon(100000, 20)
print(bayar)  # 80000.0
\`\`\`

## Bedanya \`return\` vs \`print\` (Sering Bikin Pemula Bingung!)
- **\`print()\`** hanya *menampilkan* tulisan di layar, hasilnya tidak bisa disimpan atau dipakai hitung lagi (nilai kembaliannya \`None\`).
- **\`return\`** *mengirimkan nilai keluar* agar bisa disimpan ke variabel dan diuji oleh automated test!

## Ringkasan
- Bungkus logika berulang dalam fungsi kecil dengan nama jelas (\`kata_kerja_objek\`).
- Gunakan nilai default parameter bila perlu: \`def sapa(nama="teman"):\`.
- Selalu gunakan \`return\` ketika latihan meminta fungsi mengembalikan nilai.`,

  "python-koleksi-01": `## Pilih Struktur Data yang Tepat!
| Koleksi | Contoh | Urut? | Boleh Diubah? | Duplikat? | Kapan Dipakai |
|---|---|---|---|---|---|
| **list** | \`[1, 2, 3]\` | Ya | Ya | Ya | Daftar berurutan yang bisa ditambah/dihapus |
| **tuple** | \`(10, 20)\` | Ya | **Tidak** | Ya | Data tetap seperti koordinat \`(x, y)\` |
| **set** | \`{1, 2, 3}\` | Tidak | Ya | **Tidak** | Cek keanggotaan cepat & hapus duplikat |
| **dict** | \`{"nama": "Rani"}\` | Ya* | Ya | Key unik | Pencarian cepat *key → value* |

\`\`\`python
# List: akses indeks mulai dari 0
buah = ["apel", "mangga", "jeruk"]
buah.append("pisang")
print(buah[0], buah[-1])  # apel pisang

# Dict: menyimpan pasangan kunci -> nilai
stok = {"apel": 10, "mangga": 4}
stok["jeruk"] = 7
print(stok.get("durian", 0))  # 0 (aman tanpa error KeyError!)

# Set: langsung membuang duplikat
unik = set([1, 2, 2, 3, 3, 3])
print(unik)  # {1, 2, 3}
\`\`\`

## Kesalahan Umum Pemula
- Mengakses \`dict["key_tidak_ada"]\` memicu \`KeyError\`. Biasakan pakai \`.get(key, default)\`!
- Mengakses \`list[len(list)]\` memicu \`IndexError\` karena indeks terakhir selalu \`len(list) - 1\`.`,

  // =========================
  // TRACK B — RUST
  // =========================
  "rust-cargo-var-01": `## Kenapa Belajar Rust Terasa "Ketat" di Awal?
Di bahasa seperti Python atau JavaScript, bug tipe data atau memori baru muncul saat program dijalankan oleh pengguna. **Rust membalik itu:** compiler Rust sangat cerewet saat kamu coding supaya programmu **jauh lebih aman dan cepat** saat dijalankan!

## Perkakas Wajib: \`cargo\`
\`cargo\` adalah asisten serba bisa di Rust (mirip gabungan \`pip\`, \`pytest\`, dan build tool):
- \`cargo new halo\` → membuat proyek baru
- \`cargo check\` → cek error dengan super cepat (tanpa bikin file biner)
- \`cargo run\` → kompilasi dan jalankan
- \`cargo test\` → jalankan semua tes otomatis

## \`let\` vs \`let mut\` (Immutable secara Default!)
\`\`\`rust
fn main() {
    let skor = 10;          // immutable: tidak bisa diubah!
    // skor = 20;           // ❌ Error compiler!

    let mut nyawa = 3;      // mutable: sengaja diizinkan berubah
    nyawa -= 1;             // ✅ Boleh!
    println!("skor={skor}, nyawa={nyawa}");

    // Shadowing: boleh deklarasi ulang nama sama (bahkan beda tipe)
    let teks = "42";
    let teks: i32 = teks.parse().unwrap();
    println!("angka={teks}");
}
\`\`\`

## Kesalahan Umum Pemula
1. Lupa \`mut\` saat ingin mengubah nilai variabel.
2. Lupa tanda titik koma \`;\` di akhir pernyataan (kecuali ekspresi kembalian terakhir fungsi!).
3. Mengira compiler marah = kamu gagal. Padahal pesan error \`rustc\` terkenal paling ramah — **selalu baca baris \`help:\` di bagian bawah error**.`,

  "rust-ownership-01": `## Analogi Cepat: Buku Perpustakaan
Bayangkan sebuah buku fisik di perpustakaan (**data di Heap**, misalnya \`String\`):
1. **Setiap buku (nilai) hanya punya 1 pemilik (owner)** dalam satu waktu.
2. Jika kamu memberikan buku itu ke temanmu (**move**), kamu tidak boleh membacanya lagi — karena bukunya sudah berpindah tangan!
3. Ketika pemilik buku keluar dari ruangan (**keluar dari \`scope { ... }\`**), buku otomatis dikembalikan/dibersihkan (**drop**).

Itulah sebabnya Rust **aman dari kebocoran memori dan double-free tanpa Garbage Collector**!

## Contoh Move vs Copy
\`\`\`rust
fn main() {
    // Integer kecil tinggal di Stack -> di-COPY (keduanya tetap valid)
    let a = 5;
    let b = a;
    println!("a={a}, b={b}"); // ✅ Aman!

    // String tinggal di Heap -> di-MOVE (s1 menjadi tidak valid)
    let s1 = String::from("ArchForge");
    let s2 = s1;              // kepemilikan pindah ke s2
    // println!("{s1}");      // ❌ error[E0382]: borrow of moved value
    println!("s2={s2}");      // ✅ Aman!
}
\`\`\`

## 3 Pilihan Saat Kamu Masih Butuh \`s1\`
1. **Borrow (\`&s1\`)** — *paling sering & paling cepat!* Hanya meminjam tanpa memindahkan kepemilikan.
2. **Clone (\`s1.clone()\`)** — menyalin seluruh data di Heap (lebih boros memori, pakai bila memang butuh salinan independen).
3. **Kembalikan ownership** dari fungsi.

> Buka tab **Visualisator Memori (Stack & Heap)** di atas untuk melihat animasi langkah demi langkah kapan data di-*copy*, di-*move*, dan di-*borrow*!`,

  "rust-borrowing-01": `## Analogi Cepat: Google Docs
Meminjam (**borrowing**) di Rust punya 1 aturan emas yang persis seperti izin dokumen:
- **Banyak pembaca (\`&T\`) sekaligus:** BOLEH! (semua orang mode *View only* tidak akan merusak dokumen)
- **Satu penulis (\`&mut T\`) eksklusif:** BOLEH, **tapi saat ada penulis tidak boleh ada pembaca atau penulis lain** bersamaan!

Aturan ini dikenal sebagai **Aliasing XOR Mutability** — dan ia mencegah *data race* langsung saat compile-time!

\`\`\`rust
fn tambah_seru(teks: &mut String) {
    teks.push('!');
}

fn hitung_panjang(teks: &String) -> usize {
    teks.len()
}

fn main() {
    let mut pesan = String::from("Halo Rust");
    let n = hitung_panjang(&pesan); // pinjam baca (&)
    println!("{pesan} ({n} byte)");

    tambah_seru(&mut pesan);        // pinjam ubah (&mut)
    println!("{pesan}");            // "Halo Rust!"
}
\`\`\`

## Kesalahan Umum Pemula
- Menahan referensi \`&pesan\` tetap dipakai sambil memanggil \`&mut pesan\` di tengah-tengahnya → compiler menolak dengan pesan \`cannot borrow as mutable because it is also borrowed as immutable\`.
- **Trik cepat:** pastikan referensi baca selesai dipakai sebelum kamu membuat referensi ubah (\`&mut\`).`,

  // =========================
  // TRACK C — KOTLIN
  // =========================
  "kotlin-val-var-null-01": `## Analogi Cepat: Gelas Boleh Kosong vs Wajib Isi
Bug paling terkenal di Java/Android adalah \`NullPointerException\` (crash karena mencoba membaca data yang ternyata kosong). Kotlin memaksa kita jujur sejak awal:
- \`String\` → **dijamin tidak pernah null**
- \`String?\` → **boleh null** (ada tanda tanya \`?\`)

\`\`\`kotlin
fun main() {
    val namaAplikasi = "ArchForge"  // val = immutable (utamakan pakai ini)
    var skor = 0                    // var = boleh diubah
    skor += 10

    val panggilan: String? = null
    val panjang = panggilan?.length ?: 0  // safe call (?.) + elvis (?:)
    println("$namaAplikasi | skor=$skor | panjang=$panjang")
}
\`\`\`

## Operator Andalan Pemula
- **Safe call \`?.\`:** kalau \`null\`, jangan crash — kembalikan \`null\`.
- **Elvis operator \`?:\`:** kalau sebelah kiri \`null\`, pakai nilai cadangan di sebelah kanan.
- **Hindari \`!!\`** (memaksa tidak null) kecuali kamu 100% yakin, karena bisa tetap memicu crash!`,

  // =========================
  // TRACK D — DART & FLUTTER
  // =========================
  "dart-flutter-dart-dasar-01": `## Kenapa Dart Nyaman untuk Membuat UI?
Dart dirancang khusus untuk **Flutter** (1 kode untuk Android, iOS, Web, dan Desktop). Sintaksnya akrab untuk pemula yang pernah melihat JavaScript, Python, atau Kotlin, dan sudah punya **Sound Null Safety**!

\`\`\`dart
void main() {
  final nama = 'Rani';          // tidak bisa di-assign ulang
  String? kota;                 // boleh null
  final lokasi = kota ?? 'Bandung';

  final daftarNilai = [80, 90, 95];
  final rata = daftarNilai.reduce((a, b) => a + b) / daftarNilai.length;
  print('$nama di $lokasi — rata-rata: $rata');
}
\`\`\`

## Tips Penting untuk Pemula Flutter
- Di Flutter, **semuanya adalah Widget** (teks, tombol, baris \`Row\`, kolom \`Column\`).
- Mulai biasakan pakai \`final\` atau \`const\` untuk performa UI yang mulus (60–120 FPS).`,

  // =========================
  // TRACK F — SYSTEM DESIGN
  // =========================
  "system-design-estimasi-01": `## Analogi Cepat: Merencanakan Warung Ramai
Sebelum membangun rumah makan, kamu pasti memperkirakan: *"Kira-kira berapa piring terjual per hari? Jam makan siang puncak berapa orang antre?"* Di System Design, itulah **back-of-the-envelope estimation** — hitungan kasar cepat agar kita memilih arsitektur yang masuk akal.

## Angka Patokan yang Wajib Disimpan di Kepala
- **1 hari ≈ 100.000 detik** (aslinya 86.400, dibulatkan agar gampang dihitung!).
- **Rumus cepat RPS rata-rata:** \`(jumlah request per hari) ÷ 100.000\`.
- **Trafik puncak (peak RPS):** biasanya \`2× – 5×\` rata-rata (atau \`10×\` saat promo/viral).
- **1 karakter ASCII = 1 byte**, 1 juta byte ≈ 1 MB, 1 miliar byte ≈ 1 GB, 1 triliun byte ≈ 1 TB.

## Contoh Nyata (URL Shortener)
- 100 juta klik/hari → \`100.000.000 / 100.000 = 1.000 RPS\` rata-rata.
- Jika saat jam sibuk melonjak 5× → **5.000 RPS puncak**.
- Satu server database kecil biasanya kuat ribuan baca sederhana, tetapi mudah kewalahan saat lonjakan — jadi kita butuh **Cache (Redis)** di depannya!

## Apa Itu SLA, SLO, dan SLI?
- **SLI (Indicator):** angka ukuran nyata (misal: persentase request sukses bulan ini = \`99,95%\`).
- **SLO (Objective):** target internal tim (misal: \`≥ 99,9%\`).
- **SLA (Agreement):** janji kontrak ke pelanggan (ada konsekuensi jika dilanggar).

> Setelah membaca ini, coba skenario **URL Shortener** langsung di menu **Simulator Arsitektur** untuk melihat efek lonjakan RPS secara visual!`,
};
