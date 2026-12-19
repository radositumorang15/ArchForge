export const PYTHON_GUIDES: Record<string, string> = {
  "python-var-tipe-01": `## Analogi Cepat: Kotak Berlabel
Bayangkan **variabel** seperti kotak penyimpanan yang kamu beri label. Di Python, kamu cukup menulis \`nama_kotak = isi\` — Python otomatis mengenali tipe datanya.

## 4 Tipe Data Dasar yang Wajib Hafal
| Tipe | Contoh | Kegunaan |
|---|---|---|
| \`int\` | \`25\`, \`-3\` | Bilangan bulat (umur, jumlah barang) |
| \`float\` | \`19.5\`, \`3.14\` | Bilangan desimal (suhu, rata-rata) |
| \`str\` | \`"Dieng"\` | Teks / karakter (selalu pakai tanda kutip) |
| \`bool\` | \`True\`, \`False\` | Benar atau salah |

\`\`\`python
kota = "Dieng"      # str (teks)
suhu_c = 12         # int (bilangan bulat)
hujan = False       # bool (ya/tidak)
suhu_f = suhu_c * 9 / 5 + 32  # hasil '/' selalu float: 53.6
print(f"Di {kota}, suhunya {suhu_f}°F")
\`\`\`

## Konversi Tipe (Type Casting)
Input dari pengguna (\`input()\`) **selalu berupa teks (\`str\`)**:
\`\`\`python
angka_teks = "15"
print(angka_teks + "5")     # "155" (teks digabung!)
print(int(angka_teks) + 5)  # 20    (dijumlahkan sebagai angka)
\`\`\`

## Kesalahan Umum Pemula
1. Lupa kutip pada teks → memicu \`NameError\`.
2. Menggabung teks & angka pakai \`+\` → pakai **f-string**: \`f"Umur: {umur}"\`.
3. Lupa tanda kurung pada rumus campuran.

> Setelah membaca ini, klik tab **2. Kerjakan Latihan** di atas untuk menjalankan Python asli langsung di browser!`,

  "python-kondisi-loop-01": `## Analogi Cepat: Lampu Lalu Lintas & Checklist
- **\`if / elif / else\`** seperti lampu lalu lintas: Python memilih **satu cabang pertama** yang kondisinya \`True\`.
- **\`for\`** seperti mengecek satu per satu barang di daftar belanja.
- **\`while\`** seperti terus mengaduk teh *selama* gulanya belum larut.

## Indentasi Adalah Aturan (4 Spasi)
Python tidak memakai kurung kurawal \`{}\`, melainkan **indentasi 4 spasi**:

\`\`\`python
nilai = 82

if nilai >= 85:
    grade = "A"
elif nilai >= 70:
    grade = "B"
else:
    grade = "C"

total = 0
for angka in [10, 20, 30]:
    total += angka
print(grade, total)  # B 60
\`\`\`

## Loop dengan \`range()\`
- \`range(5)\` → menghasilkan \`0, 1, 2, 3, 4\` (berhenti **sebelum** 5!)
- \`range(1, 6)\` → menghasilkan \`1, 2, 3, 4, 5\`
- Gunakan \`break\` untuk keluar dari loop lebih awal, dan \`continue\` untuk melewati 1 putaran.

## Kesalahan Umum Pemula
> 1. Lupa titik dua (\`:\`) di akhir \`if\`, \`elif\`, \`else\`, \`for\`, \`while\`.
> 2. Memakai \`=\` (mengisi nilai) alih-alih \`==\` (membandingkan).
> 3. Mencampur tab dan spasi (\`IndentationError\`).`,

  "python-fungsi-01": `## Analogi Cepat: Mesin Jus
**Fungsi (\`def\`)** seperti mesin jus:
- **Parameter** = bahan yang masuk (mis. mangga, es).
- **Isi fungsi** = proses di dalam blender.
- **\`return\`** = gelas jus yang dikembalikan untuk dipakai lagi.

\`\`\`python
def hitung_diskon(harga, persen=10):
    potongan = harga * (persen / 100)
    return harga - potongan

bayar = hitung_diskon(100000, 20)
print(bayar)  # 80000.0
\`\`\`

## \`return\` vs \`print()\` (Paling Sering Bikin Bingung!)
- **\`print()\`** hanya *menampilkan* teks ke layar — nilainya \`None\` dan tidak bisa dipakai hitung lagi.
- **\`return\`** *mengirimkan hasil keluar* agar bisa disimpan ke variabel dan lolos tes otomatis!

## Ringkasan
- Buat nama fungsi dengan kata kerja jelas (\`hitung_total\`, \`cek_genap\`).
- Parameter boleh punya nilai default (\`persen=10\`).`,

  "python-struktur-data-01": `## Pilih Koleksi Python yang Tepat!
| Koleksi | Contoh | Urut? | Bisa Diubah? | Duplikat? | Kapan Dipakai |
|---|---|---|---|---|---|
| **list** | \`[1, 2, 3]\` | Ya | Ya | Ya | Daftar berurutan yang bisa ditambah/hapus |
| **tuple** | \`(10, 20)\` | Ya | **Tidak** | Ya | Data tetap seperti koordinat \`(x, y)\` |
| **set** | \`{1, 2, 3}\` | Tidak | Ya | **Tidak** | Hapus duplikat & cek keanggotaan super cepat |
| **dict** | \`{"nama": "Rani"}\` | Ya | Ya | Key unik | Pencarian cepat *key → value* |

\`\`\`python
buah = ["apel", "mangga", "jeruk"]
buah.append("pisang")
print(buah[0], buah[-1])      # apel pisang

stok = {"apel": 10, "mangga": 4}
print(stok.get("durian", 0))  # 0 (aman tanpa KeyError!)

unik = set([1, 2, 2, 3, 3])
print(unik)                   # {1, 2, 3}
\`\`\`

## Kesalahan Umum Pemula
- Mengakses \`dict["key_hilang"]\` memicu \`KeyError\` → biasakan pakai \`.get(key, default)\`.
- Mengakses \`list[len(list)]\` memicu \`IndexError\` karena indeks dimulai dari \`0\`.`,

  "python-oop-01": `## Analogi Cepat: Cetakan Kue vs Kue Jadi
- **Class** = *cetakan kue* (rancangan atribut dan perilaku).
- **Object (instance)** = *kue jadi* yang dicetak dari class tersebut.

\`\`\`python
class Dompet:
    def __init__(self, pemilik, saldo=0):
        self.pemilik = pemilik
        self.saldo = saldo

    def tambah(self, jumlah):
        self.saldo += jumlah

    def tarik(self, jumlah):
        if jumlah > self.saldo:
            return False
        self.saldo -= jumlah
        return True

d = Dompet("Rani", 50000)
d.tambah(25000)
print(d.pemilik, d.saldo)  # Rani 75000
\`\`\`

## Apa Itu \`self\`?
\`self\` merujuk pada **objek tertentu yang sedang memanggil method itu**. Jadi kalau ada \`d1 = Dompet("A")\` dan \`d2 = Dompet("B")\`, \`d1.tambah(10)\` hanya mengubah saldo milik \`d1\`.

## Kapan Pakai OOP?
Pakai class ketika ada **data + aturan** yang selalu jalan berbarengan (contoh: akun bank, produk toko, karakter game). Untuk fungsi sederhana, fungsi biasa sudah cukup!`,

  "python-exception-file-01": `## Analogi Cepat: Sabuk Pengaman (Exception)
Program di dunia nyata pasti menemui kejutan: input user bukan angka, file tidak ditemukan, atau koneksi putus. Tanpa penanganan error, seluruh program langsung *crash*.

\`\`\`python
def bagi_aman(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None
    finally:
        pass  # selalu dijalankan, ada error atau tidak

print(bagi_aman(10, 2))  # 5.0
print(bagi_aman(10, 0))  # None
\`\`\`

## Membaca & Menulis File dengan \`with\`
Selalu gunakan blok **\`with open(...)\`** supaya file **otomatis ditutup** meski terjadi error:
\`\`\`python
with open("catatan.txt", "w", encoding="utf-8") as f:
    f.write("Halo ArchForge!\\n")

with open("catatan.txt", "r", encoding="utf-8") as f:
    isi = f.read()
\`\`\`

## Kesalahan Umum Pemula
> Hindari \`except:\` kosong tanpa menyebut nama error — itu menyembunyikan bug asli sehingga susah dicari! Tangkap error spesifik seperti \`ValueError\`, \`ZeroDivisionError\`, atau \`FileNotFoundError\`.`,

  "python-comprehension-generator-01": `## List Comprehension: Ringkas & Mudah Dibaca
Cara biasa membangun list baru:
\`\`\`python
kuadrat = []
for x in range(5):
    if x % 2 == 0:
        kuadrat.append(x * x)
\`\`\`
Dengan **list comprehension**, 4 baris jadi 1 baris yang bersih:
\`\`\`python
kuadrat = [x * x for x in range(5) if x % 2 == 0]  # [0, 4, 16]
peta = {x: x * x for x in range(4)}                # dict comprehension
\`\`\`

## Generator (\`yield\`): Hemat Memori!
Kalau list membuat **semua 10 juta angka di RAM sekaligus**, **generator** memproduksi satu angka hanya saat diminta (*lazy*):
\`\`\`python
def hitung_genap(n):
    for i in range(n):
        if i % 2 == 0:
            yield i

for angka in hitung_genap(10):
    print(angka)
\`\`\`

## Kapan Pakai Generator?
Saat memproses file log gigabyte atau aliran data besar — konsumsi RAM tetap \`O(1)\`!`,

  "python-decorator-typehints-01": `## Analogi Cepat: Pembungkus Kado (Decorator)
**Decorator** membungkus sebuah fungsi untuk menambah fitur (mis. mencatat waktu, logging, cek login) **tanpa mengubah isi fungsi aslinya**.

\`\`\`python
from functools import wraps

def log_panggilan(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        print(f"Memanggil {fn.__name__}...")
        return fn(*args, **kwargs)
    return wrapper

@log_panggilan
def sapa(nama: str) -> str:
    return f"Halo, {nama}!"

print(sapa("Rado"))
\`\`\`

## Type Hints: Dokumentasi Hidup
Python tetap dinamis saat jalan, tetapi **type hints** (\`nama: str\`, \`-> int\`) membuat kode jauh lebih jelas dibaca manusia, IDE, dan alat cek seperti \`mypy\`:
\`\`\`python
def total_harga(items: list[int], diskon: float = 0.0) -> float:
    return sum(items) * (1 - diskon)
\`\`\``,

  "python-pytest-venv-01": `## Kenapa Wajib Pakai Virtual Environment (\`venv\`)?
Bayangkan Proyek A butuh \`django 4\`, Proyek B butuh \`django 5\`. Jika semua paket dipasang global, keduanya akan bentrok!
**\`venv\`** memberi setiap proyek "kamar paket" terpisah:
\`\`\`bash
python -m venv .venv
source .venv/bin/activate   # Windows PowerShell: .venv\\Scripts\\Activate.ps1
pip install pytest
\`\`\`

## Menulis Tes Otomatis dengan \`pytest\`
\`\`\`python
# test_math.py
def tambah(a, b):
    return a + b

def test_tambah_positif():
    assert tambah(2, 3) == 5

def test_tambah_negatif():
    assert tambah(-1, 1) == 0
\`\`\`
Cukup jalankan \`pytest\` di terminal — semua fungsi berawalan \`test_\` langsung diuji otomatis!`,

  "python-async-regex-http-01": `## Kapan Butuh \`async / await\`?
Bayangkan seorang pelayan restoran:
- **Sinkron (biasa):** menunggu makanan 1 meja matang baru melayani meja lain.
- **Asinkron (\`asyncio\`):** selagi meja 1 menunggu dapur (**I/O jaringan/API**), pelayan langsung mencatat pesanan meja 2 & 3!

\`\`\`python
import asyncio, json

async def ambil_data(id_item):
    await asyncio.sleep(0.1)  # simulasi tunggu jaringan
    return {"id": id_item}

async def main():
    hasil = await asyncio.gather(ambil_data(1), ambil_data(2), ambil_data(3))
    print(json.dumps(hasil))

asyncio.run(main())
\`\`\`

## Regex Singkat untuk Pola Teks
- \`\\d+\` = satu atau lebih angka
- \`\\w+\` = karakter kata (huruf/angka/underscore)
- \`re.findall(r"\\d+", "Harga 25000 dan 12000")\` → \`["25000", "12000"]\`

> Catatan: di dalam **JSON**, string selalu memakai tanda kutip ganda \`"\`, dan \`bool\` ditulis huruf kecil (\`true\`/\`false\`).`,

  "python-numpy-01": `## Kenapa Data Science Tidak Memakai \`list\` Biasa?
\`list\` Python fleksibel tapi lambat saat menghitung jutaan angka. **NumPy** menyimpan angka berjajar rapat di memori C dan menghitung **seluruh array sekaligus (vectorization)**!

\`\`\`python
import numpy as np

harga = np.array([10000, 20000, 30000])
setelah_pajak = harga * 1.11   # broadcasting: dikali 1.11 semua!
print(setelah_pajak)           # [11100. 22200. 33300.]
print(harga.mean(), harga.max())
\`\`\`

## Apa Itu Broadcasting?
NumPy otomatis "menyesuaikan" bentuk nilai kecil (mis. angka \`1.11\`) agar bisa dioperasikan dengan seluruh elemen array tanpa perlu menulis loop \`for\`.`,

  "python-pandas-matplotlib-01": `## Analogi Cepat: Excel yang Bisa Diprogram
- **Pandas \`DataFrame\`** seperti tabel Excel dengan baris dan kolom bernama.
- **Matplotlib** mengubah tabel itu menjadi grafik (garis, batang, scatter).

\`\`\`python
import pandas as pd

df = pd.DataFrame({
    "kota": ["Jakarta", "Bandung", "Surabaya"],
    "penjualan": [120, 85, 95],
})
ramai = df[df["penjualan"] >= 90]   # filter baris
print(ramai)
print("Rata-rata:", df["penjualan"].mean())
\`\`\`

## Alur Analisis Data Pemula
1. **Load data** (\`pd.read_csv\`)
2. **Bersihkan** (cek nilai kosong \`.isna().sum()\`, buang/isi nilai rusak)
3. **Eksplorasi** (\`.describe()\`, \`.groupby()\`)
4. **Visualisasi** grafik agar pola langsung terlihat.`,
};
