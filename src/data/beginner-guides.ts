import { FONDASI_GUIDES } from "./guides-fondasi";
import { PYTHON_GUIDES } from "./guides-python";
import { RUST_CORE_GUIDES } from "./guides-rust-core";

/**
 * Kumpulan materi lengkap & ramah pemula (Bahasa Indonesia + istilah teknis Inggris).
 * Semua ID sudah diverifikasi cocok persis dengan public/archforge-content/lessons.json.
 */
export const BEGINNER_LESSON_GUIDES: Record<string, string> = {
  ...FONDASI_GUIDES,
  ...PYTHON_GUIDES,
  ...RUST_CORE_GUIDES,

  // Starter guides for Kotlin, Dart/Flutter, System Design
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

  "system-design-estimasi-01": `## Analogi Cepat: Merencanakan Warung Ramai
Sebelum membangun sistem besar, kita perlu hitungan kasar cepat (*back-of-the-envelope estimation*): kira-kira berapa pengunjung per hari, dan berapa puncak antreannya?

## Angka Patokan yang Wajib Hafal
- **1 hari ≈ 100.000 detik** (aslinya 86.400, dibulatkan supaya gampang!).
- **RPS rata-rata** = \`request per hari ÷ 100.000\`.
- **Trafik puncak (peak RPS)** ≈ \`2× – 5×\` rata-rata (bisa \`10×\` saat viral).
- **1 karakter ASCII = 1 byte** → 1 juta byte ≈ 1 MB, 1 miliar ≈ 1 GB, 1 triliun ≈ 1 TB.

## SLA vs SLO vs SLI
- **SLI (Indicator):** ukuran nyata saat ini (mis. sukses \`99,95%\`).
- **SLO (Objective):** target internal tim (mis. \`≥ 99,9%\`).
- **SLA (Agreement):** janji kontrak ke pelanggan.

> Setelah ini, coba langsung skenario **URL Shortener** di menu **Simulator Sistem**!`,
};
