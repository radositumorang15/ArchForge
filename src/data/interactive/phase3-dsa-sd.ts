import type { LessonInteractiveConfig } from "@/types/interactive";

export const PHASE3_DSA_SD_FEATURES: Record<string, LessonInteractiveConfig> = {
  // --- TRACK E: DSA (5 remaining) ---
  "dsa-array-hash-01": {
    lessonId: "dsa-array-hash-01",
    engine: "step-runner",
    featureTitle: "Loker Ajaib (Two Sum dengan HashMap)",
    tagline: "Lihat bagaimana HashMap menurunkan kompleksitas Two Sum dari O(n²) menjadi O(n) sekali lewat!",
    payload: {
      language: "python",
      frames: [
        {
          code: "nums = [2, 7, 11, 15]; target = 9\nseen = {}\nfor i, x in enumerate(nums):\n    need = target - x\n    if need in seen: return [seen[need], i]\n    seen[x] = i",
          activeLine: 3,
          description: "i = 0, x = 2 → kita butuh `need = 9 - 2 = 7`. Belum ada di `seen`, simpan `seen[2] = 0`.",
          leftTitle: "Loop State",
          leftItems: [
            { id: "i", name: "i / x", value: "0 / 2", tone: "orange" },
            { id: "n", name: "need", value: "7 (belum ada)", tone: "neutral" },
          ],
          rightTitle: "HashMap `seen` (O(1))",
          rightItems: [{ id: "s0", name: "2", value: "index 0", tone: "blue" }],
          insight: "Setiap pencarian `need in seen` hanya memakan waktu O(1) rata-rata!",
        },
        {
          code: "nums = [2, 7, 11, 15]; target = 9\nseen = {}\nfor i, x in enumerate(nums):\n    need = target - x\n    if need in seen: return [seen[need], i]\n    seen[x] = i",
          activeLine: 5,
          description: "i = 1, x = 7 → `need = 9 - 7 = 2`. KETEMU di `seen[2] = 0`! Langsung return `[0, 1]`.",
          leftTitle: "Loop State",
          leftItems: [
            { id: "i", name: "i / x", value: "1 / 7", tone: "green" },
            { id: "n", name: "need", value: "2 (KETEMU!)", tone: "green" },
          ],
          rightTitle: "Hasil Akhir",
          rightItems: [{ id: "res", name: "return", value: "[0, 1] dalam 2 langkah!", tone: "green" }],
          insight: "Pola 'simpan yang sudah dilihat di HashMap' adalah teknik nomor satu di live coding.",
        },
      ],
    },
  },
  "dsa-stack-queue-heap-01": {
    lessonId: "dsa-stack-queue-heap-01",
    engine: "step-runner",
    featureTitle: "Antrean Klinik (Stack vs Queue vs Min-Heap)",
    tagline: "Bandingkan elemen mana yang keluar pertama pada Stack (LIFO), Queue (FIFO), dan Priority Queue (Heap).",
    payload: {
      language: "python",
      frames: [
        {
          code: "# Masukkan pasien dengan prioritas: [30, 10, 20]\nstack = [30, 10, 20]  # LIFO -> pop() = 20\nqueue = [30, 10, 20]  # FIFO -> popleft() = 30\nheap  = [10, 30, 20]  # MinHeap -> heappop() = 10",
          activeLine: 2,
          description: "Saat 3 data masuk berurutan (30 → 10 → 20), tiap struktur mengambil elemen yang berbeda!",
          leftTitle: "Data Masuk Berurutan",
          leftItems: [
            { id: "a", name: "Masuk #1", value: "30", tone: "neutral" },
            { id: "b", name: "Masuk #2", value: "10 (Darurat!)", tone: "orange" },
            { id: "c", name: "Masuk #3", value: "20", tone: "neutral" },
          ],
          rightTitle: "Siapa Keluar Pertama?",
          rightItems: [
            { id: "st", name: "Stack (LIFO)", value: "20 (terakhir masuk)", tone: "blue" },
            { id: "qu", name: "Queue (FIFO)", value: "30 (pertama masuk)", tone: "purple" },
            { id: "hp", name: "Min-Heap (IGD)", value: "10 (nilai terkecil!)", tone: "green" },
          ],
          insight: "Gunakan Stack untuk undo/bracket, Queue untuk BFS/antrean adil, dan Heap untuk Top-K / Dijkstra!",
        },
      ],
    },
  },
  "dsa-tree-graph-trie-uf-01": {
    lessonId: "dsa-tree-graph-trie-uf-01",
    engine: "flow-simulator",
    featureTitle: "Peta Kerajaan (Trie Prefix & Union-Find)",
    tagline: "Lihat bagaimana Trie mencari kata autocomplete per huruf dan Union-Find mengecek keterhubungan dua kota.",
    payload: {
      nodes: [
        { id: "root", label: "Root ()", sublabel: "Awal Trie", kind: "gateway" },
        { id: "a", label: "Node 'a'", sublabel: "prefix: a", kind: "worker" },
        { id: "ar", label: "Node 'r'", sublabel: "prefix: ar", kind: "worker" },
        { id: "arch", label: "archforge ✓", sublabel: "isEnd = true", kind: "server" },
      ],
      modes: [
        {
          id: "hit",
          label: "Autocomplete 'ar...'",
          badge: "O(L)",
          activePath: ["root", "a", "ar", "arch"],
          packetLabel: "'a' → 'r' → 'archforge'",
          metrics: [
            { label: "Kompleksitas", value: "O(panjang kata)", tone: "good" },
            { label: "Tergantung N kata?", value: "Tidak!", tone: "good" },
          ],
          explanation: "Pencarian di Trie hanya bergantung pada panjang kata L, bukan jutaan kata yang tersimpan di kamus.",
        },
      ],
    },
  },
  "dsa-dp-greedy-01": {
    lessonId: "dsa-dp-greedy-01",
    engine: "step-runner",
    featureTitle: "Perampok Koin (Tabel DP 1D)",
    tagline: "Amati bagaimana tabel `dp[i]` membangun jawaban optimal dari submasalah kecil tanpa rekursi berulang.",
    payload: {
      language: "python",
      frames: [
        {
          code: "# House Robber: nums = [2, 7, 9, 3, 1]\ndp = [2, 7, 0, 0, 0]\n# dp[i] = max(dp[i-1], dp[i-2] + nums[i])",
          activeLine: 2,
          description: "Base case: rumah 0 → 2, rumah 0..1 → max(2, 7) = 7.",
          leftTitle: "Input Rumah",
          leftItems: [{ id: "in", name: "nums", value: "[2, 7, 9, 3, 1]", tone: "neutral" }],
          rightTitle: "Tabel DP",
          rightItems: [
            { id: "d0", name: "dp[0]", value: "2", tone: "blue" },
            { id: "d1", name: "dp[1]", value: "7", tone: "orange" },
          ],
          insight: "Setiap sel `dp[i]` menyimpan total maksimum sampai indeks i tanpa mengambil 2 rumah bersebelahan.",
        },
        {
          code: "# dp[2] = max(dp[1]=7, dp[0]+9=11) -> 11\n# dp[3] = max(dp[2]=11, dp[1]+3=10) -> 11\n# dp[4] = max(dp[3]=11, dp[2]+1=12) -> 12",
          activeLine: 3,
          description: "Mengisi `dp[2]`, `dp[3]`, `dp[4]` secara bottom-up dalam O(n) waktu!",
          leftTitle: "Transisi Optimal",
          leftItems: [{ id: "tr", name: "Pilihan Terbaik", value: "2 + 9 + 1 = 12", tone: "green" }],
          rightTitle: "Tabel DP Lengkap",
          rightItems: [{ id: "all", name: "dp", value: "[2, 7, 11, 11, 12]", tone: "green" }],
          insight: "DP mengubah pohon rekursi eksponensial O(2ⁿ) menjadi tabel linear O(n).",
        },
      ],
    },
  },
  "dsa-live-coding-01": {
    lessonId: "dsa-live-coding-01",
    engine: "drag-build",
    featureTitle: "Pikir Keras (Protokol Live Coding 5 Tahap)",
    tagline: "Susun urutan strategi komunikasi saat live coding interview agar pewawancara langsung yakin dengan pola pikirmu.",
    payload: {
      instruction: "Urutkan 5 langkah wajib saat mengerjakan soal Live Coding dari menit ke-0 sampai akhir:",
      items: [
        { id: "clarify", label: "1. Klarifikasi soal, constraint, & edge cases (array kosong/negatif)", hint: "Jangan langsung ngoding!" },
        { id: "brute", label: "2. Jelaskan solusi brute-force + kompleksitasnya", hint: "Amankan baseline dulu" },
        { id: "opt", label: "3. Optimasi pola (HashMap / Two Pointers / DP) & sepakati", hint: "Turunkan Big-O" },
        { id: "code", label: "4. Tulis kode bersih sambil menjelaskan tiap blok", hint: "Nama variabel jelas" },
        { id: "dry", label: "5. Dry-run manual dengan contoh & edge case", hint: "Temukan bug sebelum pewawancara" },
      ],
      correctOrder: ["clarify", "brute", "opt", "code", "dry"],
      explanation: "Pewawancara menilai cara berpikir terstruktur, komunikasi, dan kehati-hatian terhadap edge-case — bukan sekadar mengetik cepat.",
    },
  },

  // --- TRACK F: SYSTEM DESIGN (4 remaining) ---
  "system-design-sql-index-replikasi-01": {
    lessonId: "system-design-sql-index-replikasi-01",
    engine: "step-runner",
    featureTitle: "Lomba Query (Full Table Scan vs B-Tree Index)",
    tagline: "Bandingkan jumlah baris yang dibaca Postgres saat mencari 1 transaksi di antara 10 juta baris.",
    payload: {
      language: "sql",
      frames: [
        {
          code: "-- TANPA INDEX:\nEXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 42;\n-- Seq Scan on orders (rows=10,000,000) -> 1,420 ms!",
          activeLine: 2,
          description: "Tanpa index pada `user_id`, Postgres terpaksa melakukan Sequential Scan ke seluruh 10 juta baris.",
          leftTitle: "Query Plan",
          leftItems: [{ id: "q1", name: "Operasi", value: "Seq Scan", tone: "red" }],
          rightTitle: "Biaya Eksekusi",
          rightItems: [
            { id: "r1", name: "Baris Diperiksa", value: "10.000.000", tone: "red" },
            { id: "t1", name: "Waktu", value: "1.420 ms", tone: "red" },
          ],
          insight: "Sequential Scan pada tabel besar membuat CPU DB melonjak 100% dan melumpuhkan layanan lain.",
        },
        {
          code: "CREATE INDEX idx_orders_user_created ON orders (user_id, created_at DESC);\nEXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 42 LIMIT 10;\n-- Index Scan (height=4) -> 0.4 ms!",
          activeLine: 1,
          description: "Dengan Composite B-Tree Index `(user_id, created_at DESC)`, Postgres langsung melompat 4 tingkat pohon!",
          leftTitle: "Query Plan",
          leftItems: [{ id: "q2", name: "Operasi", value: "Index Scan", tone: "green" }],
          rightTitle: "Biaya Eksekusi",
          rightItems: [
            { id: "r2", name: "Halaman B-Tree", value: "~4 node", tone: "green" },
            { id: "t2", name: "Waktu", value: "0.4 ms (3500× lebih cepat!)", tone: "green" },
          ],
          insight: "Index mempercepat READ drastis, tapi sedikit memperlambat WRITE — buat index berdasarkan pola query nyata.",
        },
      ],
    },
  },
  "system-design-api-komunikasi-01": {
    lessonId: "system-design-api-komunikasi-01",
    engine: "live-preview",
    featureTitle: "Adu Protokol (Payload REST JSON vs gRPC Protobuf)",
    tagline: "Geser jumlah request dan ukuran payload untuk melihat penghematan bandwidth dengan serialisasi biner & kompresi.",
    payload: {
      preset: "capacity",
      controls: [
        { id: "dau", label: "Traffic (Juta User)", min: 1, max: 30, step: 1, defaultValue: 5, unit: "M" },
        { id: "req", label: "Call / User / Hari", min: 10, max: 100, step: 10, defaultValue: 30 },
        { id: "kb", label: "Payload (JSON ~8KB vs Protobuf ~2KB)", min: 1, max: 16, step: 1, defaultValue: 2, unit: "KB" },
      ],
      explanation: "Pakai REST untuk API publik yang ramah cache/browser, gRPC (HTTP/2 + Protobuf) untuk komunikasi antar-microservice berlatensi rendah, dan WebSocket/SSE untuk real-time push.",
    },
  },
  "system-design-observability-01": {
    lessonId: "system-design-observability-01",
    engine: "live-preview",
    featureTitle: "Ruang Kontrol (SLO & Error Budget)",
    tagline: "Ubah target availability dan beban sistem untuk memahami sisa Error Budget bulanan.",
    payload: {
      preset: "nfr-tradeoff",
      controls: [
        { id: "consistency", label: "Ketatnya Validasi / Audit", min: 20, max: 100, step: 5, defaultValue: 65, unit: "%" },
        { id: "budget", label: "Investasi Observability & Redundansi", min: 20, max: 100, step: 5, defaultValue: 75, unit: "%" },
      ],
      explanation: "SLO 99.9% berarti kamu hanya punya Error Budget ~43 menit downtime per bulan. Tiga pilar observability: Metrics, Structured Logs, dan Distributed Traces.",
    },
  },
  "system-design-kasus-lengkap-01": {
    lessonId: "system-design-kasus-lengkap-01",
    engine: "flow-simulator",
    featureTitle: "Tahan Trafik (Arsitektur End-to-End Skala Besar)",
    tagline: "Simulasikan lonjakan trafik 10× (Flash Sale) melewati CDN, Load Balancer, Redis Cache, Queue, hingga Postgres Shards.",
    payload: {
      nodes: [
        { id: "cdn", label: "CDN Edge", sublabel: "Static & Cache", kind: "gateway" },
        { id: "lb", label: "Load Balancer", sublabel: "Auto-Scale App", kind: "server" },
        { id: "redis", label: "Redis Cluster", sublabel: "Rate Limit + Cache", kind: "cache" },
        { id: "mq", label: "Kafka Queue", sublabel: "Async Order", kind: "queue" },
        { id: "db", label: "Postgres Primary", sublabel: "Write Ledger", kind: "db" },
      ],
      modes: [
        {
          id: "normal",
          label: "Trafik Normal (5k QPS)",
          badge: "Sehat",
          activePath: ["cdn", "lb", "redis", "db"],
          packetLabel: "Cache Hit 92%",
          metrics: [
            { label: "p95 Latency", value: "28 ms", tone: "good" },
            { label: "Error Rate", value: "0.01%", tone: "good" },
          ],
          explanation: "Sebagian besar request baca berhenti di CDN dan Redis sehingga database tetap santai.",
        },
        {
          id: "flash",
          label: "Flash Sale 10× (50k QPS)",
          badge: "Queue Absorbs Spike",
          activePath: ["cdn", "lb", "redis", "mq", "db"],
          packetLabel: "Buffer via Kafka → Worker",
          metrics: [
            { label: "DB Crash?", value: "Tidak (Terlindungi)", tone: "good" },
            { label: "Checkout", value: "Antre Terkendali", tone: "warn" },
          ],
          explanation: "Message queue (Kafka) meratakan lonjakan write (load leveling) agar database tidak tumbang saat flash sale.",
        },
      ],
    },
  },
};
