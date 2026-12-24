export interface RustProjectSpec {
  id: string;
  title: string;
  summary: string;
  command?: string;
  starterSnippet?: string;
  folderTree?: string;
  milestones: string[];
  passCriteria: string;
}

export interface RustLevelSpec {
  level: number;
  title: string;
  duration: string;
  goal: string;
  topics: string[];
  exercises: string[];
  resources: Array<{ label: string; url: string }>;
  projects: RustProjectSpec[];
  passCriteria: string;
  archforgeLessonHref?: string;
}

export const RUST_LEVELS: RustLevelSpec[] = [
  {
    level: 0,
    title: "Persiapan dan Mindset",
    duration: "2 hari",
    goal: "Punya environment Rust yang jalan dan paham kenapa Rust berbeda dari bahasa lain.",
    topics: [
      "Install rustup, toolchain stable, rust-analyzer di VS Code, clippy, rustfmt.",
      "Cargo: cargo new, build, run, check, test, add, struktur Cargo.toml, src/main.rs, target/.",
      "Kenapa Rust: memory safety tanpa garbage collector, zero-cost abstraction, fearless concurrency.",
      "Cara membaca error compiler: baca dari atas dan ikuti saran help:.",
      "Git dasar: setiap project masuk satu repo GitHub sebagai portofolio.",
    ],
    exercises: [
      "Jalankan cargo new hello, ubah output, sengaja buat 5 error berbeda dan baca pesannya.",
      "Pakai cargo doc --open untuk membuka dokumentasi crate.",
    ],
    resources: [
      { label: "The Rust Book (Bab 1)", url: "https://doc.rust-lang.org/book/ch01-00-getting-started.html" },
    ],
    projects: [
      {
        id: "rs-lvl0-greet",
        title: "Project 0: CLI greet",
        summary: "Menerima nama lewat std::env::args dan mencetak sapaan. Tambahkan flag --upper untuk huruf besar.",
        command: "cargo run -- ArchForge --upper   # HALO, ARCHFORGE!",
        starterSnippet: `fn main() {\n    let args: Vec<String> = std::env::args().collect();\n    let upper = args.iter().any(|a| a == "--upper");\n    let name = args.get(1).map(|s| s.as_str()).unwrap_or("Dunia");\n    let msg = format!("Halo, {name}!");\n    println!("{}", if upper { msg.to_uppercase() } else { msg });\n}`,
        milestones: [
          "Baca nama dari argumen CLI pertama (default jika kosong).",
          "Dukung flag --upper untuk mengubah output ke huruf besar.",
          "Pastikan cargo clippy bersih dan cargo fmt rapi.",
        ],
        passCriteria: "cargo clippy bersih, cargo fmt rapi, repo di GitHub dengan README.",
      },
    ],
    passCriteria: "cargo clippy bersih, cargo fmt rapi, repo sudah di GitHub dengan README.",
    archforgeLessonHref: "/learn/rust/b1-dasar/rust-cargo-var-01",
  },
  {
    level: 1,
    title: "Dasar Bahasa",
    duration: "1 minggu",
    goal: "Lancar menulis program sederhana dengan variabel, fungsi, dan alur kontrol.",
    topics: [
      "Variabel: let, mut, shadowing, const, static.",
      "Tipe skalar: i8..i128, u8..u128, usize, f32/f64, bool, char; overflow, wrapping_add, checked_add.",
      "Tipe majemuk: tuple, array, dan perbedaan array vs Vec.",
      "Fungsi: parameter, return, expression vs statement.",
      "Kontrol alur: if, loop, while, for, break dengan nilai, label loop.",
      "match dan if let dasar, pengenalan Option<T> dan Result<T, E>.",
      "Input/output: println!, format specifier, std::io::stdin.",
      "Komentar dan doc comment ///.",
    ],
    exercises: [
      "Konversi suhu, Fibonacci, FizzBuzz, cek bilangan prima, kalkulator sederhana.",
      "Kerjakan bagian variables, functions, if, primitive_types di Rustlings.",
    ],
    resources: [
      { label: "Rustlings", url: "https://github.com/rust-lang/rustlings" },
      { label: "The Rust Book (Bab 3)", url: "https://doc.rust-lang.org/book/ch03-00-common-programming-concepts.html" },
    ],
    projects: [
      {
        id: "rs-lvl1-guess",
        title: "Project 1A: Tebak Angka",
        summary: "Angka acak 1–100 (crate rand), petunjuk lebih besar/kecil, hitung percobaan, tangani input non-angka tanpa crash.",
        milestones: [
          "Tambahkan crate rand dengan cargo add rand.",
          "Loop baca std::io::stdin dan parse::<u32>() memakai match (tanpa unwrap!).",
          "Tampilkan jumlah percobaan saat tebakan benar.",
        ],
        passCriteria: "Berjalan tanpa unwrap() pada input pengguna dan tanpa warning clippy.",
      },
      {
        id: "rs-lvl1-todo",
        title: "Project 1B: Todo CLI (in-memory)",
        summary: "Menu teks: tambah, lihat, tandai selesai, hapus tugas. Disimpan di Vec<(String, bool)>.",
        milestones: [
          "Buat loop menu interaktif (1..5).",
          "Implementasikan add, list, toggle done, delete pada Vec<(String, bool)>.",
          "Tangani nomor indeks tidak valid dengan aman.",
        ],
        passCriteria: "Kedua program bersih dari clippy warning dan bebas unwrap() pada input user.",
      },
    ],
    passCriteria: "Kedua program berjalan tanpa unwrap() pada input pengguna dan tanpa warning clippy.",
    archforgeLessonHref: "/learn/rust/b1-dasar/rust-tipe-fungsi-alur-01",
  },
  {
    level: 2,
    title: "Ownership dan Borrowing",
    duration: "1 minggu",
    goal: "Memahami inti Rust sampai bisa menjelaskan kenapa compiler menolak sebuah kode. Level paling penting — jangan buru-buru!",
    topics: [
      "Stack vs heap, String vs &str, Vec<T> di heap.",
      "Tiga aturan ownership: satu owner, drop saat keluar scope, move.",
      "Copy vs Clone, kapan tipe di-copy otomatis.",
      "Reference & borrowing: &T (banyak boleh) vs &mut T (hanya satu), tidak boleh bercampur.",
      "Slice: &str, &[T], &mut [T].",
      "Dangling reference dan bagaimana Rust mencegahnya.",
      "Non-lexical lifetimes (NLL): kapan borrow berakhir.",
      "Pola umum: return ownership, pinjam sementara, clone() sadar.",
    ],
    exercises: [
      "Tulis 10 potongan kode yang sengaja gagal (use after move, dua &mut, return ref lokal), prediksi error sebelum compile.",
      "Rustlings: move_semantics, strings, vecs.",
    ],
    resources: [
      { label: "The Rust Book (Bab 4)", url: "https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html" },
    ],
    projects: [
      {
        id: "rs-lvl2-text-toolkit",
        title: "Project 2: Text Toolkit",
        summary: "CLI pembaca file teks: count (kata/baris/karakter), longest, reverse, freq (10 kata terbanyak).",
        milestones: [
          "Semua fungsi menerima &str atau &[String], bukan String kepemilikan.",
          "Hindari clone() yang tidak perlu.",
          "Tambahkan unit test untuk tiap sub-perintah.",
        ],
        passCriteria: "Bisa menjelaskan lisan kenapa let s2 = s1; println!(\"{s1}\"); gagal dan 3 cara memperbaikinya.",
      },
    ],
    passCriteria: "Bisa menjelaskan tanpa melihat catatan kenapa move gagal dan 3 cara memperbaikinya.",
    archforgeLessonHref: "/learn/rust/b2-inti-rust/rust-ownership-01",
  },
  {
    level: 3,
    title: "Struktur Data, Error Handling & Modul",
    duration: "2 minggu",
    goal: "Memodelkan data nyata dan menulis program multi-file yang menangani error dengan benar.",
    topics: [
      "struct (named, tuple, unit), impl, method vs associated function, Self.",
      "enum dengan data, match lengkap, Option/Result mendalam, if let, let else, while let.",
      "Collections: Vec, String, HashMap, HashSet, BTreeMap, VecDeque, entry API.",
      "Error handling: Result, ?, Box<dyn Error>, custom error + From, thiserror & anyhow.",
      "Modul: mod, pub, use, lib.rs vs main.rs, workspace.",
      "Crate eksternal: serde, serde_json, clap, chrono.",
      "File I/O: std::fs, BufReader, BufWriter, Path/PathBuf.",
      "Testing dasar: #[test], assert_eq!, cargo test, tests/.",
    ],
    exercises: [
      "Model Rectangle, Account, Student dengan method; enum Command untuk parser.",
      "Rustlings: structs, enums, hashmaps, error_handling, modules.",
    ],
    resources: [
      { label: "Rust by Example", url: "https://doc.rust-lang.org/rust-by-example/" },
    ],
    projects: [
      {
        id: "rs-lvl3-rgrep",
        title: "Project 3A: Mini grep (rgrep)",
        summary: "Cari pola teks di satu/banyak file. Opsi -i, -n, -r lewat clap, output berwarna, ≥10 unit test.",
        folderTree: "rgrep/\n├─ Cargo.toml\n├─ src/main.rs\n├─ src/lib.rs\n└─ tests/cli.rs",
        milestones: [
          "Parse argumen dengan clap (derive).",
          "Dukung -i (case-insensitive), -n (nomor baris), dan -r (rekursif folder).",
          "Tangani file tidak ada tanpa panic + minimal 10 unit test.",
        ],
        passCriteria: "Tidak ada unwrap() di kode produksi, error jelas, ≥10 unit test.",
      },
      {
        id: "rs-lvl3-inventory",
        title: "Project 3B: Inventory / Todo Persisten",
        summary: "CLI manajemen stok (mis. inventaris toko retail): tambah, ubah, hapus, cari, laporan stok menipis, simpan ke data.json.",
        folderTree: "inventory/\n├─ src/model.rs\n├─ src/storage.rs\n├─ src/cli.rs\n├─ src/error.rs\n└─ src/main.rs",
        milestones: [
          "Pisahkan modul model, storage, cli, dan error.",
          "Serialisasi/deserialisasi data.json dengan serde_json.",
          "Gunakan thiserror untuk custom error domain.",
        ],
        passCriteria: "Struktur modul rapi, nol unwrap(), logika inti tercover test.",
      },
    ],
    passCriteria: "Tidak ada unwrap() di kode produksi, semua error punya pesan jelas, struktur modul rapi.",
    archforgeLessonHref: "/learn/rust/b2-inti-rust/rust-struct-enum-match-01",
  },
  {
    level: 4,
    title: "Generics, Trait & Lifetime",
    duration: "2 minggu",
    goal: "Menulis kode reusable & abstrak tanpa kehilangan performa, serta memahami anotasi lifetime.",
    topics: [
      "Generics pada fungsi, struct, enum, impl; monomorphization.",
      "Trait: default method, trait bound, where clause, impl Trait (arg & return).",
      "Trait standar: Debug, Display, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, From/Into, TryFrom, AsRef, Deref, Drop.",
      "#[derive] vs implementasi manual.",
      "Trait object: dyn Trait, Box<dyn Trait>, object safety, static vs dynamic dispatch.",
      "Associated types & constants, operator overloading (Add, Index).",
      "Lifetime: 'a pada fungsi/struct, elision rules, 'static, lifetime bound.",
      "Newtype pattern, marker trait (Send, Sync), blanket implementation.",
    ],
    exercises: [
      "Buat Stack<T>, Queue<T>, fungsi largest<T: PartialOrd>.",
      "Buat struct Parser<'a> yang meminjam &'a str tanpa menyalin.",
      "Rustlings: generics, traits, lifetimes.",
    ],
    resources: [
      { label: "The Rust Book (Bab 10)", url: "https://doc.rust-lang.org/book/ch10-00-generics.html" },
    ],
    projects: [
      {
        id: "rs-lvl4-shapes",
        title: "Project 4A: Shape Library",
        summary: "Trait Shape (area, perimeter, draw) untuk Circle, Rect, Triangle. Bandingkan Vec<Box<dyn Shape>> vs generic static dispatch.",
        milestones: [
          "Implementasikan trait Shape pada Circle, Rect, dan Triangle.",
          "Buat koleksi dinamis Vec<Box<dyn Shape>> dan versi generic.",
          "Bandingkan keduanya dengan benchmark sederhana.",
        ],
        passCriteria: "Bisa menjelaskan kapan memilih impl Trait, generic bound, atau dyn Trait.",
      },
      {
        id: "rs-lvl4-json",
        title: "Project 4B: JSON Parser dari Nol",
        summary: "Tokenizer + recursive-descent parser JSON menghasilkan enum Value. Pakai lifetime agar token meminjam input, error memuat baris & kolom.",
        milestones: [
          "Dukung object, array, string, number, bool, null.",
          "Gunakan lifetime 'a pada tokenizer agar minim alokasi string.",
          "Sertakan minimal 30 unit test termasuk kasus JSON rusak.",
        ],
        passCriteria: "Parser tidak menyalin string tanpa alasan dan ≥30 test lulus.",
      },
    ],
    passCriteria: "Paham static vs dynamic dispatch dan parser meminjam input dengan lifetime.",
    archforgeLessonHref: "/learn/rust/b3-abstraksi/rust-trait-generics-01",
  },
  {
    level: 5,
    title: "Closure, Iterator & Smart Pointer",
    duration: "2 minggu",
    goal: "Menulis Rust idiomatis ala functional dan menguasai kepemilikan data kompleks.",
    topics: [
      "Closure: sintaks, capture (Fn, FnMut, FnOnce), move, mengembalikan closure.",
      "Iterator: trait Iterator, iter/iter_mut/into_iter, adapter (map, filter, enumerate, zip, flat_map, take_while, windows, chunks), consumer (collect, fold, sum, any, all, find), lazy eval.",
      "Smart pointer: Box<T>, Rc<T>, Arc<T>, RefCell<T>, Cell<T>, Weak<T>, pola Rc<RefCell<T>>, reference cycle.",
      "Struktur data rekursif: linked list, binary tree, graph.",
      "Cow<str>, Option::take, mem::swap, mem::replace.",
      "Pattern matching lanjut: guard, binding @, destructuring bersarang, slice pattern.",
    ],
    exercises: [
      "Refactor loop di project lama menjadi iterator chain.",
      "Implementasi linked list tunggal, BST, dan LRU cache.",
    ],
    resources: [
      { label: "Too Many Linked Lists", url: "https://rust-unofficial.github.io/too-many-lists/" },
      { label: "Crafting Interpreters", url: "https://craftinginterpreters.com/" },
    ],
    projects: [
      {
        id: "rs-lvl5-kv",
        title: "Project 5A: Key-Value Store + Persistensi",
        summary: "Perintah SET, GET, DEL, EXPIRE, KEYS dengan snapshot disk, HashMap + BTreeMap indeks TTL, dan REPL interaktif.",
        milestones: [
          "Dukung SET, GET, DEL, KEYS di REPL.",
          "Tambahkan EXPIRE dengan BTreeMap sebagai indeks kedaluwarsa.",
          "Simpan dan muat ulang snapshot dari disk.",
        ],
        passCriteria: "Data & TTL bekerja akurat setelah snapshot dimuat ulang.",
      },
      {
        id: "rs-lvl5-interpreter",
        title: "Project 5B: Interpreter Bahasa Mini",
        summary: "Bahasa mini (variabel, aritmetika, if, while, fungsi) dengan pipeline lexer → parser → AST → evaluator memakai Rc<RefCell<Env>>.",
        milestones: [
          "Bangun lexer & recursive-descent parser menghasilkan AST enum.",
          "Kelola scope variabel dengan Rc<RefCell<Env>>.",
          "Jalankan program rekursif Fibonacci hingga selesai.",
        ],
        passCriteria: "Interpreter bisa menjalankan Fibonacci rekursif; paham Rc vs Arc vs Box.",
      },
    ],
    passCriteria: "Interpreter menjalankan rekursi dan paham kapan memakai Rc vs Arc vs Box.",
    archforgeLessonHref: "/learn/rust/b3-abstraksi/rust-closure-iterator-01",
  },
  {
    level: 6,
    title: "Concurrency",
    duration: "2 minggu",
    goal: "Menulis program paralel bebas data race dan paham jaminan compiler Rust.",
    topics: [
      "std::thread::spawn, join, scope, move closure.",
      "Message passing: mpsc::channel, sync_channel, crossbeam-channel.",
      "Shared state: Mutex<T>, RwLock<T>, Arc<Mutex<T>>, deadlock & poisoning.",
      "Trait Send dan Sync.",
      "Atomic: AtomicUsize, Ordering (Relaxed, Acquire, Release, SeqCst), CAS.",
      "Condvar, Barrier, OnceLock, LazyLock.",
      "Paralelisme data dengan rayon (par_iter).",
      "Thread pool custom vs rayon.",
    ],
    exercises: [
      "Hitung jumlah prima sampai 10 juta serial vs paralel dan ukur speedup.",
      "Selesaikan dining philosophers tanpa deadlock.",
    ],
    resources: [
      { label: "Rust Atomics and Locks", url: "https://marabos.nl/atomics/" },
      { label: "The Rust Book (Bab 16)", url: "https://doc.rust-lang.org/book/ch16-00-concurrency.html" },
    ],
    projects: [
      {
        id: "rs-lvl6-pool",
        title: "Project 6A: Thread Pool Sendiri",
        summary: "ThreadPool::new(n) dan execute(job) memakai channel + Arc<Mutex<Receiver>> dengan graceful shutdown.",
        milestones: [
          "Buat worker threads yang menunggu job dari channel bersama.",
          "Implementasikan Drop untuk mengirim sinyal berhenti dan join semua worker.",
          "Jalankan stress test 1000 job tanpa deadlock.",
        ],
        passCriteria: "Nol data race / deadlock pada stress test 1000 job.",
      },
      {
        id: "rs-lvl6-crawler",
        title: "Project 6B: Web Crawler Paralel",
        summary: "Unduh daftar URL dengan reqwest (blocking) di atas ThreadPool, batasi concurrency, laporan waktu, graceful Ctrl+C.",
        milestones: [
          "Batasi jumlah worker konkuren agar target tidak terbebani.",
          "Simpan hasil & ringkas waktu total + status HTTP.",
          "Tangani Ctrl+C untuk shutdown rapi.",
        ],
        passCriteria: "Paham perbedaan Ordering::Relaxed dan SeqCst dengan contoh.",
      },
    ],
    passCriteria: "Stress test 1000 job bebas deadlock dan paham memory ordering atomic.",
    archforgeLessonHref: "/learn/rust/b5-konkurensi/rust-thread-channel-01",
  },
  {
    level: 7,
    title: "Async dan Networking (Tokio)",
    duration: "2 minggu",
    goal: "Membangun layanan jaringan konkuren ribuan koneksi memakai async/await.",
    topics: [
      "Model async: Future, async fn, .await, state machine.",
      "Runtime Tokio: #[tokio::main], spawn, JoinHandle, select!, join!.",
      "Async I/O: TcpListener, TcpStream, AsyncReadExt/WriteExt, BufReader, tokio-util framing.",
      "Channel async: mpsc, broadcast, watch, oneshot.",
      "Sinkronisasi async: tokio::sync::Mutex, Semaphore, kapan pakai std::sync::Mutex.",
      "Timeout, interval, cancellation, CancellationToken.",
      "Pin, Unpin, Send bound pada future, hindari blocking & menahan lock lewat .await.",
      "Observability dengan tracing & tracing-subscriber.",
    ],
    exercises: [
      "Echo server TCP multi-klien.",
      "Port crawler Level 6 ke async & bandingkan throughput.",
    ],
    resources: [
      { label: "Tokio Tutorial (mini-redis)", url: "https://tokio.rs/tokio/tutorial" },
    ],
    projects: [
      {
        id: "rs-lvl7-chat",
        title: "Project 7: Chat Server TCP Multi-Room",
        summary: "Perintah /nick, /join room, /msg user, /quit, broadcast per room, heartbeat, timeout idle, tracing, client CLI.",
        milestones: [
          "Tangani banyak klien TCP dengan tokio::spawn + broadcast channel per room.",
          "Tambahkan /nick, /join, /msg, /quit dan heartbeat timeout.",
          "Uji beban dengan 500 klien simulasi + pastikan tidak ada task bocor.",
        ],
        passCriteria: "Nol task bocor saat klien putus, shutdown bersih Ctrl+C.",
      },
    ],
    passCriteria: "500 klien stabil, shutdown bersih, paham bahaya menahan MutexGuard lewat .await.",
    archforgeLessonHref: "/learn/rust/b5-konkurensi/rust-async-tokio-01",
  },
  {
    level: 8,
    title: "Backend Produksi (Axum + Postgres)",
    duration: "3 minggu",
    goal: "Membangun REST API siap produksi dengan database, auth, test, dan Docker.",
    topics: [
      "Axum: router, handler, extractor (Path, Query, Json, State), middleware tower.",
      "PostgreSQL + SQLx: query terverifikasi compile-time, migrasi, pool, transaksi, indeks, N+1.",
      "Auth: argon2, JWT, session, middleware auth, RBAC.",
      "Validasi input (validator), serde, error IntoResponse.",
      "Konfigurasi env/dotenvy, logging tracing terstruktur.",
      "Dokumentasi API OpenAPI (utoipa).",
      "Integration test dengan database uji & reqwest.",
      "Dockerfile multi-stage + cargo-chef, health check, CI GitHub Actions.",
      "Caching, rate limiting (token bucket), pagination, idempotency key.",
    ],
    exercises: [
      "CRUD 1 tabel lalu tambahkan relasi & transaksi atomik.",
      "Tambahkan middleware rate limiter token bucket.",
    ],
    resources: [
      { label: "Axum GitHub", url: "https://github.com/tokio-rs/axum" },
      { label: "SQLx GitHub", url: "https://github.com/launchbadge/sqlx" },
      { label: "Zero To Production In Rust", url: "https://www.zero2prod.com/" },
    ],
    projects: [
      {
        id: "rs-lvl8-mariban",
        title: "Project 8: REST API Sistem Toko Retail",
        summary: "Backend toko: produk, stok, transaksi atomik, pelanggan, peran admin/kasir, JWT, pagination, OpenAPI, Docker Compose, CI.",
        milestones: [
          "Rancang migrasi SQLx dengan indeks pada kolom pencarian utama.",
          "Implementasikan login argon2 + JWT dan middleware RBAC (admin vs kasir).",
          "Pastikan transaksi penjualan mengurangi stok secara atomik.",
          "Tambahkan utoipa OpenAPI, Dockerfile multi-stage (<100 MB), & CI test.",
        ],
        passCriteria: "Semua endpoint teruji, query pencarian berindeks, error aman, image <100 MB.",
      },
    ],
    passCriteria: "Endpoint teruji otomatis, error tidak bocorkan detail internal, container <100 MB.",
    archforgeLessonHref: "/learn/rust/b6-sistem-web/rust-axum-serde-sqlx-01",
  },
  {
    level: 9,
    title: "Unsafe, FFI & Macro",
    duration: "2 minggu",
    goal: "Memahami dasar di balik safety Rust dan memperluas bahasa lewat macro.",
    topics: [
      "5 kemampuan unsafe, membungkus unsafe dalam API safe, invarian.",
      "Raw pointer *const T/*mut T, NonNull, MaybeUninit, ManuallyDrop, PhantomData, repr(C)/repr(transparent).",
      "Undefined behavior & deteksi: Miri, AddressSanitizer.",
      "FFI: extern \"C\", #[no_mangle], cbindgen, bindgen, CString/CStr.",
      "Integrasi Flutter: flutter_rust_bridge atau dart:ffi manual.",
      "Macro deklaratif (macro_rules!), repetisi, hygiene.",
      "Macro prosedural (derive/attribute/fn-like) dengan syn, quote, proc-macro2.",
      "WebAssembly: wasm-bindgen, wasm-pack, wasm32.",
    ],
    exercises: [
      "Implementasi Vec<T> sederhana dengan unsafe lalu uji di Miri.",
      "Tulis macro hashmap!{ k => v } dan my_vec!.",
    ],
    resources: [
      { label: "The Rustonomicon", url: "https://doc.rust-lang.org/nomicon/" },
      { label: "Miri", url: "https://github.com/rust-lang/miri" },
      { label: "flutter_rust_bridge", url: "https://github.com/fzyzcjy/flutter_rust_bridge" },
    ],
    projects: [
      {
        id: "rs-lvl9-flutter-ffi",
        title: "Project 9A: Library Rust Dipakai dari Flutter",
        summary: "Crate komputasi berat (mis. agregasi transaksi / indikator teknikal saham) diekspos ke Flutter desktop & Android via FFI.",
        milestones: [
          "Tulis fungsi murni Rust + benchmark terhadap Dart murni.",
          "Ekspos API aman lewat flutter_rust_bridge / dart:ffi.",
          "Pastikan nol kebocoran memori lintas batas FFI.",
        ],
        passCriteria: "Perbandingan kecepatan terukur dan bebas memory leak.",
      },
      {
        id: "rs-lvl9-builder-macro",
        title: "Project 9B: Proc-Macro #[derive(Builder)]",
        summary: "Macro prosedural pembuat builder pattern lengkap dengan pesan error compile-time jelas & test trybuild.",
        milestones: [
          "Parse AST struct dengan syn dan hasilkan impl Builder memakai quote.",
          "Tambahkan validasi field wajib & error span jelas.",
          "Uji kasus sukses & gagal kompilasi dengan trybuild.",
        ],
        passCriteria: "Semua unsafe punya komentar // SAFETY: dan lolos Miri.",
      },
    ],
    passCriteria: "Semua unsafe terdokumentasi // SAFETY:, lolos Miri, dan tanpa leak lintas FFI.",
    archforgeLessonHref: "/learn/rust/b6-sistem-web/rust-wasm-ffi-unsafe-01",
  },
  {
    level: 10,
    title: "Performa, Testing & Systems",
    duration: "3 minggu",
    goal: "Mengukur, mengoptimasi, dan menguji kode Rust seperti engineer senior.",
    topics: [
      "Profiling: criterion, flamegraph, perf, cargo-llvm-lines, optimasi ukuran binary (opt-level, lto, strip).",
      "Optimasi: with_capacity, SmallVec, arena, cache locality, SIMD dasar, #[inline], SoA, bytes::Bytes.",
      "Testing lanjut: proptest, cargo-fuzz, insta (snapshot), mocking via trait, cargo-nextest, cargo-llvm-cov.",
      "Kualitas: clippy pedantic, cargo-deny, cargo-audit, semver, cargo-semver-checks.",
      "Desain API: builder, typestate pattern, newtype, doctest.",
      "Systems: mmap (memmap2), epoll/io_uring konsep, signal, no_std & embedded dasar.",
      "Struktur data lanjut: B-tree, skip list, LSM-tree, bloom filter, WAL.",
      "Publikasi crate ke crates.io.",
    ],
    exercises: [
      "Profil project 3B atau 5A, temukan 3 bottleneck, optimasi & ukur ulang.",
      "Fuzz parser JSON Level 4B selama 1 jam tanpa crash.",
    ],
    resources: [
      { label: "crates.io", url: "https://crates.io/" },
      { label: "Comprehensive Rust (Google)", url: "https://google.github.io/comprehensive-rust/" },
    ],
    projects: [
      {
        id: "rs-lvl10-lsm",
        title: "Project 10: Database Engine Mini (LSM-Tree)",
        summary: "Storage engine dengan WAL, memtable (skip list/BTreeMap), flush ke SSTable, compaction, bloom filter, recovery crash, benchmark & fuzzing.",
        milestones: [
          "Implementasikan WAL append-only + memtable BTreeMap.",
          "Tambahkan flush SSTable, bloom filter, dan compaction sederhana.",
          "Sertakan server TCP (dari Level 7), benchmark criterion, proptest, dan fuzzing.",
        ],
        passCriteria: "Data konsisten pasca crash simulasi, ada laporan benchmark sebelum/sesudah, doctest lengkap.",
      },
    ],
    passCriteria: "Konsisten pasca crash, ada benchmark terukur, dan dokumentasi doctest lengkap.",
  },
];

export const RUST_CAPSTONES = [
  {
    id: "cap-stock",
    title: "A. Platform Analisis Saham",
    skills: "Async scraping, Postgres, indikator teknikal, API Axum, FFI ke Flutter",
    result: "Backend Rust + app Flutter yang menampilkan sinyal dan backtest.",
  },
  {
    id: "cap-store",
    title: "B. Sistem Toko Offline-First",
    skills: "Sinkronisasi data, SQLite lokal, REST API, resolusi konflik, Docker",
    result: "Server sinkronisasi + klien Flutter untuk toko.",
  },
  {
    id: "cap-media",
    title: "C. Pipeline Media",
    skills: "Proses video/gambar, queue job, worker paralel, storage lokal, API",
    result: "Job runner batch video dengan progres real-time.",
  },
];

export const RUST_CAPSTONE_REQUIREMENTS = [
  "Workspace Cargo dengan minimal 3 crate (core library, server, CLI atau FFI).",
  "CI GitHub Actions: fmt, clippy, test, build rilis.",
  "Cakupan test logika inti + minimal 1 integration test end-to-end.",
  "README lengkap: diagram arsitektur, cara menjalankan, dan keputusan desain.",
  "Observability: logging tracing dan endpoint /health.",
  "Satu optimasi terukur (benchmark sebelum dan sesudah).",
];

export const RUST_SCHEDULE = [
  { week: "1", level: "Level 0 & 1" },
  { week: "2", level: "Level 2" },
  { week: "3–4", level: "Level 3" },
  { week: "5–6", level: "Level 4" },
  { week: "7–8", level: "Level 5" },
  { week: "9–10", level: "Level 6" },
  { week: "11–12", level: "Level 7" },
  { week: "13–15", level: "Level 8" },
  { week: "16–17", level: "Level 9" },
  { week: "18–20", level: "Level 10" },
  { week: "21–24", level: "Capstone" },
];

export const RUST_RESOURCES = [
  { title: "The Rust Programming Language", desc: "Referensi utama dasar sampai menengah.", url: "https://doc.rust-lang.org/book/" },
  { title: "Rust by Example", desc: "Contoh ringkas setiap fitur bahasa.", url: "https://doc.rust-lang.org/rust-by-example/" },
  { title: "Rustlings", desc: "Latihan kecil dengan umpan balik compiler.", url: "https://github.com/rust-lang/rustlings" },
  { title: "Exercism Rust Track", desc: "Latihan terstruktur dengan mentoring.", url: "https://exercism.org/tracks/rust" },
  { title: "Comprehensive Rust (Google)", desc: "Kursus 4 hari, termasuk Android & concurrency.", url: "https://google.github.io/comprehensive-rust/" },
  { title: "Rust for Rustaceans", desc: "Buku level menengah ke expert (Jon Gjengset).", url: "https://nostarch.com/rust-rustaceans" },
  { title: "The Rustonomicon", desc: "Unsafe dan layout memori tingkat rendah.", url: "https://doc.rust-lang.org/nomicon/" },
  { title: "Rust Atomics and Locks", desc: "Concurrency & atomics mendalam.", url: "https://marabos.nl/atomics/" },
  { title: "Tokio Tutorial", desc: "Async & networking lewat mini-redis.", url: "https://tokio.rs/tokio/tutorial" },
  { title: "Zero To Production In Rust", desc: "Membangun backend produksi nyata.", url: "https://www.zero2prod.com/" },
  { title: "Jon Gjengset (YouTube)", desc: "Live coding Rust tingkat lanjut.", url: "https://www.youtube.com/@jonhoo" },
  { title: "This Week in Rust", desc: "Berita mingguan ekosistem Rust.", url: "https://this-week-in-rust.org/" },
];

export const RUST_EXPERT_CHECKLIST = [
  "Menjelaskan ownership, borrowing, dan lifetime dengan contoh kode yang gagal compile",
  "Mendesain error type sendiri dengan thiserror dan memakai ? secara idiomatis",
  "Memilih antara generic, impl Trait, dan dyn Trait dengan alasan",
  "Menulis iterator chain yang jelas dan membuat iterator sendiri",
  "Menulis program multithread dan async tanpa data race, deadlock, atau task bocor",
  "Membangun REST API dengan database, auth, test, dan CI yang berjalan",
  "Menulis unsafe yang terbungkus API safe dan lolos Miri",
  "Menulis macro deklaratif dan prosedural",
  "Memprofil dan mengoptimasi dengan angka benchmark",
  "Mempublikasikan minimal satu crate di crates.io",
  "Berkontribusi minimal satu PR ke project open source Rust",
  "Menyelesaikan satu capstone dengan dokumentasi lengkap",
];
