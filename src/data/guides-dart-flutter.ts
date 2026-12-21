export const DART_FLUTTER_GUIDES: Record<string, string> = {
  "dart-flutter-dart-async-isolate-01": `## Satu Thread, Banyak Janji: Future, Stream, dan Isolate
Dart berjalan dengan satu thread utama dan event loop. Kode sinkron yang lama akan membekukan UI, jadi pekerjaan menunggu — jaringan, file, timer — dinyatakan sebagai **Future**: janji bahwa sebuah nilai (atau error) akan tiba nanti. Kata kunci \`async\` menandai fungsi yang boleh memakai \`await\`; \`await\` menangguhkan fungsi itu saja, bukan seluruh aplikasi, sampai Future selesai.

## Future dan Penanganan Error
Setiap \`await\` adalah titik di mana error bisa muncul, jadi bungkus dengan try-catch yang spesifik. Gunakan \`Future.wait\` untuk menjalankan beberapa Future secara paralel, dan \`timeout\` agar permintaan yang menggantung tidak menunggu selamanya.

\`\`\`dart
Future<String> ambilProfil(int id) async {
  final respons = await api.get('/users/\${id}')
      .timeout(const Duration(seconds: 10));
  if (respons.statusCode != 200) {
    throw StateError('Gagal memuat profil: \${respons.statusCode}');
  }
  return respons.body;
}

Future<void> muatSemua() async {
  try {
    final hasil = await Future.wait([ambilProfil(1), ambilProfil(2)]);
    print('Dapat \${hasil.length} profil');
  } on TimeoutException {
    print('Jaringan lambat, coba lagi');
  }
}
\`\`\`

## Stream: Future yang Berulang
Kalau Future adalah satu nilai di masa depan, **Stream** adalah rangkaian nilai: posisi GPS, pesan chat, progres unduhan. Dengarkan dengan \`listen\` atau \`await for\`, dan saring dengan operator seperti \`where\`, \`map\`, dan \`distinct\`. Stream broadcast boleh didengar banyak pendengar; stream single-subscription hanya satu. Di Flutter, \`StreamBuilder\` mengubah tiap event menjadi rebuild widget.

## Isolate: Thread Sungguhan untuk Kerja Berat
Parsing JSON raksasa atau memproses gambar tetap membekukan UI meski memakai \`await\`, karena komputasinya sendiri berjalan di thread utama. Solusinya **Isolate**: unit eksekusi terpisah dengan memorinya sendiri, berkomunikasi lewat pesan yang disalin. \`Isolate.run\` adalah cara termudah untuk tugas sekali jalan; \`compute\` dari Flutter adalah pembungkusnya.

\`\`\`dart
import 'dart:convert';
import 'dart:isolate';

Future<List<dynamic>> parseBesar(String teksJson) {
  return Isolate.run(() => jsonDecode(teksJson) as List<dynamic>);
}
\`\`\`

| Alat | Cocok untuk | Biaya |
| :--- | :--- | :--- |
| Future | Satu hasil async: HTTP, file | Sangat murah |
| Stream | Rangkaian event berkelanjutan | Murah, perlu dibatalkan |
| Isolate | Komputasi berat di CPU | Salin data antar memori |

## Jebakan Umum
- Lupa \`await\` sehingga error Future tidak tertangkap dan hasil dipakai sebelum siap.
- Tidak membatalkan subscription Stream di \`dispose\`, menyebabkan kebocoran dan setState setelah widget mati.
- Memakai Isolate untuk tugas kecil; biaya menyalin data lebih mahal daripada hitungannya.
- Menelan semua error dengan catch kosong, sehingga kegagalan jaringan tampak seperti data kosong.`,

  "dart-flutter-widget-layout-01": `## Semuanya Widget, Termasuk Ruang Kosongnya
Di Flutter, tampilan adalah pohon widget yang tidak bisa diubah (immutable). Widget bukan objek layar yang digambar sekali; ia adalah deskripsi konfigurasi. Saat state berubah, Flutter membangun ulang deskripsi itu, membandingkannya dengan pohon element lama, dan hanya memperbarui bagian yang benar-benar berubah. Memahami ini menjelaskan kenapa \`build\` harus murni dan cepat: ia boleh dipanggil berkali-kali.

## Stateless, Stateful, dan Kapan Memakai Mana
**StatelessWidget** cukup bila tampilan sepenuhnya ditentukan parameter dari induknya. **StatefulWidget** dipakai bila widget memiliki data berubah yang ia kelola sendiri, seperti teks yang diketik atau tab terpilih; objek State-nya bertahan melewati rebuild. Aturan praktis: angkat state ke induk terdekat yang membutuhkannya, jangan lebih tinggi.

## Layout Inti: Row, Column, Stack, Expanded
Layout Flutter memakai aturan sederhana: constraint turun dari induk, ukuran naik dari anak, induk menentukan posisi. \`Row\` dan \`Column\` menyusun anak sepanjang satu sumbu; \`mainAxisAlignment\` mengatur sumbu utama, \`crossAxisAlignment\` sumbu silang. \`Expanded\` memberi anak sisa ruang yang tersedia, \`Flexible\` memberi batas maksimum, dan \`Stack\` menumpuk anak seperti lapisan.

\`\`\`dart
class KartuProfil extends StatelessWidget {
  const KartuProfil({super.key, required this.nama, required this.peran});
  final String nama;
  final String peran;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          const CircleAvatar(radius: 28, child: Icon(Icons.person)),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(nama, style: Theme.of(context).textTheme.titleMedium),
                Text(peran, style: Theme.of(context).textTheme.bodySmall),
              ],
            ),
          ),
          const Icon(Icons.chevron_right),
        ],
      ),
    );
  }
}
\`\`\`

Tanpa \`Expanded\`, teks nama yang panjang akan menabrak ikon dan memunculkan garis kuning-hitam overflow yang terkenal itu. \`Expanded\` memaksa kolom teks mengambil tepat sisa lebar, lalu teks bisa dipotong dengan \`overflow: TextOverflow.ellipsis\`.

## Key: Identitas di Dalam Pohon
Saat daftar widget berubah urutan, Flutter mencocokkan widget lama dan baru berdasarkan tipe dan posisi. \`ValueKey\` memberi identitas stabil, misalnya id item, sehingga state tiap baris (centang, animasi) mengikuti itemnya, bukan posisinya. Tanpa key, menghapus item pertama bisa membuat centang berpindah ke item yang salah.

## Jebakan Umum
- Menaruh logika berat atau panggilan jaringan di dalam \`build\`; ia dipanggil jauh lebih sering dari dugaanmu.
- Memakai \`Container\` untuk segalanya padahal \`Padding\`, \`SizedBox\`, atau \`DecoratedBox\` lebih jelas maksudnya.
- Lupa \`const\` pada widget yang tidak berubah, membuang peluang Flutter melewati rebuild.
- Menyusun daftar panjang dengan Column; gunakan ListView.builder agar hanya item terlihat yang dibangun.`,

  "dart-flutter-state-navigasi-01": `## State yang Hilang Saat Layar Berputar? Kenali Jenisnya
Hampir semua bug Flutter yang membingungkan berakar pada state yang ditaruh di tempat salah. Bedakan dua jenis: **ephemeral state**, milik satu widget seperti posisi slider atau tab terpilih, cukup dikelola \`setState\`; dan **app state**, dipakai banyak layar seperti sesi login, keranjang, atau tema, yang butuh solusi berbagi seperti Provider, Riverpod, atau BLoC.

## setState yang Benar
\`setState\` memberi tahu framework bahwa data berubah dan widget perlu dibangun ulang. Ubah data di dalam callback-nya, jangan panggil saat \`build\` sedang berjalan, dan periksa \`mounted\` setelah operasi async sebelum memanggilnya — widget bisa saja sudah dibuang saat menunggu jaringan.

\`\`\`dart
class _HalamanKeranjangState extends State<HalamanKeranjang> {
  int _jumlah = 0;
  bool _memuat = false;

  Future<void> _tambah() async {
    setState(() => _memuat = true);
    await keranjang.tambahItem('kopi');
    if (!mounted) return;
    setState(() {
      _jumlah++;
      _memuat = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      onPressed: _memuat ? null : _tambah,
      child: Text(_memuat ? 'Menambah...' : 'Keranjang: \${_jumlah}'),
    );
  }
}
\`\`\`

## Memilih Pengelola State
| Pendekatan | Kekuatan | Kapan dipakai |
| :--- | :--- | :--- |
| setState | Tanpa dependensi, eksplisit | State lokal satu layar |
| Provider / Riverpod | Berbagi data, mudah diuji | App state menengah |
| BLoC | Alur event-state sangat disiplin | Tim besar, logika rumit |

Apa pun pilihannya, pisahkan logika bisnis dari widget: widget menampilkan dan meneruskan niat pengguna, kelas terpisah yang memutuskan. Dengan begitu logika bisa diuji tanpa menjalankan UI.

## Navigasi: Tumpukan Rute
Navigator mengelola tumpukan rute; \`push\` membuka layar baru, \`pop\` kembali sambil boleh mengembalikan hasil. Untuk aplikasi nyata, rute bernama atau router deklaratif seperti go_router membuat deep link dan URL web bisa ditangani. Kirim data lewat konstruktor halaman tujuan, bukan variabel global, dan kembalikan hasil pilihan lewat nilai \`pop\` yang di-\`await\` pemanggilnya.

Jangan lupa keadaan tepi navigasi: tombol kembali Android, layar yang dibuka dari notifikasi, dan sesi kedaluwarsa yang harus mengarahkan ke login dari mana pun pengguna berada.

## Jebakan Umum
- Menyimpan state yang sama di dua tempat sehingga keduanya tidak sinkron.
- Memanggil setState setelah await tanpa cek \`mounted\`.
- Meneruskan BuildContext melewati batas async lalu memakainya untuk navigasi.
- Menaruh seluruh state aplikasi dalam satu objek raksasa yang memicu rebuild di mana-mana.`,

  "dart-flutter-http-storage-test-01": `## Aplikasi Nyata Hidup dari Jaringan, Mati oleh Jaringan
Aplikasi yang hanya menampilkan data contoh belum menghadapi musuh sebenarnya: koneksi putus di tengah jalan, server lambat, token kedaluwarsa, dan pengguna menutup aplikasi saat data belum tersimpan. Materi ini merangkai tiga pertahanan: HTTP yang disiplin, penyimpanan lokal yang tepat, dan pengujian yang menangkap regresi sebelum pengguna.

## HTTP dengan Paket http atau Dio
Selalu beri timeout, periksa status code sebelum mem-parse, dan ubah JSON menjadi model bertipe lewat \`fromJson\` agar kesalahan bentuk data muncul di satu tempat, bukan menyebar sebagai crash acak. Pisahkan lapisan repository dari widget supaya sumber data bisa diganti saat pengujian.

\`\`\`dart
class Produk {
  const Produk({required this.id, required this.nama, required this.harga});
  final int id;
  final String nama;
  final int harga;

  factory Produk.fromJson(Map<String, dynamic> json) => Produk(
        id: json['id'] as int,
        nama: json['nama'] as String,
        harga: (json['harga'] as num).toInt(),
      );
}

Future<List<Produk>> ambilProduk(http.Client klien) async {
  final respons = await klien
      .get(Uri.parse('https://api.contoh.id/produk'))
      .timeout(const Duration(seconds: 15));
  if (respons.statusCode != 200) {
    throw HttpException('Server menjawab \${respons.statusCode}');
  }
  final daftar = jsonDecode(respons.body) as List<dynamic>;
  return daftar
      .map((e) => Produk.fromJson(e as Map<String, dynamic>))
      .toList();
}
\`\`\`

## Memilih Penyimpanan Lokal
| Kebutuhan | Pilihan | Catatan |
| :--- | :--- | :--- |
| Preferensi kecil | SharedPreferences | Kunci-nilai sederhana, bukan rahasia |
| Token dan kredensial | flutter_secure_storage | Terenkripsi di keychain/keystore |
| Data terstruktur besar | SQLite (drift) / Hive | Query, relasi, mode offline |

Strategi offline-first yang sehat: tampilkan cache lokal segera, segarkan dari jaringan di latar, dan tandai data basi secara jujur. Antrean tulis (outbox) menyimpan perubahan pengguna saat offline lalu mengirimnya saat koneksi kembali, lengkap dengan id unik agar pengiriman ulang tidak menggandakan data.

## Tiga Lapis Pengujian
Unit test menguji logika murni dan repository dengan klien HTTP palsu. Widget test memompa widget dengan \`testWidgets\`, mengetuk tombol, dan memeriksa teks yang muncul. Integration test menjalankan aplikasi utuh di perangkat atau emulator untuk alur kritis seperti login dan pembayaran. Targetkan banyak unit test cepat, widget test secukupnya, dan sedikit integration test yang benar-benar penting.

## Jebakan Umum
- Menyimpan token di SharedPreferences biasa; itu teks polos yang mudah dibaca.
- Menganggap status 200 berarti body selalu sesuai harapan; validasi tetap perlu.
- Pengujian yang menyentuh jaringan sungguhan: lambat, rapuh, dan gagal saat server berubah.
- Cache tanpa masa berlaku, sehingga pengguna melihat harga minggu lalu tanpa tahu.`,

  "dart-flutter-clean-arch-ffi-01": `## Kode yang Mudah Diubah Mengalahkan Kode yang Pintar
Clean Architecture membagi aplikasi menjadi lapisan dengan arah ketergantungan yang tegas: UI bergantung pada domain, domain tidak bergantung pada apa pun, dan data (API, database) mengimplementasikan kontrak yang didefinisikan domain. Hasilnya, mengganti REST dengan GraphQL atau SQLite dengan Hive tidak menyentuh logika bisnis.

## Tiga Lapisan dan Kontraknya
Lapisan **presentation** berisi widget dan pengelola state. Lapisan **domain** berisi entitas murni dan use case, misalnya \`AmbilDaftarProduk\`, yang hanya mengenal interface repository. Lapisan **data** mengimplementasikan interface itu dengan panggilan HTTP dan cache. Aturan emasnya: panah ketergantungan selalu menunjuk ke dalam, ke domain.

\`\`\`dart
// Domain: kontrak tanpa tahu HTTP atau database
abstract interface class ProdukRepository {
  Future<List<Produk>> daftarProduk();
}

class AmbilDaftarProduk {
  const AmbilDaftarProduk(this._repository);
  final ProdukRepository _repository;

  Future<List<Produk>> call() async {
    final semua = await _repository.daftarProduk();
    return semua.where((p) => p.stok > 0).toList();
  }
}

// Data: implementasi nyata
class ProdukRepositoryImpl implements ProdukRepository {
  ProdukRepositoryImpl(this._api);
  final ProdukApi _api;

  @override
  Future<List<Produk>> daftarProduk() => _api.ambilSemua();
}
\`\`\`

## Dependency Injection: Merakit di Satu Tempat
Dependency injection berarti kelas menerima kebutuhannya dari luar, bukan membuatnya sendiri. Dengan get_it, Riverpod, atau konstruktor biasa, perakitan terjadi di satu composition root saat aplikasi mulai. Keuntungannya terasa saat pengujian: repository palsu bisa disuntikkan tanpa mengubah kode produksi, dan umur objek (singleton atau per layar) diatur terpusat.

Jangan berlebihan: aplikasi kecil dengan tiga layar tidak butuh lima lapisan dan belasan use case. Terapkan pemisahan sebanding dengan kompleksitas; yang wajib sejak awal hanyalah batas antara UI dan sumber data.

## FFI: Memanggil Kode Native
Saat butuh pustaka C/C++ — pemrosesan audio, kriptografi, mesin game — \`dart:ffi\` memanggilnya langsung tanpa platform channel. Kamu memuat dynamic library, mendeklarasikan tanda tangan fungsi native dan padanan Dart-nya, lalu mengelola memori manual dengan \`calloc\` dan \`free\`. Alternatifnya, ffigen membangkitkan binding dari header C secara otomatis.

FFI cepat karena tidak ada serialisasi pesan, tetapi kesalahan memori di sisi native bisa menjatuhkan aplikasi tanpa stack trace Dart. Bungkus selalu dalam API Dart yang aman dan uji di tiap platform target.

## Jebakan Umum
- Entitas domain tercemar anotasi JSON dan detail database.
- Use case yang hanya meneruskan panggilan tanpa logika apa pun — lapisan tanpa nilai.
- Singleton global di mana-mana sehingga pengujian saling mengotori.
- Lupa membebaskan memori native pada FFI, bocor perlahan sampai aplikasi dibunuh sistem.`,

  "dart-flutter-layout-sliver-01": `## Constraint Turun, Ukuran Naik, dan Sliver Mengatur Panggung
Kalimat yang menyelesaikan separuh kebingungan layout Flutter: constraint turun dari induk ke anak, anak memilih ukuran di dalam batas itu, lalu induk menentukan posisinya. Widget tidak pernah memilih posisinya sendiri. Error "unbounded height" muncul saat anak diminta menentukan tinggi tanpa batas, misalnya ListView di dalam Column tanpa Expanded.

## Membaca Constraint dengan LayoutBuilder
\`LayoutBuilder\` memberi tahu ruang yang benar-benar tersedia, bukan ukuran layar. Itu kunci desain responsif berbasis komponen: kartu yang sama bisa tampil ringkas di kolom sempit dan melebar di panel lebar, tanpa peduli perangkatnya. \`MediaQuery\` tetap berguna untuk hal global seperti padding aman dan skala teks.

\`\`\`dart
class GaleriAdaptif extends StatelessWidget {
  const GaleriAdaptif({super.key, required this.jumlah});
  final int jumlah;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final kolom = constraints.maxWidth > 900
            ? 4
            : constraints.maxWidth > 600
                ? 3
                : 2;
        return GridView.builder(
          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: kolom,
            crossAxisSpacing: 12,
            mainAxisSpacing: 12,
          ),
          itemCount: jumlah,
          itemBuilder: (context, i) => Card(child: Center(child: Text('Item \${i + 1}'))),
        );
      },
    );
  }
}
\`\`\`

## Sliver: Potongan Area Gulir
Sliver adalah potongan area yang bisa digulir. \`CustomScrollView\` merangkai banyak sliver dalam satu guliran mulus: \`SliverAppBar\` yang menyusut saat digulir, \`SliverList\` untuk baris, \`SliverGrid\` untuk kisi, dan \`SliverToBoxAdapter\` untuk widget biasa. Inilah cara membuat halaman profil dengan header besar yang menciut menjadi app bar, diikuti daftar panjang, tanpa guliran bersarang yang berebut gestur.

ListView dan GridView sebenarnya pembungkus praktis di atas sliver yang sama. Beralih ke CustomScrollView saat satu layar butuh beberapa jenis konten bergulir sekaligus.

## Kinerja Gulir
Bangun item secara malas dengan builder, beri \`itemExtent\` atau \`prototypeItem\` bila tinggi seragam agar Flutter tidak mengukur semua anak, dan hindari pekerjaan berat di itemBuilder. Gambar besar perlu di-cache pada ukuran tampilnya, bukan resolusi aslinya. Ukur dengan DevTools timeline sebelum mengoptimalkan secara membabi buta; jank biasanya berasal dari build atau raster yang terlalu berat di satu frame.

## Jebakan Umum
- ListView di dalam Column tanpa Expanded atau tinggi tetap.
- Menggulir bersarang searah tanpa shrinkWrap dan physics yang tepat, gestur saling berebut.
- Memakai shrinkWrap pada daftar raksasa sehingga semua item dibangun sekaligus.
- Mengabaikan skala teks besar; layout yang pas di font normal bisa overflow di aksesibilitas.`,

  "dart-flutter-animasi-painter-01": `## Gerakan yang Baik Menjelaskan, Bukan Menghias
Animasi di antarmuka punya tugas: menunjukkan dari mana sesuatu datang, ke mana ia pergi, dan apa yang berubah. Flutter menyediakan dua keluarga alat. Animasi implisit seperti \`AnimatedContainer\` dan \`AnimatedOpacity\` cukup diberi nilai akhir; framework menginterpolasi perubahannya. Animasi eksplisit memakai \`AnimationController\` saat kamu butuh kendali penuh: mengulang, membalik, menyinkronkan banyak properti.

## Tween, Curve, dan Controller
Controller menghasilkan nilai 0 sampai 1 selama durasi tertentu, digerakkan oleh ticker yang selaras refresh layar. Tween memetakan rentang itu ke nilai nyata (posisi, warna, ukuran), dan Curve membentuk lajunya — \`Curves.easeOut\` terasa alami untuk elemen masuk, \`easeInOut\` untuk perpindahan. \`AnimatedBuilder\` membangun ulang hanya bagian yang beranimasi.

\`\`\`dart
class Denyut extends StatefulWidget {
  const Denyut({super.key});
  @override
  State<Denyut> createState() => _DenyutState();
}

class _DenyutState extends State<Denyut>
    with SingleTickerProviderStateMixin {
  late final AnimationController _kontroler = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 900),
  )..repeat(reverse: true);

  @override
  void dispose() {
    _kontroler.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final skala = Tween<double>(begin: 1, end: 1.15)
        .animate(CurvedAnimation(parent: _kontroler, curve: Curves.easeInOut));
    return ScaleTransition(
      scale: skala,
      child: const Icon(Icons.favorite, color: Colors.red, size: 48),
    );
  }
}
\`\`\`

Untuk perpindahan antar layar, \`Hero\` menganimasikan elemen bersama seperti foto produk dari daftar ke detail. Jaga durasi di kisaran 200–400 milidetik; lebih lama terasa lamban, dan hormati pengaturan kurangi gerak dari sistem.

## CustomPainter: Menggambar Sendiri
Saat widget bawaan tidak cukup — grafik, meteran, pola latar — \`CustomPaint\` memberi kanvas. Kelas \`CustomPainter\` mengimplementasikan \`paint(Canvas, Size)\` untuk menggambar garis, kurva Path, dan bentuk dengan Paint, serta \`shouldRepaint\` untuk menentukan kapan gambar ulang perlu. Bungkus dengan \`RepaintBoundary\` agar animasi di sekitarnya tidak menggambar ulang seluruh layar.

\`\`\`dart
class PelukisCincin extends CustomPainter {
  PelukisCincin(this.progres);
  final double progres; // 0..1

  @override
  void paint(Canvas canvas, Size size) {
    final cat = Paint()
      ..color = Colors.teal
      ..style = PaintingStyle.stroke
      ..strokeWidth = 10
      ..strokeCap = StrokeCap.round;
    canvas.drawArc(
      Offset.zero & size,
      -1.5708,
      6.2832 * progres,
      false,
      cat,
    );
  }

  @override
  bool shouldRepaint(PelukisCincin lama) => lama.progres != progres;
}
\`\`\`

## Jebakan Umum
- Lupa dispose AnimationController; ticker bocor dan error muncul saat layar ditutup.
- Menganimasikan layout mahal seperti padding besar tiap frame; transform dan opacity jauh lebih murah.
- shouldRepaint selalu true sehingga kanvas digambar ulang tanpa perlu.
- Animasi dekoratif yang tidak bisa dimatikan, mengganggu pengguna sensitif gerak.`,

  "dart-flutter-adaptif-a11y-golden-01": `## Layar Kecil, Layar Lebar, Mata yang Berbeda
UI adaptif bukan sekadar mengecilkan tampilan desktop. Ponsel sempit cocok dengan navigasi bawah dan satu kolom; tablet dan desktop memanfaatkan ruang dengan rail navigasi dan panel berdampingan. Keputusan berdasarkan lebar yang tersedia, bukan jenis perangkat, karena jendela bisa diubah ukurannya dan ponsel bisa dilipat.

## Titik Patah yang Masuk Akal
Gunakan \`LayoutBuilder\` atau \`MediaQuery.sizeOf\` dengan ambang yang diuji pada konten nyata: di bawah 600dp satu kolom, 600–1024 dua panel, di atasnya tiga. Komponen yang sama dipakai ulang; yang berubah adalah susunannya. NavigationBar di bawah bisa berganti menjadi NavigationRail di samping tanpa mengubah tujuan navigasinya.

\`\`\`dart
class KerangkaAdaptif extends StatelessWidget {
  const KerangkaAdaptif({super.key, required this.isi});
  final Widget isi;

  @override
  Widget build(BuildContext context) {
    final lebar = MediaQuery.sizeOf(context).width;
    if (lebar < 600) {
      return Scaffold(
        body: isi,
        bottomNavigationBar: NavigationBar(
          destinations: const [
            NavigationDestination(icon: Icon(Icons.home), label: 'Beranda'),
            NavigationDestination(icon: Icon(Icons.person), label: 'Profil'),
          ],
        ),
      );
    }
    return Scaffold(
      body: Row(
        children: [
          NavigationRail(
            destinations: const [
              NavigationRailDestination(icon: Icon(Icons.home), label: Text('Beranda')),
              NavigationRailDestination(icon: Icon(Icons.person), label: Text('Profil')),
            ],
            selectedIndex: 0,
          ),
          const VerticalDivider(width: 1),
          Expanded(child: isi),
        ],
      ),
    );
  }
}
\`\`\`

## Aksesibilitas Bukan Fitur Tambahan
Pembaca layar membaca pohon semantik, bukan piksel. Beri label bermakna lewat \`Semantics\` pada ikon tanpa teks, pastikan target sentuh minimal 48dp, kontras teks memenuhi WCAG, dan tata letak bertahan pada skala teks 200 persen. Urutan fokus harus mengikuti urutan baca, dan informasi tidak boleh disampaikan hanya lewat warna — tambahkan ikon atau teks pendamping.

## Golden Test: Foto Referensi UI
Golden test merender widget menjadi gambar dan membandingkannya piksel demi piksel dengan referensi tersimpan. Ia menangkap perubahan visual tak sengaja: padding bergeser, warna tema berubah, teks terpotong. Jalankan pada beberapa ukuran layar dan skala teks agar regresi adaptif dan aksesibilitas ikut tertangkap. Perbarui referensi hanya setelah memeriksa diff-nya secara sadar dengan \`--update-goldens\`.

\`\`\`dart
testWidgets('kartu produk tampak benar', (tester) async {
  await tester.pumpWidget(
    const MaterialApp(home: Scaffold(body: KartuProduk())),
  );
  await expectLater(
    find.byType(KartuProduk),
    matchesGoldenFile('goldens/kartu_produk.png'),
  );
});
\`\`\`

## Jebakan Umum
- Menentukan layout dari nama perangkat, bukan lebar ruang yang tersedia.
- Ikon tanpa label semantik sehingga pembaca layar hanya menyebut "tombol".
- Golden test yang referensinya diperbarui membabi buta tanpa melihat diff.
- Menguji hanya pada satu ukuran layar dan skala teks bawaan.`,

  "dart-flutter-tokens-komponen-01": `## Warna yang Sama, Ditulis Seratus Kali, Berubah Seratus Cara
Design token adalah keputusan desain yang diberi nama: warna primer, jarak sedang, radius kartu, gaya teks judul. Alih-alih menyebar \`Color(0xFF0F766E)\` dan angka 16 ke seluruh kode, token menyimpannya di satu sumber kebenaran. Mengganti identitas visual menjadi mengubah beberapa nilai, bukan berburu di ratusan file.

## Token di Flutter: Theme dan ThemeExtension
Flutter sudah menyediakan wadahnya. \`ColorScheme\` menampung token warna semantik — primary, surface, error — yang otomatis menyesuaikan mode terang dan gelap. \`TextTheme\` menampung skala tipografi. Token khusus brand yang tidak ada di Material ditampung \`ThemeExtension\` kustom, diakses lewat \`Theme.of(context).extension<...>()\`.

\`\`\`dart
class TokenBrand extends ThemeExtension<TokenBrand> {
  const TokenBrand({required this.jarakKartu, required this.radiusKartu});
  final double jarakKartu;
  final double radiusKartu;

  @override
  TokenBrand copyWith({double? jarakKartu, double? radiusKartu}) {
    return TokenBrand(
      jarakKartu: jarakKartu ?? this.jarakKartu,
      radiusKartu: radiusKartu ?? this.radiusKartu,
    );
  }

  @override
  TokenBrand lerp(TokenBrand? lain, double t) => this;
}

// Pemakaian di widget mana pun:
final token = Theme.of(context).extension<TokenBrand>()!;
final kartu = Container(
  padding: EdgeInsets.all(token.jarakKartu),
  decoration: BoxDecoration(
    borderRadius: BorderRadius.circular(token.radiusKartu),
  ),
);
\`\`\`

Beri nama token menurut peran, bukan rupa: \`warnaSukses\` lebih tahan lama daripada \`hijauMuda\`, karena saat rebrand warna sukses bisa menjadi biru tanpa nama yang berbohong.

## Komponen Reusable yang Sehat
Komponen yang baik punya API kecil dan jelas: parameter wajib untuk isi, parameter opsional untuk variasi yang benar-benar dipakai. Ia membaca token dari tema, bukan menerima warna mentah dari pemanggil, dan menangani keadaannya sendiri — normal, ditekan, nonaktif, memuat. Sediakan slot komposisi seperti \`child\` atau \`trailing\` alih-alih menambah bendera boolean tanpa henti.

Dokumentasikan komponen dengan contoh pemakaian dan galeri visual (widgetbook atau halaman katalog internal) agar tim menemukan komponen yang ada sebelum membuat duplikatnya. Komponen tanpa penemuan akan digandakan.

## Dari Token ke Banyak Platform
Sumber token bisa hidup di Figma Variables atau file JSON, lalu dibangkitkan menjadi kode Dart dengan alat seperti Style Dictionary. Alur satu arah ini mencegah token di desain dan kode menyimpang diam-diam: perubahan dimulai di sumber, kode hasil bangkitan tidak diedit manual.

## Jebakan Umum
- Token bernama rupa seperti biruTua yang dipakai untuk peran berbeda-beda.
- Komponen menerima belasan boolean; lebih baik varian bernama atau komposisi slot.
- Warna dan jarak hardcode lolos ke widget karena "sementara".
- Mode gelap dibuat belakangan; token semantik sejak awal membuatnya hampir gratis.`,

  "dart-flutter-figma-to-code-01": `## Desain Indah di Figma, Berantakan di Ponsel Kecil. Kenapa?
Menerjemahkan Figma ke Flutter bukan menyalin koordinat piksel. Frame Figma adalah satu ukuran tetap dengan data sempurna; aplikasi nyata hidup di banyak ukuran layar, teks yang memanjang, data kosong, dan keadaan error. Pekerjaanmu adalah menerjemahkan maksud desain menjadi aturan layout yang lentur.

## Baca Desain sebagai Struktur, Bukan Gambar
Mulai dari hierarki: kelompok mana yang sebaris, mana yang bertumpuk, mana yang bergulir. Auto Layout di Figma memetakan hampir langsung ke Row dan Column; jarak antar elemen menjadi SizedBox atau spacing, padding frame menjadi Padding. Periksa constraints dan perilaku resize tiap elemen untuk tahu mana yang meregang dan mana yang tetap — itulah petunjuk Expanded dan Flexible-mu.

Ambil token, bukan nilai lepas: warna dari style Figma menjadi ColorScheme, gaya teks menjadi TextTheme, radius dan jarak menjadi konstanta bersama.

## Bangun Bertahap, Periksa di Banyak Ukuran
Susun kerangka kasar dulu dengan data contoh, lalu haluskan. Uji segera pada lebar sempit 320dp, lebar tablet, skala teks besar, dan mode gelap. Teks Jerman atau Indonesia yang lebih panjang dari label Inggris di desain adalah ujian klasik: beri ruang bernapas, izinkan dua baris, atau potong dengan ellipsis secara sadar.

\`\`\`dart
class BarisMenu extends StatelessWidget {
  const BarisMenu({super.key, required this.judul, required this.harga});
  final String judul;
  final String harga;

  @override
  Widget build(BuildContext context) {
    final tema = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Row(
        children: [
          Expanded(
            child: Text(
              judul,
              style: tema.textTheme.titleSmall,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
            ),
          ),
          const SizedBox(width: 12),
          Text(harga, style: tema.textTheme.titleSmall),
        ],
      ),
    );
  }
}
\`\`\`

## Keadaan yang Tidak Ada di Figma
Desain biasanya hanya menunjukkan keadaan ideal. Kamu yang melengkapi: memuat (skeleton atau indikator), kosong (ilustrasi dan ajakan bertindak), error (pesan dan tombol coba lagi), serta data ekstrem seperti nama sangat panjang atau harga nol. Tanyakan ke desainer bila ragu; menebak diam-diam menghasilkan inkonsistensi.

Bandingkan hasil dengan desain memakai overlay tangkapan layar pada ukuran frame yang sama untuk menangkap selisih jarak dan ukuran font. Golden test mengunci hasil akhir agar perubahan berikutnya tidak menggesernya tanpa sadar.

## Jebakan Umum
- Menyalin posisi absolut Figma dengan Stack dan offset tetap; runtuh di layar lain.
- Mengambil warna dan font per elemen alih-alih membangun tema dari token.
- Hanya menguji pada ukuran frame desain dengan data contoh yang sempurna.
- Melupakan keadaan kosong, memuat, dan error karena tidak digambar di Figma.`,
};
