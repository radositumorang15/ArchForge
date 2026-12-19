export const RUST_CORE_GUIDES: Record<string, string> = {
  "rust-cargo-var-01": `## Kenapa Rust Terasa "Ketat" di Awal?
Di Python/JavaScript, bug tipe data atau memori sering baru meledak saat dipakai pengguna. **Rust membalik itu:** compiler \`rustc\` cerewet saat kamu coding supaya programmu **aman dan super cepat** saat rilis!

## Perkakas Wajib: \`cargo\`
- \`cargo new halo\` → membuat proyek Rust baru
- \`cargo check\` → cek error paling cepat (tanpa bikin file biner)
- \`cargo run\` → kompilasi dan jalankan
- \`cargo test\` → jalankan semua tes otomatis

## \`let\` vs \`let mut\` (Immutable secara Default!)
\`\`\`rust
fn main() {
    let skor = 10;          // immutable: tidak bisa diubah!
    // skor = 20;           // ❌ ditolak compiler

    let mut nyawa = 3;      // mutable: sengaja diizinkan berubah
    nyawa -= 1;
    println!("skor={skor}, nyawa={nyawa}");

    // Shadowing: boleh deklarasi ulang nama sama (bahkan ganti tipe)
    let teks = "42";
    let teks: i32 = teks.parse().unwrap();
    println!("angka={teks}");
}
\`\`\`

## Tips Pemula
> Jangan takut melihat pesan error Rust! Compiler \`rustc\` terkenal sangat ramah — selalu baca baris **\`help:\`** di bagian bawah error.`,

  "rust-tipe-fungsi-alur-01": `## Tipe Data & Fungsi di Rust
Rust bersifat **statis & ketat** — kamu menulis tipe parameter dan kembalian fungsi dengan jelas:
\`\`\`rust
fn tambah(a: i32, b: i32) -> i32 {
    a + b   // TANPA titik koma ';' = otomatis menjadi nilai return!
}

fn main() {
    let hasil = tambah(4, 6);
    let label = if hasil >= 10 { "besar" } else { "kecil" };
    println!("{hasil} adalah {label}");

    for i in 1..=3 {
        println!("putaran {i}");
    }
}
\`\`\`

## Jebakan Nomor 1 Pemula Rust
- Menambahkan titik koma \`;\` pada baris terakhir fungsi yang seharusnya mengembalikan nilai (\`a + b;\`) mengubahnya menjadi *statement* yang mengembalikan unit \`()\`, bukan \`i32\`!
- \`1..3\` berhenti di \`2\`; pakai \`1..=3\` jika ingin ikut angka \`3\`.`,

  "rust-ownership-01": `## Analogi Cepat: Buku Perpustakaan
Bayangkan sebuah buku fisik (**data di Heap**, misalnya \`String\`):
1. **Setiap nilai punya tepat 1 pemilik (*owner*).**
2. Jika buku diberikan ke teman (**move**), kamu tidak boleh membacanya lagi — kepemilikan sudah pindah!
3. Saat pemilik keluar dari \`scope { ... }\`, buku otomatis dikembalikan/dibersihkan (**drop**).

Itulah cara Rust mencegah *memory leak* dan *double-free* **tanpa Garbage Collector**.

## Move vs Copy
\`\`\`rust
fn main() {
    // Integer kecil di Stack -> COPY (keduanya tetap valid)
    let a = 5;
    let b = a;
    println!("a={a}, b={b}");

    // String di Heap -> MOVE (s1 menjadi tidak valid)
    let s1 = String::from("ArchForge");
    let s2 = s1;
    // println!("{s1}");  // ❌ error[E0382]: borrow of moved value
    println!("s2={s2}");
}
\`\`\`

## 3 Cara Jika Masih Butuh \`s1\`
1. **Borrow (\`&s1\`)** — paling cepat & idiomatik.
2. **Clone (\`s1.clone()\`)** — menyalin penuh data di Heap.
3. **Kembalikan ownership** dari fungsi.

> Coba klik tombol **Visualisator Memori** di atas untuk melihat animasi Stack vs Heap saat terjadi *Move*!`,

  "rust-borrowing-lifetimes-01": `## Analogi Cepat: Izin Google Docs (Borrowing)
Meminjam (**borrowing**) punya 1 aturan emas:
- **Banyak pembaca (\`&T\`) sekaligus:** BOLEH!
- **Satu penulis (\`&mut T\`) eksklusif:** BOLEH, **tapi saat ada penulis tidak boleh ada pembaca/penulis lain** bersamaan!

\`\`\`rust
fn tambah_seru(teks: &mut String) {
    teks.push('!');
}

fn panjang(teks: &String) -> usize {
    teks.len()
}

fn main() {
    let mut pesan = String::from("Halo Rust");
    let n = panjang(&pesan);       // pinjam baca (&)
    println!("{pesan} ({n} byte)");

    tambah_seru(&mut pesan);       // pinjam ubah (&mut)
    println!("{pesan}");
}
\`\`\`

## Apa Itu Lifetimes (\`'a\`)?
**Lifetime** hanyalah janji kepada compiler bahwa sebuah referensi **tidak akan hidup lebih lama** daripada data aslinya (mencegah *dangling pointer*).
\`\`\`rust
fn terpanjang<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}
\`\`\`
Artinya: *"referensi hasil tetap valid selama **keduanya** (\`x\` dan \`y\`) masih valid."*`,

  "rust-struct-enum-match-01": `## \`struct\`: Mengelompokkan Data Terkait
\`\`\`rust
struct User {
    nama: String,
    umur: u32,
}
\`\`\`

## \`enum\` + \`match\`: Kekuatan Super Rust!
Berbeda dari bahasa lain, **varian enum Rust bisa membawa data sendiri**, dan \`match\` **memaksa kita menangani SEMUA kemungkinan**:
\`\`\`rust
enum Status {
    Loading,
    Sukses(String),
    Error(i32),
}

fn cetak(s: Status) {
    match s {
        Status::Loading => println!("Sedang memuat..."),
        Status::Sukses(data) => println!("Hasil: {data}"),
        Status::Error(kode) => println!("Gagal kode: {kode}"),
    }
}
\`\`\`

> Jika nanti kamu menambah varian baru di \`enum Status\`, compiler langsung menandai **semua \`match\`** yang belum menanganinya!`,

  "rust-option-result-01": `## Tidak Ada \`null\` dan Tidak Ada \`try/catch\` di Rust!
Sebagai gantinya, Rust memakai dua enum yang jujur:
- **\`Option<T>\`:** bisa berisi \`Some(nilai)\` atau \`None\` (kosong).
- **\`Result<T, E>\`:** bisa berisi \`Ok(hasil)\` atau \`Err(error)\`.

\`\`\`rust
fn bagi(a: f64, b: f64) -> Result<f64, String> {
    if b == 0.0 {
        return Err(String::from("Tidak bisa dibagi nol"));
    }
    Ok(a / b)
}

fn main() {
    match bagi(10.0, 2.0) {
        Ok(hasil) => println!("Hasil = {hasil}"),
        Err(e) => println!("Error: {e}"),
    }
}
\`\`\`

## Operator \`?\` (Jalan Pintas Bersih)
Kalau fungsi mengembalikan \`Result\`, tulis \`?\` di belakang operasi yang bisa gagal: jika \`Ok\`, lanjut; jika \`Err\`, langsung kembalikan error ke pemanggil.
> **Tips pemula:** Hindari \`.unwrap()\` di kode produksi karena program akan langsung *panic* (crash) jika nilainya \`None\`/\`Err\`.`,
};
