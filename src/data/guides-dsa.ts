export const DSA_GUIDES: Record<string, string> = {
  "dsa-big-o-01": `## Analogi Cepat: Mencari Buku di Perpustakaan
**Big-O** bukan mengukur berapa milidetik di laptop tertentu, melainkan **seberapa cepat waktu/memori tumbuh saat jumlah data \`n\` makin besar**.

| Notasi | Nama | Contoh Nyata | \`n = 1.000\` |
|---|---|---|---|
| \`O(1)\` | Konstan | Akses indeks array / hash map | 1 langkah |
| \`O(log n)\` | Logaritmik | Binary search (belah dua terus) | ~10 langkah |
| \`O(n)\` | Linear | 1 loop \`for\` dari awal ke akhir | 1.000 langkah |
| \`O(n log n)\` | Linearitmik | Sorting cepat (Timsort/Mergesort) | ~10.000 langkah |
| \`O(n^2)\` | Kuadratik | Loop di dalam loop (*nested loop*) | 1.000.000 langkah |

## Aturan Menyederhanakan Big-O
1. Abaikan angka konstanta (\`O(2n)\` → \`O(n)\`).
2. Simpan suku yang paling cepat tumbuh (\`O(n^2 + n)\` → \`O(n^2)\`).
3. Selalu analisis **waktu** (*time*) **dan memori tambahan** (*space*)!`,

  "dsa-array-hash-01": `## Array vs Hash Table
- **Array (\`list\`):** akses indeks \`arr[i]\` super cepat \`O(1)\`, tapi mencari nilai tertentu butuh scan \`O(n)\`.
- **Hash Table (\`dict\` / \`set\`):** menukar sedikit memori ekstra demi pencarian & pengecekan duplikat **rata-rata \`O(1)\`**!

\`\`\`python
# Hitung frekuensi karakter dalam O(n)
def char_freq(s):
    freq = {}
    for ch in s:
        freq[ch] = freq.get(ch, 0) + 1
    return freq
\`\`\`

## Kapan Langsung Terpikir Hash Map?
Saat soal berkata *"cek apakah sudah pernah muncul"*, *"hitung jumlah kemunculan"*, atau *"cari pasangan dengan selisih tertentu"*!`,

  "dsa-stack-queue-heap-01": `## Pilih Struktur Data Sesuai Urutan Keluar
| Struktur | Prinsip | Analogi | Operasi Utama |
|---|---|---|---|
| **Stack** | **LIFO** (terakhir masuk, pertama keluar) | Tumpukan piring | \`append\`, \`pop\` — \`O(1)\` |
| **Queue** | **FIFO** (pertama masuk, pertama keluar) | Antrean kasir | \`collections.deque\` — \`O(1)\` |
| **Heap** | **Prioritas** (terkecil/terbesar selalu di atas) | Ruang IGD rumah sakit | \`heapq.heappush/heappop\` — \`O(log n)\` |

\`\`\`python
from collections import deque
import heapq

q = deque(["A", "B", "C"])
print(q.popleft())          # "A" (FIFO)

pq = [30, 10, 20]
heapq.heapify(pq)
print(heapq.heappop(pq))    # 10 (min-heap)
\`\`\``,

  "dsa-tree-graph-trie-uf-01": `## Peta Singkat Struktur Non-Linear
- **Tree / BST:** hierarki tanpa siklus (folder komputer, DOM HTML). Di *Binary Search Tree*, kiri < akar < kanan.
- **Graph:** simpul (*node*) + penghubung (*edge*), bisa punya siklus (peta jalan, relasi pertemanan).
- **Trie (Prefix Tree):** pohon huruf untuk fitur *autocomplete* pencarian.
- **Union-Find (DSU):** super cepat untuk mengecek apakah 2 node sudah tergabung dalam 1 kelompok (\`find\` / \`union\`).

> **Tips pemula:** Di Python, representasikan graph dengan **adjacency list**: \`graph = {node: [tetangga1, tetangga2]}\`.`,

  "dsa-two-pointers-window-01": `## Two Pointers vs Sliding Window
Keduanya bertujuan memangkas loop bersarang \`O(n^2)\` menjadi **1 kali jalan \`O(n)\`**!

### Two Pointers (Array Terurut)
\`\`\`python
l, r = 0, len(prices) - 1
while l < r:
    total = prices[l] + prices[r]
    if total == target:
        return (prices[l], prices[r])
    elif total < target:
        l += 1   # butuh lebih besar
    else:
        r -= 1   # butuh lebih kecil
\`\`\`

### Sliding Window (Rentang \`k\` Elemen Berturut-turut)
Hitung jendela pertama, lalu **geser**: tambah elemen baru di kanan, buang elemen lama di kiri. Tidak perlu menjumlah ulang dari nol!`,

  "dsa-binsearch-rekursi-01": `## Binary Search (Belah Dua Terus)
Syarat utama: **data/jawaban bersifat terurut atau monotonik** (*semua salah lalu semua benar*).
\`\`\`python
lo, hi = 0, len(nums) - 1
while lo <= hi:
    mid = (lo + hi) // 2
    if nums[mid] == target:
        return mid
    elif nums[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
\`\`\`

## Rekursi: Wajib Punya *Base Case*!
Fungsi yang memanggil dirinya sendiri untuk masalah yang lebih kecil:
\`\`\`python
def faktorial(n):
    if n <= 1:          # base case! (menghentikan rekursi)
        return 1
    return n * faktorial(n - 1)
\`\`\``,

  "dsa-dp-greedy-01": `## Bedanya Greedy vs Dynamic Programming (DP)
- **Greedy:** selalu ambil pilihan paling untung *saat ini* (contoh: pilih rapat yang paling cepat selesai). Cepat, tapi tidak selalu benar untuk semua soal!
- **Dynamic Programming:** simpan jawaban sub-masalah kecil agar tidak dihitung ulang (contoh: **Coin Change** — koin \`[1, 3, 4]\` untuk target \`6\`: greedy memilih \`4+1+1 = 3 koin\`, DP menemukan \`3+3 = 2 koin\`!).

\`\`\`python
def coin_change(coins, amount):
    dp = [float("inf")] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if a >= c:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != float("inf") else -1
\`\`\``,

  "dsa-graph-algos-01": `## Pilih Algoritma Graf yang Tepat
| Masalah | Algoritma | Struktur Kunci |
|---|---|---|
| Jarak terpendek (semua bobot sama) | **BFS** | \`deque\` (Queue) |
| Jelajahi semua / hitung pulau | **DFS** | Rekursi / Stack |
| Urutan tugas berprasyarat (DAG) | **Topological Sort** (Kahn) | Queue + *in-degree* |
| Jarak terpendek (bobot positif berbeda) | **Dijkstra** | Min-Heap (\`heapq\`) |

> **Aturan emas:** Selalu simpan \`visited = set()\` agar tidak berputar selamanya pada graf bersiklus!`,

  "dsa-pola-soal-01": `## Kenapa Menghafal 15 Pola > Menghafal 500 Soal?
Di interview nyata, soal baru hampir selalu merupakan "kostum cerita berbeda" dari **15 pola inti**:
1. Array terurut cari pasangan → **Two Pointers**
2. Subarray/substring kontigu → **Sliding Window / Prefix Sum**
3. Frekuensi / cek duplikat → **Hash Map**
4. Kurung / elemen lebih besar berikutnya → **Stack**
5. Cari batas minimum/maksimum → **Binary Search**
6. Jalur terpendek grid → **BFS** | Hitung pulau → **DFS**
7. Top K terbesar/terkecil → **Heap**
8. Semua kombinasi/subset → **Backtracking**
9. Optimal dengan sub-masalah berulang → **DP**
10. Jadwal rapat / pilih lokal optimal → **Greedy / Intervals**
11. Prasyarat / dependency → **Topological Sort**
12. Kelompok terhubung dinamis → **Union-Find**

> Langsung praktikkan ke-15 polanya di menu **Latihan Kode** (\`/practice\`)!`,

  "dsa-live-coding-01": `## 6 Langkah Emas Saat Live Coding Interview
1. **Klarifikasi (2–3 mnt):** tanya batasan ukuran input, boleh kosong/negatif/duplikat?
2. **Tulis contoh & edge case:** uji input normal, input kosong \`[]\`, dan 1 elemen.
3. **Sebutkan *brute force* dulu:** lalu jelaskan bagaimana mengoptimasinya (mis. pakai Hash Map atau Two Pointers).
4. **Think Aloud saat menulis kode:** ceritakan apa yang sedang kamu tulis, jangan diam lama!
5. **Dry-run manual:** telusuri kode baris demi baris dengan 1 contoh nyata sebelum bilang "selesai".
6. **Analisis Big-O:** tutup dengan menyebut kompleksitas waktu & memori akhir.`,
};
