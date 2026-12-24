import type { LessonInteractiveConfig } from "@/types/interactive";

export const PHASE1_FLOW_FEATURES: Record<string, LessonInteractiveConfig> = {
  "fondasi-proses-thread-01": {
    lessonId: "fondasi-proses-thread-01",
    engine: "flow-simulator",
    featureTitle: "Kantor Sibuk",
    tagline: "Bandingkan isolasi Proses vs kecepatan Thread yang berbagi memori!",
    payload: {
      nodes: [
        { id: "req", label: "Tugas Masuk", sublabel: "2 aksi" },
        { id: "t1", label: "Worker 1", sublabel: "Thread A" },
        { id: "mem", label: "Memori Bersama", sublabel: "Saldo: 100rb" },
        { id: "t2", label: "Worker 2", sublabel: "Thread B" },
      ],
      modes: [
        {
          id: "mutex",
          label: "Pakai Mutex (Aman)",
          activePath: ["req", "t1", "mem", "t2"],
          packetLabel: "LOCK → +50rb",
          metrics: [
            { label: "Saldo Akhir", value: "200.000", tone: "good" },
            { label: "Data Race", value: "0", tone: "good" },
            { label: "Status", value: "Konsisten", tone: "good" },
          ],
          explanation: "Worker 1 mengunci memori, mengubah 100rb → 150rb, lalu melepas kunci agar Worker 2 melanjutkan ke 200rb.",
        },
        {
          id: "race",
          label: "Tanpa Kunci (Race!)",
          activePath: ["req", "t1", "mem"],
          droppedAtNodeId: "mem",
          packetLabel: "TUMBUKAN!",
          metrics: [
            { label: "Saldo Akhir", value: "150.000 (SALAH)", tone: "bad" },
            { label: "Data Race", value: "TERJADI", tone: "bad" },
            { label: "Status", value: "Hilang 50rb", tone: "bad" },
          ],
          explanation: "Kedua thread membaca 100rb bersamaan lalu sama-sama menulis 150rb — 1 update hilang (lost update)!",
        },
      ],
    },
  },

  "fondasi-ip-dns-tcp-01": {
    lessonId: "fondasi-ip-dns-tcp-01",
    engine: "flow-simulator",
    featureTitle: "Kurir Paket",
    tagline: "Lihat perbedaan paket TCP (kirim ulang) vs UDP (cepat tapi boleh hilang).",
    payload: {
      nodes: [
        { id: "app", label: "HP Kamu", sublabel: "Client" },
        { id: "dns", label: "DNS", sublabel: "Cari IP" },
        { id: "net", label: "Router", sublabel: "Jaringan" },
        { id: "srv", label: "Server", sublabel: "104.21.10.5" },
      ],
      modes: [
        {
          id: "tcp",
          label: "TCP (Andal + Retry)",
          activePath: ["app", "dns", "net", "srv"],
          packetLabel: "SYN/ACK + DATA",
          metrics: [
            { label: "Paket Hilang", value: "0% (di-retry)", tone: "good" },
            { label: "Urutan", value: "Terjaga", tone: "good" },
            { label: "Cocok Untuk", value: "Web / API / DB", tone: "good" },
          ],
          explanation: "TCP melakukan 3-way handshake dan memastikan setiap paket yang hilang dikirim ulang sampai utuh.",
        },
        {
          id: "udp",
          label: "UDP (Real-time Cepat)",
          activePath: ["app", "net", "srv"],
          droppedAtNodeId: "net",
          packetLabel: "FRAME LIVE",
          metrics: [
            { label: "Latensi", value: "Sangat Rendah", tone: "good" },
            { label: "Paket Hilang", value: "Dilewati", tone: "warn" },
            { label: "Cocok Untuk", value: "Game / Call", tone: "good" },
          ],
          explanation: "UDP tidak menunggu ACK: 1 frame video yang hilang dilewati saja supaya siaran langsung tidak patah-patah.",
        },
      ],
    },
  },

  "fondasi-http-rest-ws-01": {
    lessonId: "fondasi-http-rest-ws-01",
    engine: "flow-simulator",
    featureTitle: "Restoran API",
    tagline: "Bandingkan HTTP Request-Response bolak-balik vs WebSocket jalur terbuka 2 arah!",
    payload: {
      nodes: [
        { id: "browser", label: "Browser", sublabel: "Client" },
        { id: "pipe", label: "Koneksi", sublabel: "HTTP / WS" },
        { id: "api", label: "Backend API", sublabel: "Server" },
      ],
      modes: [
        {
          id: "http",
          label: "REST HTTP (Tanya-Jawab)",
          activePath: ["browser", "pipe", "api"],
          packetLabel: "GET /orders → 200",
          metrics: [
            { label: "Arah", value: "Client mulai dulu", tone: "good" },
            { label: "Cache CDN", value: "Mudah", tone: "good" },
            { label: "Push Server", value: "Tidak langsung", tone: "warn" },
          ],
          explanation: "Seperti memanggil pelayan restoran tiap butuh sesuatu: cocok untuk CRUD & API publik.",
        },
        {
          id: "ws",
          label: "WebSocket (Telepon Terbuka)",
          activePath: ["browser", "pipe", "api", "pipe", "browser"],
          packetLabel: "CHAT 2 ARAH",
          metrics: [
            { label: "Arah", value: "Full-Duplex 2 Arah", tone: "good" },
            { label: "Latensi", value: "Instan (<20ms)", tone: "good" },
            { label: "Cocok Untuk", value: "Chat / Live", tone: "good" },
          ],
          explanation: "Sekali tersambung, server bisa langsung mendorong pesan baru ke browser tanpa perlu di-refresh!",
        },
      ],
    },
  },

  "rust-thread-channel-01": {
    lessonId: "rust-thread-channel-01",
    engine: "flow-simulator",
    featureTitle: "Dapur Koki",
    tagline: "Kirim pesan lintas thread lewat `mpsc::channel` (ownership ikut pindah aman!).",
    payload: {
      nodes: [
        { id: "p1", label: "Producer 1", sublabel: "tx.clone()" },
        { id: "ch", label: "Channel", sublabel: "mpsc queue" },
        { id: "rx", label: "Consumer", sublabel: "rx.recv()" },
      ],
      modes: [
        {
          id: "send",
          label: "Kirim Pesan (mpsc)",
          activePath: ["p1", "ch", "rx"],
          packetLabel: 'Move("Order #7")',
          metrics: [
            { label: "Data Race", value: "0 (Compile-time)", tone: "good" },
            { label: "Ownership", value: "Pindah ke rx", tone: "good" },
            { label: "Pola", value: "Share via Message", tone: "good" },
          ],
          explanation: "Saat `tx.send(msg)` dipanggil, ownership `msg` dipindah ke channel sehingga Producer tak bisa mengubahnya lagi!",
        },
        {
          id: "drop",
          label: "Shutdown Bersih (Drop tx)",
          activePath: ["p1", "ch", "rx"],
          downNodeIds: ["p1"],
          packetLabel: "Err(Disconnected)",
          metrics: [
            { label: "Loop rx", value: "Berhenti rapi", tone: "good" },
            { label: "Zombie Thread", value: "0", tone: "good" },
            { label: "Shutdown", value: "Graceful", tone: "good" },
          ],
          explanation: "Begitu semua pengirim (`tx`) di-drop, `for msg in rx` otomatis berhenti dengan bersih (dipakai di ThreadPool!).",
        },
      ],
    },
  },

  "rust-arc-mutex-send-sync-01": {
    lessonId: "rust-arc-mutex-send-sync-01",
    engine: "flow-simulator",
    featureTitle: "Rebutan Kunci",
    tagline: "Amati antrean `Arc<Mutex<T>>` yang sehat vs jebakan Deadlock!",
    payload: {
      nodes: [
        { id: "t1", label: "Thread A", sublabel: "Arc::clone" },
        { id: "m1", label: "Mutex A", sublabel: "Lock #1" },
        { id: "m2", label: "Mutex B", sublabel: "Lock #2" },
        { id: "t2", label: "Thread B", sublabel: "Arc::clone" },
      ],
      modes: [
        {
          id: "ordered",
          label: "Urutan Kunci Konsisten (A → B)",
          activePath: ["t1", "m1", "m2", "t2"],
          packetLabel: "LOCK A→B",
          metrics: [
            { label: "Deadlock", value: "0%", tone: "good" },
            { label: "Counter", value: "Akurat 100%", tone: "good" },
            { label: "Guard", value: "Auto-unlock Drop", tone: "good" },
          ],
          explanation: "Semua thread mengunci dalam urutan sama (A lalu B) sehingga tidak pernah saling tunggu selamanya.",
        },
        {
          id: "deadlock",
          label: "Urutan Terbalik (Deadlock!)",
          activePath: ["t1", "m1"],
          droppedAtNodeId: "m1",
          downNodeIds: ["m2"],
          packetLabel: "MACET!",
          metrics: [
            { label: "Deadlock", value: "TERKUNCI!", tone: "bad" },
            { label: "Thread A", value: "Tunggu B", tone: "bad" },
            { label: "Thread B", value: "Tunggu A", tone: "bad" },
          ],
          explanation: "Thread A pegang Mutex A menunggu B; Thread B pegang Mutex B menunggu A → macet permanen!",
        },
      ],
    },
  },

  "system-design-lb-cdn-gateway-01": {
    lessonId: "system-design-lb-cdn-gateway-01",
    engine: "flow-simulator",
    featureTitle: "Rute Request",
    tagline: "Bandingkan jalur aset statis (berhenti cepat di CDN) vs request API ke backend!",
    payload: {
      nodes: [
        { id: "user", label: "User", sublabel: "Jakarta" },
        { id: "cdn", label: "CDN Edge", sublabel: "Singapura" },
        { id: "lb", label: "Load Balancer", sublabel: "Health check" },
        { id: "gw", label: "API Gateway", sublabel: "Auth + RateLimit" },
        { id: "api", label: "API Server", sublabel: "Origin" },
      ],
      modes: [
        {
          id: "static",
          label: "Gambar / JS (CDN Hit)",
          activePath: ["user", "cdn"],
          packetLabel: "200 HIT",
          metrics: [
            { label: "Latensi", value: "~14 ms", tone: "good" },
            { label: "Beban Origin", value: "0%", tone: "good" },
            { label: "Status", value: "Edge Cache", tone: "good" },
          ],
          explanation: "Aset statis langsung dilayani dari CDN Edge terdekat — tidak perlu menempuh origin server!",
        },
        {
          id: "dynamic",
          label: "API Dinamis (POST /orders)",
          activePath: ["user", "cdn", "lb", "gw", "api"],
          packetLabel: "JWT OK → API",
          metrics: [
            { label: "Latensi", value: "~65 ms", tone: "good" },
            { label: "Keamanan", value: "Rate-Limited", tone: "good" },
            { label: "Redundansi", value: "Multi-API", tone: "good" },
          ],
          explanation: "Request dinamis melewati Load Balancer (bagi beban sehat) dan API Gateway (cek JWT & kuota) sebelum masuk API Server.",
        },
      ],
    },
  },

  "system-design-cap-konsistensi-01": {
    lessonId: "system-design-cap-konsistensi-01",
    engine: "flow-simulator",
    featureTitle: "Putus Kabel",
    tagline: "Kabel antar server putus (Partition)! Pilih tetap benar (CP) atau tetap jawab (AP)?",
    payload: {
      nodes: [
        { id: "client", label: "Client", sublabel: "Request" },
        { id: "n1", label: "Node A (Primary)", sublabel: "Jakarta" },
        { id: "link", label: "Kabel Sinkron", sublabel: "PUTUS!" },
        { id: "n2", label: "Node B (Replica)", sublabel: "Singapura" },
      ],
      modes: [
        {
          id: "cp",
          label: "Mode CP (Bank / Saldo)",
          activePath: ["client", "n1"],
          droppedAtNodeId: "n1",
          downNodeIds: ["link"],
          packetLabel: "503 TOLAK",
          metrics: [
            { label: "Konsistensi", value: "100% Kuat", tone: "good" },
            { label: "Availability", value: "Menolak Write", tone: "warn" },
            { label: "Contoh", value: "Pembayaran / Bank", tone: "good" },
          ],
          explanation: "Karena tidak bisa menjamin Node B sinkron, sistem menolak write sementara agar saldo tidak pernah salah!",
        },
        {
          id: "ap",
          label: "Mode AP (Like Sosmed)",
          activePath: ["client", "n1", "n2"],
          downNodeIds: ["link"],
          packetLabel: "200 OK (Lokal)",
          metrics: [
            { label: "Availability", value: "100% Jalan", tone: "good" },
            { label: "Konsistensi", value: "Eventual (Basi)", tone: "warn" },
            { label: "Contoh", value: "Feed / Like / View", tone: "good" },
          ],
          explanation: "Kedua node tetap menerima request secara lokal dan baru menyamakan data setelah kabel tersambung lagi.",
        },
      ],
    },
  },

  "system-design-idempotency-konsensus-01": {
    lessonId: "system-design-idempotency-konsensus-01",
    engine: "flow-simulator",
    featureTitle: "Tombol Bayar Dobel",
    tagline: "User klik Bayar 2× karena sinyal putus! Lihat efek Idempotency-Key.",
    payload: {
      nodes: [
        { id: "hp", label: "HP User", sublabel: "Retry 2×" },
        { id: "api", label: "Payment API", sublabel: "Cek Key" },
        { id: "db", label: "Ledger DB", sublabel: "Saldo: 500rb" },
      ],
      modes: [
        {
          id: "no-key",
          label: "Tanpa Idempotency Key",
          activePath: ["hp", "api", "db"],
          droppedAtNodeId: "db",
          packetLabel: "-250rb (2×!)",
          metrics: [
            { label: "Saldo Akhir", value: "0 (DOBEL POTONG!)", tone: "bad" },
            { label: "Jumlah Charge", value: "2 transaksi", tone: "bad" },
            { label: "Risiko", value: "Kritis!", tone: "bad" },
          ],
          explanation: "Retry kedua diperlakukan sebagai pesanan baru → saldo user terpotong 2× Rp250.000!",
        },
        {
          id: "with-key",
          label: "Pakai Idempotency-Key",
          activePath: ["hp", "api", "db"],
          packetLabel: "Key=uuid-91 (1×)",
          metrics: [
            { label: "Saldo Akhir", value: "250.000 (Tepat)", tone: "good" },
            { label: "Retry ke-2", value: "Balas hasil lama", tone: "good" },
            { label: "Aman?", value: "100% Idempoten", tone: "good" },
          ],
          explanation: "Key `uuid-91` sudah tersimpan di DB → retry kedua langsung mengembalikan struk lama tanpa memotong saldo lagi.",
        },
      ],
    },
  },

  "system-design-queue-streaming-01": {
    lessonId: "system-design-queue-streaming-01",
    engine: "flow-simulator",
    featureTitle: "Kantor Pos",
    tagline: "Lihat Queue meredam lonjakan upload video supaya API tetap balas instan!",
    payload: {
      nodes: [
        { id: "user", label: "Upload Video", sublabel: "500 req/dtk" },
        { id: "api", label: "API Server", sublabel: "202 Accepted" },
        { id: "q", label: "Kafka / SQS", sublabel: "Buffer Antrean" },
        { id: "w", label: "Worker Pool", sublabel: "Encode FFmpeg" },
      ],
      modes: [
        {
          id: "async",
          label: "Pakai Queue (Asinkron)",
          activePath: ["user", "api", "q", "w"],
          packetLabel: "202 Instan!",
          metrics: [
            { label: "Respons User", value: "35 ms", tone: "good" },
            { label: "Crash Server", value: "0%", tone: "good" },
            { label: "Backpressure", value: "Terkendali", tone: "good" },
          ],
          explanation: "API langsung balas `202 Accepted`, sementara Worker memproses encoding video sesuai kapasitas CPU.",
        },
        {
          id: "slow-worker",
          label: "Worker Lambat + DLQ",
          activePath: ["user", "api", "q"],
          droppedAtNodeId: "q",
          packetLabel: "Lag Naik / DLQ",
          metrics: [
            { label: "API Tetap Hidup?", value: "Ya!", tone: "good" },
            { label: "Queue Lag", value: "Menumpuk", tone: "warn" },
            { label: "Pesan Rusak", value: "Pindah ke DLQ", tone: "good" },
          ],
          explanation: "Pesan gagal >3× dipindah ke Dead Letter Queue (DLQ) agar tidak menyumbat worker, lalu auto-scale worker!",
        },
      ],
    },
  },

  "system-design-keandalan-01": {
    lessonId: "system-design-keandalan-01",
    engine: "flow-simulator",
    featureTitle: "Chaos Monkey",
    tagline: "Payment gateway pihak ketiga down! Lihat Circuit Breaker mencegah efek domino.",
    payload: {
      nodes: [
        { id: "web", label: "Checkout API", sublabel: "Layanan kita" },
        { id: "cb", label: "Circuit Breaker", sublabel: "Sekring" },
        { id: "ext", label: "Vendor API", sublabel: "Timeout 30s" },
      ],
      modes: [
        {
          id: "no-cb",
          label: "Tanpa Circuit Breaker",
          activePath: ["web", "cb", "ext"],
          downNodeIds: ["ext"],
          droppedAtNodeId: "web",
          packetLabel: "HANG 30s!",
          metrics: [
            { label: "Thread Pool", value: "100% Penuh", tone: "bad" },
            { label: "Efek Domino", value: "Web Ikut Mati", tone: "bad" },
            { label: "Latensi", value: "30.000 ms", tone: "bad" },
          ],
          explanation: "Semua request ikut menunggu vendor yang mati sampai seluruh server kita kehabisan koneksi!",
        },
        {
          id: "open-cb",
          label: "Circuit Breaker OPEN",
          activePath: ["web", "cb"],
          downNodeIds: ["ext"],
          packetLabel: "Fail-Fast + Fallback",
          metrics: [
            { label: "Respons", value: "5 ms (Fallback)", tone: "good" },
            { label: "Fitur Lain", value: "Tetap Normal", tone: "good" },
            { label: "Pemulihan", value: "Half-Open 30s", tone: "good" },
          ],
          explanation: "Sekring langsung memutus panggilan ke vendor mati dan membalas fallback ramah, lalu uji lagi pelan di fase Half-Open.",
        },
      ],
    },
  },
};
