import type { LessonInteractiveConfig } from "@/types/interactive";

export const PHASE3_PYTHON_RUST_FEATURES: Record<string, LessonInteractiveConfig> = {
  // --- TRACK A: PYTHON (5 remaining) ---
  "python-fungsi-01": {
    lessonId: "python-fungsi-01",
    engine: "flow-simulator",
    featureTitle: "Pabrik Mini (Alur Argumen → Return)",
    tagline: "Lihat perbedaan fungsi murni (pure) vs fungsi dengan efek samping saat menerima input dan mengembalikan nilai.",
    payload: {
      nodes: [
        { id: "caller", label: "Pemanggil", sublabel: "hitung_diskon(100_000, 20)", kind: "client" },
        { id: "params", label: "Parameter", sublabel: "harga, persen=10", kind: "gateway" },
        { id: "body", label: "Blok Fungsi", sublabel: "harga * (100 - persen) / 100", kind: "worker" },
        { id: "ret", label: "Return Value", sublabel: "80000.0", kind: "server" },
      ],
      modes: [
        {
          id: "pure",
          label: "Pure Function (Ideal)",
          badge: "Aman",
          activePath: ["caller", "params", "body", "ret"],
          packetLabel: "100_000 → 80_000",
          metrics: [
            { label: "Efek Samping", value: "0", tone: "good" },
            { label: "Mudah Di-test", value: "Ya", tone: "good" },
          ],
          explanation: "Fungsi murni selalu mengembalikan hasil yang sama untuk input yang sama tanpa mengubah variabel global.",
        },
        {
          id: "default-mut",
          label: "Jebakan Default List ([])",
          badge: "Bug Klasik",
          activePath: ["caller", "params", "body"],
          droppedAtNodeId: "body",
          packetLabel: "items.append(x) bocor!",
          metrics: [
            { label: "Efek Samping", value: "State Bocor", tone: "bad" },
            { label: "Solusi", value: "items=None", tone: "warn" },
          ],
          explanation: "Di Python, default argument mutable (`def f(a=[])`) hanya dievaluasi SEKALI saat definisi fungsi! Selalu gunakan `a=None`.",
        },
      ],
    },
  },
  "python-oop-01": {
    lessonId: "python-oop-01",
    engine: "step-runner",
    featureTitle: "Ternak Monster (Instance & self)",
    tagline: "Lacak bagaimana `self` menunjuk ke objek berbeda di heap saat method dipanggil.",
    payload: {
      language: "python",
      frames: [
        {
          code: "class Monster:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp\n\nm1 = Monster('Slime', 30)\nm2 = Monster('Goblin', 50)\nm1.hp -= 10",
          activeLine: 6,
          description: "Membuat instance pertama m1 ('Slime').",
          leftTitle: "Variabel Referensi",
          leftItems: [{ id: "m1", name: "m1", type: "Monster*", value: "0xA1", tone: "orange" }],
          rightTitle: "Objek di Heap",
          rightItems: [{ id: "h1", name: "0xA1 (Monster)", value: "name='Slime', hp=30", tone: "green" }],
          insight: "__init__ otomatis menerima instance baru sebagai parameter `self`.",
        },
        {
          code: "class Monster:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp\n\nm1 = Monster('Slime', 30)\nm2 = Monster('Goblin', 50)\nm1.hp -= 10",
          activeLine: 7,
          description: "Membuat instance kedua m2 ('Goblin') di alamat heap terpisah.",
          leftTitle: "Variabel Referensi",
          leftItems: [
            { id: "m1", name: "m1", type: "Monster*", value: "0xA1", tone: "neutral" },
            { id: "m2", name: "m2", type: "Monster*", value: "0xB2", tone: "orange" },
          ],
          rightTitle: "Objek di Heap",
          rightItems: [
            { id: "h1", name: "0xA1", value: "name='Slime', hp=30", tone: "green" },
            { id: "h2", name: "0xB2", value: "name='Goblin', hp=50", tone: "blue" },
          ],
          insight: "Setiap instance punya ruang atributnya sendiri; mengubah m1 tidak memengaruhi m2.",
        },
        {
          code: "class Monster:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp\n\nm1 = Monster('Slime', 30)\nm2 = Monster('Goblin', 50)\nm1.hp -= 10",
          activeLine: 8,
          description: "Mengurangi hp milik m1 sebesar 10.",
          leftTitle: "Variabel Referensi",
          leftItems: [
            { id: "m1", name: "m1", type: "Monster*", value: "0xA1", tone: "orange" },
            { id: "m2", name: "m2", type: "Monster*", value: "0xB2", tone: "neutral" },
          ],
          rightTitle: "Objek di Heap",
          rightItems: [
            { id: "h1", name: "0xA1", value: "name='Slime', hp=20", badge: "berubah", tone: "orange" },
            { id: "h2", name: "0xB2", value: "name='Goblin', hp=50", tone: "blue" },
          ],
          insight: "Enkapsulasi menjaga state tiap objek tetap terisolasi dan mudah dinalar.",
        },
      ],
    },
  },
  "python-decorator-typehints-01": {
    lessonId: "python-decorator-typehints-01",
    engine: "drag-build",
    featureTitle: "Pasang Armor (Urutan Eksekusi Decorator)",
    tagline: "Susun urutan pembungkusan fungsi saat decorator `@timer` dan `@auth_required` dipasang.",
    payload: {
      instruction: "Urutkan aliran eksekusi saat fungsi ber-decorator dipanggil:",
      items: [
        { id: "wrap", label: "1. Wrapper decorator menerima (*args, **kwargs)", hint: "Gerbang masuk fungsi" },
        { id: "before", label: "2. Logika sebelum (catat waktu mulai / cek token)", hint: "Pre-processing" },
        { id: "call", label: "3. Panggil fungsi asli: result = func(*args, **kwargs)", hint: "Eksekusi inti" },
        { id: "after", label: "4. Logika sesudah (hitung durasi / catat log)", hint: "Post-processing" },
        { id: "ret", label: "5. Kembalikan result ke pemanggil", hint: "Jangan lupa return!" },
      ],
      correctOrder: ["wrap", "before", "call", "after", "ret"],
      explanation: "Decorator membungkus fungsi asli tanpa mengubah isinya — gunakan `@functools.wraps(func)` agar metadata dan docstring tetap utuh.",
    },
  },
  "python-async-regex-http-01": {
    lessonId: "python-async-regex-http-01",
    engine: "live-preview",
    featureTitle: "Jaring Ikan Data (Concurrency vs Latensi)",
    tagline: "Bandingkan waktu fetch banyak URL secara sinkron (sequential) vs `asyncio.gather`.",
    payload: {
      preset: "capacity",
      controls: [
        { id: "dau", label: "Jumlah Endpoint / Batch", min: 1, max: 30, step: 1, defaultValue: 10 },
        { id: "req", label: "Request Paralel / Batch", min: 5, max: 60, step: 5, defaultValue: 20 },
        { id: "kb", label: "Ukuran JSON Response", min: 1, max: 32, step: 1, defaultValue: 4, unit: "KB" },
      ],
      explanation: "Untuk tugas I/O-bound seperti HTTP API scraping, `asyncio.gather` menjalankan banyak request bersamaan tanpa menunggu satu per satu selesai.",
    },
  },
  "python-pandas-matplotlib-01": {
    lessonId: "python-pandas-matplotlib-01",
    engine: "live-preview",
    featureTitle: "Detektif Data (Filter & Threshold Outlier)",
    tagline: "Sesuaikan threshold filter DataFrame untuk melihat pengaruhnya terhadap akurasi analisis bisnis.",
    payload: {
      preset: "ml-threshold",
      controls: [
        { id: "threshold", label: "Batas Persentil Filter", min: 10, max: 95, step: 5, defaultValue: 75, unit: "%" },
      ],
      explanation: "Di pandas, selalu periksa data hilang (`isna().sum()`) dan distribusi outlier sebelum menghitung rata-rata agar metrik tidak menyesatkan.",
    },
  },

  // --- TRACK B: RUST (6 remaining) ---
  "rust-struct-enum-match-01": {
    lessonId: "rust-struct-enum-match-01",
    engine: "drag-build",
    featureTitle: "Kota Match (Exhaustive Pattern Matching)",
    tagline: "Susun blok `enum` + `match` Rust yang aman dan lengkap sehingga compiler menjamin tidak ada kasus terlewat.",
    payload: {
      instruction: "Susun tahapan memodelkan status pesanan dengan Enum + Match di Rust:",
      items: [
        { id: "enum", label: "1. Definisi enum OrderState { Pending, Paid(u64), Shipped(String) }", hint: "Algebraic Data Type" },
        { id: "match", label: "2. Buka ekspresi match state { ... }", hint: "Pemeriksaan exhaustive" },
        { id: "arm1", label: "3. OrderState::Pending => \"Menunggu pembayaran\"", hint: "Tangani varian kosong" },
        { id: "arm2", label: "4. OrderState::Paid(rp) => format!(\"Lunas Rp{rp}\")", hint: "Destructure payload angka" },
        { id: "arm3", label: "5. OrderState::Shipped(resi) => format!(\"Resi {resi}\")", hint: "Semua varian tertutup!" },
      ],
      correctOrder: ["enum", "match", "arm1", "arm2", "arm3"],
      explanation: "Berbeda dari switch biasa, `match` di Rust memaksa semua varian enum ditangani — menambah varian baru otomatis memunculkan error di semua tempat yang lupa di-update.",
    },
  },
  "rust-trait-generics-01": {
    lessonId: "rust-trait-generics-01",
    engine: "drag-build",
    featureTitle: "Pasang Skill (Trait & Monomorphization)",
    tagline: "Rakit definisi Trait, implementasi untuk Struct, dan fungsi generic dengan trait bound.",
    payload: {
      instruction: "Urutkan potongan kode Trait & Generics Rust dari kontrak hingga pemanggilan:",
      items: [
        { id: "trait", label: "1. trait Summarize { fn summary(&self) -> String; }", hint: "Definisikan kontrak perilaku" },
        { id: "struct", label: "2. struct Article { title: String }", hint: "Tipe data konkret" },
        { id: "impl", label: "3. impl Summarize for Article { ... }", hint: "Implementasikan trait" },
        { id: "fn", label: "4. fn notify<T: Summarize>(item: &T) { println!(\"{}\", item.summary()); }", hint: "Zero-cost static dispatch" },
      ],
      correctOrder: ["trait", "struct", "impl", "fn"],
      explanation: "Compiler Rust melakukan monomorphization: fungsi generic `<T: Summarize>` dikompilasi menjadi kode khusus per tipe tanpa overhead runtime.",
    },
  },
  "rust-koleksi-modul-01": {
    lessonId: "rust-koleksi-modul-01",
    engine: "drag-build",
    featureTitle: "Tata Gudang (Struktur Crate & Modul)",
    tagline: "Susun hierarki modul Rust yang rapi agar `lib.rs`, `model`, `storage`, dan `main.rs` terpisah bersih.",
    payload: {
      instruction: "Susun urutan struktur modul crate Rust dari inti domain hingga binary entry:",
      items: [
        { id: "model", label: "1. src/model.rs — definisi struct & enum domain (pub)", hint: "Data inti" },
        { id: "storage", label: "2. src/storage.rs — simpan/baca JSON memakai model", hint: "Lapisan persistensi" },
        { id: "lib", label: "3. src/lib.rs — deklarasi `pub mod model; pub mod storage;`", hint: "Library API crate" },
        { id: "main", label: "4. src/main.rs — CLI entry point yang memanggil library crate", hint: "Tipis & mudah dites" },
      ],
      correctOrder: ["model", "storage", "lib", "main"],
      explanation: "Menaruh logika bisnis di `lib.rs` dan menjaga `main.rs` tetap tipis memungkinkan seluruh fitur diuji langsung lewat integration test di folder `tests/`.",
    },
  },
  "rust-testing-docs-01": {
    lessonId: "rust-testing-docs-01",
    engine: "swipe-card",
    featureTitle: "Boss Test (Unit, Integration & Doctest)",
    tagline: "Tentukan jenis test atau atribut Rust yang paling tepat untuk setiap skenario pengujian!",
    payload: {
      cards: [
        {
          id: "t1",
          prompt: "Kamu ingin menguji fungsi private (non-`pub`) di dalam file `src/parser.rs`. Di mana test diletakkan?",
          leftLabel: "mod tests di file yang sama",
          rightLabel: "Folder tests/ terpisah",
          correctSide: "left",
          explanation: "Unit test dalam `#[cfg(test)] mod tests` bisa mengakses fungsi private, sedangkan `tests/` hanya bisa melihat API `pub`.",
        },
        {
          id: "t2",
          prompt: "Fungsi `divide(10, 0)` seharusnya memicu `panic!`. Atribut apa yang dipakai pada fungsi test?",
          leftLabel: "#[should_panic]",
          rightLabel: "#[ignore]",
          correctSide: "left",
          explanation: "`#[should_panic(expected = \"...\")]` memverifikasi bahwa kode benar-benar panic pada kondisi terlarang.",
        },
        {
          id: "t3",
          prompt: "Kamu menulis contoh kode di dalam komentar `///` di atas fungsi publik. Apakah `cargo test` ikut menjalankannya?",
          leftLabel: "Ya, sebagai Doctest!",
          rightLabel: "Tidak, hanya komentar",
          correctSide: "left",
          explanation: "Doctest di Rust otomatis dikompilasi dan dijalankan oleh `cargo test` sehingga dokumentasi tidak pernah basi!",
        },
      ],
    },
  },
  "rust-axum-serde-sqlx-01": {
    lessonId: "rust-axum-serde-sqlx-01",
    engine: "flow-simulator",
    featureTitle: "Bangun Loket API (Axum + Serde + SQLx)",
    tagline: "Telusuri perjalanan request HTTP JSON melewati Router Axum, Extractor Serde, hingga query terverifikasi SQLx.",
    payload: {
      nodes: [
        { id: "client", label: "HTTP Client", sublabel: "POST /products", kind: "client" },
        { id: "axum", label: "Axum Router", sublabel: "Tower Middleware", kind: "gateway" },
        { id: "serde", label: "Json<Payload>", sublabel: "Serde Deserialize", kind: "worker" },
        { id: "sqlx", label: "SQLx Pool", sublabel: "Compile-time SQL", kind: "db" },
      ],
      modes: [
        {
          id: "ok",
          label: "Payload Valid (201 Created)",
          badge: "Sukses",
          activePath: ["client", "axum", "serde", "sqlx"],
          packetLabel: "JSON → Struct → INSERT",
          metrics: [
            { label: "HTTP Status", value: "201", tone: "good" },
            { label: "Type Safety", value: "100%", tone: "good" },
          ],
          explanation: "Extractor `Json<T>` langsung mem-parse body menjadi struct Rust sebelum handler berjalan, lalu SQLx mengeksekusi query parameterized aman dari SQL injection.",
        },
        {
          id: "bad-json",
          label: "Field Kurang / Tipe Salah",
          badge: "422 Unprocessable",
          activePath: ["client", "axum", "serde"],
          droppedAtNodeId: "serde",
          packetLabel: "Serde Reject → 422",
          metrics: [
            { label: "HTTP Status", value: "422", tone: "warn" },
            { label: "Beban ke DB", value: "0 Query", tone: "good" },
          ],
          explanation: "Permintaan rusak otomatis ditolak oleh Extractor sebelum menyentuh database — menghemat koneksi pool dan mencegah data kotor.",
        },
      ],
    },
  },
  "rust-wasm-ffi-unsafe-01": {
    lessonId: "rust-wasm-ffi-unsafe-01",
    engine: "swipe-card",
    featureTitle: "Zona Berbahaya (Aturan `unsafe` & FFI)",
    tagline: "Uji instingmu: apakah aksi ini butuh blok `unsafe` atau aman di Safe Rust?",
    payload: {
      cards: [
        {
          id: "u1",
          prompt: "Mendereferensi raw pointer `*const i32` dari fungsi C lewat FFI.",
          leftLabel: "Wajib unsafe + // SAFETY:",
          rightLabel: "Aman di Safe Rust",
          correctSide: "left",
          explanation: "Raw pointer bisa null atau dangling; dereferensinya termasuk 1 dari 5 superpower `unsafe` dan wajib disertai komentar `// SAFETY:`.",
        },
        {
          id: "u2",
          prompt: "Membuat raw pointer `let p = &x as *const i32;` tanpa mendereferensinya.",
          leftLabel: "Wajib unsafe",
          rightLabel: "Aman di Safe Rust",
          correctSide: "right",
          explanation: "Membuat raw pointer aman dilakukan di Safe Rust — bahaya Undefined Behavior baru muncul saat pointer di-dereference.",
        },
        {
          id: "u3",
          prompt: "Alat resmi Rust untuk mendeteksi Undefined Behavior dan pelanggaran aliasing pada kode `unsafe`?",
          leftLabel: "Miri (cargo miri test)",
          rightLabel: "cargo fmt",
          correctSide: "left",
          explanation: "Miri mengeksekusi kode Rust di interpreter khusus untuk menangkap UB, use-after-free, dan data race sebelum rilis.",
        },
      ],
    },
  },
};
