export const RUST_ADVANCED_GUIDES: Record<string, string> = {
  "rust-trait-generics-01": `## Generics, Monomorphization & Static vs Dynamic Dispatch (Level 4)
**Generics** membuat satu fungsi atau struct bekerja untuk banyak tipe **tanpa kehilangan performa**: saat compile time, Rust melakukan **monomorphization** (menghasilkan kode mesin khusus untuk tiap tipe konkret yang dipakai — *zero-cost abstraction*!).

\`\`\`rust
trait Shape {
    fn area(&self) -> f64;
    fn perimeter(&self) -> f64;
    fn draw(&self) {
        println!("Menggambar shape (luas={:.1}, keliling={:.1})", self.area(), self.perimeter());
    }
}

struct Circle { r: f64 }
impl Shape for Circle {
    fn area(&self) -> f64 { std::f64::consts::PI * self.r * self.r }
    fn perimeter(&self) -> f64 { 2.0 * std::f64::consts::PI * self.r }
}

// 1. Static dispatch (generic bound / where clause) — tercepat, ukuran binary sedikit lebih besar
fn cetak_static<T: Shape>(s: &T) { s.draw(); }

// 2. Sintaks ringkas impl Trait (cocok untuk argumen & return tipe tunggal)
fn cetak_impl(s: &impl Shape) { s.draw(); }

// 3. Dynamic dispatch (dyn Trait) — wajib saat 1 Vec menampung Circle + Rect sekaligus
fn cetak_dinamis(shapes: &[Box<dyn Shape>]) {
    for s in shapes { s.draw(); }
}
\`\`\`

### Kapan Memilih \`T: Trait\` vs \`impl Trait\` vs \`dyn Trait\`?
| Bentuk | Dispatch | Cocok Untuk |
| :--- | :--- | :--- |
| **\`<T: Trait>\` / \`where\`** | Static | Performa maksimal, API generic jelas, beberapa parameter bertipe sama |
| **\`impl Trait\`** | Static | Tanda tangan fungsi singkat, mengembalikan closure/iterator |
| **\`Box<dyn Trait>\` / \`&dyn Trait\`** | Dynamic (vtable) | Koleksi campuran (heterogen) seperti plugin atau \`Vec<Box<dyn Shape>>\` |

### Trait Standar Wajib & Pola Lanjutan
- **Wajib kuasai:** \`Debug\`, \`Display\`, \`Clone\`, \`Copy\`, \`PartialEq/Eq\`, \`PartialOrd/Ord\`, \`Hash\`, \`Default\`, \`From/Into\`, \`TryFrom\`, \`AsRef\`, \`Deref\`, \`Drop\`.
- **Object safety:** trait bisa dijadikan \`dyn Trait\` hanya bila tidak punya generic method dan tidak mengembalikan \`Self\`.
- **Associated types** (\`type Item;\`), **operator overloading** (\`Add\`, \`Index\`), **newtype pattern** (\`struct Meters(f64);\`), marker trait (\`Send\`, \`Sync\`), dan **blanket implementation**.

## Project 4A & 4B (Level 4)
- **4A — Shape Library:** bandingkan \`Vec<Box<dyn Shape>>\` vs versi generic static dispatch dengan benchmark sederhana.
- **4B — JSON Parser dari Nol:** tokenizer & recursive-descent parser menghasilkan \`enum Value\`, memakai lifetime \`'a\` agar token meminjam input tanpa menyalin string, error memuat baris & kolom, **≥30 test** termasuk JSON rusak.`,

  "rust-closure-iterator-01": `## Closure (\`Fn\`, \`FnMut\`, \`FnOnce\`) & Iterator Chain Idiomatis (Level 5)
Closure di Rust menangkap variabel dari lingkungan sekitarnya sesuai kebutuhan minimal:
- **\`Fn\`** — meminjam immutable \`&T\` (bisa dipanggil berkali-kali secara paralel).
- **\`FnMut\`** — meminjam mutable \`&mut T\` (bisa mengubah state yang ditangkap).
- **\`FnOnce\`** — memindahkan (*move*) atau menghabiskan nilai (hanya bisa dipanggil **1 kali**).

\`\`\`rust
fn main() {
    let angka = vec![1, 2, 3, 4, 5, 6];

    // Iterator bersifat LAZY: tidak ada kerja sebelum consumer (.collect/.sum/.fold) dipanggil!
    let hasil: Vec<i32> = angka
        .iter()
        .filter(|&&x| x % 2 == 0)
        .map(|&x| x * 10)
        .collect();

    let total: i32 = angka.iter().fold(0, |acc, &x| acc + x);
    println!("hasil={hasil:?}, total={total}");
}
\`\`\`

- **Adapter penting:** \`map\`, \`filter\`, \`enumerate\`, \`zip\`, \`flat_map\`, \`take_while\`, \`windows\`, \`chunks\`.
- **Consumer penting:** \`collect\`, \`fold\`, \`sum\`, \`any\`, \`all\`, \`find\`.

## Smart Pointer & Struktur Data Rekursif
| Smart Pointer | Ownership | Thread-Safe? | Kegunaan Khas |
| :--- | :--- | :---: | :--- |
| **\`Box<T>\`** | Tunggal (Heap) | Ikut \`T\` | Tipe rekursif (*linked list*, *BST*, *AST*) |
| **\`Rc<T>\`** | Banyak pemilik | Tidak | Graph/tree di **1 thread** (+ \`Weak<T>\` anti-cycle) |
| **\`Arc<T>\`** | Banyak pemilik | **Ya** | Berbagi data *read-only* lintas thread |
| **\`RefCell<T>\` / \`Cell<T>\`** | Cek borrow runtime | Tidak | *Interior mutability* (pola \`Rc<RefCell<T>>\`) |
| **\`Cow<'a, str>\`** | Pinjam → clone saat diubah | Ikut \`T\` | Hemat alokasi pada teks yang jarang dimodifikasi |

- Utilitas memori andalan: \`Option::take\`, \`std::mem::swap\`, \`std::mem::replace\`, serta pattern guard dan binding \`@\`.
- **Latihan klasik:** ubah loop proyek lama menjadi iterator chain, bangun *linked list*, *BST*, dan **LRU cache**.

## Project 5B (Level 5): Interpreter Bahasa Mini
Variabel, aritmetika, \`if\`, \`while\`, fungsi: **lexer → parser → AST → evaluator** memakai \`Rc<RefCell<Env>>\` untuk scope. **Lulus jika** mampu menjalankan program rekursif seperti **Fibonacci** dan kamu bisa menjelaskan kapan memilih \`Rc\` vs \`Arc\` vs \`Box\`.`,

  "rust-koleksi-modul-01": `## Koleksi Lengkap & Struktur Modul / Workspace (Level 3 & 5)
| Koleksi | Kegunaan |
|---|---|
| \`Vec<T>\` / \`VecDeque<T>\` | Daftar dinamis / antrean dua ujung |
| \`HashMap<K, V>\` / \`HashSet<T>\` | Lookup \`O(1)\` (pakai \`.entry(k).or_insert(0)\`) |
| \`BTreeMap<K, V>\` | Terurut — ideal untuk rentang & **indeks TTL kedaluwarsa** |

- Pisahkan \`src/lib.rs\` (logika inti mudah dites) dan \`src/main.rs\` (entrypoint tipis).
- Gunakan **Cargo Workspace** untuk proyek multi-crate (mis. \`core\`, \`server\`, \`cli\`).
- Crate populer: \`serde\`, \`serde_json\`, \`clap\`, \`chrono\`.

## Project 5A (Level 5): Key-Value Store + Persistensi TTL
REPL interaktif mendukung \`SET\`, \`GET\`, \`DEL\`, \`EXPIRE\`, \`KEYS\`, snapshot disk, \`HashMap\` + \`BTreeMap\` untuk indeks TTL.

## Memilih Koleksi yang Tepat
\`Vec<T>\` adalah pilihan bawaan: rapat di memori, iterasi cepat, tambah di ujung amortisasi O(1). Beralihlah hanya bila pola akses menuntut: \`VecDeque\` untuk antrean dua ujung, \`HashMap\` untuk lookup berdasarkan kunci, \`BTreeMap\` bila urutan kunci penting (rentang, item terkecil/terbesar), \`HashSet\` untuk keanggotaan dan deduplikasi.

\`\`\`rust
use std::collections::HashMap;

let kata = ["apel", "jeruk", "apel", "mangga", "jeruk", "apel"];
let mut frekuensi: HashMap<&str, usize> = HashMap::new();
for k in kata {
    *frekuensi.entry(k).or_insert(0) += 1;
}
println!("{:?}", frekuensi); // apel: 3, jeruk: 2, mangga: 1
\`\`\`

API \`entry\` menghindari lookup ganda dan borrow checker yang rewel. Untuk iterasi, rantai iterator (\`filter\`, \`map\`, \`collect\`) biasanya secepat loop manual karena kompiler menginlinenya, dan jauh lebih mudah dibaca.

## Modul dan Workspace
Modul (\`mod\`) mengatur visibilitas: bawaan privat, \`pub\` membuka seperlunya, \`pub(crate)\` untuk internal crate. Pisahkan \`src/lib.rs\` berisi logika yang bisa dites dari \`src/main.rs\` yang tipis sebagai pintu masuk. Workspace menggabungkan beberapa crate dalam satu repo dengan lockfile dan target bersama — cocok saat aplikasi tumbuh menjadi, misalnya, crate inti, CLI, dan server yang berbagi tipe.

## Jebakan Umum
- Memakai \`HashMap\` untuk data kecil yang diiterasi berurutan; \`Vec\` pasangan sering lebih cepat dan deterministik.
- Mengindeks \`vec[i]\` tanpa cek; \`vec.get(i)\` mengembalikan Option yang aman.
- Semua \`pub\` sejak awal; permukaan API besar sulit diubah nanti.`,

  "rust-error-handling-01": `## Prinsip Rust: Tidak Ada Exception Tersembunyi
Di Rust, kegagalan yang mungkin terjadi di produksi selalu **terlihat di tipe return** (\`Result<T, E>\`). Jangan memakai \`.unwrap()\` pada input pengguna atau operasi file/jaringan karena 1 error akan menjatuhkan seluruh proses (*panic*)!

## 1. Custom Error Type + Operator \`?\`
Gunakan \`enum\` untuk memodelkan semua alasan kegagalan domain secara eksplisit, lalu terapkan \`From\` (atau derive \`thiserror\`) agar operator **\`?\`** otomatis mengonversi error di tiap lapisan:

\`\`\`rust
use std::num::ParseIntError;

#[derive(Debug)]
enum CalcError {
    FormatSalah,
    BagiNol,
    BukanAngka(ParseIntError),
}

// Konversi otomatis saat memakai '?' pada parse::<i64>()
impl From<ParseIntError> for CalcError {
    fn from(err: ParseIntError) -> Self {
        CalcError::BukanAngka(err)
    }
}

fn calc(line: &str) -> Result<i64, CalcError> {
    let parts: Vec<&str> = line.split_whitespace().collect();
    if parts.len() != 3 {
        return Err(CalcError::FormatSalah);
    }
    let a: i64 = parts[0].parse()?; // otomatis jadi CalcError::BukanAngka
    let b: i64 = parts[2].parse()?;
    match parts[1] {
        "+" => Ok(a + b),
        "-" => Ok(a - b),
        "*" => Ok(a * b),
        "/" if b == 0 => Err(CalcError::BagiNol),
        "/" => Ok(a / b),
        _ => Err(CalcError::FormatSalah),
    }
}
\`\`\`

## 2. Kapan Memilih \`thiserror\` vs \`anyhow\` vs \`Box<dyn Error>\`?
| Pilihan | Cocok Untuk | Kelebihan |
| :--- | :--- | :--- |
| **\`thiserror\`** | Library / domain logic / API Axum | Error bertipe kuat, pemanggil bisa \`match\` tiap varian |
| **\`anyhow\`** | Aplikasi CLI / binary entrypoint | Ringkas, mudah tambah konteks dengan \`.context("gagal baca config")?\` |
| **\`Box<dyn Error>\`** | Prototipe / skrip belajar cepat | Tanpa dependensi crate tambahan |

## 3. Error Handling di Backend Produksi (Axum)
Implementasikan trait \`IntoResponse\` pada \`AppError\` sehingga:
- Detail teknis (error SQL, path internal) **hanya dicatat ke log server (\`tracing::error!\`)**.
- Client hanya menerima status HTTP yang akurat (\`400\`, \`401\`, \`404\`, \`500\`) dan pesan JSON ramah pengguna.

## Kriteria Lulus (Level 3 & 8)
- Tidak ada \`.unwrap()\` atau \`.expect()\` pada jalur input pengguna / kode produksi.
- Semua varian error memiliki pesan \`Display\` yang jelas dan mudah ditindaklanjuti.`,

  "rust-testing-docs-01": `## Testing Lanjutan, Profiling & Performa (Level 10)
### 1. Testing Kelas Produksi
- **Unit & integration test** (\`#[cfg(test)]\`, folder \`tests/\`, **doctest** di \`///\`).
- **\`proptest\`** (*property-based testing* — menguji ribuan input acak otomatis).
- **\`cargo-fuzz\`** (mencari crash/panic pada parser JSON Level 4B!).
- **\`insta\`** (snapshot testing), **\`cargo-nextest\`**, **\`cargo-llvm-cov\`** (coverage).
- **Kualitas:** \`clippy::pedantic\`, \`cargo-deny\`, \`cargo-audit\`, \`cargo-semver-checks\`.

### 2. Profiling & Optimasi Terukur
- **\`criterion\`** (\`cargo bench\`), **\`flamegraph\`**, \`perf\`, \`cargo-llvm-lines\`.
- Optimasi binary: \`opt-level\`, \`lto\`, \`codegen-units\`, \`strip\`.
- Hindari alokasi: \`with_capacity\`, \`SmallVec\`, arena, *cache locality*, SIMD dasar, \`#[inline]\`, *struct-of-arrays*, \`bytes::Bytes\`.
- **Publikasi crate ke \`crates.io\`:** metadata lengkap, README, changelog, doctest, dan CI rilis.

## Piramida Tes di Rust
Tulis banyak unit test cepat untuk logika murni, secukupnya integration test di folder \`tests/\` yang menguji API publik seperti pengguna luar, dan sedikit tes ujung-ke-ujung. Doctest adalah permata khas Rust: contoh di komentar dokumentasi \`///\` ikut dijalankan \`cargo test\`, sehingga dokumentasi tidak bisa basi diam-diam.

\`\`\`rust
/// Menjumlahkan dua angka.
///
/// \`\`\`
/// assert_eq!(contoh::tambah(2, 3), 5);
/// \`\`\`
pub fn tambah(a: i32, b: i32) -> i32 { a + b }

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn tambah_positif() { assert_eq!(tambah(2, 3), 5); }
}
\`\`\`

Property-based testing dengan \`proptest\` membalik cara berpikir: bukan contoh satu-satu, melainkan sifat yang harus selalu benar, misalnya "mengurutkan dua kali sama dengan sekali" atau "encode lalu decode kembali ke asal". Mesinnya mencoba ratusan input acak dan menyusutkan contoh gagal menjadi kasus terkecil.

Untuk performa, ukur sebelum mengoptimasi: \`cargo bench\` dengan criterion untuk micro-benchmark yang stabil, dan profiler (flamegraph) untuk melihat fungsi mana yang benar-benar memakan waktu. Optimasi berdasarkan tebakan hampir selalu salah sasaran.

## Jebakan Umum
- Tes yang bergantung urutan eksekusi atau keadaan global bersama.
- Benchmark tanpa pemanasan dan tanpa mode release; angka debug tidak berarti.
- Dokumentasi tanpa contoh; contoh yang tidak diuji akan basi.`,

  "rust-thread-channel-01": `## Thread, Channel & Data Parallelism (Level 6)
\`\`\`rust
use std::thread;
use std::sync::mpsc;

let (tx, rx) = mpsc::channel(); // ada juga sync_channel & crossbeam-channel
thread::spawn(move || { tx.send("Halo worker!").unwrap(); });
println!("{}", rx.recv().unwrap());
\`\`\`
- **\`std::thread::scope\`:** meminjam data lokal ke thread tanpa butuh \`'static\` atau \`Arc\`.
- **\`rayon\` (\`par_iter\`):** paralelisasi loop data dalam 1 baris!
- **Latihan klasik:** hitung prima 1–10 juta (serial vs paralel) & *dining philosophers* bebas deadlock.

## Project 6A & 6B (Level 6)
- **6A — Thread Pool Sendiri:** \`ThreadPool::new(n)\` + \`execute(job)\` dengan graceful shutdown (\`Drop\`).
- **6B — Web Crawler Paralel:** \`reqwest\` (blocking) di atas ThreadPool, batas concurrency, laporan waktu, Ctrl+C shutdown.

## Kapan Thread, Kapan Channel, Kapan Arc<Mutex<T>>
Tiga alat konkurensi Rust menjawab kebutuhan berbeda. **Thread** memberi paralelisme nyata untuk kerja CPU. **Channel** (\`mpsc\`) memindahkan kepemilikan data antar-thread: pengirim melepas nilai, penerima memilikinya — tidak ada data yang diakses bersama, jadi tidak ada race. **Arc<Mutex<T>>** untuk keadaan bersama yang memang harus diubah banyak thread, misalnya penghitung statistik.

Aturan praktisnya: utamakan channel untuk aliran pekerjaan (pola produsen-konsumen), pakai \`Arc<Mutex<T>>\` hanya untuk keadaan bersama kecil, dan jangan pernah menahan kunci mutex sambil menunggu I/O — itu resep deadlock dan thread lain membeku.

\`\`\`rust
use std::sync::{Arc, Mutex};
use std::thread;

let total = Arc::new(Mutex::new(0));
let mut handles = vec![];
for _ in 0..4 {
    let total = Arc::clone(&total);
    handles.push(thread::spawn(move || {
        let mut t = total.lock().unwrap();
        *t += 1;
    }));
}
for h in handles { h.join().unwrap(); }
println!("{}", *total.lock().unwrap()); // 4
\`\`\`

Trait \`Send\` dan \`Sync\` adalah penjaga compile-time-nya: tipe yang tidak aman dikirim antar-thread (misalnya \`Rc\`) ditolak kompiler, bukan meledak di produksi.

## Jebakan Umum
- Membuat thread per tugas kecil; biaya spawn lebih besar dari kerjanya. Pakai pool atau rayon.
- Mengkloning \`Arc\` berlebihan di loop panas; kloning hanya saat benar-benar pindah thread.
- Lupa \`join\`, lalu program utama selesai sebelum worker bekerja.`,

  "rust-arc-mutex-send-sync-01": `## Kenapa Compiler Rust Menolak \`Rc<T>\` di Banyak Thread?
Di bahasa lain, dua thread yang mengubah variabel yang sama tanpa kunci menyebabkan **data race** (bug acak yang nyaris mustahil dilacak). Rust mencegahnya **saat compile time** lewat dua *marker trait*:
- **\`Send\`:** aman **dipindahkan** kepemilikannya ke thread lain.
- **\`Sync\`:** aman **dipinjam (\`&T\`)** oleh banyak thread bersamaan.

\`Rc<T>\` menghitung referensi secara *non-atomik* sehingga **bukan \`Send\` maupun \`Sync\`** → compiler langsung menolak jika kamu mencoba memindahkannya ke \`thread::spawn\`. Solusinya adalah **\`Arc<T>\`** (*Atomic Reference Counted*)!

## Pola Klasik: \`Arc<Mutex<T>>\`
\`\`\`rust
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let counter = Arc::new(Mutex::new(0usize));
    let mut handles = Vec::new();

    for _ in 0..8 {
        let c = Arc::clone(&counter); // hanya menaikkan counter atomik (murah!)
        handles.push(thread::spawn(move || {
            for _ in 0..1_000 {
                let mut guard = c.lock().unwrap();
                *guard += 1;
                // lock otomatis dilepas saat 'guard' keluar scope!
            }
        }));
    }

    for h in handles {
        h.join().unwrap();
    }
    println!("Total: {}", *counter.lock().unwrap()); // selalu tepat 8000!
}
\`\`\`

## \`Mutex<T>\` vs \`RwLock<T>\` vs Atomic
| Primitif | Kapan Dipakai | Catatan Penting |
| :--- | :--- | :--- |
| **\`Mutex<T>\`** | Read & write seimbang, *critical section* singkat | Paling sederhana & cepat untuk beban campuran |
| **\`RwLock<T>\`** | **Mayoritas baca**, tulis jarang (mis. cache config) | Banyak reader paralel, 1 writer eksklusif |
| **\`AtomicUsize\`** | Counter/flag sederhana tanpa struct besar | *Lock-free*, jauh lebih ringan daripada Mutex |

## Memory Ordering pada Atomic (Intuisi Cepat)
- **\`Ordering::Relaxed\`:** menjamin operasi atomik saja (mis. counter metrik statistik), **tidak** menjamin urutan terhadap variabel lain.
- **\`Ordering::Acquire / Release\`:** standar untuk mengirim sinyal data — semua tulis *sebelum* \`Release\` pasti terlihat *setelah* \`Acquire\`.
- **\`Ordering::SeqCst\`:** urutan global paling ketat antar semua thread (paling aman dipikirkan, sedikit lebih mahal).

## Cara Menghindari Deadlock & Poisoning
- Jika harus mengunci 2 mutex (A dan B), **selalu kunci dalam urutan yang sama** di seluruh kode.
- Lepas \`MutexGuard\` secepat mungkin (gunakan blok \`{ ... }\` atau \`drop(guard)\`).
- **Kriteria lulus Level 6:** stress test 1.000 job bebas deadlock & bisa menjelaskan perbedaan \`Relaxed\` vs \`SeqCst\` dengan contoh.`,

  "rust-async-tokio-01": `## Async/Await, Tokio & Networking (Level 7)
- **Model async:** \`Future\` adalah *state machine* ringan — **bukan thread OS**!
- **Tokio:** \`#[tokio::main]\`, \`tokio::spawn\`, \`JoinHandle\`, \`join!\`, **\`select!\`**.
- **Async I/O:** \`TcpListener\`, \`TcpStream\`, \`AsyncReadExt\`/\`AsyncWriteExt\`, \`tokio-util\` framing.
- **Channel async:** \`mpsc\`, **\`broadcast\`** (fan-out room chat), \`watch\`, \`oneshot\`.
- **Sinkronisasi & shutdown:** \`tokio::sync::Mutex\`, \`Semaphore\`, timeout, **\`CancellationToken\`**.
- **Jebakan async:** jangan blocking di async, **jangan tahan \`MutexGuard\` melewati \`.await\`**, pahami \`Pin\`/\`Unpin\` & \`Send\` bound.
- **Observability:** **\`tracing\`** + \`tracing-subscriber\`.

## Project 7 (Level 7): Chat Server TCP Multi-Room
Perintah \`/nick\`, \`/join room\`, \`/msg user\`, \`/quit\`, broadcast per room, heartbeat & timeout idle, logging \`tracing\`, client CLI terpisah, uji **500 klien simulasi** tanpa task bocor.

## Future Itu Malas: Tidak Ada yang Jalan Tanpa Di-await
Memanggil fungsi \`async\` hanya membuat \`Future\`, belum menjalankan apa pun. Future berjalan saat di-\`await\` atau di-\`spawn\` ke runtime Tokio, yang menjadwalkan banyak future ringan di atas sedikit thread OS. Inilah sebabnya server async sanggup menangani puluhan ribu koneksi: menunggu jaringan tidak memblokir thread.

\`\`\`rust
#[tokio::main]
async fn main() {
    let a = tokio::spawn(async { 1 + 1 });
    let b = tokio::spawn(async { 2 + 2 });
    let (ra, rb) = tokio::join!(a, b);
    println!("{} {}", ra.unwrap(), rb.unwrap()); // 2 4
}
\`\`\`

\`tokio::join!\` menunggu beberapa future bersamaan di tugas yang sama; \`tokio::spawn\` memberi tugas mandiri yang bisa berjalan paralel. \`select!\` menunggu yang pertama selesai — pola untuk timeout dan pembatalan: balapkan pekerjaan melawan \`tokio::time::sleep\`, yang kalah dibatalkan.

Aturan emasnya: jangan memblokir di dalam async. Tidur dengan \`std::thread::sleep\`, membaca file sinkron besar, atau komputasi CPU lama akan membekukan thread runtime dan semua tugas di atasnya. Gunakan \`tokio::time::sleep\`, API async, atau \`spawn_blocking\` untuk kerja berat.

## Jebakan Umum
- Lupa \`.await\` sehingga future dibuat lalu dibuang tanpa berjalan; kompiler memberi peringatan, jangan abaikan.
- Mengira async otomatis paralel; tanpa spawn, await berurutan tetap berurutan.
- Menahan \`MutexGuard\` std melintasi \`.await\`; pakai \`tokio::sync::Mutex\` bila memang harus.`,

  "rust-axum-serde-sqlx-01": `## Backend Produksi: Axum + SQLx + Postgres (Level 8)
- **Axum + Tower:** router, extractor (\`Path\`, \`Query\`, \`Json\`, \`State\`), middleware, rate limiter *token bucket*, pagination, *idempotency key*.
- **SQLx:** query terverifikasi compile-time, migrasi, pool, transaksi atomik, indeks, hindari N+1.
- **Keamanan:** password **\`argon2\`**, **JWT**, middleware auth, **RBAC** (\`admin\`/\`kasir\`), validasi (\`validator\`).
- **Dokumentasi & Operasi:** **\`utoipa\`** (OpenAPI), \`dotenvy\`/\`config\`, \`tracing\` terstruktur, integration test.
- **Deploy:** **\`Dockerfile\` multi-stage + \`cargo-chef\`** (image produksi <100 MB), health check, CI GitHub Actions (\`fmt\`, \`clippy\`, \`test\`).

## Project 8 (Level 8): REST API Sistem Toko (Versi Mari Ban)
Entitas produk, stok, transaksi penjualan atomik, pelanggan, user RBAC, login JWT, pencarian berindeks + pagination, OpenAPI, Docker Compose, dan integration test otomatis.

## Anatomi Satu Permintaan
Di Axum, router mencocokkan jalur dan metode ke handler. Extractor mengambil bagian permintaan secara deklaratif: \`Path\` untuk segmen URL, \`Query\` untuk parameter, \`Json\` untuk badan yang dideserialisasi serde, dan \`State\` untuk keadaan bersama seperti pool database. Bila extractor gagal — JSON rusak, tipe salah — Axum menolak sebelum handler berjalan.

\`\`\`rust
use axum::{routing::get, Json, Router};
use serde::Serialize;

#[derive(Serialize)]
struct Status { ok: bool }

async fn status() -> Json<Status> { Json(Status { ok: true }) }

#[tokio::main]
async fn main() {
    let app = Router::new().route("/status", get(status));
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
\`\`\`

serde menjembatani tipe Rust dan JSON: \`#[derive(Serialize, Deserialize)]\` plus atribut seperti \`#[serde(rename_all = "camelCase")]\`. Validasi tetap tanggung jawabmu; deserialisasi sukses hanya berarti bentuknya benar, bukan isinya masuk akal.

SQLx memeriksa query terhadap skema database saat kompilasi dengan makro \`query!\`, sehingga salah nama kolom ketahuan sebelum deploy. Pool koneksi dibagikan lewat \`State\`, transaksi membungkus beberapa perubahan agar atomik, dan migrasi berversi menjaga skema semua lingkungan tetap sama. Waspadai N+1: satu query daftar diikuti query per baris; gabungkan dengan JOIN atau \`WHERE id = ANY($1)\`.

## Jebakan Umum
- Menyimpan kata sandi apa adanya atau hash cepat; pakai argon2.
- Mengembalikan pesan error database mentah ke klien; petakan ke respons yang aman.
- Tanpa batas ukuran badan dan timeout; satu klien lambat bisa mengikat sumber daya.`,

  "rust-wasm-ffi-unsafe-01": `## Unsafe, FFI, Macro, WASM & Systems (Level 9–10)
### 1. Unsafe & FFI (Level 9)
- **5 kemampuan \`unsafe\`:** deref raw pointer (\`*const T\`/\`*mut T\`), panggil fn unsafe, akses \`static mut\`, impl unsafe trait, akses field union.
- **Primitif rendah:** \`NonNull\`, \`MaybeUninit\`, \`ManuallyDrop\`, \`PhantomData\`, \`repr(C)\`, \`repr(transparent)\`.
- **Deteksi UB:** **Miri** & AddressSanitizer. Selalu tulis komentar **\`// SAFETY:\`**.
- **FFI:** \`extern "C"\`, \`#[no_mangle]\`, \`cbindgen\`, \`bindgen\`, \`CString\`/\`CStr\`, integrasi Flutter (**\`flutter_rust_bridge\`** / \`dart:ffi\`).
- **Macro:** deklaratif (\`macro_rules!\`, hygiene) & prosedural (**\`syn\`, \`quote\`, \`proc-macro2\`, \`trybuild\`**).
- **WASM:** \`wasm-bindgen\`, \`wasm-pack\`, target \`wasm32\`.

### 2. Systems & Storage Engine (Level 10)
- Low-level I/O, **\`mmap\` (\`memmap2\`)**, konsep \`epoll\`/\`io_uring\`, signal, **\`no_std\`** & embedded dasar.
- Struktur data database: **B-tree**, **skip list**, **LSM-tree**, **bloom filter**, **WAL (write-ahead log)**.

## Project 9A, 9B, 10 & 3 Capstone
- **9A — Library Rust untuk Flutter:** komputasi berat via FFI + benchmark vs Dart murni.
- **9B — \`#[derive(Builder)]\`: proc-macro** dengan error compile-time jelas & test \`trybuild\`.
- **10 — Database Engine Mini (LSM-Tree):** WAL + memtable + flush SSTable + compaction + bloom filter + recovery crash + server TCP + benchmark \`criterion\` + \`proptest\` + fuzzing.
- **3 Capstone (4 minggu):** (A) Platform Analisis Saham, (B) Sistem Toko Offline-First, (C) Pipeline Media.`,
};
