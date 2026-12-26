import { FONDASI_GUIDES } from "./guides-fondasi";
import { PYTHON_GUIDES } from "./guides-python";
import { RUST_CORE_GUIDES } from "./guides-rust-core";
import { RUST_ADVANCED_GUIDES } from "./guides-rust-advanced";
import { RUST_EXPERT_GUIDES } from "./guides-rust-expert";
import { DSA_GUIDES } from "./guides-dsa";
import { SD_GUIDES } from "./guides-sd";
import { SD_EXPERT_GUIDES } from "./guides-sd-expert";
import { ARSITEK_GUIDES } from "./guides-arsitek";
import { INTERVIEW_GUIDES } from "./guides-interview";
import { ML_CV_GUIDES } from "./guides-ml-cv";
import { KOTLIN_GUIDES } from "./guides-kotlin";
import { DART_FLUTTER_GUIDES } from "./guides-dart-flutter";
import { UI_UX_GUIDES } from "./guides-ui-ux";
import { CYBER_GUIDES } from "./guides-cyber";
import { EXPANSION_300_GUIDES } from "./guides-expansion-300";
import { RUST_CYBER_DEEP_ADDENDA } from "./guides-rust-cyber-deep";

/**
 * Kumpulan materi lengkap & ramah pemula (Bahasa Indonesia + istilah teknis Inggris).
 * Jalur utama 100% lengkap dari nol → expert:
 * Track 0 Fondasi (8/8) + Track A Python (12/12) + Track B Rust (16/16)
 * + Track E DSA (10/10) + Track F System Design (13/13)
 * + Track G Architect (8/8) + Track H ML/CV (6/6) + Track I Interview (3/3)
 * + Track C Kotlin (12/12) + Track D Dart/Flutter (11/11)
 * + Track J UI/UX (6/6). Semua 105 materi rich, tidak ada template tersisa.
 */
const BASE_GUIDES: Record<string, string> = {
  ...FONDASI_GUIDES,
  ...PYTHON_GUIDES,
  ...RUST_CORE_GUIDES,
  ...RUST_ADVANCED_GUIDES,
  ...RUST_EXPERT_GUIDES,
  ...DSA_GUIDES,
  ...SD_GUIDES,
  ...SD_EXPERT_GUIDES,
  ...ARSITEK_GUIDES,
  ...INTERVIEW_GUIDES,
  ...ML_CV_GUIDES,
  ...KOTLIN_GUIDES,
  ...DART_FLUTTER_GUIDES,
  ...UI_UX_GUIDES,
  ...CYBER_GUIDES,
  ...EXPANSION_300_GUIDES,

  "kotlin-val-var-null-01": `## Analogi Cepat: Gelas Boleh Kosong vs Wajib Isi
Bug paling terkenal di Java dan Android klasik adalah \`NullPointerException\` (*billion-dollar mistake*). Kotlin mengatasinya langsung di sistem tipe sehingga aplikasi tidak gampang *crash* saat dipakai user:
- **\`String\`** → **dijamin tidak pernah \`null\`** (gelas wajib isi).
- **\`String?\`** → **boleh \`null\`** (ditandai tanda tanya \`?\`, gelas boleh kosong).

## \`val\` vs \`var\` dan Safe Operator
Biasakan selalu memakai **\`val\`** (immutable / read-only) terlebih dahulu; baru pakai \`var\` jika nilainya memang perlu diubah:

\`\`\`kotlin
fun main() {
    val namaAplikasi = "ArchForge"  // val = tidak bisa di-assign ulang
    var skor = 0                    // var = boleh diubah
    skor += 10

    // Nullable String wajib ditangani dengan aman
    val panggilan: String? = null
    val panjang = panggilan?.length ?: 0   // safe call (?.) + Elvis (?:)
    val sapaan = panggilan?.let { "Hai, $it!" } ?: "Hai, Tamu!"

    println("$namaAplikasi | skor=$skor | len=$panjang | $sapaan")
}
\`\`\`

| Operator | Nama | Arti & Contoh |
| :--- | :--- | :--- |
| **\`?.\`** | Safe Call | \`user?.name\` → kembalikan \`null\` bila \`user\` null (tanpa crash!) |
| **\`?:\`** | Elvis | \`user?.name ?: "Anonim"\` → pakai fallback kanan bila kiri \`null\` |
| **\`?.let { }\`** | Scope Null-Check | Jalankan blok hanya jika nilai tidak \`null\` |
| **\`!!\`** | Non-null assertion | **Hindari!** Melempar crash bila ternyata \`null\` |

## Expression \`if\` dan \`when\`
Di Kotlin, \`if\` dan \`when\` mengembalikan nilai langsung sehingga kode jauh lebih ringkas dan bersih:

\`\`\`kotlin
fun kategoriNilai(nilai: Int): String = when (nilai) {
    in 85..100 -> "A (Sangat Baik)"
    in 70..84 -> "B (Baik)"
    in 55..69 -> "C (Cukup)"
    else -> "Perlu Latihan"
}
\`\`\`

## Tips Pemula
- Gunakan **\`when\`** alih-alih rantai \`if-else if\` panjang — compiler juga memeriksa apakah semua kasus \`sealed class\` / \`enum\` sudah ditangani.
- Utamakan *string template* \`"Halo $nama"\` daripada konkatenasi \`"Halo " + nama\`.`,

  "dart-flutter-dart-dasar-01": `## Kenapa Dart Nyaman untuk Membuat UI?
Dart dirancang khusus untuk **Flutter** (1 kode untuk Android, iOS, Web, dan Desktop). Dua alasan utamanya: **Sound Null Safety** (mencegah error null saat aplikasi sudah dipakai user) dan **Hot Reload** (perubahan tampilan langsung muncul dalam hitungan milidetik).

## Variabel: \`final\`, \`const\`, dan \`var\`
| Kata kunci | Kapan dievaluasi? | Bisa diubah ulang? | Cocok untuk |
| :--- | :--- | :--- | :--- |
| \`const\` | Saat *compile time* | Tidak | Konstanta pasti, ikon/padding statis |
| \`final\` | Saat *runtime* | Tidak | Data dari API, state widget yang tetap |
| \`var\` | Saat *runtime* | Ya | Penghitung atau variabel sementara |

\`\`\`dart
void main() {
  const appName = 'ArchForge';
  final userName = 'Rani';
  var score = 10;
  score += 5;

  // Null Safety: '?' berarti boleh null
  String? city;
  final displayCity = city ?? 'Bandung'; // operator ?? (if-null)
  final cityLen = city?.length ?? 0;     // null-aware access (?.)

  final scores = [80, 90, 95];
  final avg = scores.reduce((a, b) => a + b) / scores.length;

  print('$appName | $userName ($displayCity, len=$cityLen) | skor=$score | avg=\${avg.toStringAsFixed(1)}');
}
\`\`\`

## Fungsi, Named Parameter, dan Koleksi
Di Flutter, hampir semua constructor Widget memakai **named parameter** agar mudah dibaca:

\`\`\`dart
String sapa({required String nama, String salam = 'Halo'}) {
  return '$salam, $nama!';
}

void demoKoleksi() {
  final angka = [1, 2, 3, 4];
  final genapKuadrat = [
    for (final n in angka)
      if (n.isEven) n * n,
  ];
  print(sapa(nama: 'Budi'));   // Halo, Budi!
  print(genapKuadrat);         // [4, 16]
}
\`\`\`

## Pola & Jebakan Umum Pemula
- **Hindari operator bang \`!\`** (\`city!.length\`) kecuali 100% yakin nilainya tidak \`null\`; gunakan \`?.\` dan \`??\`.
- **Di Flutter, semuanya adalah Widget** (\`Text\`, \`Row\`, \`Column\`, \`Container\`). Memakai \`const\` pada widget statis membantu Flutter melewati render ulang yang tidak perlu.
- Gunakan \`late\` hanya jika variabel pasti diisi sebelum dibaca pertama kali — jika lupa, aplikasi tetap bisa melempar \`LateInitializationError\`.`,

  "kotlin-coroutines-flow-01": `## Kenapa Butuh Coroutines? (Analogi Kafe)
Tanpa concurrency yang rapi, aplikasi Android akan **freeze (ANR)** saat menunggu respons API di *main thread*. Jika kamu membuat ribuan thread OS, memori cepat habis. **Coroutine** di Kotlin seperti barista pintar: saat menunggu air mendidih (\`suspend\`), ia langsung melayani pesanan lain tanpa memblokir thread!

## \`launch\` vs \`async\` dan Structured Concurrency
Semua coroutine harus berjalan di dalam \`CoroutineScope\` agar otomatis dibatalkan saat layar ditutup (tidak *memory leak*).

\`\`\`kotlin
import kotlinx.coroutines.*

suspend fun fetchProfile(id: Int): String {
    delay(300) // non-blocking, bukan Thread.sleep()
    return "User#$id"
}

suspend fun fetchOrders(id: Int): List<String> {
    delay(400)
    return listOf("Buku Rust", "Keyboard")
}

fun main() = runBlocking {
    // launch: fire-and-forget, mengembalikan Job
    val logJob = launch(Dispatchers.Default) {
        println("Mencatat aktivitas...")
    }

    // async: berjalan paralel & mengembalikan Deferred<T>
    val profileDef = async(Dispatchers.IO) { fetchProfile(7) }
    val ordersDef = async(Dispatchers.IO) { fetchOrders(7) }

    // Total waktu ~400ms (paralel), bukan 700ms (berurutan)
    println("Profil: \${profileDef.await()}, Order: \${ordersDef.await()}")
    logJob.join()
}
\`\`\`

| Komponen | Kegunaan Utama |
| :--- | :--- |
| \`Dispatchers.Main\` | Update UI Android / Compose |
| \`Dispatchers.IO\` | Network API, baca/tulis file, database |
| \`Dispatchers.Default\` | Komputasi berat CPU (sorting, parsing JSON besar) |

## Flow: Cold Stream vs Hot Stream
\`Flow<T>\` memancarkan banyak data secara berurutan dari waktu ke waktu:
- **Cold Flow (\`flow { ... }\`):** kode di dalamnya **baru jalan saat dipanggil \`collect\`**. Setiap collector memicu eksekusi baru.
- **Hot Flow (\`StateFlow\` / \`SharedFlow\`):** tetap aktif walau tidak ada listener; \`StateFlow\` menyimpan nilai state terbaru sehingga ideal untuk UI Jetpack Compose.

\`\`\`kotlin
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.*

fun countdownFlow(start: Int): Flow<Int> = flow {
    for (i in start downTo 0) {
        emit(i)
        delay(200)
    }
}

suspend fun consume() {
    countdownFlow(3)
        .filter { it % 2 == 1 }
        .map { "Sisa $it detik" }
        .collect { println(it) }
}
\`\`\`

## Jebakan Umum Pemula
- Memakai \`Thread.sleep()\` di dalam coroutine — itu memblokir thread! Selalu gunakan \`delay()\`.
- Menggunakan \`GlobalScope.launch\` di layar UI — rawan kebocoran memori. Gunakan \`lifecycleScope\` atau \`viewModelScope\`.`,

  "ui-ux-visual-01": `## Empat Pilar Visual agar UI Terasa Rapi & Mudah Dibaca
Kenapa dua aplikasi dengan fitur sama bisa terasa jauh berbeda—satu terasa profesional, satu terasa berantakan? Biasanya karena **4 pilar visual**:

1. **Hierarki Visual:** mata pengguna harus langsung tahu mana judul utama, mana informasi pendukung, dan mana tombol aksi utama (CTA). Gunakan perbedaan ukuran font, ketebalan (*weight*), dan ruang kosong (*whitespace*).
2. **Grid 4pt / 8pt:** biasakan semua jarak (*padding*, *margin*, *gap*, ukuran tombol) memakai kelipatan **4 atau 8** (\`4, 8, 12, 16, 24, 32, 48\`). Hasilnya ritme visual konsisten dan developer tidak perlu menebak piksel.
3. **Warna Terarah (Aturan 60–30–10):** 60% warna netral latar belakang, 30% warna permukaan/teks sekunder, 10% warna aksen untuk tombol penting atau status aktif.
4. **Kontras Aksesibilitas (WCAG):** teks normal wajib memiliki rasio kontras minimal **4.5:1** terhadap latar (level AA), sedangkan teks besar (≥18pt atau ≥14pt bold) minimal **3.0:1**.

## Tabel Referensi Rasio Kontras
| Pasangan Warna | Rasio | Status WCAG AA (Teks Normal) |
| :--- | :--- | :--- |
| \`#000000\` di atas \`#ffffff\` | **21.0:1** | Lulus sempurna |
| \`#767676\` di atas \`#ffffff\` | **4.54:1** | Lulus pas di batas |
| \`#777777\` di atas \`#ffffff\` | **4.48:1** | Gagal tipis (terlalu pudar) |
| \`#ffffff\` di atas \`#ffffff\` | **1.0:1** | Tidak terbaca |

## Contoh Lengkap: Menghitung Kontras WCAG dengan Python
Rumus resmi WCAG mengubah kanal sRGB \`0..255\` ke nilai linear dulu, menghitung **luminansi relatif**, lalu membandingkan warna terang vs gelap:

\`\`\`python
def relative_luminance(hex_color: str) -> float:
    clean = hex_color.lstrip("#")
    r, g, b = [int(clean[i:i + 2], 16) / 255 for i in (0, 2, 4)]

    def linearize(c: float) -> float:
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4

    return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)

def contrast_ratio(hex1: str, hex2: str) -> float:
    lum1 = relative_luminance(hex1)
    lum2 = relative_luminance(hex2)
    bright, dark = max(lum1, lum2), min(lum1, lum2)
    return round((bright + 0.05) / (dark + 0.05), 2)

print(contrast_ratio("#000000", "#ffffff"))  # 21.0
print(contrast_ratio("#777777", "#ffffff"))  # 4.48 (gagal AA)
print(contrast_ratio("#767676", "#ffffff"))  # 4.54 (lulus AA)
\`\`\`

## Checklist Cepat Saat Mendesain Tombol / Kartu
- Beri ruang napas minimal \`16px\` di dalam kartu dan \`8px\` antar label dengan input.
- Jangan hanya mengandalkan warna (misal merah/hijau) untuk memberi tahu error — sertakan ikon atau teks jelas agar ramah pengguna buta warna.
- Satu halaman idealnya hanya punya **1 tombol primer** paling mencolok; aksi lain gunakan tombol sekunder/outline.`,
};

export const BEGINNER_LESSON_GUIDES: Record<string, string> = Object.fromEntries(
  Object.entries(BASE_GUIDES).map(([id, md]) => [
    id,
    RUST_CYBER_DEEP_ADDENDA[id] ? `${md}${RUST_CYBER_DEEP_ADDENDA[id]}` : md,
  ])
);
