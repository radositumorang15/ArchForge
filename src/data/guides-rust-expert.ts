/**
 * Track B (Rust) — Modul 4: Expert Systems, Macro, Unsafe, Atomics & Performance
 * 5 materi [X] ditulis penuh dari nol (6.000+ karakter per materi):
 * model mental di balik layar, kode produksi, anti-pattern & diagnosis,
 * trade-off arsitektur, dan lab nyata.
 */
export const RUST_EXPERT_GUIDES: Record<string, string> = {
  "rust-wasm-ffi-unsafe-01": `## Model Mental: Apa yang Sebenarnya Terjadi di Batas Bahasa (FFI & WASM)?
Di dalam kode Rust murni, *borrow checker* dan sistem tipe menjamin *memory safety* karena compiler melihat seluruh asal-usul pointer, lifetime, dan layout memori. Begitu eksekusi menyeberang keluar dari Rust — memanggil library C (\`libc\`, SQLite, OpenSSL), diekspos ke Flutter (\`dart:ffi\` / \`flutter_rust_bridge\`), atau dikompilasi ke **WebAssembly** (\`wasm32-unknown-unknown\`) — compiler kehilangan visibilitas tersebut.

Di titik batas itulah **ABI (Application Binary Interface)** mengambil alih. ABI adalah kontrak biner tingkat mesin: register CPU mana yang membawa argumen pertama, urutan byte struct di memori, siapa yang berhak memanggil \`free()\`, dan bagaimana *stack unwinding* ditangani.

> **Kunci utama:** \`unsafe\` di Rust **tidak mematikan borrow checker**. Ia hanya membuka 5 kemampuan (*superpowers*) yang kontrak keamanannya tidak bisa dibuktikan compiler secara statis:
> 1. Dereference *raw pointer* (\`*const T\` / \`*mut T\`)
> 2. Memanggil fungsi \`unsafe\` (termasuk semua fungsi \`extern "C"\`)
> 3. Mengakses atau memodifikasi \`static mut\`
> 4. Mengimplementasikan \`unsafe trait\` (seperti \`Send\`, \`Sync\`, \`GlobalAlloc\`)
> 5. Mengakses field pada \`union\`

---

## Kontrak ABI: \`#[repr(C)]\`, \`#[no_mangle]\`, dan Ownership Lintas Bahasa
Secara default, compiler Rust (\`#[repr(Rust)]\`) bebas mengurutkan ulang field sebuah \`struct\` untuk menghemat *padding* memori. Jika C atau Dart membaca struct tersebut dengan urutan field berbeda, kamu langsung memicu **Undefined Behavior (UB)**.

Karena itu, setiap tipe yang menyeberang batas FFI wajib menandai layout eksplisitnya:
- **\`#[repr(C)]\`**: susunan field dan *alignment* mengikuti aturan compiler C di platform target.
- **\`#[repr(transparent)]\`**: untuk *newtype* 1-field (mis. \`struct Handle(NonNull<c_void>)\`), menjamin ABI-nya identik 100% dengan tipe di dalamnya.
- **\`#[no_mangle]\`**: mencegah Rust mengubah nama simbol menjadi hash seperti \`_ZN4core...\` sehingga linker C/Dart bisa menemukan simbol \`compute_metrics\`.

### Contoh Produksi: Ekspos API Aman dari Rust ke C / Flutter (\`dart:ffi\`)
Perhatikan **tiga aturan wajib** pada contoh di bawah:
1. **Jangan pernah membiarkan \`panic!\` menyeberang batas \`extern "C"\`** — unwinding lintas FFI adalah UB! Bungkus dengan \`std::panic::catch_unwind\`.
2. **Alokator yang mengalokasikan harus menjadi pihak yang membebaskan** — jika Rust mengalokasikan \`CString\`, sediakan fungsi \`free_rust_string\` agar C/Dart tidak memanggil \`free()\` milik libc pada memori milik \`jemalloc\`/Rust allocator.
3. **Validasi pointer \`NULL\` dan UTF-8 di gerbang FFI** sebelum masuk ke logika Rust yang *safe*.

\`\`\`rust
use std::ffi::{CStr, CString};
use std::os::raw::c_char;
use std::panic::catch_unwind;

#[repr(C)]
pub struct TextStats {
    pub bytes: usize,
    pub words: usize,
    pub error_code: i32, // 0 = OK, -1 = null ptr, -2 = invalid utf8, -3 = panic
}

#[no_mangle]
pub unsafe extern "C" fn analyze_text(ptr: *const c_char) -> TextStats {
    let result = catch_unwind(|| {
        if ptr.is_null() {
            return TextStats { bytes: 0, words: 0, error_code: -1 };
        }
        // SAFETY: Pemanggil menjamin \`ptr\` valid, NUL-terminated, dan tidak dimutasi selama panggilan ini.
        let c_str = unsafe { CStr::from_ptr(ptr) };
        match c_str.to_str() {
            Ok(s) => TextStats {
                bytes: s.len(),
                words: s.split_whitespace().count(),
                error_code: 0,
            },
            Err(_) => TextStats { bytes: 0, words: 0, error_code: -2 },
        }
    });

    result.unwrap_or(TextStats { bytes: 0, words: 0, error_code: -3 })
}

#[no_mangle]
pub extern "C" fn make_greeting(name_ptr: *const c_char) -> *mut c_char {
    if name_ptr.is_null() {
        return std::ptr::null_mut();
    }
    let name = unsafe { CStr::from_ptr(name_ptr) }.to_string_lossy();
    match CString::new(format!("Halo, {name}!")) {
        Ok(cs) => cs.into_raw(), // Serahkan ownership ke pemanggil
        Err(_) => std::ptr::null_mut(),
    }
}

#[no_mangle]
pub unsafe extern "C" fn free_greeting(ptr: *mut c_char) {
    if ptr.is_null() {
        return;
    }
    // SAFETY: \`ptr\` wajib berasal dari \`make_greeting\` (CString::into_raw) dan belum pernah di-free.
    drop(unsafe { CString::from_raw(ptr) });
}
\`\`\`

---

## Anti-Pattern & Bug Mematikan di Batas FFI
Kode berikut sering ditulis pemula FFI dan **keduanya adalah Undefined Behavior**:

\`\`\`rust
// ❌ BUG 1: Dangling pointer ke buffer sementara
#[no_mangle]
pub extern "C" fn bad_string() -> *const c_char {
    let s = CString::new("halo").unwrap();
    s.as_ptr() // s di-drop di akhir fungsi! Pemanggil menerima pointer ke memori yang sudah dibebaskan!
}

// ❌ BUG 2: Mengirim Rust &str atau String langsung ke extern "C"
// String di Rust TIDAK NUL-terminated dan layout-nya #[repr(Rust)]!
\`\`\`

**Diagnosis:** Di Bug 1, \`s.as_ptr()\` hanya meminjam pointer sementara, sementara \`s\` hancur saat scope berakhir. Solusinya adalah \`s.into_raw()\` yang menonaktifkan *destructor* Rust dan memindahkan tanggung jawab pembebasan memori ke \`CString::from_raw\`.

---

## WebAssembly (WASM): Linear Memory & \`wasm-bindgen\`
Saat Rust dikompilasi ke \`wasm32-unknown-unknown\`, model memorinya adalah satu array byte kontigu (**Linear Memory**). JavaScript tidak bisa langsung membaca \`struct\` Rust; semua pertukaran data antara JS dan WASM harus menyalin atau berbagi view ke \`WebAssembly.Memory\`.

Crate **\`wasm-bindgen\`** menghasilkan *glue code* JS/TS otomatis untuk menerjemahkan tipe kompleks (\`String\`, \`Vec<u8>\`, \`JsValue\`, \`Promise\`):

\`\`\`rust
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn moving_average(prices: &[f64], window: usize) -> Vec<f64> {
    if window == 0 || prices.len() < window {
        return Vec::new();
    }
    prices
        .windows(window)
        .map(|w| w.iter().sum::<f64>() / window as f64)
        .collect()
}
\`\`\`

### Kapan WASM Lebih Lambat dari JavaScript?
Kesalahan arsitektur paling umum adalah memanggil fungsi WASM **jutaan kali per detik dengan payload string kecil** di dalam loop JS. Biaya *crossing boundary* (UTF-16 JS ↔ UTF-8 Linear Memory + copy) akan menghapus keunggulan kecepatan Rust. **Aturan emas:** pindahkan *batch* kerja berat (parsing file, kompresi gambar, simulasi fisika, agregasi array besar via \`Float64Array\`) dalam **satu panggilan besar** ke WASM.

---

## Trade-off Arsitektur: Memilih Strategi Integrasi

| Pendekatan | Kelebihan | Risiko / Biaya | Kapan Dipilih |
| :--- | :--- | :--- | :--- |
| **C FFI manual (\`extern "C"\` + \`cbindgen\`)** | Zero overhead, kontrol penuh ABI, cocok untuk C/C++/Go/Dart | Rawan UB & memory leak jika ownership salah | Library inti lintas bahasa dengan permukaan API kecil |
| **\`flutter_rust_bridge\` / \`PyO3\` / \`napi-rs\`** | Generate binding otomatis + dukungan async & error | Tambah kompleksitas build toolchain | Integrasi harian ke Flutter, Python, atau Node.js |
| **WASM (\`wasm-bindgen\` / \`wasm-pack\`)** | Sandbox aman di browser & edge worker, portabel | Overhead copy batas JS↔WASM, ukuran bundle \`.wasm\` | Komputasi berat sisi klien (editor, parser, crypto, CAD) |

---

## Lab Praktik & Tantangan Mastery
1. **Audit ABI:** Buat crate \`lib\` dengan \`crate-type = ["cdylib"]\`, implementasikan \`analyze_text\` dan pasangan \`make_greeting\`/\`free_greeting\`.
2. **Generate Header C:** Jalankan \`cbindgen\` untuk melihat file \`.h\` yang dihasilkan, lalu panggil dari program C kecil dan uji dengan **AddressSanitizer** (\`-fsanitize=address\`) untuk memastikan 0 *memory leak*.
3. **Uji Panic Safety:** Sengaja tambahkan \`panic!("boom")\` di dalam \`analyze_text\` — pastikan dengan \`catch_unwind\` proses C tidak crash dengan SIGABRT, melainkan menerima \`error_code = -3\`.`,

  "rust-exp-17-macro-deklaratif-dan-procedural": `## Model Mental: Metaprogramming di Waktu Kompilasi
Macro di Rust bukan *text find-and-replace* mentah seperti \`#define\` di C. Macro Rust bekerja langsung pada **Token Stream** dan **Abstract Syntax Tree (AST)** di dalam pipeline compiler \`rustc\` — sebelum *type checking* dan *borrow checking* dijalankan. Artinya, seluruh kode yang dihasilkan macro tetap divalidasi penuh oleh sistem tipe dan borrow checker Rust!

Rust memiliki dua keluarga macro yang sangat berbeda mekanismenya:
1. **Macro Deklaratif (\`macro_rules!\`):** bekerja seperti \`match\` terhadap pola token (*pattern matching*). Hidup di crate yang sama, kompilasi sangat cepat.
2. **Macro Prosedural (\`proc-macro\`):** adalah **program Rust penuh** yang dikompilasi lebih dulu sebagai crate terpisah (\`proc-macro = true\`), menerima \`TokenStream\`, mem-parsing AST memakai \`syn\`, lalu memproduksi kode baru memakai \`quote\`. Ada 3 jenis: \`#[derive(...)]\`, *attribute macro* (\`#[tokio::main]\`, \`#[get("/")]\`), dan *function-like macro* (\`sqlx::query!(...)\`).

---

## Macro Deklaratif: Fragment Specifier, Repetisi & Hygiene
Dalam \`macro_rules!\`, setiap tangkapan argumen wajib menentukan *fragment specifier* (\`expr\`, \`ident\`, \`ty\`, \`path\`, \`tt\`, \`stmt\`, \`pat\`).

\`\`\`rust
/// Macro deklaratif untuk inisialisasi HashMap dengan kapasitas terhitung otomatis
#[macro_export]
macro_rules! map_of {
    // Kasus kosong
    () => {
        ::std::collections::HashMap::new()
    };
    // Pola repetisi dengan trailing comma opsional: $(,)?
    ( $( $key:expr => $val:expr ),+ $(,)? ) => {{
        // Trik hitung jumlah elemen saat compile-time tanpa runtime overhead
        const CAP: usize = 0usize $( + { let _ = stringify!($key); 1usize } )+;
        let mut map = ::std::collections::HashMap::with_capacity(CAP);
        $(
            map.insert($key, $val);
        )+
        map
    }};
}

fn main() {
    let limits = map_of! {
        "free" => 100,
        "pro" => 5_000,
        "enterprise" => 100_000,
    };
    assert_eq!(limits.get("pro"), Some(&5_000));
}
\`\`\`

### Mengapa Memakai \`::std::collections::HashMap\` (Absolute Path)?
Jika pemanggil macro tidak mengimpor \`HashMap\` — atau mendefinisikan struct sendiri bernama \`HashMap\` — path relatif \`HashMap::new()\` akan gagal compile atau memanggil tipe yang salah. Di macro publik, selalu gunakan path penuh diawali \`::std::\` atau \`$crate::\`.

### Hygiene pada \`macro_rules!\`
Rust menerapkan **hygiene untuk variabel lokal**: variabel \`let mut map\` di dalam ekspansi \`map_of!\` **tidak akan bentrok** dengan variabel \`let map = ...\` di kode pemanggil! Namun, **hygiene tidak berlaku otomatis untuk nama tipe atau trait** yang belum di-import, dan **tidak berlaku untuk \`proc-macro\`** kecuali memakai \`Span::mixed_site()\`.

---

## Macro Prosedural: Pipeline \`TokenStream → syn → quote → TokenStream\`
Ketika \`macro_rules!\` tidak sanggup menginspeksi isi field sebuah \`struct\` (misalnya untuk menghasilkan *Builder Pattern* atau serialisasi seperti \`serde\`), kita menulis \`proc-macro\` di crate khusus dengan \`Cargo.toml\`:

\`\`\`toml
[lib]
proc-macro = true

[dependencies]
proc-macro2 = "1"
quote = "1"
syn = { version = "2", features = ["full"] }
\`\`\`

### Contoh Produksi: Kerangka \`#[derive(Builder)]\` yang Menyertakan Error Compile-Time Jelas
\`\`\`rust
use proc_macro::TokenStream;
use quote::{format_ident, quote};
use syn::{parse_macro_input, Data, DeriveInput, Fields};

#[proc_macro_derive(Builder)]
pub fn derive_builder(input: TokenStream) -> TokenStream {
    let ast = parse_macro_input!(input as DeriveInput);
    let struct_name = &ast.ident;
    let builder_name = format_ident!("{}Builder", struct_name);

    let fields = match &ast.data {
        Data::Struct(data) => match &data.fields {
            Fields::Named(named) => &named.named,
            _ => {
                return syn::Error::new_spanned(
                    &ast,
                    "#[derive(Builder)] hanya mendukung struct dengan named fields",
                )
                .to_compile_error()
                .into();
            }
        },
        _ => {
            return syn::Error::new_spanned(
                &ast,
                "#[derive(Builder)] hanya bisa dipasang pada struct, bukan enum/union",
            )
            .to_compile_error()
            .into();
        }
    };

    let builder_fields = fields.iter().map(|f| {
        let name = &f.ident;
        let ty = &f.ty;
        quote! { #name: ::core::option::Option<#ty> }
    });

    let setters = fields.iter().map(|f| {
        let name = &f.ident;
        let ty = &f.ty;
        quote! {
            pub fn #name(mut self, value: #ty) -> Self {
                self.#name = ::core::option::Option::Some(value);
                self
            }
        }
    });

    let build_checks = fields.iter().map(|f| {
        let name = &f.ident;
        let err_msg = format!("Field wajib '{}' belum diisi pada {}", name.as_ref().unwrap(), builder_name);
        quote! {
            #name: self.#name.ok_or(#err_msg)?
        }
    });

    let init_none = fields.iter().map(|f| {
        let name = &f.ident;
        quote! { #name: ::core::option::Option::None }
    });

    let expanded = quote! {
        pub struct #builder_name {
            #( #builder_fields, )*
        }

        impl #struct_name {
            pub fn builder() -> #builder_name {
                #builder_name { #( #init_none, )* }
            }
        }

        impl #builder_name {
            #( #setters )*

            pub fn build(self) -> ::core::result::Result<#struct_name, &'static str> {
                ::core::result::Result::Ok(#struct_name {
                    #( #build_checks, )*
                })
            }
        }
    };

    expanded.into()
}
\`\`\`

---

## Anti-Pattern & Debugging Macro yang Profesional
1. **Jangan \`panic!()\` di dalam \`proc-macro\`!** Memanggil \`panic!\` menghasilkan pesan error compiler yang menunjuk ke baris \`#[derive(Builder)]\` secara kabur. Selalu kembalikan \`syn::Error::new_spanned(token, "pesan jelas").to_compile_error()\` agar garis merah compiler menunjuk tepat ke field/atribut yang salah!
2. **Jangan gunakan macro jika fungsi generic atau trait sudah cukup.** Macro menyembunyikan tipe, mempersulit \`rust-analyzer\`, dan menambah waktu kompilasi (karena \`syn\` + \`quote\` ikut dikompilasi).
3. **Alat debugging wajib:**
   - **\`cargo expand\`**: mencetak kode Rust hasil ekspansi macro persis seperti yang dilihat \`rustc\`.
   - **\`trybuild\`**: menulis *compile-fail test* untuk memverifikasi bahwa penyalahgunaan macro gagal kompilasi dengan pesan error yang tepat.

---

## Trade-off Arsitektur: Fungsi/Trait vs \`macro_rules!\` vs \`proc-macro\`

| Mekanisme | Waktu Kompilasi | Inspeksi Field Struct | Kualitas Pesan Error | Contoh Nyata |
| :--- | :--- | :--- | :--- | :--- |
| **Generic & Trait** | Paling cepat | Tidak | Terbaik (native \`rustc\`) | \`Iterator\`, \`From/Into\` |
| **\`macro_rules!\`** | Cepat | Tidak | Sedang (bisa kriptik jika rekursif) | \`vec!\`, \`format!\`, \`tokio::select!\` |
| **\`proc-macro\` (\`syn\`+\`quote\`)** | Lebih lambat (compile crate terpisah) | **Ya (AST penuh)** | Sangat baik jika pakai \`syn::Error\` | \`serde\`, \`clap\`, \`thiserror\`, \`sqlx::query!\` |

---

## Lab Praktik & Tantangan Mastery
1. **Expand & Inspeksi:** Jalankan \`cargo expand\` pada \`#[derive(Builder)]\` untuk memverifikasi seluruh path memakai \`::core::option::Option\` dan \`::core::result::Result\`.
2. **Tangani \`Option<T>\` Otomatis:** Modifikasi \`derive_builder\` agar jika sebuah field sudah bertipe \`Option<String>\`, builder tidak membungkusnya ganda menjadi \`Option<Option<String>>\` dan field tersebut bersifat opsional saat \`.build()\`.
3. **Compile-Fail Test:** Tambahkan test \`trybuild\` yang memasang \`#[derive(Builder)]\` pada sebuah \`enum\` dan pastikan pesan error persis cocok.`,

  "rust-exp-18-unsafe-mendalam-invariant-miri-dan-s": `## Model Mental: Soundness, Safety Invariant & Validity Invariant
Banyak engineer salah mengira menulis kode \`unsafe\` berarti "selama programku tidak crash saat dijalankan, berarti aman". Di Rust, pemikiran itu **salah fatal**.

Konsep paling penting di Rust level sistem adalah **Soundness**:
> Sebuah API publik yang *safe* dikatakan **sound** jika **tidak ada kombinasi pemanggilan kode *safe* apa pun** yang bisa memicu **Undefined Behavior (UB)** — bahkan oleh pemanggil yang iseng, mengirim angka negatif, melakukan *panic* di tengah operasi, atau memanggil dari banyak thread bersamaan.

Untuk membuktikan soundness, The Rustonomicon membedakan dua jenis invariant:
1. **Validity Invariant (aturan mutlak compiler/LLVM):** tidak boleh dilanggar *bahkan sekejap pun*! Contoh: \`bool\` hanya boleh bernilai \`0\` atau \`1\`, \`&T\` tidak boleh null atau dangling, \`&mut T\` harus eksklusif (*no aliasing*), dan tidak boleh membaca memori yang belum diinisialisasi (\`MaybeUninit\`).
2. **Safety Invariant (aturan internal tipe kita):** boleh dilanggar sementara di dalam blok \`unsafe\` privat, **asalkan dipulihkan kembali sebelum keluar ke kode *safe*** (termasuk jika terjadi \`panic!\`). Contoh: \`String\` menjamin byte di dalamnya selalu UTF-8 valid; \`Vec<T>\` menjamin \`len <= cap\` dan elemen \`0..len\` sudah terinisialisasi.

---

## Aliasing Model: Stacked Borrows & Tree Borrows
Mengapa Rust mengizinkan LLVM melakukan optimasi agresif yang tidak bisa dilakukan di C/C++? Karena Rust menjamin **\`&mut T\` bersifat unik (*noalias*)**. Jika kamu membuat dua pointer mutable atau mencampur \`&T\` dan \`&mut T\` ke alamat memori yang sama secara bersamaan, LLVM berhak berasumsi memori tersebut tidak berubah dan menghapus kode atau menghasilkan instruksi korup!

### Anti-Pattern Klasik yang Lolos \`rustc\` tapi Ditangkap **Miri**
\`\`\`rust
// ❌ UNDEFINED BEHAVIOR (Aliasing Violation):
// Terlihat "berjalan normal" saat cargo run, tapi LANGSUNG GAGAL di cargo +nightly miri test!
fn broken_aliasing() {
    let mut x = 10;
    let r1: &mut i32 = &mut x;
    let p1: *mut i32 = r1 as *mut i32;
    let p2: *mut i32 = &mut x as *mut i32; // Meng-invalidate borrow stack milik r1 & p1!

    unsafe {
        *p1 = 20; // UB! p1 sudah tidak punya izin tulis lagi!
        *p2 = 30;
    }
}
\`\`\`

**Pelajaran kritis:** Gunakan **\`std::ptr::addr_of_mut!\`** atau turunkan raw pointer dari satu sumber yang sama (\`let base = slice.as_mut_ptr();\`) lalu geser dengan \`.add(i)\` — jangan pernah bolak-balik membuat \`&mut\` baru di atas alamat yang masih punya raw pointer aktif.

---

## Alat Wajib di Dunia Unsafe: \`NonNull\`, \`MaybeUninit\`, \`ManuallyDrop\`, \`PhantomData\`
Menulis struktur data \`unsafe\` (seperti \`RawVec<T>\` atau arena allocator) hampir selalu memakai empat primitif standar ini:
- **\`NonNull<T>\`**: wrapper \`*mut T\` yang dijamin non-null (memungkinkan *niche optimization*: \`size_of::<Option<NonNull<T>>>() == size_of::<*mut T>()\`) dan **covariant** terhadap \`T\`.
- **\`MaybeUninit<T>\`**: satu-satunya cara yang *sound* untuk mengalokasikan memori belum terinisialisasi (menggantikan \`mem::uninitialized()\` yang selalu UB).
- **\`ManuallyDrop<T>\`**: mencegah \`Drop\` otomatis ketika kita mengendalikan urutan pembebasan memori sendiri (mis. di dalam \`union\` atau saat mengambil alih ownership dari array).
- **\`PhantomData<T>\`**: memberi tahu *drop check* (\`dropck\`) dan sistem *variance* bahwa struct kita secara logis memiliki atau meminjam \`T\`, meski di level field hanya menyimpan raw pointer.

### Contoh Produksi: \`split_at_mut\` yang Sound & Terdokumentasi \`// SAFETY:\`
\`\`\`rust
use std::slice;

/// Membagi slice mutable menjadi dua slice non-overlapping secara aman.
pub fn my_split_at_mut<T>(values: &mut [T], mid: usize) -> (&mut [T], &mut [T]) {
    let len = values.len();
    assert!(mid <= len, "mid ({mid}) melebihi panjang slice ({len})");

    let ptr = values.as_mut_ptr();

    // SAFETY:
    // 1. \`assert!(mid <= len)\` menjamin \`mid\` berada dalam batas alokasi \`values\`.
    // 2. \`ptr\` valid untuk \`len\` elemen, ter-align, dan berasal dari satu alokasi tunggal.
    // 3. Kedua slice hasil mencakup rentang [0..mid) dan [mid..len) yang saling lepas (disjoint),
    //    sehingga tidak melanggar aturan eksklusivitas \`&mut\`.
    // 4. Lifetime kedua slice terikat ke \`values\`, mencegah aliasing selama keduanya hidup.
    unsafe {
        (
            slice::from_raw_parts_mut(ptr, mid),
            slice::from_raw_parts_mut(ptr.add(mid), len - mid),
        )
    }
}
\`\`\`

### Contoh Produksi: Inisialisasi Array Aman dengan \`MaybeUninit<T>\` (Plus Panic Safety!)
Jika fungsi inisialisasi \`f(i)\` mengalami \`panic!\` di elemen ke-3 dari 10, elemen 0..3 yang sudah terinisialisasi akan bocor jika tidak dibersihkan (*exception safety*). Pola *Drop Guard* menutup celah tersebut:

\`\`\`rust
use std::mem::MaybeUninit;

pub fn init_array<T, const N: usize>(mut f: impl FnMut(usize) -> T) -> [T; N] {
    struct Guard<T, const N: usize> {
        buf: [MaybeUninit<T>; N],
        initialized: usize,
    }
    impl<T, const N: usize> Drop for Guard<T, const N: usize> {
        fn drop(&mut self) {
            for i in 0..self.initialized {
                // SAFETY: Indeks 0..self.initialized sudah ditulis via \`write()\`.
                unsafe { self.buf[i].assume_init_drop() };
            }
        }
    }

    let mut guard = Guard {
        buf: [const { MaybeUninit::uninit() }; N],
        initialized: 0,
    };

    for i in 0..N {
        guard.buf[i].write(f(i));
        guard.initialized += 1;
    }

    // Semua N elemen berhasil terinisialisasi: matikan guard agar tidak double-drop!
    let finished = std::mem::ManuallyDrop::new(guard);
    // SAFETY: Semua N elemen di \`finished.buf\` sudah diinisialisasi penuh dan \`finished\` tidak akan di-drop.
    unsafe { std::ptr::read(&finished.buf as *const [MaybeUninit<T>; N] as *const [T; N]) }
}
\`\`\`

---

## Miri: Interpreter Pendeteksi UB Wajib untuk Setiap Kode Unsafe
**Miri** (\`cargo +nightly miri test\`) mengeksekusi *Mid-level Intermediate Representation (MIR)* Rust di interpreter khusus yang melacak setiap byte memori, status inisialisasi, *provenance* pointer, pelanggaran *Stacked/Tree Borrows*, *data race*, dan *memory leak*.

| Jenis Bug | Terdeteksi \`rustc\`? | Terdeteksi Unit Test Biasa? | Terdeteksi **Miri**? |
| :--- | :---: | :---: | :---: |
| Out-of-bounds raw pointer | Tidak | Kadang (tergantung allocator) | **Ya (selalu)** |
| Aliasing violation (\`&mut\` ganda) | Tidak (di \`unsafe\`) | Hampir tidak pernah | **Ya (Stacked/Tree Borrows)** |
| Membaca memori uninitialized | Tidak (di \`unsafe\`) | Tidak (nilai sampah acak) | **Ya (selalu)** |
| Memory leak pada \`Box::into_raw\` | Tidak | Tidak | **Ya (saat exit)** |
| FFI ke library C eksternal | Tidak | Ya (pakai ASan/TSan) | Tidak (Miri hanya MIR Rust) |

---

## Lab Praktik & Tantangan Mastery
1. **Bangun \`MiniVec<T>\` dengan \`NonNull<T>\`:** implementasikan \`new\`, \`push\`, \`pop\`, \`Deref<Target=[T]>\`, dan \`Drop\` memakai \`std::alloc::{alloc, realloc, dealloc, Layout}\`.
2. **Uji Kasus Tepi di Miri:** Jalankan \`cargo +nightly miri test\` dengan: (a) \`MiniVec<String>\` untuk memastikan tidak ada *leak*, (b) \`MiniVec<()>\` (*Zero-Sized Type / ZST* — jangan pernah memanggil \`alloc\` dengan ukuran 0 byte!).
3. **Audit \`// SAFETY:\`:** Pastikan setiap blok \`unsafe\` memiliki komentar \`// SAFETY:\` yang menjelaskan **mengapa** seluruh prekondisi terpenuhi, bukan sekadar mengulang apa yang kode lakukan.`,

  "rust-exp-19-atomics-memory-ordering-dan-struktur": `## Model Mental: Mengapa CPU Modern & Compiler Mengacak Urutan Instruksi?
Jika kamu mengira dua baris kode yang ditulis berurutan selalu terlihat dalam urutan yang sama oleh core CPU lain, itu adalah ilusi *single-thread*. Untuk mengejar kecepatan, ada **dua pihak** yang agresif mengurutkan ulang (*reordering*) operasi memori:
1. **Compiler (LLVM):** memindahkan \`load\`/\`store\` ke luar loop atau menggabungkan akses variabel biasa.
2. **Hardware CPU (Store Buffer, Out-of-Order Execution, Cache Coherence MESI):** di arsitektur seperti **ARM64 (Apple Silicon / AWS Graviton)**, core CPU dapat mengeksekusi pembacaan memori sebelum penulisan sebelumnya terlihat oleh core lain!

**Atomics** (\`AtomicUsize\`, \`AtomicBool\`, \`AtomicPtr\`) memberikan dua hal sekaligus: (1) operasi indivisible tanpa *torn read/write*, dan (2) **Memory Ordering** — kontrak *happens-before* yang memberi tahu compiler dan CPU instruksi mana yang **tidak boleh** melewati batas sinkronisasi.

---

## Memahami 5 Level \`Ordering\` Secara Presisi

| Ordering | Jaminan Sinkronisasi | Overhead di x86-64 / ARM64 | Kasus Penggunaan Tepat |
| :--- | :--- | :--- | :--- |
| **\`Relaxed\`** | Hanya atomisitas & urutan modifikasi 1 variabel itu sendiri; **tidak ada** *happens-before* ke memori lain | Paling murah (instruksi load/store biasa) | Counter metrik (\`requests_total\`), generator ID unik, \`Arc::clone\` increment |
| **\`Release\`** (pada *store*) | Semua write sebelum store ini **tidak boleh** digeser ke sesudahnya | Murah di x86; \`stlr\` di ARM64 | Mempublikasikan data agar siap dibaca thread lain, melepas lock |
| **\`Acquire\`** (pada *load*) | Semua read/write sesudah load ini **tidak boleh** digeser ke sebelumnya | Murah di x86; \`ldar\` di ARM64 | Membaca flag kesiapan data, mengambil lock |
| **\`AcqRel\`** (pada RMW) | Gabungan \`Acquire\` saat membaca + \`Release\` saat menulis | Dipakai pada \`fetch_sub\`, \`compare_exchange\` | \`Arc::drop\` decrement (harus lihat semua mutasi sebelum drop), operasi RMW |
| **\`SeqCst\`** | Semua thread melihat **satu urutan total global** yang sama | Paling mahal (\`mfence\`/\`xchg\` di x86, barrier penuh di ARM64) | Deklarasi multi-variabel kompleks (mis. Dekker's algorithm) atau saat ragu |

> **Aturan emas Acquire–Release Pairing:** Jika Thread A menulis data biasa lalu melakukan \`flag.store(true, Ordering::Release)\`, dan Thread B membaca \`flag.load(Ordering::Acquire) == true\`, maka Rust **menjamin secara matematis** seluruh penulisan Thread A sebelum \`Release\` pasti terlihat oleh Thread B setelah \`Acquire\`.

---

## Anti-Pattern: Bug \`Ordering::Relaxed\` yang "Lulus di Laptop x86, Korup di Server ARM64"
\`\`\`rust
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;

// ❌ BUG MEMATIKAN: Memakai Relaxed untuk publikasi data lintas thread!
static mut PAYLOAD: u64 = 0;

fn broken_publish(ready: Arc<AtomicBool>) {
    // Thread Producer:
    unsafe { PAYLOAD = 42; }
    ready.store(true, Ordering::Relaxed); // ❌ Tidak ada barrier! CPU ARM64 bisa reorder ini!

    // Thread Consumer:
    while !ready.load(Ordering::Relaxed) {} // ❌ Bisa melihat ready == true sementara PAYLOAD masih 0!
    let val = unsafe { PAYLOAD }; // DATA RACE = Undefined Behavior!
    assert_eq!(val, 42);
}
\`\`\`

**Perbaikan:** Ganti \`store\` menjadi \`Ordering::Release\` dan \`load\` menjadi \`Ordering::Acquire\` (dan hindari \`static mut\` dengan membungkus data dalam \`UnsafeCell\` atau \`OnceLock\`).

---

## Compare-And-Swap (CAS): \`compare_exchange\` vs \`compare_exchange_weak\`
Operasi fondasi seluruh struktur *lock-free* adalah **CAS**: *"ubah nilai menjadi \`new\` HANYA JIKA nilai saat ini masih sama dengan \`current\`"*.

\`\`\`rust
use std::sync::atomic::{AtomicU64, Ordering};

/// Mengupdate nilai maksimum secara lock-free tanpa Mutex
pub fn fetch_max_lockfree(target: &AtomicU64, candidate: u64) -> u64 {
    let mut current = target.load(Ordering::Relaxed);
    loop {
        if candidate <= current {
            return current;
        }
        // Di dalam loop, \`compare_exchange_weak\` lebih cepat di ARM64 (LL/SC)
        // meski bisa mengalami spurious failure (aman karena kita memang di dalam loop!)
        match target.compare_exchange_weak(
            current,
            candidate,
            Ordering::Release, // Ordering saat berhasil
            Ordering::Relaxed, // Ordering saat gagal
        ) {
            Ok(_) => return candidate,
            Err(observed) => current = observed,
        }
    }
}
\`\`\`

---

## Contoh Produksi: SpinLock Minimal yang Sound (dan Kapan Tidak Boleh Dipakai)
\`\`\`rust
use std::cell::UnsafeCell;
use std::ops::{Deref, DerefMut};
use std::sync::atomic::{AtomicBool, Ordering};

pub struct SpinLock<T> {
    locked: AtomicBool,
    value: UnsafeCell<T>,
}

// SAFETY: SpinLock menjamin hanya 1 thread pada satu waktu yang mengakses T
unsafe impl<T: Send> Sync for SpinLock<T> {}

pub struct SpinGuard<'a, T> {
    lock: &'a SpinLock<T>,
}

impl<T> SpinLock<T> {
    pub const fn new(value: T) -> Self {
        Self { locked: AtomicBool::new(false), value: UnsafeCell::new(value) }
    }

    pub fn lock(&self) -> SpinGuard<'_, T> {
        // swap(true, Acquire) berpasangan dengan store(false, Release) di Drop
        while self.locked.swap(true, Ordering::Acquire) {
            // Hint ke CPU agar hemat daya & tidak membanjiri cache line saat spin
            std::hint::spin_loop();
        }
        SpinGuard { lock: self }
    }
}

impl<T> Deref for SpinGuard<'_, T> {
    type Target = T;
    fn deref(&self) -> &T {
        // SAFETY: Keberadaan SpinGuard membuktikan lock sedang dipegang eksklusif.
        unsafe { &*self.lock.value.get() }
    }
}

impl<T> DerefMut for SpinGuard<'_, T> {
    fn deref_mut(&mut self) -> &mut T {
        // SAFETY: Akses eksklusif dijamin oleh SpinGuard &mut self.
        unsafe { &mut *self.lock.value.get() }
    }
}

impl<T> Drop for SpinGuard<'_, T> {
    fn drop(&mut self) {
        self.lock.locked.store(false, Ordering::Release);
    }
}
\`\`\`

### Tiga Bahaya Nyata Struktur Lock-Free di Produksi
1. **False Sharing (Cache Line Ping-Pong):** Dua \`AtomicU64\` yang berdampingan di memori berada dalam satu *cache line* 64-byte yang sama. Ketika Core 1 dan Core 2 masing-masing memodifikasi atomik miliknya, hardware terus membatalkan cache line satu sama lain — kecepatan bisa anjlok 5–10×! Solusi: pisahkan dengan \`#[repr(align(64))]\` (seperti \`crossbeam_utils::CachePadded\`).
2. **Masalah ABA pada Lock-Free Stack/Queue:** Thread 1 membaca head \`A\`, tertunda, sementara Thread 2 mem-pop \`A\`, pop \`B\`, lalu push kembali alamat \`A\` yang di-reuse allocator. CAS milik Thread 1 sukses secara keliru dan merusak pointer \`next\`! Solusi nyata: *tagged pointer* (versi counter), *epoch-based reclamation* (\`crossbeam-epoch\`), atau *hazard pointers*.
3. **SpinLock di User-Space:** Jika thread pemegang SpinLock di-preempt oleh OS scheduler, semua thread lain membakar 100% CPU menunggu! Di user-space, \`std::sync::Mutex\` (berbasis \`futex\` di Linux) hampir selalu menang dibanding SpinLock.

---

## Lab Praktik & Tantangan Mastery
1. **Verifikasi dengan Loom:** Uji \`SpinLock\` atau *ring buffer* SPSC memakai crate **\`loom\`** yang secara sistematis mengeksplorasi seluruh kemungkinan interleaving thread & memory reordering.
2. **Eksperimen False Sharing:** Jalankan benchmark 2 thread yang meng-increment 2 \`AtomicU64\` bersebelahan (100 juta kali), lalu tambahkan \`#[repr(align(64))]\` di antara keduanya dan ukur lonjakan throughput-nya.
3. **Audit Ordering:** Jelaskan mengapa \`Arc::clone\` cukup memakai \`Ordering::Relaxed\`, sedangkan \`Arc::drop\` wajib memakai \`Ordering::Release\` + fence \`Ordering::Acquire\` sebelum memanggil \`drop\`.`,

  "rust-exp-20-profiling-alokasi-dan-optimasi-perfo": `## Model Mental: Jangan Menebak — Ukur Bottleneck Sebenarnya
Aturan nomor satu optimasi sistem di Rust: **intuisi manusia hampir selalu salah menebak bottleneck**. Kode yang tampak "lambat" sering kali sudah di-inline habis oleh LLVM, sementara satu baris \`.to_string()\` tersembunyi di dalam *hot loop* menghabiskan 70% waktu CPU karena memanggil allocator sistem (\`malloc\`/\`free\`) dan merusak *CPU cache*.

Urutan kerja engineer senior saat mengoptimasi Rust:
1. **Build dalam mode rilis dengan simbol debug:** \`--release\` + \`debug = true\` di \`Cargo.toml\` agar profiler bisa memetakan alamat mesin ke nama fungsi Rust.
2. **Ukur baseline statistik:** pakai **\`criterion\`** (bukan \`Instant::now()\` sekali jalan yang terganggu *warmup* dan *OS jitter*).
3. **Temukan *hot path* dengan profiler:** **\`cargo flamegraph\`** (berbasis \`perf\` / \`dtrace\`), \`samply\`, atau \`dhat-rs\` (khusus melacak *heap allocation*).
4. **Optimasi 1 hipotesis → ukur ulang → bandingkan angka.**

---

## Konfigurasi \`Cargo.toml\` untuk Profiling vs Rilis Produksi Maksimal
\`\`\`toml
# Profil khusus profiling: kecepatan penuh --release + simbol debug untuk flamegraph
[profile.profiling]
inherits = "release"
debug = true

# Profil rilis produksi (binary lebih kecil & cepat, compile lebih lama)
[profile.release]
opt-level = 3
lto = "thin"         # Link-Time Optimization lintas crate (inline melampaui batas crate)
codegen-units = 1    # Maksimalkan optimasi global LLVM pada hot path
panic = "abort"      # Hapus tabel unwinding -> ukuran binary menyusut signifikan
strip = "symbols"    # Buang simbol debug dari binary final
\`\`\`

---

## Empat Sumber Bottleneck Paling Sering di Rust Produksi

### 1. Alokasi Heap Berlebih di Hot Loop
Setiap \`String::from\`, \`format!\`, atau \`Vec::new()\` tanpa kapasitas memicu alokasi heap.

\`\`\`rust
// ❌ LAMBAT: 1 alokasi String baru untuk setiap baris log (jutaan alokasi/detik)
pub fn count_errors_slow(lines: &[String]) -> usize {
    lines
        .iter()
        .filter(|line| line.to_lowercase().contains("error"))
        .count()
}

// ✅ CEPAT: 0 alokasi heap! Cek ASCII case-insensitive langsung pada byte slice
pub fn count_errors_fast(lines: &[String]) -> usize {
    lines
        .iter()
        .filter(|line| {
            line.as_bytes()
                .windows(5)
                .any(|w| w.eq_ignore_ascii_case(b"error"))
        })
        .count()
}
\`\`\`

**Teknik eliminasi alokasi andalan di Rust:**
- **Reuse buffer:** \`let mut buf = String::with_capacity(256);\` di luar loop, lalu \`buf.clear()\` di setiap iterasi (kapasitas heap tetap dipertahankan, 0 \`malloc\` tambahan!).
- **\`Cow<'a, str>\`:** pinjam \`&str\` saat tidak perlu modifikasi, baru alokasi \`String\` hanya pada kasus minoritas yang benar-benar berubah.
- **\`SmallVec<[T; 8]>\` / \`CompactString\`:** simpan koleksi kecil langsung di *stack*, baru pindah ke heap jika melampaui ambang batas.
- **\`bytes::Bytes\`:** *reference-counted zero-copy slice* untuk network buffer (dipakai luas di Tokio, Hyper, Axum).

### 2. Cache Locality: Array of Structs (AoS) vs Struct of Arrays (SoA)
Mengakses L1 cache butuh **~1 ns**, L2 **~4 ns**, L3 **~15 ns**, sedangkan *cache miss* ke RAM butuh **~80–100 ns** (100× lebih lambat!).

Jika struct \`Order\` berukuran 128 byte tetapi loop agregasi hanya menjumlahkan field \`price: f64\` (8 byte), setiap *cache line* 64-byte yang ditarik CPU dari RAM 87% isinya terbuang sia-sia! Memisahkan data panas (*hot fields*) ke layout **Struct of Arrays (SoA)** membuat 8 nilai \`f64\` masuk penuh dalam 1 cache line dan memungkinkan LLVM melakukan **auto-vectorization (SIMD AVX2/NEON)** secara otomatis:

\`\`\`rust
// AoS: field panas (price) tercampur dengan field dingin (customer_note, metadata)
struct OrderAoS {
    price: f64,
    qty: u32,
    customer_note: String, // jarang dipakai saat hitung omzet!
}

// SoA: seluruh price berjejer rapat di memori -> ramah L1 cache & SIMD
struct OrdersSoA {
    prices: Vec<f64>,
    qtys: Vec<u32>,
    customer_notes: Vec<String>,
}

pub fn total_revenue(orders: &OrdersSoA) -> f64 {
    orders.prices.iter().zip(&orders.qtys).map(|(&p, &q)| p * q as f64).sum()
}
\`\`\`

### 3. Monomorphization Bloat & Ukuran Binary (\`cargo-llvm-lines\`)
Fungsi generic besar seperti \`fn process<P: AsRef<Path>>(p: P)\` akan diduplikasi kode mesinnya untuk \`&str\`, \`String\`, \`&Path\`, \`PathBuf\` — memperbesar binary dan memenuhi *Instruction Cache* CPU. **Solusi (Outlining):** buat fungsi pembungkus generic kecil yang langsung mendelegasikan ke fungsi non-generic:

\`\`\`rust
use std::path::Path;

pub fn process<P: AsRef<Path>>(path: P) -> std::io::Result<usize> {
    process_inner(path.as_ref()) // Hanya 1 salinan kode mesin di binary!
}

fn process_inner(path: &Path) -> std::io::Result<usize> {
    Ok(std::fs::read(path)?.len())
}
\`\`\`

### 4. Benchmark yang Benar dengan \`criterion\` & \`std::hint::black_box\`
Kesalahan klasik benchmark adalah membiarkan compiler menyadari hasil fungsi tidak dipakai lalu menghapus seluruh komputasinya (*dead-code elimination*), menghasilkan angka palsu \`0.4 ns\`! Selalu bungkus input & output dengan \`std::hint::black_box\`:

\`\`\`rust
use criterion::{black_box, criterion_group, criterion_main, Criterion};

fn bench_error_scan(c: &mut Criterion) {
    let lines: Vec<String> = (0..10_000)
        .map(|i| if i % 10 == 0 { format!("WARN line {i}: ERROR timeout") } else { format!("INFO ok {i}") })
        .collect();

    c.bench_function("count_errors_fast", |b| {
        b.iter(|| count_errors_fast(black_box(&lines)))
    });
}

criterion_group!(benches, bench_error_scan);
criterion_main!(benches);
\`\`\`

---

## Trade-off Arsitektur: Kapan Optimasi Layak Dilakukan?

| Teknik | Dampak Kecepatan | Biaya Kompleksitas | Kapan Dipakai |
| :--- | :--- | :--- | :--- |
| **Reuse buffer / \`with_capacity\` / \`Cow\`** | Tinggi (2–10×) | Sangat rendah | Selalu dipakai di hot path & parser |
| **Ganti allocator (\`mimalloc\` / \`jemalloc\`)** | Sedang–Tinggi (15–40% di multithread) | 3 baris kode | Server backend konkurensi tinggi |
| **Struct of Arrays (SoA) / Arena** | Sangat tinggi (3–15×) | Menengah (ubah struktur data) | Engine data, game, parser, database |
| **SIMD eksplisit / \`unsafe get_unchecked\`** | Ekstrem (2–8×) | Tinggi (rawan UB, platform-spesifik) | Hanya setelah flamegraph membuktikan hot loop murni CPU |

---

## Lab Praktik & Tantangan Mastery
1. **Profil Sebelum Mengubah 1 Baris Kode:** Ambil parser teks atau JSON milikmu, jalankan \`cargo bench\` dengan \`criterion\` dan \`dhat-rs\` untuk mencatat total jumlah alokasi heap per 1 MB input.
2. **Eliminasi Alokasi:** Ubah \`String\` menjadi \`&'a str\` / \`Cow<'a, str>\` dan gunakan \`BufReader\`/\`BufWriter\`, lalu ukur ulang penurunan alokasi (target: turun > 80%) dan peningkatan throughput (MB/s).
3. **Inspeksi Assembly & Bloat:** Jalankan \`cargo llvm-lines\` untuk menemukan 5 fungsi generic yang paling banyak menghasilkan baris LLVM IR dan terapkan teknik *outlining* pada 1 fungsi terbesar.`
};
