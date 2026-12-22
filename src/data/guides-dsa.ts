export const DSA_GUIDES: Record<string, string> = {
  "dsa-big-o-01": `## Analogi Cepat: Mencari Buku di Perpustakaan
**Big-O** bukan mengukur berapa milidetik di laptop tertentu (karena laptop gaming dan HP murah berbeda kecepatan), melainkan **seberapa cepat jumlah langkah & memori tumbuh saat ukuran input \`n\` membesar 10× atau 1.000×**.

| Notasi | Nama | Contoh Nyata | \`n = 1.000\` | \`n = 1.000.000\` |
| :--- | :--- | :--- | :---: | :---: |
| **\`O(1)\`** | Konstan | Akses \`arr[i]\`, lookup Hash Map | 1 | 1 |
| **\`O(log n)\`** | Logaritmik | Binary Search (belah dua terus) | ~10 | ~20 |
| **\`O(n)\`** | Linear | 1 loop \`for\` dari awal ke akhir | 1.000 | 1.000.000 |
| **\`O(n log n)\`** | Linearitmik | Sorting efisien (Timsort, Mergesort) | ~10.000 | ~20.000.000 |
| **\`O(n²)\`** | Kuadratik | Loop di dalam loop (*nested loop*) | 1.000.000 | **1 triliun (timeout!)** |
| **\`O(2ⁿ)\`** | Eksponensial | Rekursi Fibonacci polos / subset semua | *tidak selesai* | *tidak selesai* |

## Contoh Kode: Bandingkan \`O(n²)\` vs \`O(n)\`
\`\`\`python
# Buruk: O(n^2) waktu, O(1) ruang — lambat jika n = 100.000
def ada_duplikat_lambat(nums: list[int]) -> bool:
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False

# Baik: O(n) waktu, O(n) ruang — instan!
def ada_duplikat_cepat(nums: list[int]) -> bool:
    return len(nums) != len(set(nums))
\`\`\`

## Aturan Menyederhanakan Big-O & Patokan Batas \`n\`
1. Abaikan angka konstanta: \`O(2n + 5)\` → **\`O(n)\`**.
2. Simpan suku yang paling cepat tumbuh: \`O(n² + 10n)\` → **\`O(n²)\`**.
3. Selalu sebutkan **Time Complexity** *dan* **Space Complexity** (memori tambahan di luar input!).
4. **Patokan cepat di interview (batas ~10⁸ operasi/detik):** jika \`n ≤ 10⁵\`, solusi \`O(n²)\` hampir pasti *Time Limit Exceeded* — targetkan \`O(n log n)\` atau \`O(n)\`!`,

  "dsa-array-hash-01": `## Array vs Hash Table: Kapan Memakai yang Mana?
Memahami dua struktur data ini saja sudah cukup untuk menyelesaikan sekitar **30% soal interview pemula–menengah**!

| Operasi | Array / \`list\` Python | Hash Table / \`dict\` & \`set\` |
| :--- | :--- | :--- |
| Akses via indeks \`arr[i]\` | **\`O(1)\`** | — |
| Cari nilai \`x in data\` | \`O(n)\` (scan dari awal) | **\`O(1)\`** rata-rata |
| Tambah di akhir | \`O(1)\` *amortized* | **\`O(1)\`** rata-rata |
| Sisip/hapus di tengah | \`O(n)\` (harus menggeser) | **\`O(1)\`** rata-rata |
| Urutan elemen | Terjaga sesuai indeks | Terjaga sejak Python 3.7 (\`dict\`), acak (\`set\`) |

## Contoh Klasik: Frequency Counter & Two Sum dalam \`O(n)\`
Daripada memakai loop bersarang \`O(n²)\`, kita **menukar sedikit memori ekstra** (\`dict\`) untuk memangkas waktu menjadi **1 kali scan \`O(n)\`**:

\`\`\`python
def char_freq(s: str) -> dict[str, int]:
    freq: dict[str, int] = {}
    for ch in s:
        freq[ch] = freq.get(ch, 0) + 1
    return freq

def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}  # nilai -> indeks
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []

print(two_sum([2, 7, 11, 15], 9))  # [0, 1]
\`\`\`

## Kapan Langsung Terpikir Hash Map / Set?
- Soal berkata *"cek apakah sudah pernah muncul"* → pakai **\`set\`**.
- Soal berkata *"hitung frekuensi / anagram / grupkan berdasarkan kunci"* → pakai **\`dict\`** (atau \`collections.Counter\` / \`defaultdict\`).
- Soal berkata *"cari pasangan dengan jumlah/selisih tertentu"* (array belum terurut) → simpan elemen sebelumnya di **\`dict\`**!

## Jebakan Umum Pemula
- Menjadikan \`list\` sebagai key \`dict\` → Python akan melempar \`TypeError: unhashable type: 'list'\`! Gunakan **\`tuple\`** yang *immutable*.
- Mengubah ukuran \`list\` saat sedang di-loop dengan \`for i in range(len(arr))\`.`,

  "dsa-stack-queue-heap-01": `## Pilih Struktur Data Sesuai Urutan Keluar
Ketiga struktur data ini sebenarnya sama-sama menyimpan antrean item — bedanya hanya **aturan siapa yang keluar duluan**:

| Struktur | Prinsip Keluar | Analogi Nyata | Operasi Python | Kompleksitas |
| :--- | :--- | :--- | :--- | :--- |
| **Stack** | **LIFO** (terakhir masuk, pertama keluar) | Tumpukan piring / tombol Undo | \`list.append\` & \`list.pop()\` | **\`O(1)\`** |
| **Queue** | **FIFO** (pertama masuk, pertama keluar) | Antrean kasir / BFS level demi level | \`deque.append\` & \`deque.popleft()\` | **\`O(1)\`** |
| **Heap (Priority Queue)** | **Nilai terkecil/terbesar** selalu keluar duluan | IGD rumah sakit / jadwal tugas | \`heapq.heappush\` & \`heappop\` | **\`O(log n)\`** |

## Contoh Nyata: Valid Parentheses (Stack) & Top-K (Heap)
\`\`\`python
from collections import deque
import heapq

# 1. Stack untuk mengecek kurung seimbang
def is_valid_brackets(s: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack: list[str] = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return len(stack) == 0

# 2. Queue untuk urutan FIFO yang benar
q = deque(["A", "B", "C"])
q.append("D")
print(q.popleft())  # "A" — O(1)! (Jangan pakai list.pop(0) karena O(n))

# 3. Min-Heap (untuk Max-Heap di Python, simpan angka negatif!)
nums = [30, 10, 20, 50, 40]
print("2 terbesar:", heapq.nlargest(2, nums))  # [50, 40]
\`\`\`

## Kapan Memilih Masing-Masing?
- **Stack:** validasi kurung, *undo/redo*, *monotonic stack* ("elemen lebih besar berikutnya"), DFS iteratif.
- **Queue (\`deque\`):** BFS jalur terpendek, simulasi antrean, *rate limiter* berbasis jendela waktu.
- **Heap:** "Top K terbesar/terkecil", *merge K sorted lists*, algoritma **Dijkstra**, dan *median dari aliran data*.

## Jebakan Umum Pemula
- Memakai \`list.pop(0)\` sebagai Queue — itu menggeser semua elemen ke kiri sehingga diam-diam menjadi **\`O(n²)\`** pada loop besar! Selalu pakai \`collections.deque\`.`,

  "dsa-tree-graph-trie-uf-01": `## Peta Lengkap Struktur Data Non-Linear
Jika array dan queue bersifat satu garis lurus (*linear*), dunia nyata sering berbentuk **cabang atau jaringan** (*non-linear*):

| Struktur | Ciri Utama | Contoh Nyata |
| :--- | :--- | :--- |
| **Tree / Binary Tree** | Hierarki akar → anak, **tidak ada siklus** | Struktur folder komputer, DOM HTML |
| **BST (Binary Search Tree)** | Kiri \`<\` induk \`<\` kanan → cari \`O(log n)\` bila seimbang | Indeks terurut di database (B-Tree) |
| **Graph** | Kumpulan *node* + *edge* (berarah/tak berarah, **boleh siklus**) | Peta jalan kota, jaringan teman, dependency paket |
| **Trie (Prefix Tree)** | Setiap cabang menyimpan 1 huruf | Fitur **autocomplete** pencarian & cek ejaan |
| **Union-Find (DSU)** | Melacak penggabungan kelompok dinamis hampir **\`O(1)\`** | Cek apakah 2 kota sudah terhubung, Kruskal MST |

## Contoh Implementasi Ringkas: Graph Adjacency List & Union-Find
\`\`\`python
# Representasi Graph paling praktis di Python: adjacency list
graph = {
    "Jakarta": ["Bandung", "Semarang"],
    "Bandung": ["Jakarta", "Yogyakarta"],
    "Semarang": ["Jakarta", "Surabaya"],
}

# Union-Find dengan Path Compression (sangat cepat!)
class UnionFind:
    def __init__(self, n: int):
        self.parent = list(range(n))

    def find(self, x: int) -> int:
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])  # path compression
        return self.parent[x]

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False  # sudah 1 kelompok (berarti ada siklus!)
        self.parent[ra] = rb
        return True
\`\`\`

## Cara Cepat Memilih di Interview
- Data berupa **prefix string / kamus kata** → **Trie**.
- Pertanyaan *"berapa banyak kelompok / apakah A dan B terhubung"* saat edge terus bertambah → **Union-Find**.
- Data berupa **pohon rekursif** (kedalaman, jalur akar→daun, LCA) → **DFS rekursif** atau **BFS level-order**.
- Data berupa **relasi bebas / grid 2D** → **Graph** (selalu siapkan \`visited = set()\` agar tidak terjebak siklus!).`,

  "dsa-two-pointers-window-01": `## Dua Teknik Andalan Pengubah \`O(n²)\` → \`O(n)\`
**Two Pointers** dan **Sliding Window** memakai 2 indeks (\`left\` dan \`right\`) agar kamu tidak perlu mengulang scan dari awal di setiap iterasi!

## 1. Two Pointers (Dari Ujung Berlawanan atau Searah)
Paling sering dipakai saat **array sudah terurut**, atau untuk mengecek palindrom / menghapus duplikat *in-place*:

\`\`\`python
def two_sum_sorted(prices: list[int], target: int) -> tuple[int, int] | None:
    l, r = 0, len(prices) - 1
    while l < r:
        total = prices[l] + prices[r]
        if total == target:
            return (prices[l], prices[r])
        elif total < target:
            l += 1   # jumlah kurang besar → geser kiri ke kanan
        else:
            r -= 1   # jumlah kebesaran → geser kanan ke kiri
    return None
\`\`\`

**Kenapa dijamin benar?** Karena array terurut: jika \`prices[l] + prices[r]\` terlalu kecil, memindahkan \`r\` ke kiri hanya akan membuatnya makin kecil — satu-satunya harapan adalah menaikkan \`l\`.

## 2. Sliding Window (Rentang Elemen Berurutan / Kontigu)
Dua variasi utama:
- **Ukuran tetap (\`k\`):** hitung jumlah \`k\` elemen pertama, lalu saat menggeser: *tambah elemen kanan baru, kurangi elemen kiri lama*.
- **Ukuran dinamis:** lebarkan \`right\` untuk memasukkan data; **kecilkan \`left\` selama syarat jendela dilanggar**.

\`\`\`python
# Panjang substring terpanjang tanpa karakter berulang — O(n)
def longest_unique_substring(s: str) -> int:
    seen: set[str] = set()
    l = 0
    best = 0
    for r, ch in enumerate(s):
        while ch in seen:
            seen.remove(s[l])
            l += 1
        seen.add(ch)
        best = max(best, r - l + 1)
    return best

print(longest_unique_substring("abcabcbb"))  # 3 ("abc")
\`\`\`

## Jebakan Umum Pemula
- Memakai Sliding Window pada array dengan **angka negatif** saat mencari *target sum* — karena mengecilkan jendela belum tentu mengecilkan jumlah! Untuk angka negatif, gunakan **Prefix Sum + Hash Map**.`,

  "dsa-binsearch-rekursi-01": `## Binary Search: Belah Ruang Pencarian Jadi Dua!
Jika kamu mencari angka di buku telepon berisi 1.000.000 nama terurut, kamu tidak membaca dari halaman 1 — kamu **membuka tengahnya**, lalu langsung membuang setengah buku! Itu hanya butuh **≤20 langkah** (\`O(log n)\`).

**Syarat wajib:** bukan hanya array terurut, tetapi juga **fungsi monotonik** (*semua salah di kiri, lalu semua benar di kanan* — teknik *Binary Search on Answer*).

\`\`\`python
# 1. Binary Search klasik (cari indeks target)
def binary_search(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2  # aman dari integer overflow di Rust/C++/Java
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

# 2. Cari nilai MINIMUM yang memenuhi syarat (first True)
def first_bad_version(n: int, is_bad) -> int:
    lo, hi = 1, n
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if is_bad(mid):
            hi = mid       # simpan kandidat, coba cari lebih kecil di kiri
        else:
            lo = mid + 1
    return lo
\`\`\`

## Rekursi: 2 Syarat Agar Tidak Infinite Loop
Setiap fungsi rekursif wajib punya:
1. **Base case:** kondisi berhenti paling sederhana (tanpa memanggil diri sendiri).
2. **Recursive step:** memanggil diri sendiri dengan **masalah yang semakin kecil** menuju base case.

\`\`\`python
def faktorial(n: int) -> int:
    if n <= 1:             # base case
        return 1
    return n * faktorial(n - 1)  # recursive step
\`\`\`

## Jebakan Umum Pemula
- Salah menulis \`lo = mid\` tanpa \`+1\` pada loop \`while lo <= hi\` → **infinite loop** saat \`lo == hi\`.
- Lupa bahwa setiap panggilan rekursif memakan memori di **call stack** (\`O(depth)\`); Python membatasi kedalaman default sekitar 1.000 frame!`,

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
\`\`\`

## Kapan Greedy Benar, Kapan Menipu
Greedy sah bila soal punya sifat pilihan greedy: keputusan lokal terbaik tidak pernah merusak optimum global. Contoh klasiknya memilih aktivitas terbanyak — selalu ambil rapat yang paling cepat selesai — dan kode Huffman. Begitu sifat itu tidak terbukti, greedy adalah tebakan.

DP berlaku bila soal punya sub-masalah tumpang tindih dan substruktur optimal: jawaban besar dibangun dari jawaban kecil yang sama berulang kali. Fibonacci naif menghitung ulang eksponensial; DP menyimpannya menjadi linear.

\`\`\`python
def coin_change(koin, target):
    INF = float('inf')
    dp = [0] + [INF] * target
    for jumlah in range(1, target + 1):
        for k in koin:
            if k <= jumlah:
                dp[jumlah] = min(dp[jumlah], dp[jumlah - k] + 1)
    return dp[target] if dp[target] != INF else -1

print(coin_change([1, 3, 4], 6))  # 2 (3+3), greedy memberi 3
\`\`\`

Dua gaya DP: top-down memoization (rekursi + cache, mudah diturunkan dari definisi) dan bottom-up tabulasi (loop mengisi tabel, tanpa risiko stack overflow). Mulailah dari definisi keadaan: "dp[i] artinya apa" adalah separuh solusi; transisi dan kasus dasar mengikutinya.

## Jebakan Umum
- Menerapkan greedy karena terlihat masuk akal tanpa contoh penyangkal; cari counterexample kecil dulu.
- Keadaan DP terlalu besar sehingga tabel meledak; periksa dimensi dan batasnya.
- Lupa kasus mustahil, misalnya target tidak tercapai.`,

  "dsa-graph-algos-01": `## Peta Memilih Algoritma Graf yang Tepat
Di hampir semua soal graf, langkah pertama cukup membaca **apa yang ditanyakan**:

| Pertanyaan Soal | Algoritma | Struktur Kunci | Kompleksitas |
| :--- | :--- | :--- | :--- |
| Jarak terpendek (semua bobot = 1 / langkah grid) | **BFS** | Queue (\`deque\`) | \`O(V + E)\` |
| Jelajahi semua / hitung jumlah pulau / deteksi siklus | **DFS** | Rekursi atau Stack | \`O(V + E)\` |
| Urutan tugas berprasyarat (*build/kuliah*, DAG) | **Topological Sort (Kahn)** | Queue + *in-degree* | \`O(V + E)\` |
| Jarak terpendek dengan **bobot positif berbeda** | **Dijkstra** | Min-Heap (\`heapq\`) | \`O((V + E) log V)\` |

## 1. BFS (Melebar per Gelombang)
Karena BFS mengunjungi semua tetangga berjarak 1 dulu, lalu jarak 2, dst., **saat tujuan pertama kali tersentuh, jaraknya dijamin paling pendek**!

\`\`\`python
from collections import deque

def shortest_path(graph: dict[str, list[str]], start: str, goal: str) -> int:
    q = deque([(start, 0)])
    visited = {start}
    while q:
        node, dist = q.popleft()
        if node == goal:
            return dist
        for nxt in graph.get(node, []):
            if nxt not in visited:
                visited.add(nxt)   # tandai SAAT enqueue agar tidak dobel!
                q.append((nxt, dist + 1))
    return -1
\`\`\`

## 2. Topological Sort (Algoritma Kahn)
Hitung **\`in_degree\`** (berapa prasyarat yang belum selesai) setiap node. Masukkan semua node ber-\`in_degree == 0\` ke queue; setiap kali 1 node selesai, kurangi \`in_degree\` tetangganya. Jika jumlah hasil \`< total node\`, berarti **ada siklus (dependency buntu!)**.

## 3. Dijkstra (Berbobot Positif)
\`\`\`python
import heapq

def dijkstra(graph: dict[str, list[tuple[str, int]]], start: str) -> dict[str, int]:
    dist = {start: 0}
    pq = [(0, start)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist.get(u, float("inf")):
            continue  # lewati entri lama di heap
        for v, w in graph.get(u, []):
            nd = d + w
            if nd < dist.get(v, float("inf")):
                dist[v] = nd
                heapq.heappush(pq, (nd, v))
    return dist
\`\`\`

> **Aturan emas:** Jangan lupa \`visited\` pada BFS/DFS, dan ingat bahwa **Dijkstra tidak boleh dipakai jika ada bobot negatif** (gunakan Bellman-Ford untuk kasus itu).`,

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

> Langsung praktikkan ke-15 polanya di menu **Latihan Kode** (\`/practice\`)!

## Cara Memakai Peta Ini Saat Interview
Peta pola bukan untuk dihafal bunyinya, melainkan untuk mengenali sinyal di soal: kata "terurut" mengarah ke two pointers atau binary search; "subarray terpanjang" ke sliding window; "pasangan berjumlah" ke hash map; "jadwal tumpang tindih" ke interval; "semua kombinasi" ke backtracking; "jarak terpendek tanpa bobot" ke BFS.

Latihan yang efektif: kerjakan soal per pola sampai kerangka solusinya otomatis, lalu campur acak untuk melatih pengenalan. Saat membaca soal baru, sebutkan dengan lantang pola yang dicurigai dan alasannya sebelum menulis kode — pewawancara menilai proses pengenalan itu, bukan hanya kode akhir.

\`\`\`python
def two_sum_terurut(arr, target):
    kiri, kanan = 0, len(arr) - 1
    while kiri < kanan:
        jumlah = arr[kiri] + arr[kanan]
        if jumlah == target:
            return [kiri, kanan]
        if jumlah < target:
            kiri += 1   # butuh jumlah lebih besar
        else:
            kanan -= 1  # butuh jumlah lebih kecil
    return []

print(two_sum_terurut([1, 3, 4, 6, 8], 10))
\`\`\`

Setiap pola punya kompleksitas khas: two pointers dan sliding window O(n), hash map O(n) dengan memori ekstra, binary search O(log n), heap untuk k-terbesar O(n log k). Menyebutkan kompleksitas sebelum dan sesudah solusi menunjukkan kedewasaan teknis.

## Jebakan Umum
- Memaksakan pola favorit ke soal yang sinyalnya berbeda.
- Menghafal solusi soal tertentu; ubah sedikit saja syaratnya, hafalan runtuh.
- Langsung mengkode tanpa contoh kecil dan kasus tepi: array kosong, satu elemen, duplikat.`,

  "dsa-live-coding-01": `## Kenapa Orang Pintar Tetap Gagal Live Coding?
Wawancara coding bukan hanya menguji apakah kode kamu *compile* — pewawancara menilai **cara berpikir, komunikasi, dan kejelian menangani edge case**. Hening 15 menit lalu menulis kode acak jauh lebih berisiko daripada solusi bersih yang dijelaskan langkah demi langkah.

## 6 Langkah Emas (Alokasi 45 Menit)
| Menit | Langkah | Yang Kamu Ucapkan / Lakukan |
| :--- | :--- | :--- |
| 0–4 | **1. Klarifikasi** | Tanya batas \`n\`, boleh kosong / negatif / duplikat / sudah terurut? |
| 4–8 | **2. Contoh & Edge Case** | Tulis 1 contoh normal, 1 kasus kosong \`[]\`, dan 1 kasus batas (\`n=1\`). |
| 8–14 | **3. Brute Force → Optimal** | Sebutkan ide paling sederhana + Big-O-nya, lalu optimalkan (mis. Hash Map / Sliding Window). **Minta persetujuan pewawancara dulu!** |
| 14–32 | **4. Coding + Think Aloud** | Tulis nama variabel jelas, pecah helper jika panjang, jelaskan *niat* setiap blok saat mengetik. |
| 32–40 | **5. Dry-Run Manual** | Telusuri kode baris demi baris memakai tabel variabel kecil — tangkap bug *off-by-one* sendiri! |
| 40–45 | **6. Kompleksitas & Trade-off** | Sebutkan Time & Space Complexity akhir, serta opsi perbaikan jika data 100× lebih besar. |

## Kalimat Penyelamat Saat Mentok
- *"Boleh saya mulai dari solusi brute force \`O(n²)\` dulu sambil memikirkan optimasinya?"*
- *"Sepertinya bagian ini berulang — bisakah kita simpan hasil sebelumnya di Hash Map agar tidak scan ulang?"*
- *"Mari saya jalankan dry-run dengan input \`[2, 2, 1]\` untuk memastikan indeksnya tidak meleset."*

## Checklist Sebelum Bilang "Saya Selesai"
- Sudah cek **input kosong**, **1 elemen**, **nilai duplikat**, dan **angka negatif**?
- Tidak ada indeks \`i + 1\` yang melewati \`len(arr) - 1\`?
- Sudah menyebut **Time** dan **Space Complexity** dengan benar?`,
};
