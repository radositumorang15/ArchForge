import type { LessonInteractiveConfig } from "@/types/interactive";

export const PHASE2_LIVE_FEATURES: Record<string, LessonInteractiveConfig> = {
  "fondasi-float-unicode-01": {
    lessonId: "fondasi-float-unicode-01",
    engine: "live-preview",
    featureTitle: "Teka-teki 0.1 + 0.2 (IEEE-754)",
    tagline: "Ubah dua angka desimal dan lihat kapan representasi biner IEEE-754 menghasilkan drift presisi.",
    payload: {
      preset: "ieee754",
      controls: [
        { id: "a", label: "Angka A", min: 0.1, max: 0.9, step: 0.1, defaultValue: 0.1 },
        { id: "b", label: "Angka B", min: 0.1, max: 0.9, step: 0.1, defaultValue: 0.2 },
      ],
      explanation: "Pecahan 0.1 dan 0.2 berulang tak hingga dalam basis-2 (seperti 1/3 di desimal). Untuk uang/saldo, selalu simpan sebagai integer satuan terkecil (sen/rupiah) atau tipe Decimal!",
    },
  },
  "kotlin-compose-dasar-01": {
    lessonId: "kotlin-compose-dasar-01",
    engine: "live-preview",
    featureTitle: "Tiru UI Ini (Modifier Compose Lab)",
    tagline: "Sesuaikan padding, corner radius, dan skala teks seperti mengatur Modifier di Jetpack Compose.",
    payload: {
      preset: "ui-card",
      controls: [
        { id: "padding", label: "Modifier.padding", min: 4, max: 32, step: 2, defaultValue: 16, unit: "dp" },
        { id: "radius", label: "RoundedCornerShape", min: 0, max: 28, step: 2, defaultValue: 16, unit: "dp" },
        { id: "fontSize", label: "Body fontSize", min: 10, max: 20, step: 1, defaultValue: 14, unit: "sp" },
      ],
      explanation: "Di Jetpack Compose, urutan dan nilai Modifier (padding, clip, background) langsung memengaruhi tata letak dan keterbacaan komponen.",
    },
  },
  "dart-flutter-layout-sliver-01": {
    lessonId: "dart-flutter-layout-sliver-01",
    engine: "live-preview",
    featureTitle: "Constraint Lab Flutter",
    tagline: "Eksperimen dengan ruang padding, radius kartu, dan ukuran konten untuk mencegah overflow visual.",
    payload: {
      preset: "flutter-layout",
      controls: [
        { id: "padding", label: "EdgeInsets.all", min: 4, max: 32, step: 2, defaultValue: 16, unit: "px" },
        { id: "radius", label: "BorderRadius.circular", min: 0, max: 28, step: 2, defaultValue: 14, unit: "px" },
        { id: "fontSize", label: "TextStyle fontSize", min: 11, max: 20, step: 1, defaultValue: 14, unit: "px" },
      ],
      explanation: "Hukum utama layout Flutter: Constraints go down, Sizes go up, Parent sets position.",
    },
  },
  "dart-flutter-tokens-komponen-01": {
    lessonId: "dart-flutter-tokens-komponen-01",
    engine: "live-preview",
    featureTitle: "Ganti Kulit (Design Tokens Live)",
    tagline: "Ubah token radius, spasi, dan kontras teks sekali saja lalu lihat komponen otomatis beradaptasi.",
    payload: {
      preset: "design-tokens",
      controls: [
        { id: "radius", label: "Token: radius.card", min: 0, max: 28, step: 2, defaultValue: 16, unit: "px" },
        { id: "padding", label: "Token: space.md", min: 8, max: 28, step: 2, defaultValue: 16, unit: "px" },
        { id: "contrast", label: "Token: ink.contrast", min: 35, max: 100, step: 5, defaultValue: 90, unit: "%" },
      ],
      explanation: "Dengan menyimpan nilai desain sebagai ThemeExtension / Design Tokens, mengganti identitas visual seluruh aplikasi cukup di satu tempat.",
    },
  },
  "dsa-big-o-01": {
    lessonId: "dsa-big-o-01",
    engine: "live-preview",
    featureTitle: "Balapan Algoritma (Big-O Live)",
    tagline: "Naikkan ukuran input n dan amati betapa drastis O(n²) tertinggal dibanding O(n log n) dan O(log n).",
    payload: {
      preset: "big-o",
      controls: [
        { id: "n", label: "Jumlah Data (n)", min: 10, max: 5000, step: 50, defaultValue: 200 },
      ],
      explanation: "Saat n = 5.000, O(n²) butuh 25 juta operasi sementara O(log n) hanya butuh ~13 operasi! Inilah kenapa memilih struktur data & algoritma krusial sebelum optimasi mikro.",
    },
  },
  "system-design-estimasi-01": {
    lessonId: "system-design-estimasi-01",
    engine: "live-preview",
    featureTitle: "Tebak Skala (Back-of-the-Envelope)",
    tagline: "Geser DAU, request/user, dan ukuran payload untuk menghitung QPS, Bandwidth, dan Storage harian secara instan.",
    payload: {
      preset: "capacity",
      controls: [
        { id: "dau", label: "DAU (Juta User)", min: 1, max: 50, step: 1, defaultValue: 5, unit: "M" },
        { id: "req", label: "Request / User / Hari", min: 5, max: 100, step: 5, defaultValue: 20 },
        { id: "kb", label: "Rata-rata Payload", min: 1, max: 64, step: 1, defaultValue: 8, unit: "KB" },
      ],
      explanation: "Rumus cepat wawancara System Design: 1 hari ≈ 86.400 detik (bulatkan ~100.000 detik), dan selalu siapkan Peak QPS minimal 3× rata-rata.",
    },
  },
  "system-design-sharding-consistent-hash-01": {
    lessonId: "system-design-sharding-consistent-hash-01",
    engine: "live-preview",
    featureTitle: "Roda Shard (Consistent Hashing)",
    tagline: "Bandingkan persentase kunci yang harus dipindah saat menambah 1 server pada Modulo Hash vs Consistent Hash.",
    payload: {
      preset: "sharding",
      controls: [
        { id: "shards", label: "Jumlah Shard Aktif", min: 2, max: 12, step: 1, defaultValue: 4 },
        { id: "vnodes", label: "Virtual Nodes / Shard", min: 1, max: 64, step: 1, defaultValue: 16 },
      ],
      explanation: "Dengan Consistent Hashing + Virtual Nodes, menambah 1 node hanya memindahkan ~1/(N+1) kunci dan menjaga distribusi data tetap merata tanpa hot-shard.",
    },
  },
  "system-design-caching-01": {
    lessonId: "system-design-caching-01",
    engine: "live-preview",
    featureTitle: "Kulkas Cache (Hit Rate & TTL)",
    tagline: "Simulasikan dampak Cache Hit Rate dan TTL terhadap beban database, latensi p95, dan risiko data basi.",
    payload: {
      preset: "caching",
      controls: [
        { id: "hit", label: "Cache Hit Rate", min: 10, max: 99, step: 1, defaultValue: 85, unit: "%" },
        { id: "ttl", label: "TTL (Time-To-Live)", min: 10, max: 600, step: 10, defaultValue: 60, unit: "s" },
      ],
      explanation: "Menaikkan hit rate dari 50% ke 95% memotong beban DB sebesar 10× lipat! Namun TTL terlalu panjang meningkatkan risiko data basi jika tidak memakai invalidasi aktif.",
    },
  },
  "arsitek-nfr-tradeoff-01": {
    lessonId: "arsitek-nfr-tradeoff-01",
    engine: "live-preview",
    featureTitle: "Slider Kompromi (NFR Trade-off)",
    tagline: "Seimbangkan Konsistensi Data dan Budget Infrastruktur untuk melihat dampaknya pada Latensi & Availability.",
    payload: {
      preset: "nfr-tradeoff",
      controls: [
        { id: "consistency", label: "Ketatnya Konsistensi", min: 20, max: 100, step: 5, defaultValue: 70, unit: "%" },
        { id: "budget", label: "Budget Replikasi & Infra", min: 20, max: 100, step: 5, defaultValue: 60, unit: "%" },
      ],
      explanation: "Tidak ada arsitektur sempurna di semua sumbu. Tugas seorang Software Architect adalah memilih trade-off yang paling cocok dengan risiko bisnis dan mencatatnya di ADR.",
    },
  },
  "ml-cv-ml-klasik-01": {
    lessonId: "ml-cv-ml-klasik-01",
    engine: "live-preview",
    featureTitle: "Satpam Model (Precision vs Recall)",
    tagline: "Geser threshold klasifikasi dan lihat tarik-ulur antara Precision, Recall, dan F1-Score secara langsung.",
    payload: {
      preset: "ml-threshold",
      controls: [
        { id: "threshold", label: "Decision Threshold", min: 10, max: 95, step: 5, defaultValue: 50, unit: "%" },
      ],
      explanation: "Threshold tinggi menaikkan Precision (lebih sedikit false alarm), sedangkan threshold rendah menaikkan Recall (lebih sedikit kasus berbahaya lolos, cocok untuk deteksi fraud/penyakit).",
    },
  },
  "ml-cv-cv-dasar-01": {
    lessonId: "ml-cv-cv-dasar-01",
    engine: "live-preview",
    featureTitle: "Kernel Playground (Konvolusi 3×3)",
    tagline: "Pilih filter matriks konvolusi (Identity, Blur, Sharpen, Edge Detect) dan lihat efeknya langsung pada citra.",
    payload: {
      preset: "cv-kernel",
      controls: [
        { id: "kernel", label: "Jenis Kernel (0=Asli, 1=Blur, 2=Sharpen, 3=Edge)", min: 0, max: 3, step: 1, defaultValue: 1 },
      ],
      explanation: "CNN mempelajari bobot matriks 3×3 seperti ini secara otomatis dari data untuk mendeteksi tepi, tekstur, hingga bentuk objek kompleks.",
    },
  },
  "ui-ux-visual-01": {
    lessonId: "ui-ux-visual-01",
    engine: "live-preview",
    featureTitle: "Cari Dosa Desain (Hirarki & Kontras)",
    tagline: "Perbaiki kartu yang terlalu sempit dan pudar agar lolos standar keterbacaan & kontras WCAG AA.",
    payload: {
      preset: "visual-hierarchy",
      controls: [
        { id: "contrast", label: "Kontras Teks", min: 25, max: 100, step: 5, defaultValue: 45, unit: "%" },
        { id: "padding", label: "Whitespace / Padding", min: 4, max: 28, step: 2, defaultValue: 8, unit: "px" },
        { id: "fontSize", label: "Ukuran Font Body", min: 10, max: 18, step: 1, defaultValue: 12, unit: "px" },
      ],
      explanation: "Tiga dosa desain paling umum pada pemula: kontras teks terlalu tipis, padding terlalu sempit, dan ukuran font body di bawah 14px.",
    },
  },
  "ui-ux-platform-01": {
    lessonId: "ui-ux-platform-01",
    engine: "live-preview",
    featureTitle: "Dua Dunia (Material 3 vs Cupertino)",
    tagline: "Bandingkan konvensi komponen Android Material 3 dan iOS Cupertino secara berdampingan.",
    payload: {
      preset: "platform-compare",
      controls: [
        { id: "platform", label: "Platform (0 = Android M3, 1 = iOS Cupertino)", min: 0, max: 1, step: 1, defaultValue: 0 },
        { id: "radius", label: "Corner Radius", min: 4, max: 24, step: 2, defaultValue: 16, unit: "px" },
        { id: "padding", label: "Touch Padding", min: 8, max: 24, step: 2, defaultValue: 16, unit: "px" },
      ],
      explanation: "Menghormati konvensi platform (warna aksi, navigasi, radius, dan ukuran touch target minimal 44–48dp) membuat aplikasi terasa natural bagi penggunanya.",
    },
  },
  "ui-ux-evaluasi-01": {
    lessonId: "ui-ux-evaluasi-01",
    engine: "live-preview",
    featureTitle: "Kacamata Pengguna (Audit Aksesibilitas)",
    tagline: "Simulasikan kondisi mata lelah / kontras rendah & perbesar teks untuk menguji ketahanan desainmu.",
    payload: {
      preset: "a11y-vision",
      controls: [
        { id: "contrast", label: "Keterbacaan Kontras", min: 30, max: 100, step: 5, defaultValue: 85, unit: "%" },
        { id: "fontSize", label: "Skala Teks Pengguna", min: 11, max: 22, step: 1, defaultValue: 15, unit: "px" },
        { id: "padding", label: "Area Sentuh / Padding", min: 6, max: 28, step: 2, defaultValue: 16, unit: "px" },
      ],
      explanation: "Pengujian aksesibilitas sejak awal (kontras ≥ 4.5:1, teks dapat diperbesar tanpa terpotong, target klik lapang) membantu semua pengguna — bukan hanya penyandang disabilitas.",
    },
  },
};
