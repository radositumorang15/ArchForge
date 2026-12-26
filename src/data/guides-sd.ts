export const SD_GUIDES: Record<string, string> = {
  "system-design-estimasi-01": `## Analogi Cepat: Merencanakan Warung Ramai
Sebelum membangun sistem besar, kita perlu hitungan kasar cepat (*back-of-the-envelope estimation*): kira-kira berapa pengunjung per hari, seberapa besar ruang simpan yang dibutuhkan, dan berapa puncak antrean saat jam makan siang? Estimasi tidak harus presisi sampai desimal — yang dicari arsitek adalah **orde besaran** (apakah 10 RPS atau 100.000 RPS? apakah 10 GB atau 100 TB?).

## Angka Patokan yang Wajib Hafal
- **1 hari ≈ 100.000 detik** (aslinya 86.400, dibulatkan supaya mudah dihitung di kepala!).
- **RPS rata-rata** = \`request per hari ÷ 100.000\`.
- **Trafik puncak (*peak RPS*)** ≈ \`2× – 5×\` rata-rata (bisa \`10×\` saat flash sale atau berita viral).
- **1 karakter ASCII = 1 byte** → 1 juta byte ≈ 1 MB, 1 miliar ≈ 1 GB, 1 triliun ≈ 1 TB.
- **Angka latensi penting:** akses RAM ≈ 100 ns, Redis lokal ≈ 0,5–2 ms, query SSD/PostgreSQL terindeks ≈ 2–10 ms, panggilan antar-region ≈ 80–200 ms.

## Contoh Estimasi: URL Shortener
Misal ada **10 juta pembuatan link/bulan** dan rasio baca:tulis **100:1**:
- Write/hari ≈ \`10 juta ÷ 30 ≈ 330.000\` → rata-rata **~3,3 RPS** (peak ~15 RPS).
- Read/hari ≈ \`33 juta\` → rata-rata **~330 RPS** (peak ~1.000–1.500 RPS).
- Jika 1 baris data (slug + URL panjang + metadata) ≈ **500 byte**, selama **5 tahun** butuh \`10 juta × 12 × 5 × 500 byte ≈ 300 GB\` — masih sangat nyaman di **1 instance PostgreSQL**!

## SLA vs SLO vs SLI
- **SLI (*Indicator*):** ukuran nyata saat ini (mis. rasio request sukses \`99,95%\`).
- **SLO (*Objective*):** target internal tim (mis. \`≥ 99,9%\` dalam 30 hari).
- **SLA (*Agreement*):** janji kontrak ke pelanggan (biasanya ada penalti jika dilanggar).

| Target SLO | Downtime Maksimal / Bulan | Downtime Maksimal / Tahun |
| :--- | :--- | :--- |
| 99,0% (*two nines*) | ~7,2 jam | ~3,65 hari |
| 99,9% (*three nines*) | ~43,8 menit | ~8,76 jam |
| 99,99% (*four nines*) | ~4,4 menit | ~52,6 menit |

> Setelah ini, coba langsung skenario **URL Shortener** di menu **Simulator Sistem** (\`/system-design\`)!`,

  "system-design-lb-cdn-gateway-01": `## Perjalanan Request dari HP User ke Server
Setiap kali pengguna membuka aplikasi, request melewati beberapa penjaga gawang sebelum sampai ke kode backend dan database:

\`\`\`text
User (Browser / App)
  │
  ▼
[1. DNS] ──── mengonversi domain → alamat IP terdekat
  │
  ▼
[2. CDN] ──── sajikan gambar, video, JS/CSS langsung dari edge terdekat
  │ (cache miss / request dinamis)
  ▼
[3. Load Balancer] ──── bagi beban ke N API server + cek health check
  │
  ▼
[4. API Gateway] ──── validasi JWT, rate limit, CORS, routing versi API
  │
  ▼
[API Server 1]  [API Server 2]  [API Server 3]
\`\`\`

## Fungsi & Trade-off Masing-Masing Komponen
| Komponen | Masalah yang Dipecahkan | Contoh Produk |
| :--- | :--- | :--- |
| **DNS** | User hafal nama (\`archforge.app\`), bukan IP. Mendukung *GeoDNS* & failover. | Cloudflare DNS, Route 53 |
| **CDN** | Memangkas jarak geografis untuk aset statis & halaman cacheable (latensi turun 5×–20×). | Cloudflare, CloudFront, Fastly |
| **Load Balancer** | Mencegah 1 server kewalahan dan otomatis melewati server yang mati (*health check*). | Nginx, HAProxy, AWS ALB |
| **API Gateway** | Menyatukan aturan lintas-layanan: auth JWT, *rate limiting*, TLS termination, observability. | Kong, Envoy, AWS API Gateway |

## Algoritma Load Balancing yang Paling Sering Dipakai
1. **Round Robin:** membagi request bergiliran (1 → 2 → 3 → 1). Bagus jika semua server punya spesifikasi sama dan waktu proses seragam.
2. **Least Connections:** mengirim ke server dengan koneksi aktif paling sedikit. Cocok untuk WebSocket atau endpoint yang durasinya tidak seragam.
3. **IP Hash / Consistent Hash:** user yang sama cenderung masuk ke server yang sama (berguna jika masih ada state lokal, meski arsitektur *stateless* tetap lebih disarankan).

## Layer 4 vs Layer 7 Load Balancer
- **L4 (Transport / TCP):** meneruskan paket super cepat berdasarkan IP & port tanpa membaca isi HTTP.
- **L7 (Application / HTTP):** bisa membaca path (\`/api/v2\`), header, dan cookie sehingga mampu melakukan routing pintar dan terminasi TLS.

## Kesalahan Umum Pemula
- Menyimpan *session login* di memori 1 API server → saat request berikutnya diarahkan Load Balancer ke server lain, user mendadak logout! Solusi: simpan session di **Redis** atau gunakan **JWT stateless**.
- Lupa mengatur **Cache-Control** pada aset CDN sehingga perubahan file CSS/JS tidak segera terlihat (gunakan *content hash* seperti \`app.a1b2c3.js\`).
- Menganggap API Gateway boleh lambat atau menjadi *single point of failure* — Gateway juga wajib di-deploy minimal **2 instance** lintas zona ketersediaan.`,

  "system-design-sql-index-replikasi-01": `## SQL vs NoSQL: Cara Memilih Tanpa Ikut-Ikutan Tren
Pemula sering bingung harus memakai PostgreSQL atau MongoDB/DynamoDB. Gunakan aturan praktis ini:

| Kriteria | SQL / Relasional (PostgreSQL) | NoSQL (DynamoDB / MongoDB / Cassandra) |
| :--- | :--- | :--- |
| **Struktur data** | Tabel & relasi jelas (user → order → item) | Dokumen fleksibel, key-value, atau wide-column |
| **Transaksi** | Kuat (**ACID** lintas tabel dengan \`BEGIN/COMMIT\`) | Terbatas (sering per dokumen/partisi) |
| **Skala tulis** | Sangat baik hingga puluhan ribu write/dtk | Dirancang untuk horizontal write raksasa |
| **Cocok untuk** | Pembayaran, e-commerce, inventaris, SaaS | Katalog fleksibel, feed besar, time-series IoT |

> **Prinsip aman:** bila ragu, mulai dari **PostgreSQL**. Baru tambah NoSQL ketika ada bottleneck spesifik yang sudah terbukti lewat pengukuran.

## Index B-Tree: Daftar Isi untuk Database
Tanpa index, query \`WHERE email = 'rani@mail.com'\` memaksa database melakukan **Sequential Scan** (membaca seluruh baris satu per satu). Dengan **B-Tree Index**, pencarian 10 juta baris turun dari detik ke **~2–5 ms**!

\`\`\`sql
-- Index komposit: urutan kolom sangat menentukan!
CREATE INDEX idx_orders_user_created
  ON orders (user_id, created_at DESC);

-- Cek apakah index benar-benar dipakai oleh Postgres
EXPLAIN ANALYZE
SELECT id, total FROM orders
WHERE user_id = 42
ORDER BY created_at DESC
LIMIT 20;
\`\`\`

**Aturan *leftmost prefix*:** index \`(user_id, created_at)\` mempercepat filter \`user_id\` saja atau \`user_id + created_at\`, tetapi **tidak** membantu jika query hanya memfilter \`created_at\` tanpa \`user_id\`. Ingat juga: setiap index menambah beban saat \`INSERT/UPDATE/DELETE\` dan memakan disk.

## Replikasi Primary–Replica
\`\`\`text
                 ┌──(writes)──► [DB Primary]
[API Servers] ───┤                    │ (async / sync replication)
                 └──(reads)───► [DB Replica 1]  [DB Replica 2]
\`\`\`
- **Asynchronous replication:** cepat, tetapi saat Primary mendadak mati ada risiko beberapa transaksi terbaru belum tersalin (*replication lag*).
- **Synchronous replication:** lebih aman dari kehilangan data, tetapi setiap tulis harus menunggu konfirmasi Replica sehingga latensi meningkat.

## Jebakan Umum: Read-Your-Own-Writes
User baru mengganti nama profil (tulis ke Primary), lalu browser langsung memuat ulang profil (baca dari Replica yang masih telat 150 ms) — nama lamanya muncul lagi! **Solusi:** untuk request dari user yang baru saja melakukan perubahan, arahkan baca sementara ke **Primary** atau tandai *timestamp* posisi replikasi.`,

  "system-design-sharding-consistent-hash-01": `## Kapan Butuh Sharding?
Pertama, maksimalkan **scale-up** (RAM/CPU lebih besar), **index yang tepat**, **caching Redis**, dan **read replica**. Sharding (memecah 1 database menjadi beberapa mesin independen) baru diperlukan ketika:
- Ukuran data melampaui batas penyimpanan 1 mesin (mis. beberapa TB).
- Beban **write** sudah melampaui kapasitas 1 Primary.

## Memilih Shard Key yang Sehat
Shard key menentukan baris mana tinggal di mesin mana. Salah memilih shard key membuat 1 mesin penuh sesak sementara mesin lain menganggur (*hotspot* / *celebrity problem*):

| Contoh Shard Key | Penilaian | Alasan |
| :--- | :--- | :--- |
| \`created_at\` (tanggal hari ini) | **Buruk** | Semua write baru menumpuk di shard terbaru |
| \`country_code\` | **Buruk** | Negara dengan user terbanyak jauh lebih berat |
| \`hash(user_id)\` | **Baik** | Menyebar merata ke semua shard, query per user tetap 1 shard |
| \`tenant_id\` (SaaS B2B) | **Cukup** | Isolasi bagus, tapi tenant raksasa mungkin butuh shard khusus |

## Masalah Modulo vs Consistent Hashing
Jika kamu memetakan key memakai modulo biasa \`hash(key) % N\`:
- Saat server bertambah dari \`4 → 5\`, hampir **80% key berpindah server** — memicu badai perpindahan data dan *cache miss* massal!

**Consistent Hashing** menempatkan server dan key di sebuah **cincin virtual (\`0..2³²−1\`)**. Setiap key disimpan di server pertama searah jarum jam:

\`\`\`text
            Server A (vnode)
         ╭───────────────────╮
   key1 ─┤                   ├─ Server B
         │   Cincin Hash     │
Server C ─┤                   ├─ key2 → masuk ke Server C
         ╰───────────────────╯
\`\`\`

Saat server baru ditambahkan, hanya key di segmen kecil sebelum server baru (rata-rata \`1/N\` data) yang berpindah. Tambahkan **virtual nodes (vnodes)** (mis. 100–200 titik per server fisik) agar distribusi beban tetap rata meski spesifikasi server berbeda.

## Biaya Tambahan yang Wajib Diterima Saat Sharding
- **Cross-shard JOIN** menjadi sangat lambat → lakukan join di lapisan aplikasi atau denormalisasi data.
- **Transaksi lintas shard** kompleks → hindari bila memungkinkan, atau gunakan *Saga / Outbox pattern*.
- **Auto-increment ID** tidak lagi unik secara global → gunakan **UUIDv7** atau **Snowflake ID** (64-bit terurut waktu).`,

  "system-design-caching-01": `## Kenapa Caching Membuat Sistem Terasa Instan?
Membaca data populer dari PostgreSQL bisa memakan **5–30 ms**, sedangkan membaca dari **Redis (in-memory)** hanya **0,5–2 ms** — sekaligus memangkas beban CPU database hingga 80–95% pada sistem yang dominan baca (*read-heavy*).

## 3 Pola Caching Utama
\`\`\`text
Cache-Aside (Lazy Loading) — paling umum dipakai:
  1. Cek Redis → HIT? langsung kembalikan!
  2. MISS? baca PostgreSQL → simpan ke Redis dengan TTL → kembalikan.
\`\`\`

| Pola | Cara Kerja | Kelebihan | Kekurangan |
| :--- | :--- | :--- | :--- |
| **Cache-Aside** | Aplikasi cek cache dulu; bila miss baca DB & isi cache | Hanya menyimpan data yang benar-benar diminta | Request pertama lambat; risiko data sementara basi |
| **Write-Through** | Setiap tulis ke DB sekaligus update cache | Cache selalu hangat & lebih konsisten | Latensi tulis naik sedikit; data jarang dibaca tetap masuk cache |
| **Write-Back** | Tulis ke cache dulu, DB diupdate secara batch di belakang | Throughput tulis ekstrem | **Risiko kehilangan data** jika cache crash sebelum flush |

## Kebijakan Eviction (Saat RAM Penuh)
- **LRU (*Least Recently Used*):** membuang key yang paling lama tidak diakses. Cocok untuk feed, halaman produk, dan artikel berita.
- **LFU (*Least Frequently Used*):** membuang key yang total aksesnya paling jarang. Cocok bila ada data "klasik" yang selalu dicari walau sempat sepi sesaat.
- **TTL (*Time To Live*):** batas umur key. Selalu tambahkan **jitter acak** (mis. \`300s + random(0..60s)\`) agar jutaan key tidak kedaluwarsa di detik yang sama!

## 3 Bencana Cache yang Sering Muncul di Interview
1. **Cache Stampede (*Thundering Herd*):** 1 key super populer kedaluwarsa, lalu 5.000 request serentak menghantam DB. **Mitigasi:** *single-flight / distributed lock* (hanya 1 request yang boleh query DB, sisanya menunggu hasil) atau *early refresh* sebelum TTL habis.
2. **Cache Penetration:** penyerang meminta ID yang tidak pernah ada (mis. \`/user/-999\`), selalu *miss* dan tembus ke DB. **Mitigasi:** simpan hasil kosong singkat (*negative caching* TTL 30 detik) atau **Bloom Filter**.
3. **Cache Avalanche:** seluruh cluster Redis mati atau key expire massal. **Mitigasi:** jitter TTL, Redis Sentinel/Cluster, dan *rate limit* pelindung ke DB.`,

  "system-design-cap-konsistensi-01": `## Teorema CAP dalam Bahasa Sederhana
Pada sistem terdistribusi (banyak server di banyak rack atau region), **putus koneksi antar server (*Network Partition / P*) pasti akan terjadi suatu saat**. Saat partisi terjadi, kamu wajib memilih salah satu:

- **CP (*Consistency + Partition Tolerance*):** tolak sebagian request agar pengguna tidak pernah melihat saldo atau stok yang berbeda antar server. **Contoh:** transfer bank, pemesanan kursi tiket, PostgreSQL dengan *quorum/leader*.
- **AP (*Availability + Partition Tolerance*):** tetap layani setiap request menggunakan data lokal yang ada, walau ada kemungkinan data sedikit basi (*eventual consistency*). **Contoh:** jumlah *like*, tampilan komentar media sosial, DNS, shopping cart sementara.

\`\`\`text
        Jaringan terputus antara Node A & Node B (P)
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
   Pilih CP                Pilih AP
 "Tolak tulis/baca       "Tetap layani,
  agar tidak salah"       sinkron belakangan"
\`\`\`

> Tidak ada sistem terdistribusi nyata yang murni **CA** (mengabaikan partisi), karena kabel putus dan *timeout* router berada di luar kendali software.

## Melengkapi CAP dengan PACELC
Teorema CAP hanya menjelaskan saat **terjadi gangguan (P)**. **PACELC** menjawab apa yang terjadi saat sistem **normal (E = *Else*)**:
- Jika **P**artisi → pilih **A**vailability atau **C**onsistency.
- **E**lse (normal) → pilih **L**atency rendah atau **C**onsistency ketat.

Contoh nyata:
- **DynamoDB (default):** PA/EL (mengutamakan availability saat gangguan, dan latensi rendah saat normal).
- **Spanner / CockroachDB:** PC/EC (selalu mengutamakan konsistensi kuat, walau latensi tulis lintas-region lebih tinggi).

## Spektrum Model Konsistensi
1. **Strong Consistency:** begitu data ditulis, semua pembacaan berikutnya pasti melihat nilai terbaru.
2. **Causal Consistency:** aksi yang saling berkaitan secara sebab-akibat tetap berurutan (komentar balasan tidak pernah muncul sebelum komentar induknya).
3. **Read-Your-Own-Writes:** user selalu melihat perubahan dirinya sendiri, meski user lain mungkin melihatnya beberapa milidetik lebih lambat.
4. **Eventual Consistency:** jika tidak ada perubahan baru, semua node akhirnya akan sepakat pada nilai yang sama.

**Tips Arsitek:** dalam satu aplikasi, modul berbeda boleh memakai tingkat konsistensi berbeda — **pembayaran** wajib CP/strong, sedangkan **counter view** cukup AP/eventual!`,

  "system-design-idempotency-konsensus-01": `## Kenapa Idempotensi Wajib untuk Pembayaran?
Bayangkan user menekan tombol **Bayar Rp250.000**. Server berhasil memotong saldo, tetapi koneksi 4G user putus tepat sebelum respons HTTP \`200 OK\` kembali ke HP. Aplikasi user lalu otomatis melakukan **retry**.

Tanpa perlindungan, saldo user terpotong **dua kali (Rp500.000)**!

Operasi disebut **idempoten** jika dijalankan 1 kali atau 10 kali hasilnya tetap sama persis:
- **GET, PUT, DELETE** secara alami idempoten.
- **POST** (buat pesanan, potong saldo) **tidak idempoten** — sehingga wajib diberi **\`Idempotency-Key\`** unik (UUID) yang dibuat oleh client sejak tombol pertama ditekan!

\`\`\`http
POST /api/v1/payments HTTP/1.1
Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d
Content-Type: application/json

{ "orderId": "ORD-102", "amount": 250000 }
\`\`\`

\`\`\`sql
-- Di server: cek & simpan hasil dalam SATU transaksi DB unik
INSERT INTO idempotency_keys (key, status, response_body)
VALUES ($1, 'processing', NULL)
ON CONFLICT (key) DO NOTHING;
-- Jika sudah ada dengan status 'completed', langsung kembalikan response_body lama!
\`\`\`

## Jaminan Pengiriman Pesan (Delivery Semantics)
| Semantik | Risiko | Kapan Dipakai |
| :--- | :--- | :--- |
| **At-most-once** | Pesan bisa hilang, tidak pernah dobel | Log debug, metrik non-kritis |
| **At-least-once** | Pesan pasti sampai, **bisa dobel** | Standar industri (SQS, Kafka) — **konsumen wajib idempoten!** |
| **Exactly-once** | Kompleks & mahal lintas sistem | Biasanya disimulasikan dengan *at-least-once + idempotent consumer* |

## Konsensus Terdistribusi (Raft / Paxos)
Bagaimana 5 server menyepakati siapa *leader* yang sah dan urutan transaksi yang benar saat 1–2 server mendadak mati? Algoritma **Raft** memakai aturan **quorum** (\`⌊N/2⌋ + 1\`):
- Dengan **3 node**, quorum = 2 (tahan 1 node mati).
- Dengan **5 node**, quorum = 3 (tahan 2 node mati).
- Untuk menghindari *split-brain*, minoritas yang terisolasi **tidak boleh** menerima write baru.

Teknologi populer berbasis Raft: **etcd** (otak Kubernetes), **CockroachDB**, **TiKV**, dan **KRaft** pada Kafka modern.`,

  "system-design-api-komunikasi-01": `## Pilih Bahasa Percakapan Antar Layanan
Tidak semua komunikasi cocok memakai JSON lewat REST. Pemilihan protokol memengaruhi kecepatan, ukuran payload, pengalaman developer, dan dukungan browser.

## Perbandingan Lengkap Protokol API
| Protokol | Format Data | Kelebihan Utama | Keterbatasan | Paling Cocok Untuk |
| :--- | :--- | :--- | :--- | :--- |
| **REST (HTTP/1.1–2)** | JSON / teks | Sederhana, mudah di-cache CDN, ramah publik & curl | *Over-fetching* / *under-fetching* field | API publik, CRUD web & mobile umum |
| **gRPC (HTTP/2)** | Protobuf (biner) | Payload kecil, sangat cepat, kontrak ketat, *streaming* | Dukungan browser terbatas (butuh gRPC-Web) | Komunikasi internal antar microservices |
| **GraphQL** | JSON (query fleksibel) | Client memilih field persis sesuai layar | Caching HTTP sulit, risiko query N+1 / terlalu dalam | Aplikasi mobile/web dengan tampilan kompleks |
| **SSE (*Server-Sent Events*)** | Teks stream HTTP | Sangat ringan, reconnect otomatis lewat browser | Hanya **1 arah** (server → client) | Notifikasi live, progress job, streaming respons AI |
| **WebSocket** | Frame TCP full-duplex | Komunikasi **2 arah** latensi super rendah | Perlu manajemen koneksi stateful di server | Chat real-time, kolaborasi dokumen, game |

## Kapan Memilih Long Polling vs SSE vs WebSocket?
1. **Short Polling** (client bertanya tiap 5 detik): paling gampang dibuat, tetapi boros request jika data jarang berubah.
2. **Long Polling:** server menahan request sampai ada data baru, baru membalas. Cocok sebagai fallback firewall ketat.
3. **SSE:** pilihan terbaik bila hanya server yang mendorong update ke client (mis. progres render video atau *ticker* harga).
4. **WebSocket:** pakai hanya bila kedua pihak perlu mengirim pesan secara cepat dan terus-menerus (mis. chat atau papan tulis kolaboratif).

## Praktik Baik Desain Kontrak API
- **Pagination:** lebih aman gunakan **cursor-based pagination** (\`?after=id_terakhir\`) untuk feed besar dibanding \`OFFSET 100000\` yang makin lambat di database.
- **Versioning:** sertakan versi di path (\`/api/v1/...\`) dan jangan menghapus field lama secara mendadak agar aplikasi mobile versi lama tidak crash.
- **Rate Limit Header:** kembalikan \`429 Too Many Requests\` bersama \`Retry-After\` saat client melewati kuota.`,

  "system-design-queue-streaming-01": `## Kenapa Jangan Menahan Request HTTP?
Saat user mengunggah video berdurasi 5 menit atau menyelesaikan checkout, ada banyak pekerjaan lanjutan: *encode* video, buat thumbnail, kirim email/WhatsApp, dan catat analitik. Jika semua dikerjakan secara sinkron dalam 1 request HTTP, user akan menunggu lama atau terkena *timeout*!

Solusinya: pisahkan pekerjaan berat menggunakan **Message Queue** (asinkron):

\`\`\`text
[API Server] ──(enqueue job)──► [Queue / Kafka] ──► [Worker 1] (encode video)
     │                                             └► [Worker 2] (kirim email)
     ▼
Balas HTTP 202 Accepted (instan < 50ms)
\`\`\`

## Queue (Work Queue) vs Pub/Sub vs Event Streaming
| Pola | Jumlah Pembaca per Pesan | Contoh Tool | Kegunaan Khas |
| :--- | :--- | :--- | :--- |
| **Work Queue** | **1 worker** mengambil 1 pesan lalu menghapusnya | RabbitMQ, AWS SQS | Kirim email, proses thumbnail, ekspor PDF |
| **Pub/Sub** | **Banyak subscriber** menerima salinan event yang sama | Redis Pub/Sub, AWS SNS, GCP Pub/Sub | Saat \`order.paid\`, kabari email + stok + notifikasi |
| **Event Streaming (Log)** | Event disimpan tahan lama & bisa di-**replay** | Apache Kafka, Redpanda, NATS JetStream | Analitik real-time, audit log, sinkronisasi data |

## Kunci Penting: Ordering, Partition, dan Dead Letter Queue (DLQ)
- **Urutan pesan (Ordering) di Kafka:** hanya dijamin **di dalam 1 partisi**. Jika urutan aksi milik seorang user harus terjaga (mis. *create → update → delete*), pakai \`user_id\` atau \`order_id\` sebagai **message key**.
- **Backpressure:** saat lonjakan trafik, queue bertindak sebagai **peredam kejut** sehingga worker memproses sesuai kapasitas alih-alih membuat database ambruk.
- **Dead Letter Queue (DLQ):** bila 1 pesan gagal terus setelah mis. 3× percobaan (*poison pill*), pindahkan ke DLQ dan kirim alert agar tidak menyumbat antrean utama!

## Jebakan Umum: Dual-Write Problem
Jangan lakukan \`INSERT INTO orders\` lalu langsung memanggil \`kafka.publish()\` di luar transaksi — jika aplikasi crash tepat di antaranya, order tersimpan di DB tetapi event tidak pernah terkirim! **Solusi:** gunakan **Transactional Outbox Pattern** (simpan event ke tabel \`outbox\` dalam transaksi DB yang sama, lalu relay ke Kafka).`,

  "system-design-keandalan-01": `## Prinsip Utama: Semua Dependensi Suatu Saat Akan Gagal
Pada skala produksi, disk rusak, jaringan *timeout*, dan API pihak ketiga (payment gateway / SMTP) pasti pernah melambat. Sistem yang tangguh bukan sistem yang tidak pernah error, melainkan yang mampu **menghadapi kegagalan secara anggun (*graceful degradation*)** tanpa ikut menjatuhkan seluruh aplikasi.

## 4 Lapisan Pertahanan Layanan
1. **Timeout (Batas Waktu Wajib):** jangan pernah memanggil layanan eksternal tanpa timeout. Tanpa timeout, 1 API lambat akan menahan seluruh thread/connection pool hingga seluruh server macet (*cascading failure*).
2. **Retry + Exponential Backoff + Jitter:** jangan me-retry terus-menerus tanpa jeda! Gunakan jeda bertahap plus angka acak agar layanan yang baru pulih tidak langsung dihantam ulang bersamaan (*retry storm*):
   - Percobaan 1: tunggu \`~1s + random(0..0.3s)\`
   - Percobaan 2: tunggu \`~2s + random(0..0.6s)\`
   - Percobaan 3: tunggu \`~4s + random(0..1.2s)\`
3. **Circuit Breaker:** bekerja seperti sekring listrik di rumah:

\`\`\`text
[CLOSED] ──(error rate > 50%)──► [OPEN] (langsung gagal cepat / fallback)
   ▲                                │
   └──(tes sukses)── [HALF-OPEN] ◄──┘ (setelah masa tunggu, mis. 30 detik)
\`\`\`

4. **Bulkhead (Sekat Kapal):** pisahkan connection pool untuk fitur kritis (pembayaran) dan fitur sekunder (rekomendasi), sehingga bila layanan rekomendasi lambat, pembayaran tetap berjalan lancar!

## Disaster Recovery: RPO vs RTO
Dua metrik wajib saat merancang backup & failover multi-region:
- **RPO (*Recovery Point Objective*):** **maksimal berapa banyak data** yang boleh hilang (mis. RPO 5 menit berarti backup/WAL dikirim minimal tiap 5 menit).
- **RTO (*Recovery Time Objective*):** **maksimal berapa lama layanan boleh mati** sebelum kembali normal (mis. RTO 15 menit berarti prosedur *failover* otomatis ke region cadangan harus selesai <15 menit).

## Tips Praktis
- Jangan hanya *buat* backup — **uji restore backup secara berkala**. Backup yang belum pernah diuji restore belum terbukti aman.
- Untuk operasi *write* yang di-retry, pastikan endpoint mendukung **Idempotency Key** agar tidak memproses data ganda.`,

  "system-design-observability-01": `## Monitoring vs Observability
*Monitoring* menjawab pertanyaan yang sudah kita duga ("apakah CPU > 80%?"). **Observability** memungkinkan kita memahami *mengapa* masalah aneh terjadi di produksi tanpa perlu menambah \`println\` lalu deploy ulang.

## 3 Pilar Observability (Bekerja Bersama)
| Pilar | Bentuk Data | Pertanyaan yang Dijawab | Contoh Tool |
| :--- | :--- | :--- | :--- |
| **Logs** | Catatan kejadian JSON terstruktur + \`trace_id\` | *Apa detail error spesifik pada request ini?* | Loki, ELK, CloudWatch |
| **Metrics** | Angka deret waktu ringan (counter, gauge, histogram) | *Seberapa sering & kapan lonjakan mulai terjadi?* | Prometheus, Grafana |
| **Traces** | Pohon rentang waktu (*spans*) lintas layanan | *Service/query mana yang memakan 90% waktu?* | OpenTelemetry, Jaeger, Tempo |

## Kenapa Rata-Rata Latensi (Average) Menipu?
Jika 99 request selesai dalam \`10 ms\` dan 1 request memakan \`10.000 ms\`, rata-ratanya terlihat "lumayan" (~110 ms), padahal 1% pengguna paling penting sedang mengalami macet 10 detik! Selalu pantau persentil:
- **p50 (median):** pengalaman pengguna biasa.
- **p95:** 5% pengalaman paling lambat.
- **p99:** *tail latency* — paling terasa pada sistem yang memanggil banyak microservice sekaligus.

## Golden Signals & Error Budget
Google SRE menyarankan memantau **4 Golden Signals**: **Latency**, **Traffic (RPS)**, **Errors**, dan **Saturation** (seberapa penuh CPU/RAM/DB pool).

Hubungkan dengan **Error Budget**:
- Jika **SLO ketersediaan = 99,9%**, maka **error budget = 0,1%** (±**43 menit downtime** atau 0,1% request gagal per 30 hari).
- **Budget masih tebal?** Tim boleh merilis fitur baru dengan cepat.
- **Budget hampir habis?** Bekukan fitur non-kritis dan fokus memperbaiki keandalan, alert, serta akar penyebab insiden.

## Contoh Structured Log yang Sehat
\`\`\`json
{
  "ts": "2026-12-20T09:14:22Z",
  "level": "error",
  "trace_id": "4bf92f3577b34da6",
  "route": "POST /api/orders",
  "user_id": 841,
  "duration_ms": 1420,
  "err": "db_connection_timeout"
}
\`\`\`
> Jangan pernah mencatat password, token JWT, atau data kartu kredit ke dalam log!`,

  "system-design-keamanan-01": `## Prinsip Defense in Depth
Jangan mengandalkan satu dinding saja (mis. hanya menyembunyikan tombol di frontend). Keamanan arsitektur menerapkan **banyak lapisan** sehingga jika 1 lapisan ditembus, lapisan berikutnya tetap melindungi data pengguna.

## AuthN vs AuthZ (Kesalahan Paling Sering!)
- **Authentication (AuthN):** memverifikasi *"siapa kamu?"* (login email/password, OAuth, JWT).
- **Authorization (AuthZ):** memverifikasi *"apakah kamu boleh mengakses resource ini?"*.
  - Celah fatal **IDOR (*Broken Object Level Authorization*):** endpoint \`GET /api/orders/105\` hanya mengecek user sudah login, tetapi lupa memastikan \`order.user_id === session.user_id\`!

## Checklist Keamanan Backend Wajib
- **Hashing password:** gunakan **Argon2id** atau **bcrypt** (dengan *salt* otomatis). Jangan pernah menyimpan *plain text*, MD5, atau SHA-256 polos.
- **Rahasia (*Secrets*):** simpan \`DATABASE_URL\`, \`JWT_SECRET\`, dan API key di environment server. Jangan pernah menaruhnya di Git atau variabel publik seperti \`NEXT_PUBLIC_*\`.
- **Cookie & CORS:** simpan JWT di cookie **\`HttpOnly; Secure; SameSite=Lax\`** agar tidak mudah dicuri skrip XSS.
- **Query SQL:** selalu gunakan *parameterized query* (\`$1, $2\`) atau ORM — jangan merangkai input user langsung dengan string template (\`SELECT ... WHERE id = \${input}\`).
- **Rate limiting & validasi:** validasi schema (mis. \`zod\`) di server dan batasi percobaan login untuk menahan *brute-force* & *credential stuffing*.

## Ringkasan OWASP Top 10 & Ancaman STRIDE
| Huruf STRIDE | Jenis Ancaman | Contoh Mitigasi |
| :--- | :--- | :--- |
| **S**poofing | Menyamar sebagai user lain | MFA, signature JWT terverifikasi |
| **T**ampering | Mengubah data di perjalanan/disk | TLS/HTTPS, checksum, audit log |
| **R**epudiation | Menyangkal telah melakukan aksi | Log transaksi bertanda waktu (*immutable*) |
| **I**nformation Disclosure | Kebocoran data sensitif | Enkripsi, filter kolom API, sanitasi error |
| **D**enial of Service | Membanjiri server hingga tumbang | CDN/WAF, rate limiter, payload size limit |
| **E**levation of Privilege | User biasa mengakses fitur admin | RBAC ketat di server, *least privilege* DB |

> Pastikan pesan error ke publik tidak pernah membocorkan stack trace, versi library, atau query SQL internal.

> **Lanjut Praktik Mendalam di Track K (Cyber Security):** Untuk latihan langsung **OWASP Top 10:2025 (A01–A10)** buka [K10 Keamanan Web](/learn/cyber-security/k2-cyber-teknis/cyber-k10-keamanan-web-01), dan untuk pemasangan **STRIDE + SAST/DAST/SBOM di CI/CD** buka [K12 DevSecOps](/learn/cyber-security/k3-cyber-pertahanan/cyber-k12-devsecops-01).`,

  "system-design-kasus-lengkap-01": `## Cara Menaklukkan 8 Skenario System Design Secara Terstruktur
Di wawancara *system design* maupun proyek nyata, orang sering langsung menggambar kotak acak tanpa memahami kebutuhan. Gunakan **kerangka 5 langkah (40–45 menit)** yang sama di setiap skenario:

1. **Klarifikasi Functional & Non-Functional (5 mnt):** fitur inti apa yang masuk *scope* (MVP)? Berapa target DAU, rasio baca:tulis, target latensi p95, dan konsistensi (CP vs AP)?
2. **Estimasi Kasar (5 mnt):** hitung rata-rata RPS, *peak RPS*, ukuran storage 5 tahun, dan bandwidth keluar. Ini langsung menentukan apakah 1 PostgreSQL cukup atau butuh sharding/CDN.
3. **Desain High-Level (10 mnt):** gambarkan jalur paling sederhana dulu (\`Client → CDN/LB → API → Cache → DB\`) serta kontrak API utama.
4. **Deep Dive Bottleneck (15 mnt):** pecahkan 2–3 tantangan paling sulit dari skenario tersebut (mis. *hot key*, *double booking*, *fan-out celebrity*, *idempotency*).
5. **Reliabilitas, Trade-off & Mini-ADR (5 mnt):** tunjukkan *single point of failure*, strategi failover, metrik SLO, serta kekurangan dari desain yang kamu pilih.

## Peta 8 Skenario Interaktif di ArchForge
| Skenario | Fokus Arsitektur Utama |
| :--- | :--- |
| **1. URL Shortener** | Encoding Base62, cache baca berat, redirect \`301 vs 302\` |
| **2. Rate Limiter** | Token Bucket / Sliding Window dengan Redis atomik |
| **3. Chat 1-1** | Koneksi WebSocket stateful, status online, persistensi pesan |
| **4. News Feed** | *Fan-out on write* vs *fan-out on read* (*celebrity problem*) |
| **5. File Sync** | Chunking, deduplikasi hash, object storage, resolusi konflik |
| **6. Ticketing** | Lock kursi anti-*double booking*, TTL reservasi sementara |
| **7. Payments** | Ledger *double-entry*, \`Idempotency-Key\`, konsistensi kuat (CP) |
| **8. Video Pipeline** | Upload *presigned URL*, antrean transcoding, adaptive streaming CDN |

## Contoh Mini-ADR yang Kuat
> *Keputusan:* Memakai **Redis Cache-Aside** + **Read Replica** di depan PostgreSQL untuk beban baca 85%. *Konsekuensi:* latensi p95 turun dari 45 ms ke ~8 ms, tetapi ada risiko data basi hingga TTL 60 detik (dimitigasi dengan *cache invalidation* saat update).

> Buka **Simulator Sistem** (\`/system-design\`) — sekarang bisa langsung dicoba **tanpa login** untuk latihan!`,
};
