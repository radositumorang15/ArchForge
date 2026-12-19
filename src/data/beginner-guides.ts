import { FONDASI_GUIDES } from "./guides-fondasi";
import { PYTHON_GUIDES } from "./guides-python";
import { RUST_CORE_GUIDES } from "./guides-rust-core";
import { RUST_ADVANCED_GUIDES } from "./guides-rust-advanced";
import { DSA_GUIDES } from "./guides-dsa";
import { SD_GUIDES } from "./guides-sd";

/**
 * Kumpulan materi lengkap & ramah pemula (Bahasa Indonesia + istilah teknis Inggris).
 * Jalur utama 100% lengkap dari nol → expert:
 * Track 0 Fondasi (8/8) + Track A Python (12/12) + Track B Rust (16/16)
 * + Track E DSA (10/10) + Track F System Design (13/13) + 3 starter Kotlin/Dart/SD.
 */
export const BEGINNER_LESSON_GUIDES: Record<string, string> = {
  ...FONDASI_GUIDES,
  ...PYTHON_GUIDES,
  ...RUST_CORE_GUIDES,
  ...RUST_ADVANCED_GUIDES,
  ...DSA_GUIDES,
  ...SD_GUIDES,

  "kotlin-val-var-null-01": `## Analogi Cepat: Gelas Boleh Kosong vs Wajib Isi
Bug paling terkenal di Java/Android adalah \`NullPointerException\`. Kotlin memaksa kita jujur sejak awal:
- \`String\` → **dijamin tidak pernah null**
- \`String?\` → **boleh null** (ada tanda tanya \`?\`)

\`\`\`kotlin
fun main() {
    val namaAplikasi = "ArchForge"  // val = immutable (utamakan pakai ini)
    var skor = 0                    // var = boleh diubah
    skor += 10

    val panggilan: String? = null
    val panjang = panggilan?.length ?: 0  // safe call (?.) + elvis (?:)
    println("$namaAplikasi | skor=$skor | panjang=$panjang")
}
\`\`\`

## Operator Andalan Pemula
- **Safe call \`?.\`:** kalau \`null\`, kembalikan \`null\` tanpa crash.
- **Elvis \`?:\`:** kalau kiri \`null\`, pakai nilai cadangan di kanan.
- **Hindari \`!!\`** kecuali 100% yakin tidak null.`,

  "dart-flutter-dart-dasar-01": `## Kenapa Dart Nyaman untuk Membuat UI?
Dart dirancang khusus untuk **Flutter** (1 kode untuk Android, iOS, Web, dan Desktop) dan sudah mendukung **Sound Null Safety**:

\`\`\`dart
void main() {
  final nama = 'Rani';          // tidak bisa di-assign ulang
  String? kota;                 // boleh null
  final lokasi = kota ?? 'Bandung';

  final daftarNilai = [80, 90, 95];
  final rata = daftarNilai.reduce((a, b) => a + b) / daftarNilai.length;
  print('$nama di $lokasi — rata-rata: $rata');
}
\`\`\`

## Tips Pemula Flutter
- Di Flutter, **semuanya adalah Widget** (teks, tombol, baris \`Row\`, kolom \`Column\`).
- Biasakan memakai \`final\` dan \`const\` agar UI tetap mulus.`,
};
