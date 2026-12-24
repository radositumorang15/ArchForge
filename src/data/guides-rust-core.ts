export const RUST_CORE_GUIDES: Record<string, string> = {
  "rust-cargo-var-01": `## Persiapan & Mindset Rust (Level 0)
Kenapa Rust berbeda dari bahasa lain? Di Python/JS, banyak bug baru muncul saat aplikasi dipakai user. **Rust membalik itu:** compiler \`rustc\` cerewet saat coding agar programmu mendapat **memory safety tanpa garbage collector**, **zero-cost abstraction**, dan **fearless concurrency**.

### Toolchain Wajib
- **\`rustup\`** — pengelola versi Rust (\`toolchain stable\`)
- **\`rust-analyzer\`** — ekstensi VS Code untuk autocomplete & pesan error langsung
- **\`cargo clippy\`** — linter yang mengajari gaya Rust idiomatik
- **\`cargo fmt\` (\`rustfmt\`)** — formatter kode otomatis
- **\`cargo doc --open\`** — membuka dokumentasi lengkap crate di browser

### Perintah Cargo Sehari-hari
- \`cargo new halo\` → buat proyek baru (\`Cargo.toml\`, \`src/main.rs\`, folder build \`target/\`)
- \`cargo check\` → cek error paling cepat (tanpa bikin file biner)
- \`cargo build\` / \`cargo run\` → kompilasi & jalankan
- \`cargo test\` → jalankan semua tes otomatis
- \`cargo add nama_crate\` → tambah dependensi

## \`let\`, \`let mut\`, Shadowing, \`const\`, dan \`static\`
\`\`\`rust
const MAX_POIN: u32 = 100;         // wajib tulis tipe, dievaluasi saat compile
static APP_NAME: &str = "ArchForge";

fn main() {
    let skor = 10;                 // immutable secara default
    // skor = 20;                  // ditolak compiler!

    let mut nyawa = 3;             // mutable: sengaja diizinkan berubah
    nyawa -= 1;

    // Shadowing: deklarasi ulang nama sama (bahkan ganti tipe!)
    let teks = "42";
    let teks: i32 = teks.parse().unwrap();
    println!("{APP_NAME}: skor={skor}/{MAX_POIN}, nyawa={nyawa}, angka={teks}");
}
\`\`\`

> **Tips membaca error:** Rust error adalah guru terbaik — **baca dari atas** dan ikuti saran **\`help:\`**.

## Mini-Project (Level 0): CLI \`greet\`
Buat program yang membaca nama dari \`std::env::args()\` dan mendukung flag \`--upper\`:
\`\`\`bash
cargo run -- ArchForge --upper   # HALO, ARCHFORGE!
\`\`\`
**Kriteria lulus:** \`cargo clippy\` bersih, \`cargo fmt\` rapi, repo ada di GitHub dengan README.`,

  "rust-tipe-fungsi-alur-01": `## Tipe Skalar, Majemuk & Overflow (Level 1)
- **Skalar:** \`i8..i128\`, \`u8..u128\`, \`usize\` (indeks/panjang), \`f32\`/\`f64\`, \`bool\`, \`char\` (4 byte Unicode).
- **Menangani overflow integer secara aman:**
  - \`wrapping_add\` — membungkus balik jika melewati batas
  - \`checked_add\` — mengembalikan \`Option<T>\` (\`None\` jika overflow)
  - \`saturating_add\` — mentok di nilai maksimum/minimum
- **Majemuk:** **tuple** \`(i32, &str)\`, **array** \`[i32; 5]\` (ukuran tetap di Stack) vs **\`Vec<T>\`** (ukuran dinamis di Heap).

## Fungsi, Expression vs Statement & Alur Kontrol
\`\`\`rust
/// Menjumlahkan dua integer (doc comment muncul di cargo doc).
fn tambah(a: i32, b: i32) -> i32 {
    a + b   // TANPA ';' = expression yang otomatis jadi nilai return!
}

fn main() {
    let mut i = 0;
    let hasil = loop {
        i += 1;
        if i == 3 { break i * 10; } // loop bisa mengembalikan nilai!
    };
    'luar: for x in 1..=2 {         // label loop untuk break keluar bersarang
        for y in 1..=2 {
            if x * y == 2 { break 'luar; }
        }
    }
    println!("hasil={hasil}, tambah={}", tambah(4, 6));
}
\`\`\`

### Input Pengguna (\`std::io::stdin\`) & Dasar \`match\`/\`if let\`
- Gunakan \`let mut buf = String::new(); std::io::stdin().read_line(&mut buf)?;\` lalu \`.trim().parse::<u32>()\`.
- **Jebakan pemula:** menambah \`;\` di baris terakhir fungsi return mengubahnya jadi statement bernilai \`()\`. \`1..3\` berhenti di \`2\`; pakai \`1..=3\` jika ikut \`3\`.

## Latihan & Mini-Project (Level 1)
- **Latihan:** Konversi suhu, Fibonacci, FizzBuzz, cek prima, kalkulator sederhana, Rustlings (\`variables\`, \`functions\`, \`if\`, \`primitive_types\`).
- **Project 1A — Tebak Angka:** crate \`rand\` (1–100), petunjuk lebih besar/kecil, hitung percobaan, tangani input non-angka tanpa crash.
- **Project 1B — Todo CLI (in-memory):** menu tambah/lihat/selesai/hapus di \`Vec<(String, bool)>\`.
- **Lulus jika:** nol \`unwrap()\` pada input user & nol warning \`clippy\`.`,

  "rust-ownership-01": `## Analogi Cepat: Buku Perpustakaan (Level 2)
Bayangkan sebuah buku fisik (**data di Heap**, misalnya \`String\` atau \`Vec<T>\`):
1. **Setiap nilai punya tepat 1 pemilik (*owner*).**
2. Saat pemilik keluar dari \`scope { ... }\`, nilai otomatis di-**drop** (memori langsung bersih!).
3. Ownership bisa dipindahkan (**move**) — pemilik lama otomatis dianggap tidak valid oleh compiler.

Inilah rahasia Rust bebas *memory leak*, *use-after-free*, dan *double-free* **tanpa Garbage Collector** dan tanpa biaya runtime tambahan.

## \`String\` vs \`&str\`, Move vs Copy vs Clone
- **\`String\`:** teks yang bisa tumbuh, dimiliki penuh di Heap.
- **\`&str\`:** *string slice* (pinjaman/jendela baca ke teks yang sudah ada, super ringan!).
- **\`Copy\`:** tipe kecil di Stack (\`i32\`, \`f64\`, \`bool\`, \`char\`) otomatis disalin saat di-assign.

\`\`\`rust
fn cetak_pinjam(teks: &str) {
    println!("Panjang '{}': {} byte", teks, teks.len());
}

fn main() {
    // 1. Copy (Stack): keduanya tetap valid
    let a = 5;
    let b = a;
    println!("a={a}, b={b}");

    // 2. Move (Heap): kepemilikan pindah ke s2, s1 menjadi invalid!
    let s1 = String::from("ArchForge");
    let s2 = s1;
    // println!("{s1}");  // error[E0382]: borrow of moved value: s1

    // 3. Borrow (&str): meminjam tanpa memindahkan ownership
    cetak_pinjam(&s2);
    println!("s2 masih valid: {s2}");

    // 4. Clone: salin penuh data di Heap (gunakan secara sadar)
    let s3 = s2.clone();
    println!("{s2} & {s3}");
}
\`\`\`

## 3 Cara Memperbaiki \`error[E0382]\` (Move Error)
1. **Pinjam (\`&s1\`)** — pilihan utama jika fungsi hanya perlu membaca data.
2. **Kembalikan ownership** dari fungsi (\`fn proses(s: String) -> String\`).
3. **Salin eksplisit (\`.clone()\`)** — hanya bila memang benar-benar butuh dua salinan independen.

## Latihan Wajib (Level 2)
Tulis **10 potongan kode yang sengaja gagal** (*use after move*, dua \`&mut\`, return reference lokal), prediksi error sebelum compile, dan kerjakan Rustlings (\`move_semantics\`, \`strings\`, \`vecs\`).`,

  "rust-borrowing-lifetimes-01": `## Reference, Borrowing & Aturan Google Docs (Level 2 & 4)
- **Banyak pembaca (\`&T\`) sekaligus:** BOLEH!
- **Satu penulis (\`&mut T\`) eksklusif:** BOLEH, tapi **tidak boleh bercampur** dengan pembaca/penulis lain.
- **Non-Lexical Lifetimes (NLL):** borrow berakhir di **titik pemakaian terakhirnya**, bukan selalu di akhir kurung kurawal \`}\`.
- **Dangling reference dicegah compile-time:** compiler menolak fungsi yang mencoba mengembalikan \`&String\` milik variabel lokal yang sudah di-drop.

## Slice: \`&str\`, \`&[T]\`, \`&mut [T]\`
Slice meminjam sebagian data berurutan **tanpa menyalin**:
\`\`\`rust
fn kata_pertama(s: &str) -> &str {
    s.split_whitespace().next().unwrap_or("")
}

fn jumlah_slice(nums: &[i32]) -> i32 {
    nums.iter().sum()
}
\`\`\`

## Lifetimes (\`'a\`), Elision Rules & \`'static\`
\`\`\`rust
fn terpanjang<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

struct Parser<'a> { input: &'a str } // struct meminjam teks tanpa alokasi!
\`\`\`
- **3 Elision Rules:** Rust sering menebak lifetime otomatis bila 1 input ref → 1 output ref, atau method dengan \`&self\`.
- **\`'static\`:** data hidup selama seluruh umur program (contoh: string literal \`"halo"\`).

## Project 2 (Level 2): Text Toolkit
CLI pembaca file dengan perintah \`count\` (kata/baris/karakter), \`longest\`, \`reverse\`, dan \`freq\` (10 kata terbanyak). Semua fungsi **wajib menerima \`&str\` atau \`&[String]\`** tanpa \`clone()\` berlebihan.`,

  "rust-struct-enum-match-01": `## \`struct\`, \`impl\`, Method vs Associated Function (Level 3)
\`struct\` mengelompokkan data terkait; blok \`impl\` menambahkan perilaku. Rust memiliki tiga bentuk struct: **named struct** (paling umum), **tuple struct** (\`struct Meters(f64);\`), dan **unit struct** (\`struct Marker;\`).

\`\`\`rust
#[derive(Debug, Clone)]
struct Persegi {
    lebar: u32,
    tinggi: u32,
}

impl Persegi {
    // Associated function (dipanggil via Persegi::baru(...))
    fn baru(lebar: u32, tinggi: u32) -> Self {
        Self { lebar, tinggi }
    }
    // Method (menerima &self agar tidak memindahkan ownership!)
    fn luas(&self) -> u32 {
        self.lebar * self.tinggi
    }
    fn perbesar(&mut self, faktor: u32) {
        self.lebar *= faktor;
        self.tinggi *= faktor;
    }
}
\`\`\`

## \`enum\`, Pattern Matching Lengkap, \`if let\`, \`let else\`, \`while let\`
Berbeda dari enum angka biasa, **enum Rust bisa membawa data berbeda di tiap varian** (*algebraic data type*). Compiler memaksa \`match\` bersifat **exhaustive** (semua kasus wajib ditangani — mustahil lupa!).

\`\`\`rust
enum Command {
    Tambah(String),
    Selesai(usize),
    Keluar,
}

fn proses(cmd: Command) {
    match cmd {
        Command::Tambah(teks) => println!("+ {teks}"),
        Command::Selesai(idx) => println!("✓ #{idx}"),
        Command::Keluar => println!("Sampai jumpa"),
    }
}

// let-else sangat rapi untuk validasi awal (early return)
fn wajib_angka(teks: &str) -> i32 {
    let Ok(n) = teks.trim().parse::<i32>() else { return 0; };
    n
}
\`\`\`

Gunakan **\`if let\`** saat hanya peduli 1 varian, dan **\`while let Some(x) = stack.pop()\`** untuk menguras iterator/stack dengan bersih.

## Project 3A (Level 3): Mini grep (\`rgrep\`)
Cari pola di satu/banyak file dengan **\`clap\`** (\`-i\` abaikan kapital, \`-n\` nomor baris, \`-r\` rekursif), output berwarna, error file hilang ditangani rapi, **minimal 10 unit test**.`,

  "rust-option-result-01": `## \`Option<T>\` & \`Result<T, E>\` Mendalam (Level 3)
Rust mengganti \`null\` dan exception tersembunyi dengan **dua enum eksplisit** yang dipaksa dicek oleh compiler:
- **\`Option<T>\`:** bernilai \`Some(v)\` atau \`None\` (nilai boleh tidak ada).
- **\`Result<T, E>\`:** bernilai \`Ok(v)\` atau \`Err(e)\` (operasi bisa gagal).

| Combinator | Kegunaan |
| :--- | :--- |
| **\`.map(f)\`** | Mengubah nilai di dalam \`Some\` / \`Ok\` tanpa unwrap |
| **\`.and_then(f)\`** | Merangkai operasi yang juga mengembalikan \`Option\` / \`Result\` |
| **\`.unwrap_or(def)\`** | Mengambil nilai atau fallback aman jika \`None\` / \`Err\` |
| **Operator \`?\`** | Langsung kembalikan \`Err\` / \`None\` ke pemanggil secara ringkas |

\`\`\`rust
fn rata_positif(nums: &[i32]) -> Option<f64> {
    let valid: Vec<i32> = nums.iter().copied().filter(|&x| x > 0).collect();
    if valid.is_empty() {
        return None;
    }
    let total: i32 = valid.iter().sum();
    Some(total as f64 / valid.len() as f64)
}

fn parse_dan_kali_dua(s: &str) -> Result<i32, std::num::ParseIntError> {
    let n: i32 = s.trim().parse()?; // propagasi error otomatis!
    Ok(n * 2)
}
\`\`\`

## File I/O (\`std::fs\`, \`BufReader\`, \`BufWriter\`, \`PathBuf\`) & \`serde_json\`
Selalu bungkus file besar dengan **\`BufReader\` / \`BufWriter\`** agar tidak memicu syscall untuk setiap byte:

\`\`\`rust
use std::fs::File;
use std::io::{BufReader, BufWriter};
use std::path::Path;

fn simpan_json<T: serde::Serialize>(path: &Path, data: &T) -> std::io::Result<()> {
    let file = File::create(path)?;
    let writer = BufWriter::new(file);
    serde_json::to_writer_pretty(writer, data)?;
    Ok(())
}

fn baca_json<T: serde::de::DeserializeOwned>(path: &Path) -> std::io::Result<T> {
    let file = File::open(path)?;
    let reader = BufReader::new(file);
    Ok(serde_json::from_reader(reader)?)
}
\`\`\`

## Project 3B (Level 3): Inventory / Todo Persisten
Aplikasi CLI manajemen stok (contoh: inventaris toko retail): tambah, ubah, hapus, cari, laporan stok menipis, simpan ke \`data.json\` dengan **\`serde_json\`**. Pisahkan modul **\`model.rs\`, \`storage.rs\`, \`cli.rs\`, \`error.rs\`** tanpa \`unwrap()\` di kode produksi.`,
};
