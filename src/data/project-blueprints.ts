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
};
