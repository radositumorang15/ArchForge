export const RUST_ADVANCED_GUIDES: Record<string, string> = {
  "rust-trait-generics-01": `## Analogi Cepat: Colokan Listrik Universal (Trait)
**Trait** di Rust mirip *kontrak perilaku* (seperti \`interface\` di Kotlin/TypeScript). Selama suatu tipe mengimplementasikan kontrak \`Ringkas\`, fungsi mana pun yang menerima \`&impl Ringkas\` bisa memakainya — tanpa peduli tipe aslinya apa!

\`\`\`rust
trait Ringkas {
    fn ringkasan(&self) -> String;
}

struct Artikel { judul: String }

impl Ringkas for Artikel {
    fn ringkasan(&self) -> String {
        format!("Artikel: {}", self.judul)
    }
}

fn cetak_ringkasan<T: Ringkas>(item: &T) {
    println!("{}", item.ringkasan());
}
\`\`\`

## Kenapa Generics Rust Cepat? (*Monomorphization*)
Compiler Rust membuat versi khusus fungsi generik untuk setiap tipe nyata saat kompilasi — **nol biaya tambahan saat runtime (*zero-cost abstraction*)**!

## Trait Bawaan yang Wajib Dikenal
- \`Debug\` (\`#[derive(Debug)]\`) → cetak struct dengan \`{:?}\`
- \`Clone\` → duplikasi eksplisit data
- \`PartialEq\` / \`Eq\` → bandingkan dengan \`==\``,

  "rust-closure-iterator-01": `## Analogi Cepat: Pipa Produksi (Iterator)
**Iterator** di Rust bersifat **lazy (malas)**: rangkaian \`.filter()\` dan \`.map()\` **belum bekerja** sebelum kamu memanggil *consumer* seperti \`.collect()\`, \`.sum()\`, atau \`.for_each()\`.

\`\`\`rust
fn main() {
    let angka = vec![1, 2, 3, 4, 5, 6];
    let hasil: Vec<i32> = angka
        .iter()
        .filter(|&&x| x % 2 == 0)   // closure: fungsi mini tanpa nama
        .map(|&x| x * 10)
        .collect();
    println!("{:?}", hasil); // [20, 40, 60]
}
\`\`\`

## Kenapa Sering Lebih Baik dari Loop Manual?
- Lebih mudah dibaca sebagai alur transformasi data (*ambil → saring → ubah → kumpulkan*).
- Optimizer LLVM mengompilasinya **secepat loop manual** tanpa alokasi array sementara di tengah-tengah.`,

  "rust-koleksi-modul-01": `## 3 Koleksi Heap Paling Sering Dipakai
| Koleksi | Kegunaan | Catatan |
|---|---|---|
| \`Vec<T>\` | Daftar dinamis (array tumbuh) | Elemen berjajar di heap, akses \`O(1)\` |
| \`String\` | Teks UTF-8 yang bisa diubah | Pakai \`&str\` untuk parameter baca |
| \`HashMap<K, V>\` | Peta key → value | Gunakan \`.entry(k).or_insert(0)\` untuk hitung frekuensi |

\`\`\`rust
use std::collections::HashMap;

fn main() {
    let mut hitung = HashMap::new();
    for kata in ["apel", "jeruk", "apel"] {
        *hitung.entry(kata).or_insert(0) += 1;
    }
    println!("{:?}", hitung); // {"apel": 2, "jeruk": 1}
}
\`\`\`

## Merapikan Kode dengan Modul
- Secara default semua item di modul \`mod\` bersifat **private** — tambahkan \`pub\` agar bisa dipakai dari luar.
- Pisahkan file besar menjadi \`src/lib.rs\` (logika inti) dan \`src/main.rs\` (CLI/server tipis) supaya mudah dites!`,

  "rust-error-handling-01": `## Pola Error Handling Standar di Rust
Di dunia nyata, bedakan 2 kebutuhan:
1. **Membuat library / crate reusable:** gunakan **\`thiserror\`** untuk mendefinisikan enum error yang rapi dan terstruktur.
2. **Membuat aplikasi (CLI / web server):** gunakan **\`anyhow::Result<T>\`** dengan \`.context("...")\` agar pesan error mudah dibaca manusia.

\`\`\`rust
use std::fs;
use std::num::ParseIntError;

fn baca_angka(path: &str) -> Result<i32, Box<dyn std::error::Error>> {
    let teks = fs::read_to_string(path)?; // '?' langsung lempar Err jika gagal
    let n: i32 = teks.trim().parse()?;
    Ok(n)
}
\`\`\`

## Aturan Praktis
- Jangan pakai \`.unwrap()\` di handler server — 1 input buruk bisa mematikan thread/request.
- Gunakan \`expect("alasan jelas")\` hanya untuk kondisi yang benar-benar mustahil gagal.`,

  "rust-testing-docs-01": `## Tes Bawaan Tanpa Library Tambahan!
Rust sudah menyediakan \`cargo test\` langsung dari kotak:
\`\`\`rust
pub fn tambah(a: i32, b: i32) -> i32 {
    a + b
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tes_tambah() {
        assert_eq!(tambah(2, 3), 5);
    }
}
\`\`\`

## 3 Jenis Tes di Rust
1. **Unit test:** di dalam \`src/\` memakai \`#[cfg(test)]\`.
2. **Integration test:** di folder \`tests/\` (menguji API publik crate).
3. **Doc test:** contoh kode di komentar \`///\` otomatis dikompilasi & dijalankan saat \`cargo test\`!`,

  "rust-thread-channel-01": `## Analogi Cepat: Ban Berjalan Pabrik (Channel)
Motto konkurensi modern: *"Jangan berbagi memori untuk berkomunikasi; berkomunikasilah dengan mengirim pesan!"*
Di Rust, \`mpsc::channel()\` menyediakan pengirim (\`tx\`) dan penerima (\`rx\`):

\`\`\`rust
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        tx.send(String::from("Halo dari worker!")).unwrap();
    });
    println!("{}", rx.recv().unwrap());
}
\`\`\`

## Kenapa \`move\` Wajib di \`thread::spawn\`?
Karena thread baru bisa hidup lebih lama daripada fungsi pembuatnya — keyword \`move\` memindahkan kepemilikan variabel ke dalam thread sehingga dijamin aman dari *dangling reference*!`,

  "rust-arc-mutex-send-sync-01": `## Kapan Butuh \`Arc<Mutex<T>>\`?
Jika beberapa thread **memang harus** mengubah 1 data bersama (misalnya counter global):
- **\`Arc<T>\` (*Atomic Reference Counting*):** memungkinkan banyak thread ikut memiliki nilai yang sama.
- **\`Mutex<T>\`:** memastikan hanya 1 thread boleh mengunci & mengubah \`T\` pada satu waktu.

\`\`\`rust
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = vec![];
    for _ in 0..4 {
        let c = Arc::clone(&counter);
        handles.push(thread::spawn(move || {
            let mut val = c.lock().unwrap();
            *val += 1;
        }));
    }
    for h in handles { h.join().unwrap(); }
    println!("Total = {}", *counter.lock().unwrap()); // 4
}
\`\`\`

## \`Send\` dan \`Sync\`
Compiler otomatis menolak tipe non-thread-safe (seperti \`Rc<T>\`) saat kamu mencoba mengirimnya ke thread lain. Hasilnya: **Bebas Data Race sejak compile-time!**`,

  "rust-async-tokio-01": `## Bedanya Thread OS vs Task Async (Tokio)
- **Thread OS:** berat (±2 MB stack per thread). Ribuan thread mulai boros.
- **Async task (Tokio):** sangat ringan (ratusan byte). Satu server bisa menangani **puluhan ribu koneksi serentak** dengan mudah!

\`\`\`rust
// Di Cargo.toml: tokio = { version = "1", features = ["full"] }
#[tokio::main]
async fn main() {
    let t1 = tokio::spawn(async { "data A" });
    let t2 = tokio::spawn(async { "data B" });
    let (a, b) = tokio::join!(t1, t2);
    println!("{:?} & {:?}", a, b);
}
\`\`\`

## Jebakan Nomor 1 Async Rust
> **Jangan pernah** memanggil operasi *blocking* berat (seperti \`std::thread::sleep\` atau kompresi video CPU penuh) langsung di dalam \`async fn\` — gunakan \`tokio::time::sleep\` atau \`tokio::task::spawn_blocking\`.`,

  "rust-axum-serde-sqlx-01": `## Stack Backend Rust Paling Populer
1. **Axum:** framework HTTP modern di atas Tokio & Tower.
2. **Serde:** serialisasi/deserialisasi JSON super cepat dengan \`#[derive(Serialize, Deserialize)]\`.
3. **SQLx:** query PostgreSQL **dicek langsung saat compile-time**!

\`\`\`rust
use axum::{routing::get, Json, Router};
use serde::Serialize;

#[derive(Serialize)]
struct Health { ok: bool }

async fn health() -> Json<Health> {
    Json(Health { ok: true })
}

// Router::new().route("/health", get(health))
\`\`\`

## Kenapa Ini Cocok untuk Gateway Judge0 ArchForge?
Keamanan memori, *footprint* RAM kecil, *concurrency* tinggi, dan pesan error JSON terstruktur membuat Axum ideal sebagai gerbang rate-limit & antrean sandbox.`,

  "rust-wasm-ffi-unsafe-01": `## Rust → WebAssembly (WASM)
Dengan \`wasm-pack\` dan \`#[wasm_bindgen]\`, logika berat (misalnya **engine simulasi System Design** atau pemrosesan gambar) bisa ditulis dalam Rust, dikompilasi ke \`.wasm\`, lalu dijalankan langsung di browser!

\`\`\`rust
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn hitung_latensi(beban: f64, kapasitas: f64) -> f64 {
    if beban >= kapasitas { return 999.0; }
    10.0 / (1.0 - beban / kapasitas)
}
\`\`\`

## Menggunakan \`unsafe\` Secara Bertanggung Jawab
\`unsafe\` **bukan** berarti mematikan seluruh keamanan Rust — ia hanya membuka 5 kemampuan tingkat rendah (seperti memanggil fungsi C/FFI atau *raw pointer*).
> **Aturan emas:** Bungkus blok \`unsafe\` sekecil mungkin di dalam fungsi publik yang *aman* dan tulis komentar \`// SAFETY:\` yang menjelaskan alasannya.`,
};
