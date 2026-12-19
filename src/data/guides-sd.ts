export const SD_GUIDES: Record<string, string> = {
  "system-design-estimasi-01": `## Analogi Cepat: Merencanakan Warung Ramai
Sebelum membangun sistem besar, kita perlu hitungan kasar cepat (*back-of-the-envelope estimation*): kira-kira berapa pengunjung per hari, dan berapa puncak antreannya?

## Angka Patokan yang Wajib Hafal
- **1 hari ≈ 100.000 detik** (aslinya 86.400, dibulatkan supaya gampang!).
- **RPS rata-rata** = \`request per hari ÷ 100.000\`.
- **Trafik puncak (peak RPS)** ≈ \`2× – 5×\` rata-rata (bisa \`10×\` saat viral).
- **1 karakter ASCII = 1 byte** → 1 juta byte ≈ 1 MB, 1 miliar ≈ 1 GB, 1 triliun ≈ 1 TB.

## SLA vs SLO vs SLI
- **SLI (Indicator):** ukuran nyata saat ini (mis. sukses \`99,95%\`).
- **SLO (Objective):** target internal tim (mis. \`≥ 99,9%\`).
- **SLA (Agreement):** janji kontrak ke pelanggan.

> Setelah ini, coba langsung skenario **URL Shortener** di menu **Simulator Sistem**!`,

  "system-design-lb-cdn-gateway-01": `## Perjalanan Request dari HP User ke Server
\`\`\`text
User → DNS → CDN (aset statis) → Load Balancer → API Gateway → API Servers
\`\`\`
- **DNS:** mengubah domain menjadi alamat IP.
- **CDN:** menyimpan gambar, CSS, JS, dan video dekat lokasi pengguna (latensi turun drastis!).
- **Load Balancer:** membagi trafik ke banyak API server (*Round Robin*, *Least Connections*) dan melewati server yang mati (*health check*).
- **API Gateway:** pintu depan tunggal untuk autentikasi, *rate limiting*, dan routing ke layanan terkait.`,

  "system-design-sql-index-replikasi-01": `## SQL vs NoSQL (Aturan Praktis Pemula)
- **SQL (PostgreSQL):** transaksi kuat (**ACID**), relasi kompleks, cocok untuk keuangan, e-commerce, user & order.
- **NoSQL (Redis/DynamoDB/MongoDB):** skema fleksibel atau skala tulis/key-value super besar.

## Index & Read Replica
- **Index (B-Tree):** seperti *daftar isi buku* — query \`WHERE\` turun dari scan 10 juta baris ke beberapa langkah, tapi menambah sedikit biaya saat \`INSERT/UPDATE\`.
- **Primary–Replica:** semua **tulis** ke Primary, mayoritas **baca** disebar ke beberapa Replica. Hati-hati terhadap *replication lag* (data di Replica telat beberapa milidetik!).`,

  "system-design-sharding-consistent-hash-01": `## Kapan Butuh Sharding?
Saat **1 mesin database** sudah tidak sanggup menampung ukuran data atau beban *write*, kita membagi baris data ke beberapa mesin (*shard*).

## Cara Memilih Shard Key yang Sehat
- **Buruk:** \`created_at\` → semua data baru hari ini menumpuk di 1 shard (*hotspot*!).
- **Baik:** \`user_id\` atau hash dengan distribusi merata.

## Kenapa Consistent Hashing?
Dengan modulo sederhana \`hash(k) % N\`, saat server bertambah dari 4→5 hampir **semua key berpindah**. **Consistent Hashing** (cincin + *virtual nodes*) membuat hanya sekitar \`1/N\` data yang perlu dipindahkan saat node berubah!`,

  "system-design-caching-01": `## 3 Pola Caching Utama
1. **Cache-Aside (paling umum):** baca cache dulu → kalau *miss*, baca DB lalu simpan ke cache.
2. **Write-Through:** setiap tulis masuk ke cache **dan** DB sekaligus (lebih konsisten, tulis sedikit lebih lambat).
3. **Write-Back:** tulis ke cache dulu, DB diupdate belakangan (super cepat, risiko data hilang jika cache crash).

## Eviction & Cache Stampede
- **LRU** (buang yang paling lama tidak dipakai) vs **LFU** (buang yang paling jarang dipakai).
- **Cache Stampede:** ribuan request serentak menghantam DB saat key populer baru kedaluwarsa. Mitigasi: *mutex/single-flight lock* atau perbarui cache sebelum TTL benar-benar habis.`,

  "system-design-cap-konsistensi-01": `## Teorema CAP dalam 1 Kalimat
Saat terjadi **partisi jaringan (P)** (dua server tidak bisa saling menghubungi), sistem harus memilih:
- **CP (Consistency):** tolak request sementara agar semua orang selalu melihat data terbaru yang sama (contoh: pembayaran/bank).
- **AP (Availability):** tetap layani request walau ada risiko data sedikit basi (*eventual consistency*, contoh: jumlah *like* media sosial).

## PACELC
Melengkapi CAP: *kalau ada partisi (P) pilih A atau C; kalau normal (E = else), pilih **Latensi (L)** rendah atau **Konsistensi (C)** ketat!*`,

  "system-design-idempotency-konsensus-01": `## Kenapa Idempotensi Wajib untuk Pembayaran?
Bayangkan user menekan tombol **Bayar**, server berhasil memotong saldo, tapi jaringan HP putus sebelum respons sampai. Aplikasi lalu melakukan *retry*.
Tanpa **Idempotency Key** (ID unik per transaksi), saldo user bisa terpotong **2 kali**!

## Pengiriman Pesan & Konsensus
- **At-least-once:** pesan pasti sampai (bisa dobel → konsumen **wajib idempoten**!).
- **Konsensus (Raft/Paxos):** cara beberapa node menyepakati satu *leader* dan urutan log yang sama meski sebagian node mati.`,

  "system-design-api-komunikasi-01": `## Pilih Protokol Komunikasi yang Tepat
| Protokol | Kelebihan | Cocok Untuk |
|---|---|---|
| **REST (JSON)** | Sederhana, ramah browser & publik | API publik & CRUD umum |
| **gRPC (Protobuf)** | Biner kecil, super cepat, kontrak ketat | Komunikasi internal antar microservices |
| **GraphQL** | Client bebas pilih field yang dibutuhkan | App mobile dengan banyak kebutuhan tampilan |
| **SSE / WebSocket** | Data real-time dari server ke client | Notifikasi live (SSE) & chat 2 arah (WebSocket) |`,

  "system-design-queue-streaming-01": `## Kenapa Butuh Message Queue / Event Streaming?
Saat user mengunggah video atau checkout pesanan, **jangan tahan respons HTTP** sampai semua pekerjaan berat selesai (encode video, kirim email, update analitik)!
Masukkan event ke **Queue** (RabbitMQ / SQS / Kafka) → server membalas \`202 Accepted\` instan → **Worker** memproses di latar belakang sesuai kemampuan!

- **Pub/Sub:** 1 event bisa dibaca banyak konsumen berbeda sekaligus (email service, analytics, notifikasi).
- **Kafka Partition:** jaminan urutan pesan berlaku **di dalam 1 partisi** (gunakan \`user_id\` sebagai *message key* bila urutan per user penting).`,

  "system-design-keandalan-01": `## Pola Bertahan Hidup Saat Layanan Lain Gangguan
1. **Timeout:** jangan biarkan request menggantung selamanya.
2. **Retry + Exponential Backoff + Jitter:** tunggu \`1s → 2s → 4s\` + angka acak supaya server yang baru pulih tidak langsung dihantam lagi!
3. **Circuit Breaker:** jika error rate terlalu tinggi, putus sementara (*Open*) lalu uji pelan-pelan (*Half-Open*).
4. **RPO vs RTO (Disaster Recovery):**
   - **RPO:** maksimal berapa lama data boleh hilang.
   - **RTO:** maksimal berapa lama layanan boleh mati sebelum pulih.`,

  "system-design-observability-01": `## 3 Pilar Observability
- **Logs:** catatan kejadian terstruktur (JSON + \`request_id\`).
- **Metrics:** angka tren agregat (RPS, latensi **p50/p95/p99**, error rate).
- **Traces:** jejak 1 request saat melewati banyak service agar langsung tahu bagian mana yang lambat.

## Error Budget
Jika **SLO = 99,9%**, maka tim punya **error budget 0,1%** (±43 menit downtime per bulan). Kalau budget masih aman, boleh rilis fitur cepat; kalau hampir habis, fokus ke stabilitas!`,

  "system-design-keamanan-01": `## Fondasi Keamanan Wajib untuk Setiap Sistem
- **AuthN vs AuthZ:** *Authentication* = *"siapa kamu?"* (login); *Authorization* = *"boleh akses apa?"* (selalu filter \`user_id\` di server!).
- **Password:** selalu hash dengan **Argon2 / bcrypt** (jangan pernah plain text atau MD5/SHA256 biasa).
- **Rahasia (Secrets):** simpan \`DATABASE_URL\` & \`JWT_SECRET\` di environment server — **jangan pernah** di kode Git atau prefix \`NEXT_PUBLIC_\`.
- **OWASP Top 10:** waspadai SQL Injection (selalu pakai *parameterized query*), XSS, Broken Access Control, dan CSRF.
- **STRIDE:** checklist ancaman (*Spoofing, Tampering, Repudiation, Information disclosure, DoS, Elevation of privilege*).`,

  "system-design-kasus-lengkap-01": `## Cara Menaklukkan 8 Skenario System Design di Simulator
Gunakan kerangka **5 langkah** yang sama untuk setiap skenario:
1. **Functional & Non-Functional (5 mnt):** apa fiturnya, berapa target RPS & latensi?
2. **Estimasi Kasar (5 mnt):** rata-rata RPS, peak RPS, estimasi storage 5 tahun.
3. **Diagram Inti (10 mnt):** \`Client → LB → API → Cache → DB\`.
4. **Deep Dive Bottleneck (15 mnt):** sharding, *cache stampede*, antrean asinkron, *idempotency*.
5. **Trade-off & Mini-ADR (5 mnt):** jelaskan *mengapa* memilih solusi ini beserta kekurangannya.

> Buka **Simulator Sistem** (\`/system-design\`) dan coba selesaikan 8 skenario mulai dari **URL Shortener** hingga **Video Pipeline**!`,
};
