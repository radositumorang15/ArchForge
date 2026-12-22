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
- **\`if / elif / else\`** seperti lampu lalu lintas: Python memilih **satu cabang pertama** yang kondisinya \`True\`, lalu melewati cabang lainnya.
- **\`for\`** seperti mengecek satu per satu barang di daftar belanja (*jumlah putaran sudah jelas*).
- **\`while\`** seperti terus mengaduk teh *selama* gulanya belum larut (*berhenti berdasarkan kondisi*).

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

# enumerate() memberi indeks + nilai sekaligus!
for idx, buah in enumerate(["apel", "mangga"], start=1):
    print(f"{idx}. {buah}")

print(grade, total)  # B 60
\`\`\`

## Loop dengan \`range()\`, \`break\`, dan \`continue\`
- \`range(5)\` → menghasilkan \`0, 1, 2, 3, 4\` (berhenti **sebelum** 5!)
- \`range(1, 6)\` → menghasilkan \`1, 2, 3, 4, 5\`
- \`range(0, 10, 2)\` → melangkah 2: \`0, 2, 4, 6, 8\`
- Gunakan **\`break\`** untuk langsung berhenti keluar dari loop, dan **\`continue\`** untuk melewati 1 putaran saja.

## Kesalahan Umum Pemula
1. Lupa titik dua (\`:\`) di akhir \`if\`, \`elif\`, \`else\`, \`for\`, \`while\`.
2. Memakai \`=\` (mengisi nilai) alih-alih \`==\` (membandingkan).
3. Mencampur tab dan spasi (\`IndentationError\`).
4. Lupa memperbarui penghitung di dalam loop \`while\` sehingga program macet (*infinite loop*).`,

  "python-fungsi-01": `## Analogi Cepat: Mesin Jus
**Fungsi (\`def\`)** membungkus langkah yang sering dipakai agar tidak *copy-paste* kode:
- **Parameter** = bahan yang masuk (mis. mangga, gula).
- **Isi fungsi** = proses di dalam blender.
- **\`return\`** = gelas jus yang dikembalikan agar bisa dipakai lagi di bagian program lain.

\`\`\`python
def hitung_diskon(harga: int, persen: float = 10) -> float:
    """Mengembalikan harga akhir setelah potongan persen."""
    potongan = harga * (persen / 100)
    return harga - potongan

# Positional & keyword argument
bayar_1 = hitung_diskon(100_000, 20)            # 80000.0
bayar_2 = hitung_diskon(persen=15, harga=200_000)  # 170000.0
bayar_3 = hitung_diskon(50_000)                 # pakai default 10% -> 45000.0
print(bayar_1, bayar_2, bayar_3)
\`\`\`

## \`return\` vs \`print()\` (Paling Sering Bikin Bingung!)
| Aspek | \`print()\` | \`return\` |
| :--- | :--- | :--- |
| Efek | Menampilkan teks ke terminal | Mengirim nilai keluar dari fungsi |
| Bisa disimpan ke variabel? | **Tidak** (hasilnya selalu \`None\`) | **Ya** |
| Lolos unit test otomatis? | Gagal jika tes memeriksa nilai balik | **Ya** |

## Scope Variabel (Lokal vs Global) & \*args / \*\*kwargs
- Variabel yang dibuat di dalam fungsi bersifat **lokal** (tidak mengganggu variabel luar dengan nama sama).
- Gunakan \`*args\` untuk menerima banyak argumen posisi, dan \`**kwargs\` untuk banyak argumen bernama.
- **Jebakan pemula:** jangan pernah memakai *mutable default argument* seperti \`def tambah(x, data=[]):\` — gunakan \`data=None\` lalu \`if data is None: data = []\`.`,

  "python-struktur-data-01": `## Pilih Koleksi Python yang Tepat!
Memilih struktur data yang tepat sering langsung memangkas waktu program dari detik ke milidetik:

| Koleksi | Contoh | Urut? | Mutable? | Duplikat? | Kapan Dipakai |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **\`list\`** | \`[1, 2, 3]\` | Ya | Ya | Ya | Daftar berurutan yang sering ditambah/diurutkan |
| **\`tuple\`** | \`(10, 20)\` | Ya | **Tidak** | Ya | Data tetap seperti koordinat \`(x, y)\` atau key \`dict\` |
| **\`set\`** | \`{1, 2, 3}\` | Tidak | Ya | **Tidak** | Hapus duplikat & cek \`x in data\` super cepat \`O(1)\` |
| **\`dict\`** | \`{"nama": "Rani"}\` | Ya | Ya | Key unik | Pencarian cepat *key → value* \`O(1)\` |

\`\`\`python
# List: indexing & slicing
buah = ["apel", "mangga", "jeruk", "pisang"]
buah.append("salak")
print(buah[0], buah[-1], buah[1:3])   # apel salak ['mangga', 'jeruk']

# Dict: selalu aman dengan .get() dan iterasi .items()
stok = {"apel": 10, "mangga": 4}
print(stok.get("durian", 0))           # 0 (tanpa KeyError!)
for nama, qty in stok.items():
    print(f"{nama}: {qty}")

# Set: hapus duplikat & operasi himpunan
a, b = {1, 2, 3}, {2, 3, 4}
print(a & b, a | b)                    # irisan {2, 3}, gabungan {1, 2, 3, 4}
\`\`\`

## Kesalahan Umum Pemula
- Mengakses \`dict["key_hilang"]\` memicu \`KeyError\` → biasakan pakai \`.get(key, default)\`.
- Mengakses \`list[len(list)]\` memicu \`IndexError\` karena indeks dimulai dari \`0\`.
- Menulis \`b = a\` pada \`list\`/` + "`dict`" + ` hanya menyalin **referensi** (mengubah \`b\` ikut mengubah \`a\`)! Gunakan \`a.copy()\` jika ingin salinan terpisah.`,

  "python-oop-01": `## Analogi Cepat: Cetakan Kue vs Kue Jadi
- **Class** adalah *cetakan kue* (mendefinisikan atribut data dan perilaku method).
- **Object (*instance*)** adalah *kue jadi* yang dicetak dari class tersebut — setiap objek menyimpan datanya sendiri.

\`\`\`python
class Dompet:
    def __init__(self, pemilik: str, saldo: int = 0):
        self.pemilik = pemilik
        self.saldo = saldo

    def tambah(self, jumlah: int) -> None:
        if jumlah <= 0:
            raise ValueError("Jumlah harus positif")
        self.saldo += jumlah

    def tarik(self, jumlah: int) -> bool:
        if jumlah > self.saldo:
            return False
        self.saldo -= jumlah
        return True

    def __repr__(self) -> str:
        return f"Dompet(pemilik={self.pemilik!r}, saldo={self.saldo})"

class DompetHemat(Dompet):  # Inheritance: mewarisi fitur Dompet
    def tarik(self, jumlah: int) -> bool:
        if jumlah > 100_000:
            return False    # batas tarik harian
        return super().tarik(jumlah)

d = DompetHemat("Rani", 200_000)
d.tambah(25_000)
print(d, "| tarik 150rb:", d.tarik(150_000))
\`\`\`

## Apa Itu \`self\`, Dunder Method, & \`@dataclass\`?
- **\`self\`** merujuk pada **objek yang sedang memanggil method tersebut** (\`d1.tambah(10)\` hanya mengubah saldo milik \`d1\`).
- **Dunder method** (\`__init__\`, \`__repr__\`, \`__eq__\`, \`__len__\`) mengintegrasikan class buatanmu dengan fitur bawaan Python.
- Untuk class yang fokus menyimpan data (seperti \`Produk\` atau \`Koordinat\`), gunakan **\`@dataclass\`** agar tidak perlu menulis \`__init__\` dan \`__repr__\` manual!

## Kapan Pakai OOP vs Fungsi Biasa?
Pakai class ketika ada **data + aturan (invarian)** yang selalu bergerak bersama (akun bank, keranjang belanja, koneksi DB). Untuk transformasi data sederhana, fungsi murni biasa jauh lebih bersih dan mudah dites.`,

  "python-exception-file-01": `## Analogi Cepat: Sabuk Pengaman (Exception Handling)
Program di dunia nyata pasti menemui kejutan: input user bukan angka, file tidak ditemukan, atau API eksternal *timeout*. Tanpa penanganan error, seluruh program langsung *crash* dan data bisa korup.

\`\`\`python
def bagi_aman(a: float, b: float) -> float | None:
    try:
        hasil = a / b
    except ZeroDivisionError:
        return None
    except TypeError as err:
        raise ValueError(f"Input harus berupa angka: {err}") from err
    else:
        # Hanya jalan jika blok try TIDAK melempar error
        return round(hasil, 4)
    finally:
        # Selalu jalan (mis. menutup koneksi / cleanup)
        pass

print(bagi_aman(10, 4))  # 2.5
print(bagi_aman(10, 0))  # None
\`\`\`

## Membaca & Menulis File / JSON dengan Aman (\`with\` + \`pathlib\`)
Selalu gunakan blok **\`with open(...)\`** (*context manager*) supaya file **otomatis ditutup** meski terjadi error di tengah proses:

\`\`\`python
import json
from pathlib import Path

path = Path("catatan.json")
data = {"judul": "Belajar Python", "selesai": True}

# Tulis JSON rapi (ensure_ascii=False menjaga huruf/emoji UTF-8)
with path.open("w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

# Baca kembali dengan aman
if path.exists():
    with path.open("r", encoding="utf-8") as f:
        print(json.load(f))
\`\`\`

## Kesalahan Umum Pemula
- **Hindari \`except:\` polos** tanpa menyebut tipe error — itu menelan bug asli (bahkan \`KeyboardInterrupt\`!) sehingga super sulit di-debug.
- **Selalu tentukan \`encoding="utf-8"\`** agar teks Indonesia/emoji tidak error di Windows.`,

  "python-comprehension-generator-01": `## List, Dict & Set Comprehension: Ringkas dan Pythonic
Daripada menulis 4 baris loop hanya untuk menyusun koleksi baru, Python menyediakan sintaks *comprehension* yang jauh lebih bersih (dan sedikit lebih cepat):

\`\`\`python
angka = [1, 2, 3, 4, 5, 6]

# List comprehension: filter + transform sekaligus
genap_kuadrat = [x * x for x in angka if x % 2 == 0]  # [4, 16, 36]

# Dict comprehension: bangun lookup map
peta_kuadrat = {x: x * x for x in range(4)}           # {0: 0, 1: 1, 2: 4, 3: 9}

# Set comprehension: ambil huruf unik lowercase
huruf_unik = {c.lower() for c in "ArchForge"}
print(genap_kuadrat, peta_kuadrat, len(huruf_unik))
\`\`\`

> **Aturan keterbacaan:** jika comprehension menjadi terlalu panjang atau punya lebih dari 2 loop bersarang, kembalikan ke loop \`for\` biasa — kode yang mudah dibaca tim lebih penting daripada trik 1 baris!

## Generator (\`yield\`): Hemat Memori Hingga \`O(1)\`!
| Aspek | \`list\` Comprehension \`[...]\` | Generator Expression \`(...)\` / \`yield\` |
| :--- | :--- | :--- |
| Pembuatan nilai | Langsung semua di RAM (*eager*) | Satu per satu saat diminta (*lazy*) |
| Pemakaian RAM (10 juta baris) | Ratusan MB – GB | **Hampir 0 byte (\`O(1)\`)** |
| Bisa di-index \`g[0]\` / diulang? | Ya | Tidak (sekali lewat) |

\`\`\`python
def baca_genap(n: int):
    for i in range(n):
        if i % 2 == 0:
            yield i  # "jeda" dan kirim 1 nilai

# Generator expression (pakai tanda kurung biasa)
total = sum(x * x for x in range(1_000_000))
print("Total:", total, "| 3 pertama:", [x for _, x in zip(range(3), baca_genap(100))])
\`\`\`

## Kapan Wajib Pakai Generator?
Saat membaca file log berukuran gigabyte, memproses *streaming* data dari database, atau merangkai pipeline \`filter → map → sum\` tanpa membuat list perantara besar.`,

  "python-decorator-typehints-01": `## Analogi Cepat: Pembungkus Kado (Decorator)
**Decorator** adalah fungsi yang **membungkus fungsi lain** untuk menambah perilaku (logging, ukur waktu, cek login, *caching*) **tanpa mengotori isi fungsi aslinya**. Ini dimungkinkan karena di Python, fungsi adalah *first-class citizen* (bisa dikirim sebagai argumen dan dikembalikan dari fungsi).

\`\`\`python
import time
from functools import wraps

def ukur_waktu(fn):
    @wraps(fn)  # menjaga __name__ dan docstring asli fungsi!
    def wrapper(*args, **kwargs):
        mulai = time.perf_counter()
        hasil = fn(*args, **kwargs)
        durasi = (time.perf_counter() - mulai) * 1000
        print(f"{fn.__name__} selesai dalam {durasi:.2f} ms")
        return hasil
    return wrapper

@ukur_waktu
def jumlahkan(n: int) -> int:
    return sum(range(n))

print(jumlahkan(100_000))
\`\`\`

Decorator bawaan Python yang sering kamu temui:
- **\`@property\`:** mengubah method menjadi akses seperti atribut (\`user.nama_lengkap\`).
- **\`@dataclass\`:** otomatis membuat \`__init__\`, \`__repr__\`, dan \`__eq__\`.
- **\`@functools.lru_cache\`:** otomatis meng-cache hasil fungsi murni (*memoization*).

## Type Hints: Dokumentasi Hidup untuk Tim & IDE
Python tidak memaksa tipe data saat program dijalankan, tetapi **type hints** membuat *autocomplete* jauh lebih pintar dan membantu alat seperti \`mypy\` / \`pyright\` menangkap bug **sebelum program dijalankan**:

\`\`\`python
from typing import Optional

def total_harga(items: list[int], diskon: float = 0.0, kupon: Optional[str] = None) -> float:
    subtotal = sum(items)
    potongan = 10_000 if kupon == "HEMAT" else 0
    return max(0.0, subtotal * (1 - diskon) - potongan)
\`\`\`

> Pada Python 3.10+, kamu juga bisa menulis \`str | None\` menggantikan \`Optional[str]\`.`,

  "python-pytest-venv-01": `## Kenapa Wajib Pakai Virtual Environment (\`venv\`)?
Bayangkan Proyek A butuh \`django 4.2\` dan Proyek B butuh \`django 5.1\`. Jika semua paket dipasang global, satu perintah \`pip install\` bisa merusak proyek lain! **\`venv\`** memberi setiap proyek ruang terisolasi sendiri:

\`\`\`bash
# 1. Buat & aktifkan virtual environment
python -m venv .venv
source .venv/bin/activate          # macOS / Linux
# Windows PowerShell: .venv\\Scripts\\Activate.ps1

# 2. Pasang dependensi & bekukan versi
pip install pytest ruff
pip freeze > requirements.txt
\`\`\`

## Standar Modern: \`pyproject.toml\`
Proyek Python modern menyimpan metadata paket, dependensi, dan konfigurasi tool (\`pytest\`, \`ruff\`, \`mypy\`) di **satu file** \`pyproject.toml\`:

\`\`\`toml
[project]
name = "toko-cli"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = ["httpx>=0.27"]

[project.optional-dependencies]
dev = ["pytest>=8.0", "ruff>=0.6"]

[tool.pytest.ini_options]
testpaths = ["tests"]
\`\`\`

## Menulis Tes Otomatis dengan \`pytest\`
\`\`\`python
# tests/test_harga.py
import pytest

def hitung_diskon(harga: int, persen: int) -> int:
    if persen < 0 or persen > 100:
        raise ValueError("persen harus 0..100")
    return harga - (harga * persen // 100)

@pytest.mark.parametrize("harga,persen,hasil", [
    (100_000, 10, 90_000),
    (50_000, 0, 50_000),
    (20_000, 100, 0),
])
def test_diskon_valid(harga, persen, hasil):
    assert hitung_diskon(harga, persen) == hasil

def test_diskon_invalid():
    with pytest.raises(ValueError):
        hitung_diskon(100_000, 120)
\`\`\`

> **Tips penting:** selalu masukkan \`.venv/\` ke file \`.gitignore\` — jangan pernah men-commit ribuan file library ke Git!`,

  "python-async-regex-http-01": `## Kapan Butuh \`async / await\` (\`asyncio\`)?
Bayangkan seorang pelayan restoran:
- **Sinkron (biasa):** menunggu masakan meja 1 matang baru mencatat pesanan meja 2.
- **Asinkron (\`asyncio\`):** selagi meja 1 menunggu dapur (**I/O jaringan, HTTP API, atau query DB**), pelayan langsung melayani meja 2 & 3!

\`\`\`python
import asyncio
import json

async def ambil_item(item_id: int) -> dict:
    await asyncio.sleep(0.1)  # simulasi tunggu respons jaringan (non-blocking)
    return {"id": item_id, "ok": True}

async def main() -> None:
    # Jalankan 3 request sekaligus (~0.1 dtk, bukan 0.3 dtk!)
    hasil = await asyncio.gather(ambil_item(1), ambil_item(2), ambil_item(3))
    print(json.dumps(hasil, indent=2))

asyncio.run(main())
\`\`\`

> **Penting:** \`asyncio\` mempercepat tugas **I/O-bound** (menunggu jaringan/disk). Untuk komputasi berat **CPU-bound** (enkripsi, training ML), gunakan \`multiprocessing\` atau modul Rust/C!

## Regex (Regular Expression) untuk Ekstraksi Pola Teks
| Pola | Arti | Contoh Match |
| :--- | :--- | :--- |
| \`\\d+\` | Satu atau lebih digit angka | \`"25000"\` |
| \`\\w+\` | Karakter kata (huruf, angka, \`_\`) | \`"user_01"\` |
| \`^...$\` | Awal sampai akhir string | Validasi format penuh |
| \`[A-Za-z0-9._%+-]+@...\` | Pencarian pola email sederhana | \`"rani@mail.id"\` |

\`\`\`python
import re

teks = "Order #102: Rp25000 dan #105: Rp12000"
angka = re.findall(r"\\d+", teks)          # ['102', '25000', '105', '12000']
bersih = re.sub(r"\\s+", " ", "a   b\\tc")  # 'a b c'
print(angka, "|", bersih)
\`\`\`

## HTTP & JSON Singkat
- Saat memanggil API dengan \`httpx\` / \`requests\`, selalu pasang **\`timeout=...\`** dan cek \`resp.raise_for_status()\`.
- Di dalam **JSON**, string wajib memakai tanda kutip ganda \`"\`, \`None\` menjadi \`null\`, dan \`True/False\` ditulis huruf kecil (\`true\`/\`false\`).`,

  "python-numpy-01": `## Kenapa Data Science & ML Wajib Memakai NumPy?
\`list\` Python fleksibel (bisa mencampur string dan angka), tetapi setiap elemen adalah objek terpisah di memori — sehingga loop 10 juta angka sangat lambat. **NumPy \`ndarray\`** menyimpan angka berjajar rapat di blok memori C dan menjalankan operasi **sekaligus (*vectorization*)**, sering kali **20×–100× lebih cepat**!

\`\`\`python
import numpy as np

# 1. Membuat array & mengecek bentuknya (shape)
harga = np.array([10_000, 20_000, 30_000], dtype=np.float64)
print(harga.shape, harga.dtype)     # (3,) float64

# 2. Vectorization & Broadcasting (tanpa loop for!)
setelah_pajak = harga * 1.11        # skalar 1.11 otomatis "disebar"
print(setelah_pajak)                # [11100. 22200. 33300.]

# 3. Agregasi & Boolean Masking (filtering cepat)
mahal = harga[harga >= 20_000]      # [20000. 30000.]
print(mahal.mean(), harga.sum())    # 25000.0 60000.0
\`\`\`

## Memahami \`shape\`, \`axis\`, dan Broadcasting
Matriks 2D punya \`shape = (baris, kolom)\`:
- **\`axis=0\`:** agregasi ke bawah (menghasilkan 1 nilai per **kolom**).
- **\`axis=1\`:** agregasi ke samping (menghasilkan 1 nilai per **baris**).

\`\`\`python
nilai = np.array([
    [80, 90, 70],   # siswa 1
    [60, 75, 85],   # siswa 2
])
rata_per_mapel = nilai.mean(axis=0)   # [70.  82.5 77.5]
rata_per_siswa = nilai.mean(axis=1)   # [80.  73.33]

# Broadcasting 2D + 1D: (2, 3) + (3,) → cocok!
bonus = np.array([5, 0, 10])
nilai_akhir = nilai + bonus
\`\`\`

**Aturan Broadcasting:** bandingkan dimensi dari **kanan ke kiri**; dua dimensi cocok jika **nilainya sama** atau salah satunya **\`1\`**.

## Jebakan Umum Pemula
- **Slice di NumPy adalah *view*, bukan salinan!** Mengubah \`sub = arr[0:2]; sub[0] = 999\` ikut mengubah \`arr\`. Gunakan \`.copy()\` bila butuh array independen.`,

  "python-pandas-matplotlib-01": `## Analogi Cepat: Excel yang Bisa Diotomatisasi
- **Pandas \`DataFrame\`:** tabel 2D dengan kolom bertipe jelas (seperti spreadsheet super cepat yang sanggup memproses ratusan ribu baris tanpa macet).
- **Matplotlib:** pustaka grafik dasar untuk mengubah angka menjadi *line chart*, *bar chart*, histogram, atau *scatter plot*.

## Alur Kerja Analisis Data (Load → Clean → Group → Plot)
\`\`\`python
import pandas as pd

# 1. Buat DataFrame (di proyek nyata: df = pd.read_csv("penjualan.csv"))
df = pd.DataFrame({
    "kota": ["Jakarta", "Bandung", "Jakarta", "Surabaya", "Bandung"],
    "kategori": ["Ban", "Oli", "Oli", "Ban", "Ban"],
    "omzet": [1_200_000, 450_000, 600_000, 950_000, None],
})

# 2. Bersihkan data kosong (missing value)
print(df.isna().sum())                          # cek kolom yang NaN
df["omzet"] = df["omzet"].fillna(df["omzet"].median())

# 3. Filter & GroupBy (ringkasan seperti Pivot Table)
besar = df[df["omzet"] >= 600_000]
per_kota = df.groupby("kota")["omzet"].agg(["count", "sum", "mean"])
print(per_kota.sort_values("sum", ascending=False))
\`\`\`

## Visualisasi Singkat dengan Matplotlib
\`\`\`python
import matplotlib.pyplot as plt

ringkasan = df.groupby("kota")["omzet"].sum()
fig, ax = plt.subplots(figsize=(6, 3.5))
ringkasan.plot(kind="bar", ax=ax, color="#f97316")
ax.set_title("Total Omzet per Kota")
ax.set_ylabel("Rupiah")
ax.tick_params(axis="x", rotation=0)
plt.tight_layout()
plt.savefig("omzet_kota.png", dpi=150)
\`\`\`

## Checklist Memilih Jenis Grafik
- **Tren dari waktu ke waktu** → *Line chart*.
- **Perbandingan antar kategori** → *Bar chart*.
- **Sebaran 1 variabel** → *Histogram*.
- **Hubungan 2 variabel numerik** → *Scatter plot*.

> Hindari mengiterasi baris DataFrame dengan \`for _, row in df.iterrows()\` — selalu utamakan operasi kolom (*vectorized*) atau \`.groupby()\`.`,
};
