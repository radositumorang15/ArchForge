export const RUST_ADVANCED_GUIDES: Record<string, string> = {
  "rust-trait-generics-01": `## Generics, Monomorphization & Trait Standar (Level 4)
\`\`\`rust
trait Shape {
    fn area(&self) -> f64;
    fn perimeter(&self) -> f64;
    fn draw(&self) { println!("Menggambar shape (luas={:.1})", self.area()); } // default method
}

fn cetak_static<T: Shape>(s: &T) { s.draw(); }       // static dispatch (monomorphization, super cepat)
fn cetak_impl(s: &impl Shape) { s.draw(); }          // sintaks ringkas impl Trait
fn cetak_dinamis(shapes: &[Box<dyn Shape>]) {        // dynamic dispatch (koleksi heterogen)
    for s in shapes { s.draw(); }
}
\`\`\`

### Konsep Trait Wajib Level 4
- **Trait standar:** \`Debug\`, \`Display\`, \`Clone\`, \`Copy\`, \`PartialEq/Eq\`, \`PartialOrd/Ord\`, \`Hash\`, \`Default\`, \`From/Into\`, \`TryFrom\`, \`AsRef\`, \`Deref\`, \`Drop\`.
- **\`dyn Trait\` & Object Safety:** tidak boleh punya generic method atau mengembalikan \`Self\`.
- **Associated types** (mis. \`type Item;\` di \`Iterator\`), **operator overloading** (\`Add\`, \`Index\`).
- **Newtype pattern** (\`struct Meters(f64);\`), **marker trait** (\`Send\`, \`Sync\`), dan **blanket implementation** (\`impl<T: Display> ToString for T\`).

## Project 4A & 4B (Level 4)
- **4A — Shape Library:** bandingkan \`Vec<Box<dyn Shape>>\` vs versi generic static dispatch.
- **4B — JSON Parser dari Nol:** tokenizer & recursive-descent parser menghasilkan \`enum Value\`, memakai lifetime \`'a\` agar meminjam input tanpa menyalin string, error memuat baris & kolom, **≥30 test** termasuk JSON rusak.`,

  "rust-closure-iterator-01": `## Closure (\`Fn\`, \`FnMut\`, \`FnOnce\`) & Iterator Lanjutan (Level 5)
- **\`Fn\`** — meminjam immutable (bisa dipanggil berkali-kali)
- **\`FnMut\`** — meminjam mutable (mengubah state yang ditangkap)
- **\`FnOnce\`** — memindahkan/menghabiskan nilai (hanya dipanggil sekali)

\`\`\`rust
let angka = vec![1, 2, 3, 4, 5, 6];
let hasil: Vec<i32> = angka.iter().filter(|&&x| x % 2 == 0).map(|&x| x * 10).collect();
// Adapter penting: enumerate, zip, flat_map, take_while, windows, chunks
// Consumer penting: collect, fold, sum, any, all, find
\`\`\`

## Smart Pointer & Struktur Data Rekursif
- **\`Box<T>\`:** alokasi Heap tunggal (wajib untuk *linked list*, *binary search tree*, atau **LRU cache**).
- **\`Rc<T>\`:** banyak pemilik di **1 thread** (gunakan **\`Weak<T>\`** untuk mencegah *reference cycle*).
- **\`RefCell<T>\` / \`Cell<T>\`:** *interior mutability* (cek borrow saat runtime). Pola klasik: **\`Rc<RefCell<T>>\`**.
- **\`Cow<'a, str>\`:** pinjam bila tidak diubah, baru *clone* kalau perlu modifikasi.
- **Util memori:** \`Option::take\`, \`std::mem::swap\`, \`std::mem::replace\`, serta pattern guard & binding \`@\`.

## Project 5B (Level 5): Interpreter Bahasa Mini
Variabel, aritmetika, \`if\`, \`while\`, fungsi: **lexer → parser → AST → evaluator** memakai \`Rc<RefCell<Env>>\`. Lulus jika bisa menjalankan **Fibonacci rekursif**!`,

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
REPL interaktif mendukung \`SET\`, \`GET\`, \`DEL\`, \`EXPIRE\`, \`KEYS\`, snapshot disk, \`HashMap\` + \`BTreeMap\` untuk indeks TTL.`,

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
- **Publikasi crate ke \`crates.io\`:** metadata lengkap, README, changelog, doctest, dan CI rilis.`,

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
- **6B — Web Crawler Paralel:** \`reqwest\` (blocking) di atas ThreadPool, batas concurrency, laporan waktu, Ctrl+C shutdown.`,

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
Perintah \`/nick\`, \`/join room\`, \`/msg user\`, \`/quit\`, broadcast per room, heartbeat & timeout idle, logging \`tracing\`, client CLI terpisah, uji **500 klien simulasi** tanpa task bocor.`,

  "rust-axum-serde-sqlx-01": `## Backend Produksi: Axum + SQLx + Postgres (Level 8)
- **Axum + Tower:** router, extractor (\`Path\`, \`Query\`, \`Json\`, \`State\`), middleware, rate limiter *token bucket*, pagination, *idempotency key*.
- **SQLx:** query terverifikasi compile-time, migrasi, pool, transaksi atomik, indeks, hindari N+1.
- **Keamanan:** password **\`argon2\`**, **JWT**, middleware auth, **RBAC** (\`admin\`/\`kasir\`), validasi (\`validator\`).
- **Dokumentasi & Operasi:** **\`utoipa\`** (OpenAPI), \`dotenvy\`/\`config\`, \`tracing\` terstruktur, integration test.
- **Deploy:** **\`Dockerfile\` multi-stage + \`cargo-chef\`** (image produksi <100 MB), health check, CI GitHub Actions (\`fmt\`, \`clippy\`, \`test\`).

## Project 8 (Level 8): REST API Sistem Toko (Versi Mari Ban)
Entitas produk, stok, transaksi penjualan atomik, pelanggan, user RBAC, login JWT, pencarian berindeks + pagination, OpenAPI, Docker Compose, dan integration test otomatis.`,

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
