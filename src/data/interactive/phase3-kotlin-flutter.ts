import type { LessonInteractiveConfig } from "@/types/interactive";

export const PHASE3_KOTLIN_FLUTTER_FEATURES: Record<string, LessonInteractiveConfig> = {
  // --- TRACK C: KOTLIN & JETPACK COMPOSE (10 remaining) ---
  "kotlin-fungsi-alur-01": {
    lessonId: "kotlin-fungsi-alur-01",
    engine: "flow-simulator",
    featureTitle: "Mesin Arcade (Expression `when` & `if`)",
    tagline: "Lihat bagaimana `when` di Kotlin mengembalikan nilai langsung sebagai ekspresi tanpa boilerplate switch.",
    payload: {
      nodes: [
        { id: "in", label: "Input Skor", sublabel: "score: Int", kind: "client" },
        { id: "when", label: "when (score)", sublabel: "Range & Branch", kind: "gateway" },
        { id: "grade", label: "Return String", sublabel: "\"S\" / \"A\" / \"B\"", kind: "server" },
      ],
      modes: [
        {
          id: "s-rank",
          label: "score = 95 (in 90..100)",
          badge: "Rank S",
          activePath: ["in", "when", "grade"],
          packetLabel: "95 → \"Rank S\"",
          metrics: [
            { label: "Boilerplate break", value: "0", tone: "good" },
            { label: "Exhaustive", value: "Ya", tone: "good" },
          ],
          explanation: "`when` di Kotlin tidak butuh `break` dan bisa langsung di-assign ke `val grade = when (score) { ... }`.",
        },
        {
          id: "else",
          label: "score = 40 (cabang else)",
          badge: "Fallback",
          activePath: ["in", "when", "grade"],
          packetLabel: "40 → \"Coba Lagi\"",
          metrics: [
            { label: "Cabang", value: "else", tone: "warn" },
            { label: "Null Safety", value: "Terjamin", tone: "good" },
          ],
          explanation: "Jika `when` dipakai sebagai ekspresi (mengembalikan nilai), cabang `else` wajib ada kecuali tipe inputnya `enum` atau `sealed class`.",
        },
      ],
    },
  },
  "kotlin-class-sealed-01": {
    lessonId: "kotlin-class-sealed-01",
    engine: "swipe-card",
    featureTitle: "Koleksi Kartu (Data Class vs Sealed Class)",
    tagline: "Pilih tipe class Kotlin yang paling tepat untuk setiap kasus pemodelan data!",
    payload: {
      cards: [
        {
          id: "kc1",
          prompt: "Model `User(id, name)` yang butuh `equals()`, `hashCode()`, `toString()`, dan `copy()` otomatis.",
          leftLabel: "data class",
          rightLabel: "sealed interface",
          correctSide: "left",
          explanation: "`data class` otomatis menghasilkan `equals`, `hashCode`, `toString`, dan `copy` untuk immutable value objects.",
        },
        {
          id: "kc2",
          prompt: "State layar UI yang hanya boleh salah satu dari: `Loading`, `Success(data)`, atau `Error(msg)`.",
          leftLabel: "data class biasa",
          rightLabel: "sealed interface / class",
          correctSide: "right",
          explanation: "`sealed` membatasi subkelas pada waktu kompilasi sehingga ekspresi `when` otomatis exhaustive tanpa `else`!",
        },
        {
          id: "kc3",
          prompt: "Mengubah hanya field `name` pada objek immutable `user` tanpa memutasi objek aslinya.",
          leftLabel: "user.copy(name = \"Budi\")",
          rightLabel: "user.name = \"Budi\"",
          correctSide: "left",
          explanation: "`copy()` membuat salinan baru dengan properti terpilih berubah, sangat cocok dengan state Compose yang immutable.",
        },
      ],
    },
  },
  "kotlin-lambda-koleksi-01": {
    lessonId: "kotlin-lambda-koleksi-01",
    engine: "drag-build",
    featureTitle: "Dapur Filter (Collection Pipeline Kotlin)",
    tagline: "Susun rantai operasi koleksi Kotlin untuk mengambil 3 produk termurah yang sedang tersedia.",
    payload: {
      instruction: "Urutkan pipeline koleksi Kotlin dari awal sampai output:",
      items: [
        { id: "seq", label: "1. products.asSequence()", hint: "Aktifkan evaluasi lazy" },
        { id: "fil", label: "2. .filter { it.inStock }", hint: "Buang barang habis" },
        { id: "sort", label: "3. .sortedBy { it.price }", hint: "Urutkan dari termurah" },
        { id: "take", label: "4. .take(3).toList()", hint: "Ambil 3 teratas & materialisasi" },
      ],
      correctOrder: ["seq", "fil", "sort", "take"],
      explanation: "Memakai `.asSequence()` pada koleksi besar menghindari pembuatan list sementara di setiap langkah `filter` dan `map`.",
    },
  },
  "kotlin-generics-delegation-dsl-01": {
    lessonId: "kotlin-generics-delegation-dsl-01",
    engine: "live-preview",
    featureTitle: "Bangun Level (Type-Safe DSL & Delegation)",
    tagline: "Eksperimen dengan parameter konfigurasi komponen ala Kotlin DSL (`card { padding = 16; radius = 12 }`).",
    payload: {
      preset: "ui-card",
      controls: [
        { id: "padding", label: "dsl.padding", min: 8, max: 28, step: 2, defaultValue: 16, unit: "dp" },
        { id: "radius", label: "dsl.cornerRadius", min: 0, max: 24, step: 2, defaultValue: 14, unit: "dp" },
        { id: "fontSize", label: "dsl.textSize", min: 12, max: 18, step: 1, defaultValue: 14, unit: "sp" },
      ],
      explanation: "Lambda with receiver (`Block.() -> Unit`) memungkinkan kita membangun DSL yang ekspresif dan type-safe seperti Jetpack Compose & Gradle Kotlin DSL.",
    },
  },
  "kotlin-coroutines-flow-01": {
    lessonId: "kotlin-coroutines-flow-01",
    engine: "flow-simulator",
    featureTitle: "Sungai Data (Coroutines & Flow)",
    tagline: "Amati aliran data reaktif dari API (`Dispatchers.IO`) melewati operator Flow menuju UI (`Dispatchers.Main`).",
    payload: {
      nodes: [
        { id: "io", label: "Dispatchers.IO", sublabel: "suspend fetch()", kind: "db" },
        { id: "flow", label: "Flow<UiState>", sublabel: "map / debounce", kind: "queue" },
        { id: "vm", label: "StateFlow", sublabel: "viewModelScope", kind: "server" },
        { id: "ui", label: "Compose UI", sublabel: "collectAsState()", kind: "client" },
      ],
      modes: [
        {
          id: "stream",
          label: "Aliran Normal (Non-Blocking)",
          badge: "60 FPS",
          activePath: ["io", "flow", "vm", "ui"],
          packetLabel: "Emit → Transform → Render",
          metrics: [
            { label: "Main Thread", value: "Bebas Lag", tone: "good" },
            { label: "Auto Cancel", value: "Structured", tone: "good" },
          ],
          explanation: "Structured concurrency memastikan saat layar ditutup (`viewModelScope` dibatalkan), semua coroutine & flow ikut berhenti tanpa memory leak.",
        },
        {
          id: "cancel",
          label: "User Pindah Layar (Cancel)",
          badge: "Clean Stop",
          activePath: ["io", "flow"],
          droppedAtNodeId: "flow",
          packetLabel: "CancellationException",
          metrics: [
            { label: "Leak", value: "0", tone: "good" },
            { label: "Resource", value: "Dibebaskan", tone: "good" },
          ],
          explanation: "Pembatalan kooperatif langsung menghentikan pemrosesan yang tidak lagi dibutuhkan UI.",
        },
      ],
    },
  },
  "kotlin-testing-gradle-ktor-01": {
    lessonId: "kotlin-testing-gradle-ktor-01",
    engine: "flow-simulator",
    featureTitle: "Pipeline Build (Gradle + Ktor + JUnit)",
    tagline: "Ikuti alur request masuk ke Ktor Server dan verifikasi otomatis lewat Gradle test pipeline.",
    payload: {
      nodes: [
        { id: "gradle", label: "Gradle Build", sublabel: "compileKotlin", kind: "gateway" },
        { id: "ktor", label: "Ktor Routing", sublabel: "ContentNegotiation", kind: "server" },
        { id: "test", label: "testApplication", sublabel: "In-memory HTTP", kind: "worker" },
      ],
      modes: [
        {
          id: "pass",
          label: "./gradlew test (Hijau)",
          badge: "PASS",
          activePath: ["gradle", "ktor", "test"],
          packetLabel: "GET /health → 200 OK",
          metrics: [
            { label: "Startup Test", value: "< 1s", tone: "good" },
            { label: "Socket Asli", value: "Tidak perlu", tone: "good" },
          ],
          explanation: "`testApplication` di Ktor menguji seluruh routing dan serialisasi JSON tanpa harus membuka port TCP nyata.",
        },
      ],
    },
  },
  "kotlin-kmp-bridge-01": {
    lessonId: "kotlin-kmp-bridge-01",
    engine: "flow-simulator",
    featureTitle: "Satu Otak, Dua Badan (KMP Shared Module)",
    tagline: "Lihat bagaimana satu `commonMain` Kotlin dipakai bersama oleh Android dan iOS lewat `expect/actual`.",
    payload: {
      nodes: [
        { id: "common", label: "commonMain", sublabel: "Domain + Ktor + SQLDelight", kind: "server" },
        { id: "expect", label: "expect fun", sublabel: "Kontrak Platform", kind: "gateway" },
        { id: "android", label: "androidMain", sublabel: "actual (JVM)", kind: "client" },
        { id: "ios", label: "iosMain", sublabel: "actual (Native)", kind: "worker" },
      ],
      modes: [
        {
          id: "android-run",
          label: "Target Android (JVM)",
          badge: "Compose",
          activePath: ["common", "expect", "android"],
          packetLabel: "Shared Logic → Android",
          metrics: [
            { label: "Kode Bersama", value: "~75%", tone: "good" },
            { label: "UI", value: "Native", tone: "good" },
          ],
          explanation: "Logika bisnis, networking, dan validasi ditulis sekali di `commonMain`, sementara UI tetap native penuh.",
        },
        {
          id: "ios-run",
          label: "Target iOS (Kotlin/Native)",
          badge: "SwiftUI",
          activePath: ["common", "expect", "ios"],
          packetLabel: "Shared Logic → iOS Framework",
          metrics: [
            { label: "Kode Bersama", value: "~75%", tone: "good" },
            { label: "Interop", value: "Swift Framework", tone: "good" },
          ],
          explanation: "Kotlin/Native mengkompilasi modul bersama menjadi XCFramework yang bisa langsung dipanggil dari SwiftUI.",
        },
      ],
    },
  },
  "kotlin-state-hoisting-01": {
    lessonId: "kotlin-state-hoisting-01",
    engine: "flow-simulator",
    featureTitle: "Pipa State (Unidirectional Data Flow)",
    tagline: "Amati prinsip UDF di Compose: State mengalir turun, Event mengalir naik!",
    payload: {
      nodes: [
        { id: "vm", label: "Parent / ViewModel", sublabel: "Sumber Kebenaran (State)", kind: "server" },
        { id: "child", label: "Stateless Composable", sublabel: "value + onValueChange", kind: "client" },
        { id: "event", label: "Event Callback", sublabel: "onValueChange(newText)", kind: "gateway" },
      ],
      modes: [
        {
          id: "udf",
          label: "Alur UDF (State Hoisted)",
          badge: "Best Practice",
          activePath: ["vm", "child", "event", "vm"],
          packetLabel: "State ↓ • Event ↑",
          metrics: [
            { label: "Reusable", value: "Tinggi", tone: "good" },
            { label: "Single Source", value: "Ya", tone: "good" },
          ],
          explanation: "Dengan State Hoisting, komponen anak menjadi stateless, mudah di-preview, dan tidak pernah memiliki state duplikat yang saling bertabrakan.",
        },
      ],
    },
  },
  "kotlin-material3-navigasi-01": {
    lessonId: "kotlin-material3-navigasi-01",
    engine: "live-preview",
    featureTitle: "Peta Layar (Material 3 Theme & Navigation)",
    tagline: "Uji tampilan kartu Material 3 dengan radius dinamis dan ukuran teks aksesibel.",
    payload: {
      preset: "platform-compare",
      controls: [
        { id: "platform", label: "Gaya (0 = Material 3, 1 = Cupertino)", min: 0, max: 1, step: 1, defaultValue: 0 },
        { id: "radius", label: "Shape Corner", min: 4, max: 28, step: 2, defaultValue: 16, unit: "dp" },
        { id: "padding", label: "Content Padding", min: 8, max: 24, step: 2, defaultValue: 16, unit: "dp" },
      ],
      explanation: "Material 3 memakai ColorScheme semantik (primary, surface, onSurface) dan Navigation Compose dengan type-safe routes.",
    },
  },
  "kotlin-recomposition-perf-a11y-01": {
    lessonId: "kotlin-recomposition-perf-a11y-01",
    engine: "step-runner",
    featureTitle: "Pemburu Recomposition",
    tagline: "Lihat kenapa parameter stabil (`@Immutable` / `val`) membuat Compose bisa melewatkan recomposition yang tidak perlu.",
    payload: {
      language: "kotlin",
      frames: [
        {
          code: "@Composable\nfun CounterScreen() {\n    var count by remember { mutableStateOf(0) }\n    HeaderTitle(\"ArchForge\") // stabil -> SKIP!\n    Button(onClick = { count++ }) { Text(\"$count\") }\n}",
          activeLine: 3,
          description: "User mengetuk tombol; `count` berubah dari 0 → 1.",
          leftTitle: "State Berubah",
          leftItems: [{ id: "c", name: "count", type: "Int", value: "0 → 1", tone: "orange" }],
          rightTitle: "Status Composable",
          rightItems: [
            { id: "h", name: "HeaderTitle", value: "Param tetap → SKIPPED", tone: "green" },
            { id: "b", name: "Button / Text", value: "Recompose (1)", tone: "orange" },
          ],
          insight: "Smart Recomposition hanya menggambar ulang bagian pohon UI yang membaca state yang berubah.",
        },
        {
          code: "LazyColumn {\n    items(items = list, key = { it.id }) { item ->\n        ItemRow(item)\n    }\n}",
          activeLine: 2,
          description: "Selalu berikan `key = { it.id }` pada `LazyColumn` agar item yang bergeser tidak dibuat ulang dari nol.",
          leftTitle: "Optimasi List",
          leftItems: [{ id: "k", name: "key", value: "it.id (Stabil)", tone: "green" }],
          rightTitle: "Hasil Frame",
          rightItems: [{ id: "fps", name: "Frame Time", value: "< 8ms (60/120fps)", tone: "green" }],
          insight: "Menambahkan `key` dan memakai tipe koleksi stabil mencegah jank saat scroll list panjang.",
        },
      ],
    },
  },

  // --- TRACK D: DART & FLUTTER (6 remaining) ---
  "dart-flutter-dart-async-isolate-01": {
    lessonId: "dart-flutter-dart-async-isolate-01",
    engine: "flow-simulator",
    featureTitle: "Loket Antrean (Event Loop vs Isolate)",
    tagline: "Lihat kenapa tugas CPU berat (parsing JSON raksasa) harus dipindah ke `Isolate.run` agar animasi UI tidak macet.",
    payload: {
      nodes: [
        { id: "ui", label: "Main Isolate", sublabel: "UI Render 60fps", kind: "client" },
        { id: "loop", label: "Event Queue", sublabel: "Future / async", kind: "queue" },
        { id: "iso", label: "Worker Isolate", sublabel: "Memori Terpisah", kind: "worker" },
      ],
      modes: [
        {
          id: "isolate",
          label: "Pakai Isolate.run (Mulus)",
          badge: "60 FPS",
          activePath: ["ui", "iso", "ui"],
          packetLabel: "Offload CPU → Hasil Kembali",
          metrics: [
            { label: "UI Frame Drop", value: "0 Frame", tone: "good" },
            { label: "Thread Safety", value: "No Shared Heap", tone: "good" },
          ],
          explanation: "Setiap Isolate di Dart punya memori heap sendiri (tidak ada data race) dan berkomunikasi lewat pesan.",
        },
        {
          id: "block",
          label: "Loop Berat di Main Isolate",
          badge: "Jank / Freeze!",
          activePath: ["ui", "loop"],
          droppedAtNodeId: "loop",
          packetLabel: "UI Beku 800ms!",
          metrics: [
            { label: "UI Frame Drop", value: "48 Frame!", tone: "bad" },
            { label: "UX", value: "Terasa Hang", tone: "bad" },
          ],
          explanation: "`async/await` tetap berjalan di Main Isolate! Untuk komputasi berat, selalu pindahkan ke `Isolate.run()`.",
        },
      ],
    },
  },
  "dart-flutter-state-navigasi-01": {
    lessonId: "dart-flutter-state-navigasi-01",
    engine: "step-runner",
    featureTitle: "Tumpukan Kartu (Navigator Stack & State)",
    tagline: "Lacak stack layar saat `push()` dan `pop()` serta bagaimana state Riverpod/Provider tetap terjaga.",
    payload: {
      language: "dart",
      frames: [
        {
          code: "Navigator.of(context).pushNamed('/detail/42');\n// User melihat detail produk #42\nNavigator.of(context).pop('added_to_cart');",
          activeLine: 1,
          description: "Memanggil `pushNamed('/detail/42')` menaruh halaman Detail di puncak stack.",
          leftTitle: "Navigation Stack",
          leftItems: [
            { id: "p2", name: "Top: /detail/42", value: "Aktif", tone: "orange" },
            { id: "p1", name: "Base: /home", value: "Tersimpan di bawah", tone: "neutral" },
          ],
          rightTitle: "Shared State",
          rightItems: [{ id: "st", name: "cartProvider", value: "0 item", tone: "blue" }],
          insight: "Halaman `/home` tidak dihancurkan; posisi scroll-nya tetap terjaga saat kembali.",
        },
        {
          code: "Navigator.of(context).pushNamed('/detail/42');\n// User melihat detail produk #42\nNavigator.of(context).pop('added_to_cart');",
          activeLine: 3,
          description: "Memanggil `pop('added_to_cart')` menutup halaman Detail dan mengirim hasil kembali ke `/home`.",
          leftTitle: "Navigation Stack",
          leftItems: [{ id: "p1", name: "Top: /home", value: "Aktif kembali", tone: "green" }],
          rightTitle: "Shared State",
          rightItems: [{ id: "st", name: "cartProvider", value: "1 item (reaktif)", tone: "green" }],
          insight: "Untuk aplikasi web & deep-link, gunakan `go_router` agar URL browser selalu sinkron dengan stack layar.",
        },
      ],
    },
  },
  "dart-flutter-http-storage-test-01": {
    lessonId: "dart-flutter-http-storage-test-01",
    engine: "flow-simulator",
    featureTitle: "Mode Pesawat (Offline-First Cache)",
    tagline: "Uji bagaimana aplikasi Flutter tetap bisa dibuka saat offline dengan fallback ke storage lokal (SQLite/Drift).",
    payload: {
      nodes: [
        { id: "ui", label: "Flutter UI", sublabel: "Daftar Transaksi", kind: "client" },
        { id: "repo", label: "Repository", sublabel: "Cache-First", kind: "gateway" },
        { id: "db", label: "SQLite / Drift", sublabel: "Lokal HP", kind: "db" },
        { id: "api", label: "REST API", sublabel: "Server Cloud", kind: "server" },
      ],
      modes: [
        {
          id: "online",
          label: "Online (Sync API → DB)",
          badge: "Tersinkron",
          activePath: ["ui", "repo", "api", "db"],
          packetLabel: "Fetch → Simpan Lokal",
          metrics: [
            { label: "Data", value: "Terbaru", tone: "good" },
            { label: "Status", value: "Online", tone: "good" },
          ],
          explanation: "Saat online, Repository mengambil data segar dari API dan memperbarui cache lokal.",
        },
        {
          id: "offline",
          label: "Mode Pesawat (Offline)",
          badge: "Tetap Jalan!",
          activePath: ["ui", "repo", "db"],
          downNodeIds: ["api"],
          packetLabel: "API Mati → Baca SQLite",
          metrics: [
            { label: "Crash", value: "0", tone: "good" },
            { label: "Latensi", value: "3 ms (lokal)", tone: "good" },
          ],
          explanation: "Dengan arsitektur offline-first, pengguna tetap bisa bekerja tanpa internet dan sinkronisasi otomatis saat koneksi kembali.",
        },
      ],
    },
  },
  "dart-flutter-animasi-painter-01": {
    lessonId: "dart-flutter-animasi-painter-01",
    engine: "live-preview",
    featureTitle: "Studio Lukis (Animasi & Radius Morphing)",
    tagline: "Ubah parameter kurva visual (radius, padding, skala) untuk melihat transisi halus komponen Flutter.",
    payload: {
      preset: "ui-card",
      controls: [
        { id: "radius", label: "AnimatedContainer radius", min: 0, max: 32, step: 2, defaultValue: 16, unit: "px" },
        { id: "padding", label: "AnimatedPadding", min: 6, max: 32, step: 2, defaultValue: 16, unit: "px" },
      ],
      explanation: "Untuk animasi sederhana, gunakan Implicit Animations (`AnimatedContainer`, `AnimatedOpacity`) yang otomatis mengelola AnimationController.",
    },
  },
  "dart-flutter-adaptif-a11y-golden-01": {
    lessonId: "dart-flutter-adaptif-a11y-golden-01",
    engine: "live-preview",
    featureTitle: "Cari Beda (Adaptif, A11y & Golden Test)",
    tagline: "Uji ketahanan layout terhadap Text Scale Factor besar dan kontras tinggi sebelum meloloskan Golden Test.",
    payload: {
      preset: "a11y-vision",
      controls: [
        { id: "fontSize", label: "MediaQuery textScale", min: 12, max: 22, step: 1, defaultValue: 15, unit: "px" },
        { id: "contrast", label: "Kontras Warna", min: 35, max: 100, step: 5, defaultValue: 90, unit: "%" },
        { id: "padding", label: "Padding Adaptif", min: 8, max: 28, step: 2, defaultValue: 16, unit: "px" },
      ],
      explanation: "Golden Test di Flutter membandingkan screenshot piksel per piksel di CI agar perubahan kecil tidak merusak UI secara tidak sengaja.",
    },
  },
  "dart-flutter-figma-to-code-01": {
    lessonId: "dart-flutter-figma-to-code-01",
    engine: "live-preview",
    featureTitle: "Slice Challenge (Figma → Flutter)",
    tagline: "Sesuaikan spacing, radius, dan tipografi agar komponen Flutter cocok presisi dengan spesifikasi Figma.",
    payload: {
      preset: "design-tokens",
      controls: [
        { id: "padding", label: "Auto-Layout Padding", min: 4, max: 32, step: 4, defaultValue: 16, unit: "px" },
        { id: "radius", label: "Figma Corner Radius", min: 0, max: 28, step: 4, defaultValue: 16, unit: "px" },
        { id: "contrast", label: "Ink Opacity", min: 40, max: 100, step: 5, defaultValue: 90, unit: "%" },
      ],
      explanation: "Selalu baca Auto-Layout Figma sebagai `Row`/`Column` + `EdgeInsets`, dan ubah warna/radius tetap menjadi Design Token, bukan angka hardcode.",
    },
  },
};
