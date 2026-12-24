export interface ProjectBlueprint {
  folderTree: string;
  milestones: string[];
  starterSnippet: string;
  testCommand: string;
}

/**
 * Panduan proyek langkah-demi-langkah langsung di dalam aplikasi
 * sehingga pengguna bisa langsung mulai membangun tanpa bergantung pada repo starter eksternal.
 */
export const PROJECT_BLUEPRINTS: Record<string, ProjectBlueprint> = {
  "py-1-cli-todo": {
    folderTree: `cli-todo/\n├─ todo.py\n├─ storage.py\n├─ test_todo.py\n└─ todos.json  (dibuat otomatis)`,
    milestones: [
      "Buat fungsi load_todos(path) & save_todos(path, items) dengan json.",
      "Tambahkan perintah CLI: add, list, done, delete (pakai sys.argv atau argparse).",
      "Tangani input tidak valid (indeks di luar batas, file JSON belum ada).",
      "Tulis minimal 8 tes pytest di test_todo.py dan dorong ke GitHub.",
    ],
    starterSnippet: `import json, pathlib

def load_todos(path="todos.json"):
    p = pathlib.Path(path)
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else []

def save_todos(items, path="todos.json"):
    pathlib.Path(path).write_text(json.dumps(items, indent=2), encoding="utf-8")`,
    testCommand: "pytest -v",
  },
  "py-2-scraper-pandas": {
    folderTree: `scraper-pandas/\n├─ fetch.py\n├─ analyze.py\n├─ data/\n└─ report.png`,
    milestones: [
      "Ambil data dari API publik / file HTML lokal dengan httpx atau requests.",
      "Bersihkan data duplikat & nilai kosong di pandas DataFrame.",
      "Hitung ringkasan statistik (rata-rata, median, groupby kategori).",
      "Simpan 1–2 grafik matplotlib ke report.png + tulis temuan di README.",
    ],
    starterSnippet: `import pandas as pd

df = pd.read_csv("data/raw.csv")
df = df.dropna().drop_duplicates()
print(df.describe())`,
    testCommand: "python analyze.py",
  },
  "py-3-ml-pipeline": {
    folderTree: `ml-pipeline/\n├─ prepare.py\n├─ train.py\n├─ evaluate.py\n└─ model_report.md`,
    milestones: [
      "Pisahkan dataset train/test secara konsisten (random_state tetap).",
      "Latih baseline model scikit-learn dan catat metrik (accuracy/F1).",
      "Coba 1 perbaikan fitur/hyperparameter dan bandingkan hasilnya.",
      "Tulis kesimpulan singkat & risiko overfitting di model_report.md.",
    ],
    starterSnippet: `from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report`,
    testCommand: "python evaluate.py",
  },
  "rs-1-grep-mini": {
    folderTree: `grep-mini/\n├─ Cargo.toml\n├─ src/main.rs\n└─ src/lib.rs`,
    milestones: [
      "Terima argumen <query> dan <file_path> lewat std::env::args.",
      "Pisahkan logika pencarian ke fungsi search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> di lib.rs.",
      "Tambahkan flag -i (case-insensitive) & cetak nomor baris.",
      "Tulis unit test di #[cfg(test)] dan jalankan cargo test.",
    ],
    starterSnippet: `pub fn search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    contents.lines().filter(|line| line.contains(query)).collect()
}`,
    testCommand: "cargo test",
  },
  "rs-2-kv-store": {
    folderTree: `kv-store/\n├─ Cargo.toml\n├─ src/lib.rs\n├─ src/store.rs\n└─ tests/integration.rs`,
    milestones: [
      "Implementasikan struct KvStore dengan HashMap di memori (set, get, remove).",
      "Simpan log perubahan ke file JSON Lines (WAL sederhana) saat set/remove.",
      "Pulihkan state dari file log ketika KvStore::open() dijalankan kembali.",
      "Tambahkan tes integrasi untuk persistensi lintas restart.",
    ],
    starterSnippet: `use std::collections::HashMap;

#[derive(Default)]
pub struct KvStore {
    map: HashMap<String, String>,
}`,
    testCommand: "cargo test",
  },
  "rs-3-http-service": {
    folderTree: `http-service/\n├─ Cargo.toml\n├─ src/main.rs\n├─ src/routes.rs\n└─ migrations/`,
    milestones: [
      "Buat endpoint GET /health dan CRUD sederhana dengan Axum + Serde.",
      "Tambahkan validasi input & response error JSON yang rapi (tanpa unwrap!).",
      "Hubungkan ke PostgreSQL (SQLx) atau in-memory Arc<RwLock<HashMap>> dulu.",
      "Tambahkan Dockerfile / GitHub Actions cargo test.",
    ],
    starterSnippet: `use axum::{routing::get, Json, Router};
// Router::new().route("/health", get(|| async { Json(serde_json::json!({"ok": true})) }))`,
    testCommand: "cargo test",
  },
  "ds-1-mini-lib": {
    folderTree: `dsa-lib/\n├─ stack_queue.py\n├─ hash_map.py\n└─ test_structures.py`,
    milestones: [
      "Implementasikan Stack & Queue dari nol (tanpa memanggil deque langsung).",
      "Implementasikan HashMap sederhana dengan bucket & chaining.",
      "Tulis minimal 3 tes per struktur data termasuk kasus kosong & collision.",
    ],
    starterSnippet: `class Stack:
    def __init__(self): self._data = []
    def push(self, x): self._data.append(x)
    def pop(self): return self._data.pop()`,
    testCommand: "pytest -v",
  },
  "sd-1-three-docs": {
    folderTree: `system-design-docs/\n├─ 01-url-shortener.md\n├─ 02-rate-limiter.md\n└─ 03-chat-1-1.md`,
    milestones: [
      "Salin template: Kebutuhan → Estimasi RPS/Storage → Diagram → Bottleneck → Trade-off.",
      "Uji masing-masing desain di Simulator Sistem ArchForge dan catat skornya.",
      "Sertakan minimal 2 alasan Mini-ADR per dokumen.",
    ],
    starterSnippet: `# Desain: URL Shortener\n## 1. Kebutuhan Fungsional & SLO\n## 2. Estimasi Kapasitas (RPS & Storage 5 th)\n## 3. Arsitektur & Komponen\n## 4. Mitigasi SPOF & Bottleneck\n## 5. Mini-ADR (Trade-offs)`,
    testCommand: "Review checklist di /system-design",
  },
  "kt-1-task-manager": {
    folderTree: `task-manager-kt/\n├─ build.gradle.kts\n├─ src/main/kotlin/Main.kt\n├─ src/main/kotlin/TaskStore.kt\n└─ src/test/kotlin/TaskStoreTest.kt`,
    milestones: [
      "Modelkan data class Task(id, title, done, priority) dan sealed class Command.",
      "Implementasikan TaskStore untuk tambah, daftar, tandai selesai, filter, dan hapus.",
      "Tambahkan parser perintah konsol yang menangani input kosong/tidak valid tanpa crash.",
      "Tulis minimal 8 unit test JUnit 5 dan jalankan ./gradlew test.",
    ],
    starterSnippet: `data class Task(val id: Int, val title: String, val done: Boolean = false)

class TaskStore {
    private val items = mutableListOf<Task>()
    fun add(title: String): Task = Task(items.size + 1, title).also { items += it }
}`,
    testCommand: "./gradlew test",
  },
  "kt-2-ktor-api": {
    folderTree: `ktor-api/\n├─ build.gradle.kts\n├─ src/main/kotlin/Application.kt\n├─ src/main/kotlin/Routes.kt\n└─ src/test/kotlin/ApiTest.kt`,
    milestones: [
      "Siapkan server Ktor dengan ContentNegotiation (kotlinx.serialization JSON) & /health.",
      "Buat endpoint CRUD /tasks yang terhubung ke PostgreSQL (Exposed / JDBC).",
      "Tambahkan validasi input dan StatusPages untuk error HTTP rapi (400/404).",
      "Tulis integration test memakai testApplication { ... }.",
    ],
    starterSnippet: `fun Application.module() {
    routing {
        get("/health") { call.respond(mapOf("ok" to true)) }
    }
}`,
    testCommand: "./gradlew test",
  },
  "kt-3-compose-app": {
    folderTree: `compose-app/\n├─ app/src/main/java/.../ui/\n│  ├─ TaskListScreen.kt\n│  ├─ TaskDetailScreen.kt\n│  └─ theme/Theme.kt\n├─ app/src/main/java/.../TaskViewModel.kt\n└─ app/src/androidTest/.../TaskUiTest.kt`,
    milestones: [
      "Rancang state UI dengan StateFlow di ViewModel dan terapkan state hoisting.",
      "Bangun daftar (LazyColumn) + layar detail dengan navigasi Compose dan tema Material 3.",
      "Tambahkan state loading, kosong, error, dan semantics aksesibilitas (contentDescription).",
      "Tulis minimal 3 UI test Compose & sertakan tangkapan layar di README.",
    ],
    starterSnippet: `@Composable
fun TaskScreen(uiState: TaskUiState, onToggle: (Int) -> Unit) {
    LazyColumn {
        items(uiState.items, key = { it.id }) { task ->
            Text(task.title)
        }
    }
}`,
    testCommand: "./gradlew test connectedAndroidTest",
  },
  "dt-1-notes-offline": {
    folderTree: `notes_offline/\n├─ pubspec.yaml\n├─ lib/main.dart\n├─ lib/data/notes_db.dart\n├─ lib/screens/home_screen.dart\n└─ test/notes_test.dart`,
    milestones: [
      "Rancang model Note(id, title, body, updatedAt) dengan serialisasi SQLite (sqflite/drift).",
      "Implementasikan CRUD catatan yang langsung tersimpan lokal tanpa koneksi internet.",
      "Tambahkan fitur pencarian judul & state kosong yang ramah.",
      "Tulis unit/widget test dasar dengan flutter test.",
    ],
    starterSnippet: `class Note {
  final int? id;
  final String title;
  final String body;
  const Note({this.id, required this.title, required this.body});
}`,
    testCommand: "flutter test",
  },
  "dt-2-ui-toolkit": {
    folderTree: `ui_toolkit/\n├─ lib/theme/tokens.dart\n├─ lib/widgets/\n│  ├─ af_card.dart\n│  ├─ af_button.dart\n│  └─ mini_chart.dart\n├─ lib/gallery_page.dart\n└─ test/golden_test.dart`,
    milestones: [
      "Definisikan design tokens (warna, spacing 4/8pt, tipografi) di ThemeExtension.",
      "Bangun 5+ komponen reusable (kartu, form input, tombol, bottom sheet, grafik CustomPainter).",
      "Tambahkan animasi implicit/explicit yang menghormati MediaQuery.disableAnimations.",
      "Buat halaman galeri showcase + minimal 2 widget/golden test.",
    ],
    starterSnippet: `class MiniBarPainter extends CustomPainter {
  final List<double> values;
  MiniBarPainter(this.values);
  @override
  void paint(Canvas canvas, Size size) { /* gambar bar dari values */ }
  @override
  bool shouldRepaint(covariant MiniBarPainter old) => old.values != values;
}`,
    testCommand: "flutter test",
  },
  "dt-3-flutter-ffi": {
    folderTree: `flutter_rust_app/\n├─ rust_core/src/lib.rs\n├─ flutter_app/lib/ffi/bridge.dart\n├─ flutter_app/lib/features/\n└─ README.md (benchmark Dart vs Rust)`,
    milestones: [
      "Pisahkan layer data/domain/UI (clean architecture + repository pattern).",
      "Tulis fungsi komputasi berat di crate Rust & ekspos lewat flutter_rust_bridge / dart:ffi.",
      "Pastikan layout responsif untuk ponsel, tablet, dan desktop.",
      "Ukur & cantumkan perbandingan waktu eksekusi Dart murni vs Rust FFI.",
    ],
    starterSnippet: `#[no_mangle]
pub extern "C" fn fast_sum(n: u64) -> u64 {
    (0..=n).sum()
}`,
    testCommand: "cargo test && flutter test",
  },
  "ds-2-algo-visualizer": {
    folderTree: `algo-visualizer/\n├─ src/algorithms/\n│  ├─ sort.ts\n│  └─ bfs.ts\n├─ src/components/Canvas.tsx\n└─ tests/algorithms.test.ts`,
    milestones: [
      "Buat generator langkah (step trace) murni untuk minimal 2 algoritma (mis. Mergesort & BFS).",
      "Tambahkan kontrol Play, Pause, Step Forward, Reset, dan pengatur kecepatan.",
      "Tampilkan kompleksitas waktu/ruang & penjelasan langkah aktif di layar.",
      "Uji kebenaran output algoritma dengan unit test.",
    ],
    starterSnippet: `export type Step = { array: number[]; active: number[]; note: string };

export function traceBubbleSort(input: number[]): Step[] {
  const arr = [...input];
  const steps: Step[] = [];
  // rekam setiap perbandingan & swap
  return steps;
}`,
    testCommand: "npm test",
  },
  "ds-3-30-pola": {
    folderTree: `dsa-portfolio/\n├─ python/ (15–30 solusi + pytest)\n├─ rust/ (port solusi utama)\n├─ NOTES.md (peta pola & Big-O)\n└─ README.md`,
    milestones: [
      "Selesaikan minimal 15 soal inti di ArchForge lalu tulis ulang bersih di repo lokal.",
      "Kelompokkan berdasarkan pola (Two Pointers, Sliding Window, BFS/DFS, DP, Heap, dsb).",
      "Catat intuisi, edge case, serta Time & Space Complexity di NOTES.md.",
      "Sertakan minimal 5 soal versi Rust dengan cargo test.",
    ],
    starterSnippet: `# Template catatan per soal:
## Nama Soal (Pola: Sliding Window)
- Brute force: O(n^2)
- Optimal: O(n) waktu, O(k) ruang
- Edge cases: input kosong, semua elemen sama`,
    testCommand: "pytest -v && cargo test",
  },
  "sd-2-sim-analysis": {
    folderTree: `sd-sim-analysis/\n├─ scenarios/\n│  ├─ url-shortener.md\n│  └─ ticketing.md\n└─ screenshots/`,
    milestones: [
      "Jalankan minimal 3 skenario di Simulator Sistem ArchForge (normal & Lonjakan ×10).",
      "Aktifkan injeksi kegagalan (matikan 1 node API/Cache) dan catat perubahan p95 & error rate.",
      "Perbaiki arsitektur hingga skor rubrik ≥ 80/100.",
      "Tulis perbandingan sebelum vs sesudah + tangkapan layar kanvas.",
    ],
    starterSnippet: `# Laporan Bottleneck
- Skenario: Ticketing (Lonjakan x10)
- Sebelum: p95 = ... ms, Error = ...% (bottleneck di DB Primary)
- Sesudah: Tambah Redis + Queue → p95 = ... ms, Error = ...%`,
    testCommand: "Uji langsung di /system-design",
  },
  "sd-3-capstone": {
    folderTree: `sd-capstone/\n├─ README.md\n├─ diagrams/ (C4 Context & Container)\n├─ adr/ (minimal 3 ADR)\n└─ capacity-estimation.md`,
    milestones: [
      "Pilih 1 sistem nyata (mis. marketplace, media clipper, atau platform pembayaran).",
      "Hitung estimasi kapasitas 5 tahun (read/write RPS, storage, bandwidth).",
      "Gambar diagram C4 + alur kegagalan/DR (RPO & RTO) dan tulis 3+ ADR.",
      "Siapkan ringkasan presentasi 15 menit beserta trade-off utama.",
    ],
    starterSnippet: `# Estimasi Kapasitas
- DAU: ... | Peak RPS: ...
- Storage 5 tahun: ... GB/TB
- Target SLO: 99,9% (budget ~43 mnt/bulan)`,
    testCommand: "Review terhadap rubrik Track F & G",
  },
  "ar-1-five-adr": {
    folderTree: `adr-collection/\n├─ README.md (indeks ADR)\n├─ 0001-database-choice.md\n├─ 0002-auth-strategy.md\n├─ 0003-caching-layer.md\n├─ 0004-async-queue.md\n└─ 0005-deployment-region.md`,
    milestones: [
      "Gunakan format baku: Status, Konteks, Opsi yang Dipertimbangkan, Keputusan, Konsekuensi.",
      "Tulis minimal 5 ADR nyata dari proyek yang sedang dibangun.",
      "Pastikan setiap ADR memuat minimal 1 kekurangan/risiko yang disadari (trade-off jujur).",
      "Buat daftar isi ADR di README.md agar mudah dibaca tim.",
    ],
    starterSnippet: `# ADR-0001: Memilih PostgreSQL (Neon)
- Status: Accepted
- Konteks: Butuh transaksi ACID & branching database untuk preview.
- Alternatif: MongoDB, SQLite tunggal.
- Keputusan: PostgreSQL di Neon.
- Konsekuensi: (+) Relasi kuat. (-) Perlu kelola cold-start.`,
    testCommand: "Cek kelengkapan 5 bagian per ADR",
  },
  "ar-2-c4-nfr": {
    folderTree: `c4-architecture/\n├─ 01-context.mmd\n├─ 02-container.mmd\n├─ 03-component.mmd\n└─ nfr-tradeoffs.md`,
    milestones: [
      "Gambar diagram C4 Level 1 (Context) & Level 2 (Container) memakai Mermaid/Draw.io.",
      "Tambahkan 1 diagram Level 3 (Component) untuk service paling kritis.",
      "Definisikan minimal 5 NFR terukur (latensi p95, uptime, RPO/RTO, keamanan, biaya).",
      "Petakan trade-off antar NFR menggunakan tabel singkat ala ATAM.",
    ],
    starterSnippet: `flowchart LR
  User["Pengguna"] --> Web["Web App (Next.js)"]
  Web --> API["API Service"]
  API --> DB[("PostgreSQL")]`,
    testCommand: "Render & verifikasi diagram Mermaid",
  },
  "ar-3-arc42": {
    folderTree: `arc42-doc/\n├─ 01-goals.md\n├─ 03-context.md\n├─ 05-building-blocks.md\n├─ 06-runtime-view.md\n├─ 08-crosscutting.md\n├─ 09-decisions.md\n└─ 11-risks.md`,
    milestones: [
      "Isi bagian inti arc42: tujuan kualitas, konteks sistem, dan building block view.",
      "Sertakan minimal 2 skenario runtime (alur sukses & alur kegagalan).",
      "Dokumentasikan konsep lintas-lapisan (auth, observability, error handling).",
      "Tutup dengan daftar risiko teknis & rencana mitigasinya.",
    ],
    starterSnippet: `# 1. Introduction & Goals
## Top 3 Quality Goals
1. Keandalan (SLO 99,9%)
2. Latensi (p95 < 150ms)
3. Maintainability (modul terpisah + CI otomatis)`,
    testCommand: "Checklist review dengan rekan/mentor",
  },
  "ml-1-image-classifier": {
    folderTree: `image-classifier/\n├─ notebooks/train.ipynb\n├─ src/dataset.py\n├─ src/eval.py\n└─ REPORT.md`,
    milestones: [
      "Siapkan dataset kecil berlabel (3–5 kelas) dan pisahkan train/val/test.",
      "Gunakan transfer learning (mis. MobileNet/ResNet pretrained) + augmentasi ringan.",
      "Catat confusion matrix, precision, recall, dan contoh kesalahan prediksi.",
      "Tulis evaluasi risiko overfitting dan saran perbaikan di REPORT.md.",
    ],
    starterSnippet: `import torchvision.models as models
model = models.mobilenet_v3_small(weights="DEFAULT")
# Ganti classifier head sesuai jumlah kelas`,
    testCommand: "python src/eval.py",
  },
  "ml-2-detection-onnx": {
    folderTree: `detection-onnx/\n├─ train.py\n├─ export_onnx.py\n├─ verify_onnx.py\n└─ model_card.md`,
    milestones: [
      "Latih atau fine-tune detektor objek ringan (mis. YOLO mini) di Python/Colab.",
      "Ekspor model ke format ONNX dan uji kuantisasi INT8 / FP16.",
      "Bandingkan ukuran file, kecepatan inferensi, dan selisih output PyTorch vs ONNX.",
      "Dokumentasikan batas penggunaan & distribusi data latih di model_card.md.",
    ],
    starterSnippet: `import torch
torch.onnx.export(model, dummy_input, "model.onnx", opset_version=17)`,
    testCommand: "python verify_onnx.py",
  },
  "ml-3-browser-demo": {
    folderTree: `cv-browser-demo/\n├─ public/models/model.onnx\n├─ src/lib/inference.ts\n├─ src/components/DetectorCanvas.tsx\n└─ README.md`,
    milestones: [
      "Muat model ONNX kecil memakai onnxruntime-web (lazy load + indikator progres).",
      "Lakukan pra-pemrosesan gambar (resize & normalisasi) dari upload/webcam.",
      "Gambar bounding box/label prediksi langsung di atas <canvas>.",
      "Tambahkan fallback pesan ramah bila WebGL/WASM tidak tersedia di perangkat.",
    ],
    starterSnippet: `import * as ort from "onnxruntime-web";
const session = await ort.InferenceSession.create("/models/model.onnx");`,
    testCommand: "npm run build",
  },
  "ux-1-redesign": {
    folderTree: `ux-redesign/\n├─ audit.md (temuan heuristik Nielsen)\n├─ before.png\n├─ after.png\n└─ figma-link.txt`,
    milestones: [
      "Pilih 1 layar aplikasi nyata lalu audit memakai 10 Heuristik Nielsen & kontras WCAG.",
      "Buat wireframe perbaikan yang menonjolkan 1 aksi utama & hierarki jelas.",
      "Rancang ulang tampilan akhir di Figma (grid 4/8pt, state kosong/error).",
      "Tulis perbandingan sebelum vs sesudah beserta alasan setiap perubahan.",
    ],
    starterSnippet: `# Temuan Audit UI
1. [Hierarki] Dua tombol sama mencolok → ubah aksi sekunder ke outline.
2. [Kontras] Teks abu #999 di putih gagal WCAG AA → gelapkan ke #5F5F5F.`,
    testCommand: "Cek rasio kontras ≥ 4.5:1 di Figma",
  },
  "ux-2-design-system": {
    folderTree: `mini-design-system/\n├─ tokens.json (warna, font, radius, spacing)\n├─ figma-link.txt\n└─ USAGE.md`,
    milestones: [
      "Definisikan token warna (netral, aksen, status), tipografi, radius, dan spacing 4/8pt.",
      "Buat 8 komponen reusable dengan variant & auto-layout (Button, Input, Card, Badge, Alert, Tabs, Modal, Toast).",
      "Sertakan state default, hover, focus, disabled, dan error.",
      "Dokumentasikan panduan singkat kapan memakai setiap komponen di USAGE.md.",
    ],
    starterSnippet: `{
  "color": { "accent": "#EE833A", "accent-aa": "#BF530F" },
  "space": { "1": "4px", "2": "8px", "4": "16px", "6": "24px" }
}`,
    testCommand: "Audit konsistensi variant di Figma",
  },
  "ux-3-two-impl": {
    folderTree: `one-design-two-ui/\n├─ figma-link.txt\n├─ compose-app/\n├─ flutter-app/\n└─ COMPARISON.md`,
    milestones: [
      "Ambil 1 desain layar yang sama dari Figma (token warna, tipografi, jarak identik).",
      "Implementasikan di Jetpack Compose (Android) dan Flutter (Dart).",
      "Sertakan tangkapan layar berdampingan (loading, isi normal, error).",
      "Tulis perbandingan objektif di COMPARISON.md (ergonomi kode, state, performa, animasi).",
    ],
    starterSnippet: `# Perbandingan Compose vs Flutter
| Aspek | Jetpack Compose | Flutter |
| :--- | :--- | :--- |
| Layout model | Modifier chain | Widget tree |
| State utama | StateFlow + remember | Riverpod/Bloc/setState |`,
    testCommand: "Build & tangkapan layar kedua platform",
  },
  "cap-lintas": {
    folderTree: `archforge-capstone/\n├─ backend-rust/ (Axum + SQLx + Postgres)\n├─ mobile-compose/ (Android Kotlin)\n├─ client-flutter/ (Dart lintas platform)\n├─ design-figma/\n└─ ARCHITECTURE.md`,
    milestones: [
      "Tetapkan kontrak API OpenAPI terlebih dahulu agar semua klien memakai skema sama.",
      "Bangun backend Rust (Axum + Postgres + JWT + health endpoint + CI).",
      "Hubungkan klien Compose & Flutter ke endpoint yang sama dengan desain token seragam.",
      "Tambahkan diagram C4, minimal 3 ADR, dan satu perintah jalan (Docker Compose).",
    ],
    starterSnippet: `# Kontrak API Bersama (OpenAPI ringkas)
GET  /health
POST /api/auth/login
GET  /api/notes
POST /api/notes`,
    testCommand: "cargo test && flutter test && ./gradlew test",
  },
  "proj-cyber-fim": {
    folderTree: `file-integrity-monitor/\n├─ fim.py (init & check baseline SHA-256)\n├─ tests/test_fim.py\n├─ baseline.json\n└─ README.md`,
    milestones: [
      "Tulis fungsi hash_file(path) memakai hashlib.sha256 dengan pembacaan chunk 64KB.",
      "Tambahkan perintah `init <folder>` untuk membuat snapshot baseline.json.",
      "Tambahkan perintah `check <folder>` untuk melaporkan file modified, added, dan deleted.",
      "Tulis minimal 5 unit test pytest termasuk kasus perubahan 1 byte.",
    ],
    starterSnippet: `import hashlib, json, pathlib

def sha256_file(p: pathlib.Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()`,
    testCommand: "pytest -v",
  },
  "proj-cyber-auth": {
    folderTree: `secure-auth-mfa/\n├─ src/auth.py (Argon2id + TOTP + rate limiter)\n├─ src/audit.py (structured security logs)\n├─ tests/test_auth.py\n└─ README.md`,
    milestones: [
      "Implementasikan register & login dengan Argon2id/bcrypt (salt unik otomatis).",
      "Tambahkan verifikasi MFA TOTP 6 digit (pyotp) dan backup recovery codes.",
      "Pasang rate limiter berbasis IP + akun (kunci sementara setelah 5 gagal).",
      "Catat seluruh event login ke audit log JSON tanpa pernah menulis password polos.",
    ],
    starterSnippet: `from argon2 import PasswordHasher
ph = PasswordHasher()
hashed = ph.hash("passphrase-panjang-dan-unik")
assert ph.verify(hashed, "passphrase-panjang-dan-unik")`,
    testCommand: "pytest -v",
  },
  "proj-cyber-log-siem": {
    folderTree: `mini-siem-analyzer/\n├─ parser.py (SSH & Nginx log parser)\n├─ rules.json (threshold brute-force & scan)\n├─ report.py (ringkasan insiden & IP)\n└─ tests/test_rules.py`,
    milestones: [
      "Parse file log SSH (`Failed password`) dan Nginx access log (status 404/500).",
      "Kelompokkan percobaan gagal per IP dalam jendela waktu 5 menit.",
      "Picu peringatan terklasifikasi (LOW/MED/HIGH) sesuai rules.json.",
      "Sertakan sampel log simulasi dan test otomatis untuk tiap aturan deteksi.",
    ],
    starterSnippet: `import re
from collections import Counter
IP_RE = re.compile(r"from (\\d+\\.\\d+\\.\\d+\\.\\d+)")
# Hitung IP yang gagal login > 5 kali`,
    testCommand: "pytest -v",
  },
  "proj-cyber-capstone": {
    folderTree: `cyber-capstone-hardening/\n├─ threat-model-stride.md\n├─ .github/workflows/devsecops.yml\n├─ Dockerfile (non-root + minimal)\n├─ patches/ (perbaikan OWASP Top 10:2025)\n└─ security-report-cvss.md`,
    milestones: [
      "Buat Threat Model STRIDE & Risk Register untuk aplikasi latihan pilihanmu.",
      "Pasang GitHub Actions: secret scanning (gitleaks), dependency audit, dan Trivy container scan.",
      "Tambal celah OWASP Top 10:2025 (A01–A10) dan buktikan dengan regression test.",
      "Tulis laporan audit eksekutif lengkap dengan skor CVSS sebelum vs sesudah perbaikan.",
    ],
    starterSnippet: `# Contoh Dockerfile Non-Root Aman
FROM node:22-alpine
RUN addgroup -S app && adduser -S app -G app
USER app
WORKDIR /app`,
    testCommand: "trivy image --severity HIGH,CRITICAL app:latest",
  },
  "proj-web-expert": {
    folderTree: `web-expert-capstone/\n├─ mini-framework/ (signal + DOM reconciler)\n├─ app-next/ (RSC + SSE + Edge cache)\n├─ tests/e2e.spec.ts (Playwright)\n└─ LIGHTHOUSE.md`,
    milestones: [
      "Implementasikan signal reaktif + fine-grained DOM mount di mini-framework/.",
      "Bangun aplikasi Next.js dengan Server Components, streaming SSE, dan caching terukur.",
      "Audit aksesibilitas WCAG AA & Core Web Vitals (LCP < 2.5s, CLS < 0.1).",
      "Tambahkan test unit + E2E Playwright di CI.",
    ],
    starterSnippet: `export function createSignal<T>(initial: T) {
  let value = initial;
  const subs = new Set<() => void>();
  return [
    () => value,
    (next: T) => { value = next; subs.forEach((fn) => fn()); },
    (fn: () => void) => { subs.add(fn); return () => subs.delete(fn); },
  ] as const;
}`,
    testCommand: "npx playwright test",
  },
  "proj-db-expert": {
    folderTree: `db-expert-capstone/\n├─ engine/ (WAL + B-tree/LSM memtable)\n├─ sql/ (schema + index + EXPLAIN benchmarks)\n├─ tests/crash_recovery.py\n└─ TUNING.md`,
    milestones: [
      "Tulis Write-Ahead Log (WAL) append-only dan recovery setelah crash simulasi.",
      "Tambahkan index B-Tree atau LSM memtable + compaction sederhana.",
      "Buat tabel 500k baris di Postgres lalu dokumentasikan EXPLAIN ANALYZE sebelum vs sesudah index.",
      "Uji transaksi concurrent & pencegahan deadlock.",
    ],
    starterSnippet: `-- Cek rencana query nyata di PostgreSQL
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total FROM orders
WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;`,
    testCommand: "pytest tests/crash_recovery.py -v",
  },
  "proj-devops-expert": {
    folderTree: `devops-expert-capstone/\n├─ terraform/ (VPC, cluster, secrets)\n├─ k8s/ (Deployment, HPA, NetworkPolicy)\n├─ monitoring/ (Prometheus + SLO alert)\n└─ chaos-gameday.md`,
    milestones: [
      "Deklarasikan infrastruktur memakai Terraform dengan remote state.",
      "Deploy layanan non-root di Kubernetes + HorizontalPodAutoscaler + GitOps sync.",
      "Pasang metrik/log/tracing dan definisikan SLO + error budget alert.",
      "Jalankan 1 skenario Chaos GameDay (matikan pod/inject latency) dan tulis postmortem.",
    ],
    starterSnippet: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-hpa
spec:
  minReplicas: 2
  maxReplicas: 8`,
    testCommand: "terraform validate && kubectl diff -f k8s/",
  },
};
