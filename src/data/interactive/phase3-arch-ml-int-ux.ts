import type { LessonInteractiveConfig } from "@/types/interactive";

export const PHASE3_ARCH_ML_INT_UX_FEATURES: Record<string, LessonInteractiveConfig> = {
  // --- TRACK G: ARSITEK (4 remaining) ---
  "arsitek-c4-adr-01": {
    lessonId: "arsitek-c4-adr-01",
    engine: "step-runner",
    featureTitle: "Zoom Peta (4 Level C4 Model + ADR)",
    tagline: "Zoom-in dari konteks bisnis paling luas (Level 1) hingga detail komponen kode (Level 3) dan keputusan ADR.",
    payload: {
      language: "markdown",
      frames: [
        {
          code: "Level 1 — System Context\n[Pelanggan] ---> [Sistem ArchForge] ---> [Payment Gateway / Email]",
          activeLine: 1,
          description: "Level 1 cocok untuk stakeholder non-teknis: siapa pengguna dan sistem eksternal apa yang terhubung.",
          leftTitle: "Fokus Zoom",
          leftItems: [{ id: "l1", name: "C4 Level 1", value: "System Context", tone: "orange" }],
          rightTitle: "Audiens",
          rightItems: [{ id: "a1", name: "Cocok untuk", value: "PM, Bisnis, Executive", tone: "blue" }],
          insight: "Jangan langsung menggambar tabel database saat presentasi arsitektur ke tim bisnis — mulai dari C4 Level 1!",
        },
        {
          code: "Level 2 — Container Diagram\n[Next.js Web] ---> [API Server] ---> [Neon Postgres] + [Redis]",
          activeLine: 2,
          description: "Level 2 memperlihatkan aplikasi deployable, database, queue, dan protokol komunikasinya.",
          leftTitle: "Fokus Zoom",
          leftItems: [{ id: "l2", name: "C4 Level 2", value: "Containers", tone: "green" }],
          rightTitle: "Audiens",
          rightItems: [{ id: "a2", name: "Cocok untuk", value: "Engineer & DevOps", tone: "green" }],
          insight: "Lengkapi diagram C4 dengan ADR (Architecture Decision Record) agar alasan 'kenapa memilih X bukan Y' tercatat permanen.",
        },
      ],
    },
  },
  "arsitek-gaya-arsitektur-01": {
    lessonId: "arsitek-gaya-arsitektur-01",
    engine: "step-runner",
    featureTitle: "Evolusi Kota (Monolit Modular → Microservices)",
    tagline: "Lihat kapan tim kecil justru lebih cepat di Modular Monolith dan kapan baru masuk akal memecah ke Microservices.",
    payload: {
      language: "text",
      frames: [
        {
          code: "Tahap 1 (Tim 2–10 orang): Modular Monolith\n[1 Repo / 1 Deploy] -> modul Auth | Billing | Learning -> 1 Postgres",
          activeLine: 1,
          description: "Satu deployment dengan batas modul tegas: zero network latency antar-modul, transaksi ACID mudah.",
          leftTitle: "Kompleksitas Ops",
          leftItems: [{ id: "o1", name: "Deploy & Debug", value: "Sangat Sederhana", tone: "green" }],
          rightTitle: "Kecepatan Tim",
          rightItems: [{ id: "v1", name: "Iterasi Fitur", value: "Sangat Cepat", tone: "green" }],
          insight: "Jangan mulai startup dengan 15 microservices — kamu akan menghabiskan waktu mengurus Kubernetes, bukan fitur pengguna!",
        },
        {
          code: "Tahap 2 (Tim > 30 orang): Ekstrak Service Bernilai Tinggi\n[Core Monolith] --Kafka--> [Billing Service] + [Video Worker]",
          activeLine: 2,
          description: "Pecah hanya bagian yang butuh skala independen atau dikerjakan tim terpisah (Strangler Fig Pattern).",
          leftTitle: "Strategi Migrasi",
          leftItems: [{ id: "o2", name: "Pola", value: "Strangler Fig + Event", tone: "orange" }],
          rightTitle: "Manfaat",
          rightItems: [{ id: "v2", name: "Skala Independen", value: "Worker Video Auto-Scale", tone: "blue" }],
          insight: "Microservices adalah solusi masalah organisasi & skala tim, bukan sekadar tren teknologi.",
        },
      ],
    },
  },
  "arsitek-platform-rilis-01": {
    lessonId: "arsitek-platform-rilis-01",
    engine: "flow-simulator",
    featureTitle: "Pabrik Rilis (Canary & Blue-Green Deploy)",
    tagline: "Simulasikan rilis versi baru ke 5% trafik dulu dan auto-rollback instan jika error rate melonjak!",
    payload: {
      nodes: [
        { id: "ci", label: "CI Pipeline", sublabel: "Lint + Test + Build", kind: "gateway" },
        { id: "router", label: "Traffic Router", sublabel: "95% v1 / 5% v2", kind: "server" },
        { id: "v1", label: "Stable (v1)", sublabel: "95% User", kind: "worker" },
        { id: "v2", label: "Canary (v2)", sublabel: "5% User", kind: "cache" },
      ],
      modes: [
        {
          id: "canary-ok",
          label: "Canary Sehat → Promosi 100%",
          badge: "Zero Downtime",
          activePath: ["ci", "router", "v2"],
          packetLabel: "Error < 0.1% → Rollout 100%",
          metrics: [
            { label: "Downtime", value: "0 detik", tone: "good" },
            { label: "Blast Radius", value: "5% max", tone: "good" },
          ],
          explanation: "Canary release membatasi dampak bug hanya pada sebagian kecil trafik sebelum digulirkan ke seluruh pengguna.",
        },
        {
          id: "rollback",
          label: "Canary Error 5% → Auto Rollback",
          badge: "Terlindungi!",
          activePath: ["ci", "router", "v1"],
          downNodeIds: ["v2"],
          packetLabel: "Alihkan 100% kembali ke v1",
          metrics: [
            { label: "Recovery", value: "< 5 detik", tone: "good" },
            { label: "User Aman", value: "95%+", tone: "good" },
          ],
          explanation: "Otomatisasi health check dan rollback membuat tim berani merilis berkali-kali sehari tanpa rasa takut.",
        },
      ],
    },
  },
  "arsitek-cloud-finops-01": {
    lessonId: "arsitek-cloud-finops-01",
    engine: "live-preview",
    featureTitle: "Tagihan Kaget (Simulasi FinOps & Egress)",
    tagline: "Ubah ukuran payload dan jumlah request untuk melihat bagaimana egress data & storage memengaruhi biaya cloud.",
    payload: {
      preset: "capacity",
      controls: [
        { id: "dau", label: "Pengguna Aktif (Juta)", min: 1, max: 20, step: 1, defaultValue: 3, unit: "M" },
        { id: "req", label: "Request / User / Hari", min: 5, max: 80, step: 5, defaultValue: 20 },
        { id: "kb", label: "Ukuran Aset / Response", min: 2, max: 64, step: 2, defaultValue: 16, unit: "KB" },
      ],
      explanation: "Tiga penyebab utama 'tagihan kaget' di cloud: data egress tanpa CDN, log berlebihan tanpa retention, dan instance idle tanpa auto-scaling/scale-to-zero.",
    },
  },

  // --- TRACK H: ML & CV (2 remaining) ---
  "ml-cv-cv-deteksi-01": {
    lessonId: "ml-cv-cv-deteksi-01",
    engine: "grid-quest",
    featureTitle: "Lawan Model (Bounding Box & IoU Grid)",
    tagline: "Amati area overlap (Intersection over Union) antara kotak prediksi model dan kotak ground-truth pada grid gambar.",
    payload: {
      rows: 4,
      cols: 4,
      mode: "matrix",
      data: {
        ops: [
          {
            id: "gt",
            label: "Ground Truth Box",
            code: "gt_box = [1, 1, 3, 3]  # area = 4 sel",
            insight: "Kotak label asli objek pada dataset uji (misal: posisi mobil/helm di kamera).",
            activeCells: [[1, 1], [1, 2], [2, 1], [2, 2]],
          },
          {
            id: "pred",
            label: "Prediksi Model (IoU = 0.33)",
            code: "pred_box = [1, 2, 3, 4]  # overlap = 2, union = 6 -> IoU = 0.33",
            insight: "Jika IoU < 0.50, deteksi dianggap False Positive meski kelas objeknya benar!",
            activeCells: [[1, 2], [1, 3], [2, 2], [2, 3]],
          },
          {
            id: "good",
            label: "Prediksi Akurat (IoU = 1.0)",
            code: "pred_box = [1, 1, 3, 3]  # overlap = 4, union = 4 -> IoU = 1.0!",
            insight: "Non-Maximum Suppression (NMS) menghapus kotak duplikat yang saling tumpang tindih dengan IoU tinggi.",
            activeCells: [[1, 1], [1, 2], [2, 1], [2, 2]],
          },
        ],
      },
    },
  },
  "ml-cv-mlops-onnx-01": {
    lessonId: "ml-cv-mlops-onnx-01",
    engine: "live-preview",
    featureTitle: "Diet Model (Kuantisasi FP32 → INT8 & ONNX)",
    tagline: "Bandingkan trade-off akurasi vs kecepatan inferensi saat mengkompresi model untuk edge/browser (ONNX Runtime).",
    payload: {
      preset: "ml-threshold",
      controls: [
        { id: "threshold", label: "Confidence Threshold Inferensi", min: 20, max: 95, step: 5, defaultValue: 60, unit: "%" },
      ],
      explanation: "Kuantisasi FP32 → INT8 mengecilkan ukuran model hingga 4× dan mempercepat inferensi 2–3× di CPU/mobile dengan penurunan akurasi minimal (<1%).",
    },
  },

  // --- TRACK I: INTERVIEW (2 remaining) ---
  "interview-alur-01": {
    lessonId: "interview-alur-01",
    engine: "drag-build",
    featureTitle: "Peta Misi (45 Menit System Design Interview)",
    tagline: "Susun manajemen waktu wawancara System Design agar tidak kehabisan waktu sebelum membahas bottleneck!",
    payload: {
      instruction: "Urutkan 5 fase sesi System Design Interview 45 menit:",
      items: [
        { id: "req", label: "1. Klarifikasi Functional & Non-Functional Requirements (5m)", hint: "Batasi ruang lingkup dulu" },
        { id: "est", label: "2. Back-of-the-Envelope Estimation (QPS & Storage) (5m)", hint: "Tahu skalanya" },
        { id: "hld", label: "3. High-Level Design & API + Skema DB (12m)", hint: "Gambaran besar end-to-end" },
        { id: "deep", label: "4. Deep Dive Komponen Kritis & Bottleneck (18m)", hint: "Di sini level Senior dinilai!" },
        { id: "wrap", label: "5. Trade-off, Monitoring, & Pertanyaan Balik (5m)", hint: "Penutup matang" },
      ],
      correctOrder: ["req", "est", "hld", "deep", "wrap"],
      explanation: "Kandidat kuat selalu memimpin tempo wawancara (driving the conversation) dan menyisakan waktu paling besar untuk Deep Dive & Trade-off.",
    },
  },
  "interview-simulasi-01": {
    lessonId: "interview-simulasi-01",
    engine: "swipe-card",
    featureTitle: "Boss Fight (Keputusan Cepat Wawancara)",
    tagline: "Jawab pertanyaan jebakan wawancara coding & arsitektur dengan respon engineer senior!",
    payload: {
      cards: [
        {
          id: "is1",
          prompt: "Di tengah live coding kamu buntu (stuck) selama 2 menit. Apa yang paling baik dilakukan?",
          leftLabel: "Diam total sampai ketemu",
          rightLabel: "Ucapkan hipotesis & minta petunjuk terarah",
          correctSide: "right",
          explanation: "Pewawancara menilai kolaborasi kerja nyata — menyuarakan pikiran memberi mereka kesempatan memberi sinyal arah.",
        },
        {
          id: "is2",
          prompt: "Saat ditanya 'Apa kelemahan terbesar arsitektur yang baru kamu gambar?', jawaban terbaik?",
          leftLabel: "Akui 1 bottleneck nyata + opsi mitigasinya",
          rightLabel: "Bilang arsitektur sudah sempurna tanpa cacat",
          correctSide: "left",
          explanation: "Mengakui trade-off dan titik gagal (Single Point of Failure / hot shard) justru menunjukkan kematangan seorang arsitek.",
        },
        {
          id: "is3",
          prompt: "Sisa 3 menit terakhir, pewawancara bertanya: 'Ada pertanyaan untuk kami?'",
          leftLabel: "Tanya tantangan teknis / budaya engineering tim",
          rightLabel: "Bilang 'Tidak ada, sudah cukup'",
          correctSide: "left",
          explanation: "Pertanyaan tajam tentang arsitektur tim, proses on-call, atau ekspektasi 90 hari pertama meninggalkan kesan sangat kuat.",
        },
      ],
    },
  },

  // --- TRACK J: UI/UX (2 remaining) ---
  "ui-ux-sistem-desain-01": {
    lessonId: "ui-ux-sistem-desain-01",
    engine: "live-preview",
    featureTitle: "Rakit Lego UI (Token Semantik)",
    tagline: "Ubah token warna, radius, dan spasi sekali saja dan lihat seluruh komponen tetap konsisten.",
    payload: {
      preset: "design-tokens",
      controls: [
        { id: "radius", label: "radius.component", min: 0, max: 28, step: 2, defaultValue: 14, unit: "px" },
        { id: "padding", label: "spacing.card", min: 8, max: 28, step: 2, defaultValue: 16, unit: "px" },
        { id: "contrast", label: "ink.primary contrast", min: 45, max: 100, step: 5, defaultValue: 90, unit: "%" },
      ],
      explanation: "Design System modern memakai 3 lapis token: Primitive (`orange-500`) → Semantic (`accent-primary`) → Component (`button-bg`).",
    },
  },
  "ui-ux-figma-01": {
    lessonId: "ui-ux-figma-01",
    engine: "drag-build",
    featureTitle: "Tantangan Harian (Alur Kerja Figma → Developer)",
    tagline: "Susun tahapan merancang layar di Figma agar handoff ke developer Flutter/Web berjalan tanpa miskomunikasi.",
    payload: {
      instruction: "Urutkan proses desain di Figma dari riset sampai siap di-coding:",
      items: [
        { id: "flow", label: "1. User Flow & Wireframe kasar (fokus urutan tugas)", hint: "Jangan pilih warna dulu" },
        { id: "var", label: "2. Definisikan Figma Variables (warna, spasi, radius)", hint: "Fondasi konsisten" },
        { id: "auto", label: "3. Bangun komponen dengan Auto-Layout & Variants", hint: "Responsif seperti CSS/Flutter" },
        { id: "state", label: "4. Lengkapi state (Hover, Focus, Empty, Loading, Error)", hint: "Tidak ada tebak-tebakan" },
        { id: "hand", label: "5. Annotate Dev Mode & serahkan token ke engineer", hint: "Handoff mulus!" },
      ],
      correctOrder: ["flow", "var", "auto", "state", "hand"],
      explanation: "Auto-Layout dan Figma Variables memetakan hampir 1-ke-1 ke Flexbox/Tailwind di Web dan Row/Column di Flutter.",
    },
  },
};
