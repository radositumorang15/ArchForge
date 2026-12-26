/**
 * Track F (System Design) — Expert Deep Pilot
 * Ditulis penuh dari nol (7.000+ karakter): model mental, protokol RPC,
 * bug Figure 8, network partition walkthrough, linearizable reads, trade-off & lab.
 */
export const SD_EXPERT_GUIDES: Record<string, string> = {
  "system-design-exp-18-konsensus-raft-secara-mendalam": `## Model Mental: Masalah Apa yang Sebenarnya Diselesaikan Raft?
Bayangkan kamu mengelola sistem konfigurasi krusial (**etcd** di Kubernetes, **CockroachDB**, **TiKV**, atau **Consul**) di 5 server terpisah. Kapan saja, 1–2 server bisa mati mendadak, mengalami *GC pause* 10 detik, atau terputus oleh *network partition*. Namun seluruh sistem tetap harus sepakat atas **satu urutan perubahan state yang identik** — tanpa pernah menghasilkan dua kebenaran berbeda (*split-brain*).

Pola ini disebut **Replicated State Machine (RSM)**: jika setiap node memulai dari state awal yang sama dan mengeksekusi **urutan log perintah yang persis sama**, maka seluruh node dijamin berakhir pada state yang sama. **Raft** adalah algoritma konsensus untuk menjaga agar **replicated log** tersebut tetap konsisten dan tersedia selama mayoritas node (*quorum* = \`⌊N/2⌋ + 1\`) masih hidup.

> **Kenapa ganjil (3, 5, 7 node)?** Klaster **3 node** tahan 1 kegagalan (quorum 2). Klaster **4 node** *juga* hanya tahan 1 kegagalan (quorum 3) — menambah node ke-4 justru memperbanyak titik gagal tanpa menaikkan toleransi fault! Klaster **5 node** tahan 2 kegagalan (quorum 3).

---

## Tiga Peran, Term Monotonik, dan Leader Election
Di setiap saat, sebuah node Raft berada di tepat satu dari tiga state: **Follower**, **Candidate**, atau **Leader**. Waktu logis di Raft dibagi menjadi **Term** (bilangan bulat monotonik naik: 1, 2, 3, ...), yang berperan sebagai *logical clock* untuk mendeteksi informasi basi (*stale leader*).

### Mekanisme Pemilihan Leader (\`RequestVote\` RPC)
1. Semua node mulai sebagai **Follower**. Selama menerima *heartbeat* (\`AppendEntries\` kosong) rutin dari Leader, timer pemilihan di-reset.
2. Jika Follower tidak menerima heartbeat hingga **Randomized Election Timeout** (biasanya acak di rentang **150–300 ms**), ia menaikkan \`currentTerm += 1\`, berubah menjadi **Candidate**, memilih dirinya sendiri, dan mengirim \`RequestVote(term, candidateId, lastLogIndex, lastLogTerm)\` ke seluruh peer.
3. **Mengapa timeout WAJIB diacak?** Tanpa pengacakan, dua Follower bisa timeout bersamaan, membagi suara 2–2 (*split vote*), lalu mengulanginya terus-menerus (*livelock*). Pengacakan memastikan hampir selalu ada satu node yang timeout lebih dulu dan langsung menyapu mayoritas suara.
4. **Aturan Pemberian Suara (Election Restriction):** Sebuah node hanya boleh memilih **maksimal 1 Candidate per Term** (dicatat ke disk sebelum membalas!), DAN **menolak** Candidate jika log Candidate kalah *up-to-date* dari log pemilih sendiri (dibandingkan lewat \`lastLogTerm\` lebih besar, atau jika sama, \`lastLogIndex\` lebih panjang). Aturan inilah yang menjamin **Leader terpilih pasti sudah memiliki seluruh entry yang pernah di-commit**!

---

## Log Replication & Dua Invariant Kunci
Semua permintaan tulis (*write*) klien diarahkan ke **Leader**. Alur replikasinya:
1. Leader menambahkan perintah ke log lokalnya dengan \`(index, term)\` dan menyimpannya ke *Write-Ahead Log (WAL)* di disk.
2. Leader mengirim \`AppendEntries(term, leaderId, prevLogIndex, prevLogTerm, entries[], leaderCommit)\` secara paralel ke semua Follower.
3. Begitu **mayoritas node** (termasuk Leader sendiri) berhasil menyimpan entry ke disk dan membalas \`success = true\`, Leader menandai entry tersebut **committed**, menerapkannya ke *state machine*, lalu mengembalikan respons sukses ke klien.
4. Pada \`AppendEntries\` berikutnya, \`leaderCommit\` ikut dikirim agar Follower ikut menerapkan entry committed ke state machine lokalnya.

### Log Matching Property (Mengapa Log Tidak Pernah Menyimpang Permanen)
Setiap RPC \`AppendEntries\` membawa \`prevLogIndex\` dan \`prevLogTerm\` (tanda pengenal entry tepat sebelum entry baru). Follower **menolak** \`AppendEntries\` jika di posisi \`prevLogIndex\` log lokalnya tidak memiliki term yang sama. Jika ditolak, Leader memundurkan \`nextIndex\` untuk Follower tersebut hingga menemukan titik temu terakhir, lalu menimpa entry yang konflik.

Dengan induksi, Raft menjamin **Log Matching Property**: jika dua log memiliki entry dengan \`index\` dan \`term\` yang sama, maka **seluruh entry dari index 1 sampai index tersebut dijamin identik 100%**.

---

## Skenario Gagal Nyata #1: Network Partition & Stale Leader (Anti Split-Brain)
Bayangkan klaster 5 node \`[A, B, C, D, E]\` dengan **Leader A** pada Term 1. Tiba-tiba kabel jaringan terputus menjadi dua partisi:
- **Partisi Minoritas:** \`[A, B]\` (2 node)
- **Partisi Mayoritas:** \`[C, D, E]\` (3 node)

Apa yang terjadi detik demi detik?
1. Di partisi mayoritas \`[C, D, E]\`, node tidak menerima heartbeat dari A → C timeout, menaikkan ke **Term 2**, mendapat 3 suara (quorum!), dan menjadi **Leader baru**. Klien yang terhubung ke C tetap bisa menulis data dengan normal.
2. Sementara itu, **Leader A (Term 1)** di partisi minoritas belum sadar ia terisolasi. Klien mengirim write ke A. A menulis ke log lokal dan mengirim \`AppendEntries\` ke B, tetapi hanya mendapat **2/5 konfirmasi (< quorum 3)**! Akibatnya, A **tidak pernah bisa meng-commit** write tersebut — klien menerima error/timeout, **tidak terjadi split-brain**.
3. Saat partisi jaringan pulih, A menerima \`AppendEntries\` dari C dengan **Term 2 > Term 1**. A langsung turun tahta (*step down*) menjadi Follower, membuang entry uncommitted dari Term 1, dan menyinkronkan lognya dengan C.

---

## Skenario Gagal Nyata #2: Bug Klasik "Figure 8" di Paper Raft
Ini adalah detail paling halus yang sering menjebak implementasi Raft buatan sendiri:

> **Aturan Keras Raft:** Seorang Leader **TIDAK BOLEH** meng-commit entry dari **Term sebelumnya** hanya dengan menghitung bahwa entry tersebut sudah direplikasi ke mayoritas node!

**Kenapa?** Misalkan Leader S1 (Term 2) mereplikasi entry \`X\` ke S2 lalu mati. S5 naik jadi Leader di Term 3 dan menulis entry \`Y\` di indeks yang sama. S1 hidup lagi di Term 4, mereplikasi \`X\` (yang bertanda Term 2) ke S3 (kini ada di 3/5 node: S1, S2, S3). Jika S1 langsung meng-commit \`X\` hanya karena ada di 3 node lalu S1 mati, **S5 masih bisa terpilih lagi di Term 5** (karena \`lastLogTerm = 3 > 2\` milik S2/S3/S4!) dan **menimpa entry \`X\` yang sudah dianggap committed**!

**Solusi Raft:** Leader hanya meng-commit secara langsung entry dari **Term-nya sendiri saat ini** (\`currentTerm\`). Begitu satu entry di \`currentTerm\` berhasil committed di mayoritas, seluruh entry sebelumnya otomatis ikut aman dan committed berkat *Log Matching Property*. (Itulah mengapa Leader baru biasanya langsung menyisipkan 1 **no-op entry** di awal term-nya!)

---

## Detail Produksi: Linearizable Reads & Log Compaction (Snapshot)
Dua tantangan besar saat membawa Raft dari paper akademis ke produksi nyata (seperti \`etcd\` / \`TiKV\`):

1. **Stale Read dari Leader Terisolasi:** Jika klien mengirim operasi **READ** ke Leader lama (A) yang baru saja terisolasi di partisi minoritas, dan A langsung membaca dari state machine lokal tanpa cek quorum, A akan mengembalikan **data basi** (*melanggar linearizability*)!
   - **Solusi 1 — ReadIndex (dipakai etcd):** Leader mencatat \`commitIndex\` saat ini, mengirim 1 ronde heartbeat ringan ke mayoritas untuk membuktikan dirinya masih Leader sah, lalu melayani read setelah state machine menerapkan hingga \`commitIndex\` tersebut (0 disk write!).
   - **Solusi 2 — Leader Lease:** Leader melayani read lokal selama *lease time* berbasis jam monotonik belum habis — lebih cepat (0 RTT), tetapi **rentan melanggar konsistensi jika terjadi *clock drift* atau GC pause panjang**.
2. **Log Compaction (Snapshot):** Log tidak bisa tumbuh tak terbatas sampai disk penuh. Secara berkala, setiap node menulis **Snapshot** dari state machine (mis. \`lastIncludedIndex = 500_000\`) lalu membuang log lama di bawahnya. Jika ada Follower yang tertinggal sangat jauh melampaui titik snapshot, Leader mengirim RPC ketiga: **\`InstallSnapshot\`**.

---

## Trade-off Arsitektur: Kapan Pakai Raft vs Alternatif Lain?

| Protokol | Model Konsistensi | Toleransi Kegagalan | Latensi Write | Contoh Nyata & Kapan Dipakai |
| :--- | :--- | :--- | :--- | :--- |
| **Raft / Multi-Paxos** | **Strong (Linearizable)** — CP di CAP | \`f\` crash dari \`2f + 1\` node | 1 RTT ke mayoritas + \`fsync\` WAL | Metadata klaster, distributed lock, transaksi keuangan (\`etcd\`, \`CockroachDB\`, \`TiKV\`) |
| **Primary-Backup Async** | Eventual (bisa hilang data saat failover) | Failover butuh koordinator eksternal | Lokal (sangat cepat) | Read-heavy cache, analitik non-kritis |
| **Gossip + CRDT / Dynamo** | Eventual / Causal — AP di CAP | Sangat tinggi, tahan partisi besar | Lokal (0 RTT lintas region) | Shopping cart, metrik, cluster membership (\`Cassandra\`, \`Riak\`) |
| **PBFT / HotStuff (BFT)** | Strong + tahan node jahat (*Byzantine*) | \`f\` jahat dari \`3f + 1\` node | 2–3 RTT (komunikasi O(n²)) | Blockchain & konsorsium tanpa saling percaya |

> **Peringatan arsitek:** Raft tidak pernah cocok untuk menyimpan seluruh *blob* video atau trafik 1 juta write/detik di satu grup Raft tunggal karena semua write melewati **1 Leader bottleneck**. Di sistem skala besar (seperti CockroachDB/TiKV), data dipecah menjadi ribuan **Multi-Raft** (*range/shard*), di mana setiap shard punya grup Raft 3–5 node sendiri.

---

## Lab Praktik & Tantangan Mastery
1. **Simulasi Partisi:** Buka visualisasi Raft (atau jalankan klaster lokal 3–5 node \`etcd\` / \`raft-rs\`), putus jaringan Leader saat ini, dan amati log perubahan \`term\`, pemilihan Leader baru, serta kembalinya Leader lama menjadi Follower saat jaringan disambung.
2. **Audit Read Linearizability:** Jelaskan secara tertulis mengapa menambah *Read Replica* Follower di Raft tanpa mekanisme \`ReadIndex\` berisiko mengembalikan data lebih lama daripada write yang baru saja menerima HTTP 200 OK.
3. **Hitungan Quorum & Latency:** Jika kamu menempatkan 5 node Raft lintas 3 benua (Jakarta, Singapura, Frankfurt, Virginia, Tokyo), hitung berapa RTT minimum untuk setiap write dan rancang penempatan 5 node agar p99 latency di Asia Tenggara tetap di bawah 30 ms.`
};
