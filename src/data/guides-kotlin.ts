export const KOTLIN_GUIDES: Record<string, string> = {
  "kotlin-fungsi-alur-01": `## Fungsi Kecil, Keputusan Jelas: when Menggantikan Rantai if
Di Kotlin, fungsi bisa mengembalikan nilai dari satu ekspresi, punya nilai bawaan parameter, dan dipanggil dengan nama argumen. Digabung \`if\` dan \`when\` sebagai ekspresi, alur kontrol menjadi keputusan yang menghasilkan nilai.

## Bentuk Fungsi yang Perlu Dikuasai
Fungsi biasa memakai kurung kurawal dan \`return\`. Fungsi satu ekspresi memakai tanda sama dengan, dan tipe hasilnya boleh disimpulkan compiler. Parameter bawaan mengurangi kebutuhan overload, sedangkan argumen bernama membuat pemanggilan dengan banyak boolean atau angka tidak lagi menebak-nebak urutan.

\`\`\`kotlin
fun hargaAkhir(harga: Int, diskonPersen: Int = 0, member: Boolean = false): Int {
    val setelahDiskon = harga * (100 - diskonPersen) / 100
    return if (member) setelahDiskon * 95 / 100 else setelahDiskon
}

fun kategoriNilai(nilai: Int): String = when {
    nilai >= 90 -> "A"
    nilai >= 75 -> "B"
    nilai >= 60 -> "C"
    else -> "Perlu remedial"
}

fun main() {
    println(hargaAkhir(harga = 200_000, member = true)) // 190000
    println(kategoriNilai(82)) // B
    for (i in 1..3) print(i) // 123
    println()
    for (i in 10 downTo 0 step 5) print("\${i} ") // 10 5 0
}
\`\`\`

Perhatikan \`when\` tanpa argumen: tiap cabang adalah kondisi boolean, cocok untuk rentang nilai. Bila \`when\` dipakai sebagai ekspresi, compiler menuntut semua kemungkinan tertutup, sehingga cabang \`else\` wajib kecuali tipe datanya sudah terbatas seperti enum atau sealed class.

## Perulangan dan Rentang
Kotlin tidak punya perulangan gaya C. Sebagai gantinya ada rentang: \`1..10\` inklusif, \`1 until 10\` eksklusif di ujung, \`downTo\` untuk mundur, \`step\` untuk melompat. Untuk koleksi beserta indeksnya gunakan \`withIndex()\`; \`break\` dan \`continue\` bekerja seperti biasa. Rekursi di posisi terakhir dapat ditandai \`tailrec\` agar compiler mengubahnya menjadi loop.

| Kebutuhan | Pilihan |
| :--- | :--- |
| Satu nilai dari banyak kondisi | \`when\` sebagai ekspresi |
| Dua cabang sederhana | \`if-else\` sebagai ekspresi |
| Ulang sejumlah kali | \`repeat(n)\` atau rentang |
| Ulang sampai kondisi berubah | \`while\` / \`do-while\` |

## Jebakan Umum
- Menulis \`if\` sebagai ekspresi tanpa \`else\`; compiler menolak karena ada jalur tanpa nilai.
- Mengira \`1..10\` berhenti di 9; ujungnya inklusif, gunakan \`until\` bila ingin eksklusif.
- Parameter bawaan diletakkan sebelum parameter wajib lalu dipanggil posisional, sehingga argumen tertukar diam-diam.
- Memakai \`when\` raksasa untuk logika yang sebenarnya milik tiap tipe data; pertimbangkan polimorfisme atau sealed class.`,

  "kotlin-class-sealed-01": `## Data Class Mengurus Boilerplate, Sealed Class Mengunci Kemungkinan
Kelas di Kotlin ringkas karena konstruktor utama langsung mendeklarasikan properti. Dua varian khususnya menyelesaikan masalah yang sangat berbeda: data class untuk wadah nilai, sealed class untuk himpunan kemungkinan yang tertutup dan diketahui compiler.

## Data Class: Nilai yang Bisa Dibandingkan
Menandai kelas dengan \`data\` membuat compiler menghasilkan \`equals\`, \`hashCode\`, \`toString\`, \`copy\`, dan fungsi komponen untuk destructuring. Hasilnya, dua objek dengan isi sama dianggap sama, dan mengubah satu field dilakukan dengan menyalin, bukan memutasi — pola yang sangat cocok untuk state UI dan model domain yang immutable.

## Sealed Class: Semua Cabang Harus Ditangani
Sealed class membatasi siapa yang boleh mewarisinya: hanya subclass di modul dan package yang sama. Karena compiler tahu daftar lengkapnya, \`when\` atas sealed class bisa exhaustive tanpa \`else\`. Inilah cara idiomatik memodelkan keadaan layar: memuat, berhasil dengan data, atau gagal dengan pesan. Menambah keadaan baru akan membuat semua \`when\` yang belum menanganinya gagal dikompilasi — pengingat gratis yang jauh lebih baik daripada bug runtime.

\`\`\`kotlin
data class Pengguna(val id: Int, val nama: String, val aktif: Boolean = true)

sealed interface KeadaanLayar {
    data object Memuat : KeadaanLayar
    data class Berhasil(val pengguna: List<Pengguna>) : KeadaanLayar
    data class Gagal(val pesan: String) : KeadaanLayar
}

fun tampilkan(keadaan: KeadaanLayar): String = when (keadaan) {
    KeadaanLayar.Memuat -> "Memuat..."
    is KeadaanLayar.Berhasil -> "Ada \${keadaan.pengguna.size} pengguna"
    is KeadaanLayar.Gagal -> "Gagal: \${keadaan.pesan}"
}

fun main() {
    val budi = Pengguna(1, "Budi")
    val budiNonaktif = budi.copy(aktif = false)
    val (id, nama) = budi // destructuring
    println("\${id} \${nama} \${budiNonaktif.aktif}") // 1 Budi false
    println(tampilkan(KeadaanLayar.Berhasil(listOf(budi))))
}
\`\`\`

Smart cast bekerja di cabang \`is\`: di dalam cabang Berhasil, \`keadaan\` otomatis diperlakukan sebagai Berhasil sehingga propertinya bisa diakses tanpa cast manual. Untuk singleton tanpa data, \`data object\` memberi \`toString\` yang rapi. Properti biasa dapat punya getter dan setter khusus, dan blok \`init\` berjalan saat objek dibuat untuk validasi, misalnya menolak harga negatif dengan \`require\`.

## Jebakan Umum
- Menaruh properti penting di badan data class, bukan konstruktor utama; properti itu tidak ikut \`equals\` dan \`copy\`.
- Memakai data class untuk entitas yang identitasnya penting, bukan nilainya, misalnya koneksi database.
- Menambah cabang \`else\` pada \`when\` sealed, sehingga keuntungan exhaustive hilang saat subclass baru ditambah.
- Membuat hierarki sealed terlalu dalam; biasanya satu level datar sudah cukup dan mudah dibaca.`,

  "kotlin-lambda-koleksi-01": `## Dari Loop Manual ke Pipa Data: map, filter, fold
Koleksi Kotlin dirancang untuk diolah sebagai pipa transformasi. Alih-alih menulis loop, variabel penampung, dan kondisi bersarang, kamu menyatakan apa yang ingin dilakukan pada tiap elemen dengan lambda — fungsi anonim singkat yang bisa disimpan dan diteruskan sebagai argumen.

## Lambda dan Fungsi Orde Tinggi
Lambda ditulis di antara kurung kurawal, parameternya sebelum tanda panah. Bila hanya satu parameter, namanya otomatis \`it\`. Bila lambda adalah argumen terakhir sebuah fungsi, ia boleh ditulis di luar kurung pemanggilan — trailing lambda, gaya yang membuat API seperti \`filter { }\` terasa seperti bahasa khusus. Fungsi yang menerima atau mengembalikan fungsi disebut fungsi orde tinggi.

\`\`\`kotlin
data class Produk(val nama: String, val harga: Int, val kategori: String)

fun main() {
    val produk = listOf(
        Produk("Kopi", 25_000, "Minuman"),
        Produk("Teh", 15_000, "Minuman"),
        Produk("Roti", 20_000, "Makanan"),
        Produk("Susu", 18_000, "Minuman"),
    )

    val minumanMahal = produk
        .filter { it.kategori == "Minuman" && it.harga >= 18_000 }
        .sortedByDescending { it.harga }
        .map { it.nama }
    println(minumanMahal) // [Kopi, Susu]

    val totalPerKategori = produk
        .groupBy { it.kategori }
        .mapValues { (_, daftar) -> daftar.sumOf { it.harga } }
    println(totalPerKategori) // {Minuman=58000, Makanan=20000}

    val total = produk.fold(0) { acc, p -> acc + p.harga }
    println(total) // 78000
}
\`\`\`

Operasi yang paling sering dipakai: \`map\` mengubah tiap elemen, \`filter\` menyaring, \`firstOrNull\` dan \`find\` mencari, \`any\`/\`all\`/\`none\` menguji kondisi, \`groupBy\` mengelompokkan menjadi map, \`associateBy\` membuat map dari kunci pilihan, dan \`fold\`/\`reduce\` melipat seluruh koleksi menjadi satu nilai. Perhatikan \`sumOf\` menerima lambda pemilih angka, jadi tidak perlu \`map\` dulu baru \`sum\`.

## Sequence: Malas Itu Kadang Bijak
Rantai operasi atas List bersifat eager: tiap tahap membuat list perantara baru. Untuk data besar atau rantai panjang, ubah menjadi \`asSequence()\` agar elemen mengalir satu per satu melewati semua tahap dan berhenti lebih awal bila operasi terminal seperti \`first\` sudah puas. Untuk koleksi kecil, List biasa lebih sederhana dan sering lebih cepat.

## Jebakan Umum
- Memakai \`first()\` pada koleksi yang bisa kosong; gunakan \`firstOrNull()\` lalu tangani null-nya.
- Merantai banyak operasi atas data raksasa tanpa sequence, sehingga memori dipenuhi list perantara.
- Lambda panjang berisi logika rumit dan efek samping; ekstrak menjadi fungsi bernama agar bisa diuji.
- Mengira \`sortedBy\` mengubah list asal; ia mengembalikan list baru, yang asal tetap utuh.`,

  "kotlin-generics-delegation-dsl-01": `## Generics Menjaga Tipe, Delegation Menghapus Kode Tempelan
Tiga fitur ini sering terasa tingkat lanjut, padahal masing-masing menyelesaikan masalah konkret: generics membuat wadah aman tipe, delegation menyerahkan pekerjaan ke objek lain tanpa boilerplate, dan DSL membuat konfigurasi terbaca seperti kalimat.

## Generics dan Varians
Parameter tipe seperti \`<T>\` membuat fungsi atau kelas bekerja untuk banyak tipe tanpa kehilangan pemeriksaan compiler. Varians mengatur hubungan subtipe: \`out T\` berarti hanya menghasilkan T (kovarian, seperti \`List<out E>\`), \`in T\` berarti hanya menerima T (kontravarian). Aturan praktisnya PECS: Producer Extends, Consumer Super. Bila butuh tipe persis saat runtime, misalnya untuk memeriksa \`is T\`, gunakan \`reified\` pada fungsi \`inline\`.

## Delegation: by untuk Properti dan Antarmuka
Kata kunci \`by\` mendelegasikan. Pada properti, \`by lazy\` menunda inisialisasi sampai pertama diakses dan hasilnya disimpan; \`by Delegates.observable\` memberi tahu setiap perubahan. Pada kelas, delegasi antarmuka meneruskan semua metode ke objek lain, sehingga kamu bisa membungkus implementasi dan hanya menimpa bagian yang perlu diubah.

\`\`\`kotlin
class Kotak<out T>(private val isi: T) {
    fun ambil(): T = isi
}

interface Pencatat { fun catat(pesan: String) }
class PencatatKonsol : Pencatat {
    override fun catat(pesan: String) = println("[LOG] \$pesan")
}
class PencatatBerwaktu(private val dasar: Pencatat) : Pencatat by dasar {
    override fun catat(pesan: String) = dasar.catat("12:00 \$pesan")
}

class Menu {
    val daftar = mutableListOf<String>()
    fun item(nama: String) { daftar += nama }
}

fun menu(block: Menu.() -> Unit): Menu = Menu().apply(block)

fun main() {
    println(Kotak("halo").ambil())
    PencatatBerwaktu(PencatatKonsol()).catat("mulai")
    val sarapan = menu {
        item("Nasi")
        item("Telur")
    }
    println(sarapan.daftar) // [Nasi, Telur]
}
\`\`\`

## DSL dengan Lambda Berpenerima
Kunci DSL Kotlin adalah lambda dengan receiver, ditulis \`Menu.() -> Unit\`: di dalam blok, \`this\` adalah Menu sehingga metodenya dipanggil tanpa awalan. Pola inilah yang dipakai Gradle Kotlin DSL, builder HTML, dan konfigurasi Ktor. Anotasi \`@DslMarker\` mencegah pemanggilan metode milik receiver luar secara tidak sengaja pada DSL bersarang.

## Jebakan Umum
- Menandai \`out\` pada tipe yang juga diterima sebagai parameter; compiler menolak karena tidak aman.
- Memakai \`by lazy\` untuk nilai murah yang selalu dipakai; kompleksitasnya tidak terbayar.
- DSL tanpa \`@DslMarker\`, sehingga blok bersarang bisa memanggil metode level luar dan membingungkan.
- Generics berlebihan untuk kode yang hanya dipakai satu tipe; kesederhanaan menang.`,

  "kotlin-testing-gradle-ktor-01": `## Uji yang Cepat, Build yang Jelas, Server yang Ringan
Tiga alat ini membentuk alur kerja harian pengembang Kotlin: Gradle mengatur build dan dependensi, pengujian menjaga perilaku tetap benar, dan Ktor menunjukkan betapa ringkasnya server Kotlin modern.

## Gradle dengan Kotlin DSL
Berkas \`build.gradle.kts\` adalah kode Kotlin sungguhan, jadi kamu mendapat pelengkapan otomatis dan pemeriksaan tipe. Blok \`dependencies\` menyatakan pustaka beserta cakupannya: \`implementation\` untuk kode utama, \`testImplementation\` hanya untuk pengujian, \`api\` bila tipe pustaka itu terekspos ke pemakai modulmu. Versi sebaiknya dipusatkan di version catalog \`libs.versions.toml\` agar tidak tersebar dan mudah diperbarui. Perintah harian: \`./gradlew test\`, \`./gradlew build\`, dan \`./gradlew run\`.

## Menguji dengan kotlin.test dan JUnit
Pengujian yang baik mengikuti pola arrange-act-assert dan menguji perilaku, bukan detail implementasi. Untuk kode asinkron berbasis coroutine, \`runTest\` menjalankan pengujian dengan waktu virtual sehingga \`delay\` tidak benar-benar menunggu. Beri nama pengujian yang menjelaskan skenario, misalnya \`diskon member diterapkan setelah diskon persen\` memakai backtick.

## Ktor: Routing sebagai DSL
Ktor adalah framework server asinkron dari JetBrains. Rutenya ditulis sebagai DSL bersarang, dan fitur seperti serialisasi JSON dipasang sebagai plugin. Keunggulan besarnya untuk pengujian: \`testApplication\` menjalankan server di memori tanpa membuka port sungguhan.

\`\`\`kotlin
import io.ktor.client.request.*
import io.ktor.client.statement.*
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import io.ktor.server.testing.*
import kotlin.test.Test
import kotlin.test.assertEquals

fun Application.modul() {
    routing {
        get("/sapa/{nama}") {
            val nama = call.parameters["nama"] ?: "tamu"
            call.respondText("Halo, \$nama")
        }
    }
}

class SapaTest {
    @Test
    fun \`menyapa nama dari path\`() = testApplication {
        application { modul() }
        val respons = client.get("/sapa/Budi")
        assertEquals(HttpStatusCode.OK, respons.status)
        assertEquals("Halo, Budi", respons.bodyAsText())
    }
}
\`\`\`

Pisahkan definisi modul dari fungsi \`main\` yang menyalakan server sungguhan; dengan begitu pengujian memakai modul yang sama persis tanpa jaringan. Tambahkan plugin ContentNegotiation dengan kotlinx.serialization bila endpoint bertukar JSON, dan StatusPages untuk memetakan exception menjadi respons error yang konsisten.

## Jebakan Umum
- Menguji lewat server sungguhan dan port tetap; lambat dan rawan bentrok, pakai \`testApplication\`.
- Dependensi pengujian ditaruh di \`implementation\`, ikut terbawa ke artefak produksi.
- Pengujian yang bergantung urutan eksekusi atau berbagi state; tiap pengujian harus mandiri.
- Lupa \`./gradlew\` wrapper dan memakai Gradle global yang versinya berbeda antar mesin.`,

  "kotlin-kmp-bridge-01": `## Tulis Sekali, Hormati Tiap Platform: Cara Kerja KMP
Kotlin Multiplatform (KMP) membagikan logika bisnis antar Android, iOS, desktop, dan web, sementara antarmuka tetap native di tiap platform. Yang dibagikan adalah model data, aturan bisnis, jaringan, dan penyimpanan; yang tidak dipaksakan sama adalah tampilan dan API khas platform.

## Source Set dan expect/actual
Kode bersama tinggal di \`commonMain\` dan hanya boleh memakai pustaka multiplatform. Kode khusus platform tinggal di \`androidMain\`, \`iosMain\`, dan seterusnya. Bila kode bersama butuh kemampuan platform, deklarasikan \`expect\` di commonMain lalu sediakan \`actual\` di tiap target. Compiler memastikan setiap target punya implementasinya, jadi tidak ada lubang yang baru ketahuan saat runtime.

\`\`\`kotlin
// commonMain
expect fun namaPlatform(): String

data class Suhu(val celsius: Double) {
    val fahrenheit: Double get() = celsius * 9 / 5 + 32
}

fun laporan(suhu: Suhu): String =
    "Di \${namaPlatform()}: \${suhu.celsius}°C = \${suhu.fahrenheit}°F"

// androidMain
actual fun namaPlatform(): String = "Android \${android.os.Build.VERSION.SDK_INT}"

// iosMain
actual fun namaPlatform(): String =
    platform.UIKit.UIDevice.currentDevice.systemName()
\`\`\`

Perhatikan pembagiannya: konversi suhu dan format laporan ditulis sekali, sedangkan cara mengetahui nama platform berbeda tiap sistem operasi. Di iOS, Kotlin/Native berkomunikasi dengan framework Apple lewat interop Objective-C/Swift; di Android, kode bersama dikompilasi menjadi bytecode JVM biasa sehingga bebas memanggil API Android dari androidMain.

## Strategi Membagi Kode
| Lapisan | Dibagikan? |
| :--- | :--- |
| Model dan aturan bisnis | Ya, commonMain |
| Klien HTTP (Ktor), serialisasi | Ya, pustaka multiplatform |
| Database (SQLDelight, Room KMP) | Ya |
| UI | Native, atau Compose Multiplatform |
| Sensor, notifikasi, izin | expect/actual per platform |

Mulai dari membagikan lapisan terbawah yang paling stabil, ukur hasilnya, baru naik. Compose Multiplatform memungkinkan UI bersama pula, tetapi keputusan itu terpisah dari KMP itu sendiri.

## Jebakan Umum
- Memanggil API Java atau Android dari commonMain; compiler menolak karena target lain tidak memilikinya.
- expect/actual untuk hal yang sebenarnya bisa diabstraksi antarmuka biasa dan disuntikkan dari luar.
- Membagikan UI secara paksa padahal panduan desain kedua platform berbeda jauh.
- Lupa bahwa di iOS, objek Kotlin yang dibagikan antar thread punya aturan konkurensi yang harus dihormati.`,

  "kotlin-compose-dasar-01": `## UI sebagai Fungsi dari State: Composable, Modifier, Layout
Jetpack Compose membalik cara membangun antarmuka Android: alih-alih memutasi view yang sudah ada, kamu mendeskripsikan tampilan untuk state saat ini lewat fungsi Kotlin. State berubah, fungsi dijalankan lagi, dan Compose memperbarui hanya bagian yang berbeda.

## Composable dan Modifier
Fungsi beranotasi \`@Composable\` mengeluarkan elemen UI dan hanya boleh dipanggil dari fungsi composable lain. Modifier adalah rantai instruksi tampilan dan perilaku: ukuran, padding, latar, klik. Urutan rantai penting karena tiap modifier membungkus berikutnya — padding sebelum background menghasilkan latar yang tidak ikut ter-padding, dan sebaliknya.

## Layout Inti
Tiga wadah dasar meniru cara berpikir flexbox: \`Column\` menyusun vertikal, \`Row\` horizontal, \`Box\` menumpuk. Pengaturan jarak memakai \`Arrangement\`, perataan sumbu silang memakai \`Alignment\`, dan \`Modifier.weight\` membagi ruang sisa secara proporsional di dalam Row atau Column.

\`\`\`kotlin
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

@Composable
fun KartuProfil(nama: String, peran: String, onIkuti: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp)
            .background(Color(0xFFF3F4F6))
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(text = nama)
            Text(text = peran)
        }
        Button(onClick = onIkuti) { Text("Ikuti") }
    }
}
\`\`\`

Komponen yang baik menerima data dan callback, bukan mengambil state sendiri dari mana-mana, sehingga mudah dipratinjau dengan \`@Preview\` dan diuji. Pecah layar menjadi composable kecil bernama jelas: KartuProfil, DaftarProduk, BilahPencarian. Nama fungsi composable diawali huruf besar karena ia berperilaku seperti konstruktor elemen UI, bukan perintah biasa.

Untuk daftar panjang yang bisa digulir gunakan \`LazyColumn\` agar hanya item terlihat yang dikomposisikan; Column biasa mengomposisikan semuanya sekaligus dan akan tersendat pada ratusan item.

## Jebakan Umum
- Urutan Modifier tertukar sehingga padding dan background tidak seperti yang dibayangkan.
- Memanggil composable dari callback biasa atau fungsi non-composable; compiler menolaknya.
- Menaruh logika bisnis dan panggilan jaringan langsung di badan composable.
- Memakai Column bergulir untuk daftar panjang alih-alih LazyColumn dengan key yang stabil.`,

  "kotlin-state-hoisting-01": `## State Naik, Event Turun: Pola yang Menjaga Compose Waras
Hampir semua bug UI Compose berakar pada pertanyaan sederhana: siapa pemilik state ini? State hoisting menjawabnya dengan memindahkan state ke pemanggil bersama, lalu meneruskan nilai ke bawah dan event ke atas. Komponen anak menjadi stateless: murni menampilkan apa yang diberikan.

## remember dan mutableStateOf
Compose menjalankan ulang fungsi composable saat state berubah (recomposition), jadi variabel lokal biasa akan ter-reset. \`remember { mutableStateOf(...) }\` menyimpan nilai melewati recomposition. Delegasi \`by\` membuat pembacaan dan penulisan terasa seperti variabel biasa. Untuk nilai yang harus selamat dari rotasi layar dan kematian proses, gunakan \`rememberSaveable\` atau simpan di ViewModel.

\`\`\`kotlin
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Button
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.*

@Composable
fun FormulirNama(
    nama: String,
    onNamaBerubah: (String) -> Unit,
    onKirim: () -> Unit,
) {
    Column {
        OutlinedTextField(
            value = nama,
            onValueChange = onNamaBerubah,
            label = { Text("Nama") },
        )
        Text("Halo, \${nama.ifBlank { "tamu" }}")
        Button(onClick = onKirim, enabled = nama.isNotBlank()) {
            Text("Kirim")
        }
    }
}

@Composable
fun LayarFormulir() {
    var nama by rememberSaveable { mutableStateOf("") }
    FormulirNama(
        nama = nama,
        onNamaBerubah = { nama = it },
        onKirim = { /* kirim ke ViewModel */ },
    )
}
\`\`\`

FormulirNama tidak memiliki state sendiri: ia menerima \`nama\` dan melaporkan perubahan lewat callback. Akibatnya komponen ini mudah dipratinjau dalam keadaan apa pun, mudah diuji, dan dipakai ulang di layar lain. LayarFormulir adalah pemilik state-nya; untuk aplikasi nyata kepemilikan itu biasanya naik lagi ke ViewModel yang mengekspos \`StateFlow\`, dikumpulkan di UI dengan \`collectAsStateWithLifecycle\` agar berhenti saat layar tidak terlihat.

## derivedStateOf untuk Nilai Turunan
Bila nilai dihitung dari state lain dan hanya berubah sesekali — misalnya tombol aktif hanya saat formulir valid — bungkus dengan \`derivedStateOf\` di dalam \`remember\`. Recomposition anak hanya terjadi saat hasil turunannya benar-benar berubah, bukan setiap ketikan.

## Jebakan Umum
- Menyimpan state yang sama di dua tempat lalu keduanya tidak sinkron; satu sumber kebenaran saja.
- Memakai \`remember\` untuk teks formulir penting; rotasi layar menghapusnya, gunakan rememberSaveable atau ViewModel.
- Mengubah state langsung saat komposisi berjalan, memicu recomposition tanpa akhir.
- Meneruskan objek ViewModel jauh ke komponen kecil; teruskan nilai dan lambda saja.`,

  "kotlin-material3-navigasi-01": `## Tema, Scaffold, dan Rute: Kerangka Aplikasi Material 3
Material 3 memberi sistem desain lengkap: skema warna, tipografi, bentuk, dan komponen. Tugasmu bukan menggambar ulang tombol, melainkan menyediakan tema yang konsisten, menyusun kerangka layar dengan Scaffold, dan menghubungkan layar lewat Navigation Compose.

## Tema dan Scaffold
\`MaterialTheme\` menyediakan \`colorScheme\`, \`typography\`, dan \`shapes\` ke seluruh pohon composable di bawahnya. Komponen membaca warna dari tema, sehingga mode gelap dan warna dinamis Android bekerja tanpa cabang manual. \`Scaffold\` menyediakan slot standar — topBar, bottomBar, floatingActionButton, dan isi — serta menghitung padding agar isi tidak tertutup bilah.

## Navigasi Antar Layar
Navigation Compose memakai NavController dan NavHost: tiap tujuan didaftarkan dengan rute, dan perpindahan dilakukan dengan \`navigate\`. Argumen diteruskan lewat rute, misalnya id produk, dan dibaca dari back stack entry. Untuk aplikasi besar, rute bertipe aman (type-safe routes dengan serialisasi) mengurangi kesalahan ketik string.

\`\`\`kotlin
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun Aplikasi() {
    val navController = rememberNavController()
    MaterialTheme {
        Scaffold(
            topBar = { TopAppBar(title = { Text("TokoKu") }) },
        ) { padding ->
            NavHost(
                navController = navController,
                startDestination = "beranda",
                modifier = Modifier.padding(padding),
            ) {
                composable("beranda") {
                    Button(onClick = { navController.navigate("produk/42") }) {
                        Text("Lihat produk")
                    }
                }
                composable("produk/{id}") { entry ->
                    val id = entry.arguments?.getString("id")
                    AnimatedVisibility(visible = true) {
                        Text("Detail produk \$id")
                    }
                }
            }
        }
    }
}
\`\`\`

## Animasi yang Bermakna
Animasi Compose bersifat deklaratif: \`AnimatedVisibility\` memunculkan dan menyembunyikan dengan transisi, \`animateContentSize\` menghaluskan perubahan ukuran, dan \`animate*AsState\` menganimasikan satu nilai menuju targetnya. Gunakan animasi untuk menjelaskan perubahan — item yang mengembang, panel yang bergeser — bukan sekadar hiasan yang memperlambat pengguna.

## Jebakan Umum
- Warna ditulis keras di tiap komponen sehingga mode gelap rusak; selalu ambil dari MaterialTheme.
- Lupa menerapkan padding dari Scaffold, isi layar tertutup top bar.
- Menumpuk layar yang sama berulang kali karena navigate dipanggil tanpa \`launchSingleTop\`.
- Meneruskan objek besar lewat argumen rute; teruskan id-nya, ambil datanya di layar tujuan.`,

  "kotlin-recomposition-perf-a11y-01": `## Recomposition Bukan Musuh, yang Boros yang Masalah
Compose punya tiga fase: komposisi menentukan apa yang ditampilkan, layout mengukur dan menempatkan, lalu drawing menggambar piksel. Recomposition yang sehat hanya menjalankan ulang bagian yang datanya berubah. Masalah muncul bila terlalu banyak yang ikut berubah, atau pekerjaan berat dilakukan di fase yang salah.

## Stabilitas dan Melewati Recomposition
Compose bisa melewati (skip) composable yang semua parameternya stabil dan tidak berubah. Tipe primitif dan String stabil; data class dengan properti val stabil; List dari antarmuka koleksi dianggap tidak stabil karena isinya bisa berubah diam-diam — gunakan \`ImmutableList\` dari kotlinx.collections.immutable atau bungkus dalam data class. Lambda yang menangkap variabel berubah juga tidak stabil; meneruskan referensi fungsi atau mengingat lambda dengan \`remember\` membantu.

Untuk daftar, beri \`key\` yang stabil pada item LazyColumn agar Compose mengenali item yang sama saat urutan berubah, bukan mengomposisikan ulang semuanya. Tunda pembacaan state ke fase selambat mungkin: membaca nilai gulir di dalam lambda Modifier atau \`graphicsLayer\` menghindari recomposition dan hanya memicu penggambaran ulang.

\`\`\`kotlin
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

data class Tugas(val id: Int, val judul: String, val selesai: Boolean)

@Composable
fun DaftarTugas(daftar: List<Tugas>, onCentang: (Int) -> Unit) {
    LazyColumn {
        items(daftar, key = { it.id }) { tugas ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
            ) {
                Checkbox(
                    checked = tugas.selesai,
                    onCheckedChange = { onCentang(tugas.id) },
                    modifier = Modifier.semantics {
                        contentDescription =
                            "Tandai \${tugas.judul} sebagai " +
                                if (tugas.selesai) "belum selesai" else "selesai"
                    },
                )
                Text(tugas.judul, modifier = Modifier.padding(top = 12.dp))
            }
        }
    }
}
\`\`\`

## Aksesibilitas Bukan Tambahan Terakhir
Pengguna TalkBack menavigasi lewat pohon semantik, bukan piksel. Beri \`contentDescription\` pada ikon dan kontrol tanpa teks, gabungkan elemen yang satu kesatuan makna dengan \`mergeDescendants\`, pastikan target sentuh minimal 48dp, dan jangan menyampaikan informasi hanya lewat warna — tambahkan teks atau ikon. Uji dengan TalkBack sungguhan dan perbesar ukuran font sistem untuk memastikan teks tidak terpotong.

Ukur sebelum mengoptimalkan: Layout Inspector menunjukkan hitungan recomposition, dan Macrobenchmark mengukur waktu mulai serta kelancaran gulir pada perangkat nyata.

## Jebakan Umum
- Mengoptimalkan berdasarkan firasat tanpa mengukur recomposition yang sebenarnya terjadi.
- Memakai indeks daftar sebagai key; item tertukar saat daftar berubah urutan.
- Ikon tanpa contentDescription sehingga TalkBack hanya membacakan "tombol".
- Target sentuh kecil dan kontras warna rendah yang menyulitkan banyak pengguna.`,
};
