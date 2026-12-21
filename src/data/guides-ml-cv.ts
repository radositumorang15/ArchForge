export const ML_CV_GUIDES: Record<string, string> = {
  "ml-cv-matematika-01": `## Dua Kalimat, Seberapa Mirip? Hitung dengan Sudut Vektor
Hampir semua machine learning berdiri di atas tiga fondasi matematika: vektor untuk mewakili data, probabilitas untuk mewakili ketidakpastian, dan gradien untuk belajar dari kesalahan.

## Vektor dan Dot Product
Vektor adalah daftar angka yang mewakili sesuatu: kata, gambar, pengguna. Dot product dua vektor menjumlahkan hasil kali komponen yang bersesuaian. Kalau hasilnya besar positif, kedua vektor searah; kalau nol, tegak lurus alias tidak berhubungan; kalau negatif, berlawanan arah.

**Cosine similarity** menormalisasi dot product dengan panjang kedua vektor, sehingga hasilnya selalu antara -1 dan 1 dan tidak dipengaruhi skala. Inilah yang dipakai mesin pencari semantik dan sistem rekomendasi untuk mengukur kemiripan.

\`\`\`python
import math

def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    return dot / (norm_a * norm_b)

print(cosine_similarity([1, 2, 3], [2, 4, 6]))   # 1.0, searah persis
print(cosine_similarity([1, 0], [0, 1]))          # 0.0, tegak lurus
\`\`\`

## Probabilitas: Bahasa Ketidakpastian
Model jarang menjawab pasti; ia menjawab peluang. Klasifikasi spam menghasilkan 0,93, artinya model 93% yakin itu spam. Dua aturan yang paling sering dipakai: peluang semua kemungkinan berjumlah 1, dan teorema Bayes untuk membalik pertanyaan — dari peluang gejala jika sakit menjadi peluang sakit jika ada gejala. Bayes juga pengingat penting: tes yang akurat pun bisa banyak salah positif bila penyakitnya sangat langka.

## Gradien: Arah Menuruni Bukit
Bayangkan fungsi kesalahan (loss) sebagai permukaan bukit: posisi kamu adalah parameter model, ketinggian adalah seberapa salah modelnya. Gradien menunjuk arah tanjakan tercuram, jadi langkah belajar diambil berlawanan arah gradien — inilah **gradient descent**.

\`\`\`python
# Meminimalkan f(x) = (x - 3)^2, gradiennya 2(x - 3)
x = 0.0
for langkah in range(20):
    gradien = 2 * (x - 3)
    x -= 0.1 * gradien   # learning rate 0,1
print(round(x, 3))       # mendekati 3.0
\`\`\`

Learning rate terlalu besar membuat langkah melompat melewati lembah; terlalu kecil membuat belajar sangat lambat. Hampir semua pelatihan neural network adalah variasi canggih dari loop sederhana ini.

## Jebakan Umum
- Membandingkan vektor mentah tanpa normalisasi, sehingga dokumen panjang selalu terlihat lebih mirip.
- Menganggap keluaran probabilitas model pasti terkalibrasi; sering kali tidak.
- Learning rate dipilih asal. Ia hiperparameter paling berpengaruh di hampir semua pelatihan.`,

  "ml-cv-ml-klasik-01": `## Alarm Kebakaran yang Terlalu Sensitif: Precision atau Recall?
Model klasik seperti regresi logistik, pohon keputusan, dan random forest masih menjadi tulang punggung banyak sistem nyata: cepat dilatih, mudah dijelaskan, dan kuat pada data tabel. Yang menentukan kualitasnya bukan hanya akurasi, melainkan metrik yang sesuai dengan biaya kesalahan.

## Confusion Matrix dan Metriknya
Untuk klasifikasi biner ada empat kemungkinan: benar positif (TP), salah positif (FP), benar negatif (TN), dan salah negatif (FN).

- **Precision** = TP / (TP + FP): dari semua yang ditandai positif, berapa yang benar. Penting saat salah positif mahal, misalnya menuduh transaksi sah sebagai penipuan.
- **Recall** = TP / (TP + FN): dari semua yang sebenarnya positif, berapa yang tertangkap. Penting saat melewatkan positif mahal, misalnya skrining penyakit.
- **F1** adalah rata-rata harmonik keduanya, ringkasan satu angka bila perlu.
- **Akurasi** menipu pada data timpang: model yang selalu menjawab "tidak fraud" bisa 99,9% akurat dan tidak berguna sama sekali.

\`\`\`python
def precision_recall(tp, fp, fn):
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn) if tp + fn else 0
    return round(precision, 3), round(recall, 3)

print(precision_recall(tp=80, fp=20, fn=40))  # (0.8, 0.667)
\`\`\`

Menurunkan ambang keputusan menaikkan recall tapi menurunkan precision. Memilih titiknya adalah keputusan bisnis, bukan sekadar teknis.

## Overfitting: Menghafal, Bukan Belajar
Model yang terlalu kompleks menghafal data latih termasuk deraunya, lalu gagal pada data baru. Tandanya: skor latih nyaris sempurna, skor validasi jauh lebih rendah. Obatnya: lebih banyak data, model lebih sederhana, regularisasi, dan validasi silang (cross-validation) untuk mengukur performa secara jujur.

Pembagian data yang sehat: data latih untuk belajar, validasi untuk memilih model dan hiperparameter, dan data uji yang hanya disentuh sekali di akhir. Kebocoran data (data leakage) — misalnya menormalisasi memakai statistik seluruh dataset sebelum membagi — membuat skor terlihat bagus secara curang.

## Memilih Model Klasik
| Model | Kelebihan | Kekurangan |
| :--- | :--- | :--- |
| Regresi logistik | Cepat, terinterpretasi | Hanya batas linear |
| Pohon keputusan | Mudah dijelaskan | Mudah overfit |
| Random forest | Kuat di data tabel | Lebih berat, kurang transparan |
| Gradient boosting | Sering paling akurat di data tabel | Banyak hiperparameter |

## Jebakan Umum
- Melaporkan akurasi saja pada kelas yang sangat timpang.
- Menyetel model berulang kali pada data uji sampai "bagus".
- Mengabaikan baseline sederhana; model rumit harus mengalahkan tebakan mayoritas secara meyakinkan.`,

  "ml-cv-deep-learning-01": `## Neuron Buatan: Tebakan yang Belajar dari Salah
Satu neuron buatan melakukan hal yang sangat sederhana: mengalikan masukan dengan bobot, menjumlahkannya, menambah bias, lalu melewatkannya ke fungsi aktivasi. Keajaibannya bukan pada satu neuron, melainkan pada jutaan neuron berlapis yang bobotnya disetel bersama lewat gradient descent dan backpropagation.

## Softmax: Mengubah Skor Menjadi Peluang
Lapisan terakhir klasifikasi menghasilkan skor mentah (logit) untuk tiap kelas. Softmax mengubahnya menjadi peluang yang berjumlah 1:

\`\`\`python
import math

def softmax(logits):
    m = max(logits)  # stabilitas numerik
    exps = [math.exp(z - m) for z in logits]
    total = sum(exps)
    return [round(e / total, 3) for e in exps]

print(softmax([2.0, 1.0, 0.1]))  # [0.659, 0.242, 0.099]
\`\`\`

Kelas dengan peluang terbesar adalah tebakan model. Selisih peluang juga memberi sinyal kepercayaan, walau tidak selalu terkalibrasi.

## CNN: Melihat dengan Kernel Geser
Convolutional Neural Network dirancang untuk gambar. Alih-alih menghubungkan tiap piksel ke semua neuron, CNN menggeser kernel kecil (misalnya 3×3) ke seluruh gambar untuk mendeteksi pola lokal: tepi, sudut, tekstur. Lapisan awal menangkap pola sederhana, lapisan dalam menggabungkannya menjadi bagian objek, lalu objek utuh. Pooling mengecilkan peta fitur agar komputasi ringan dan posisi persis tidak terlalu penting.

## Transfer Learning: Berdiri di Bahu Raksasa
Melatih CNN besar dari nol butuh jutaan gambar dan GPU mahal. Transfer learning memakai model yang sudah dilatih pada dataset raksasa seperti ImageNet, lalu menyesuaikannya:

1. **Feature extraction:** bekukan bobot model dasar, latih hanya kepala klasifikasi baru. Cepat dan cocok untuk data sedikit.
2. **Fine-tuning:** latih juga sebagian lapisan atas dengan learning rate kecil. Lebih akurat bila data cukup banyak.

Dengan cara ini, beberapa ratus gambar berlabel sering cukup untuk klasifikasi yang layak.

## Jebakan Umum
- Melatih dari nol padahal model pretrained tersedia.
- Lupa normalisasi masukan sesuai statistik model pretrained.
- Augmentasi berlebihan sampai gambar tidak lagi menyerupai data nyata.
- Mengabaikan overfitting: pantau loss validasi, gunakan early stopping dan dropout bila perlu.`,

  "ml-cv-cv-dasar-01": `## Gambar Hanyalah Angka. Sobel Mengubahnya Jadi Sketsa
Komputer tidak melihat kucing; ia melihat matriks angka. Gambar grayscale 100×100 adalah 10.000 angka intensitas 0–255. Gambar berwarna punya tiga matriks seperti itu: merah, hijau, biru. Semua teknik computer vision adalah operasi matematika atas matriks tersebut.

## Konvolusi: Kernel yang Bergeser
Konvolusi menggeser kernel kecil ke seluruh gambar; di tiap posisi, kalikan angka yang tertutup kernel lalu jumlahkan. Kernel yang berbeda menghasilkan efek berbeda:

- Kernel rata-rata (semua 1/9) mengaburkan gambar (blur).
- Kernel penajam menonjolkan perbedaan dengan tetangga.
- Kernel Sobel mendeteksi tepi: perubahan intensitas yang tajam.

\`\`\`python
def konvolusi(gambar, kernel):
    tinggi, lebar = len(gambar), len(gambar[0])
    hasil = [[0] * (lebar - 2) for _ in range(tinggi - 2)]
    for y in range(tinggi - 2):
        for x in range(lebar - 2):
            total = 0
            for ky in range(3):
                for kx in range(3):
                    total += gambar[y + ky][x + kx] * kernel[ky][kx]
            hasil[y][x] = total
    return hasil

sobel_x = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
gambar = [[0, 0, 255], [0, 0, 255], [0, 0, 255]]  # tepi vertikal
print(konvolusi(gambar, sobel_x))  # [[1020]]: tepi kuat terdeteksi
\`\`\`

## Deteksi Tepi dan Ambang
Hasil Sobel besar berarti ada tepi kuat; hasil mendekati nol berarti daerah datar. Dengan memberi ambang (threshold), kita mengubah peta tepi menjadi gambar biner: tepi atau bukan. Inilah dasar banyak pipeline klasik sebelum era deep learning: blur untuk mengurangi derau, deteksi tepi, lalu cari kontur dan bentuk.

Konsep yang sama hidup di dalam CNN: lapisan konvolusinya belajar kernel sendiri dari data, bukan dirancang manual seperti Sobel.

## Hal Praktis yang Sering Dilupakan
- **Padding** menambah bingkai nol agar ukuran keluaran tidak menyusut tiap konvolusi.
- **Stride** menentukan langkah geser kernel; stride 2 mengecilkan keluaran menjadi seperempat.
- Urutan kanal warna berbeda antar pustaka (RGB vs BGR di OpenCV) — sumber bug klasik yang membuat warna tertukar.
- Normalisasi piksel ke 0–1 atau -1–1 sebelum masuk model.

## Jebakan Umum
- Menganggap kernel Sobel mendeteksi semua tepi; ia peka arah, jadi biasanya digabung Sobel X dan Y.
- Lupa bahwa hasil konvolusi bisa negatif dan melebihi 255; perlu di-clip atau diskalakan sebelum ditampilkan.`,

  "ml-cv-cv-deteksi-01": `## Seberapa Pas Kotak Tebakanmu? Ukur dengan IoU
Klasifikasi menjawab "gambar ini apa". Deteksi objek menjawab "apa saja isinya dan di mana". Keluarannya daftar kotak pembatas (bounding box) beserta label dan skor kepercayaan. Tiga tugas yang berkerabat:

- **Deteksi:** kotak + label tiap objek.
- **Segmentasi:** label tiap piksel, memisahkan objek dari latar secara persis.
- **OCR:** membaca teks dalam gambar menjadi karakter.

## IoU: Intersection over Union
Kualitas satu kotak diukur dengan IoU: luas irisan kotak tebakan dan kotak sebenarnya dibagi luas gabungannya. IoU 1 berarti tumpang tindih sempurna, 0 berarti tidak bersentuhan. Ambang umum: IoU di atas 0,5 dianggap deteksi benar.

\`\`\`python
def iou(a, b):
    # kotak format (x1, y1, x2, y2)
    x1, y1 = max(a[0], b[0]), max(a[1], b[1])
    x2, y2 = min(a[2], b[2]), min(a[3], b[3])
    irisan = max(0, x2 - x1) * max(0, y2 - y1)
    luas_a = (a[2] - a[0]) * (a[3] - a[1])
    luas_b = (b[2] - b[0]) * (b[3] - b[1])
    return irisan / (luas_a + luas_b - irisan)

print(round(iou((0, 0, 10, 10), (5, 5, 15, 15)), 3))  # 0.143
\`\`\`

## NMS: Membuang Kotak Duplikat
Model deteksi biasanya mengusulkan banyak kotak tumpang tindih untuk objek yang sama. Non-Maximum Suppression membersihkannya: ambil kotak dengan skor tertinggi, buang semua kotak lain yang IoU-nya terhadap kotak itu di atas ambang (misalnya 0,45), ulangi sampai habis. Tanpa NMS, satu mobil bisa terdeteksi belasan kali.

## Segmentasi dan OCR Secara Singkat
Segmentasi semantik melabeli tiap piksel menurut kelasnya (jalan, langit, pejalan kaki) dan penting untuk kendaraan otonom serta pencitraan medis. Segmentasi instans melangkah lebih jauh: memisahkan mobil pertama dari mobil kedua.

Pipeline OCR modern biasanya dua tahap: deteksi daerah teks, lalu pengenalan karakter di dalamnya. Kualitas sangat dipengaruhi resolusi, kemiringan, dan kontras; praproses sederhana seperti meluruskan dan menaikkan kontras sering memberi perbaikan besar sebelum mengganti model.

## Jebakan Umum
- Menilai deteksi hanya dari akurasi label, mengabaikan IoU.
- Ambang kepercayaan terlalu rendah sehingga kotak sampah membanjiri hasil.
- Melatih dengan gambar bersih studio, lalu kaget saat kamera lapangan buram dan miring.`,

  "ml-cv-mlops-onnx-01": `## Latih di Laptop, Jalankan di Browser Teman
Model yang hanya hidup di notebook belum memberi nilai. MLOps adalah praktik membawa model ke produksi dan menjaganya tetap sehat: pengemasan, penyebaran, pemantauan, dan pelatihan ulang.

## ONNX: Format Pertukaran Model
Setiap framework punya format simpan sendiri. ONNX adalah format terbuka bersama: latih model di PyTorch atau scikit-learn, ekspor ke ONNX, lalu jalankan dengan ONNX Runtime di server, ponsel, bahkan browser lewat WebAssembly — tanpa membawa framework pelatihannya.

Alur ekspor yang sehat:
1. Bekukan model dan catat versi serta data latihnya.
2. Ekspor ke ONNX dengan bentuk masukan yang jelas, termasuk dimensi batch yang dinamis bila perlu.
3. Uji kesetaraan: keluaran ONNX harus sama (dalam toleransi kecil) dengan model asal pada data uji yang sama.
4. Simpan artefak beserta metadata: versi, metrik validasi, dan tanggal latih.

Pelatihan sendiri tetap dilakukan di lingkungan yang sesuai, misalnya Python dengan GPU; aplikasi klien cukup menjalankan inferensi.

## Kuantisasi: Lebih Kecil, Lebih Cepat
Kuantisasi menurunkan presisi bobot, misalnya dari float32 ke int8. Ukuran model menyusut sekitar 4x dan inferensi di CPU bisa jauh lebih cepat, dengan penurunan akurasi yang biasanya kecil bila dilakukan benar.

- **Kuantisasi dinamis:** bobot diubah ke int8, aktivasi dihitung saat runtime. Paling mudah, cocok untuk model bahasa dan MLP.
- **Kuantisasi statis:** memakai data kalibrasi representatif untuk menentukan rentang aktivasi. Lebih akurat untuk CNN.
- Selalu ukur akurasi sebelum dan sesudah; jangan berasumsi.

## Drift: Dunia Berubah, Model Menua
Model memburuk bukan karena rusak, tapi karena dunia berubah: perilaku pengguna bergeser, kamera diganti, musim berganti. Dua jenis utama:

- **Data drift:** distribusi masukan berubah, misalnya foto makin gelap.
- **Concept drift:** hubungan masukan ke jawaban berubah, misalnya pola penipuan baru.

Pemantauan produksi minimal mencakup: distribusi masukan, distribusi prediksi, latensi, dan — bila label sebenarnya tiba belakangan — metrik kualitas berkala. Alarm drift memicu investigasi dan pelatihan ulang dengan data terbaru, bukan panik mengganti model.

## Jebakan Umum
- Menyebar model tanpa versi dan tanpa cara rollback.
- Menguji hanya di data latih; produksi adalah ujian sebenarnya.
- Kuantisasi tanpa mengukur penurunan akurasi pada data yang mewakili pengguna.
- Tidak mencatat prediksi, sehingga saat kualitas turun tidak ada bahan investigasi.`,
};
