export interface GlossaryTerm {
  term: string;
  meaning: string;
  example?: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  { term: "stack", meaning: "Area memori cepat berprinsip LIFO (tumpukan piring) untuk variabel lokal berukuran tetap." },
  { term: "heap", meaning: "Area memori dinamis untuk data yang ukurannya bisa berubah atau hidup lebih lama dari satu fungsi." },
  { term: "pointer", meaning: "Variabel yang menyimpan alamat lokasi memori data lain." },
  { term: "variable", meaning: "Nama berlabel untuk menyimpan nilai data agar bisa dipakai kembali." },
  { term: "immutable", meaning: "Tidak bisa diubah setelah dibuat; aman dari perubahan tidak sengaja." },
  { term: "mutable", meaning: "Boleh diubah nilainya setelah dibuat (di Rust ditulis `let mut`)." },
  { term: "ownership", meaning: "Aturan Rust: setiap nilai punya tepat 1 pemilik, dan otomatis dihapus saat pemilik keluar scope." },
  { term: "borrowing", meaning: "Meminjam referensi (`&` atau `&mut`) ke sebuah data tanpa mengambil alih kepemilikannya." },
  { term: "move", meaning: "Perpindahan kepemilikan nilai di Rust sehingga variabel lama tidak bisa dipakai lagi." },
  { term: "lifetime", meaning: "Jangka waktu validnya sebuah referensi agar tidak menunjuk ke data yang sudah dihapus." },
  { term: "slice", meaning: "Referensi ke sebagian elemen berurutan dalam array/string tanpa menyalin datanya." },
  { term: "trait", meaning: "Kontrak perilaku (mirip interface) yang bisa diimplementasikan oleh berbagai tipe di Rust." },
  { term: "generics", meaning: "Cara menulis fungsi atau struktur data yang bisa bekerja dengan banyak tipe data." },
  { term: "null safety", meaning: "Sistem tipe yang membedakan variabel boleh kosong (`?`) dan wajib berisi agar terhindar dari crash null." },
  { term: "coroutine", meaning: "Unit tugas ringan yang bisa dijeda (`suspend`) dan dilanjutkan tanpa memblokir thread OS." },
  { term: "state", meaning: "Data yang menentukan tampilan atau perilaku aplikasi pada saat tertentu." },
  { term: "widget", meaning: "Blok penyusun UI di Flutter (teks, tombol, baris, kolom)." },
  { term: "composable", meaning: "Fungsi beranotasi `@Composable` di Jetpack Compose yang menggambarkan tampilan UI." },
  { term: "big-o", meaning: "Cara mengukur seberapa cepat waktu/memori algoritma tumbuh saat input makin besar." },
  { term: "two pointers", meaning: "Teknik memakai dua penunjuk indeks sekaligus untuk menghindari loop bersarang." },
  { term: "sliding window", meaning: "Teknik menggeser rentang (jendela) di array/string tanpa menghitung ulang dari nol." },
  { term: "cache", meaning: "Penyimpanan sementara super cepat (mis. Redis) agar data populer tidak selalu dibaca dari database." },
  { term: "cache stampede", meaning: "Kondisi ribuan request serentak menghantam database karena key cache populer baru kedaluwarsa." },
  { term: "load balancer", meaning: "Pembagi beban trafik ke beberapa server agar tidak ada satu server yang kewalahan." },
  { term: "sharding", meaning: "Membagi data database besar ke beberapa mesin berbeda berdasarkan shard key." },
  { term: "replica", meaning: "Salinan database yang menerima replikasi data dari Primary, biasanya untuk beban baca." },
  { term: "spof", meaning: "Single Point of Failure — satu komponen yang jika mati akan melumpuhkan seluruh sistem." },
  { term: "latency", meaning: "Waktu tunggu dari request dikirim sampai respons diterima (biasanya diukur ms)." },
  { term: "throughput", meaning: "Jumlah request atau pekerjaan yang berhasil diproses sistem per detik (RPS/QPS)." },
  { term: "idempotent", meaning: "Operasi yang jika dijalankan berulang kali memberi hasil akhir sama seperti dijalankan sekali." },
  { term: "adr", meaning: "Architecture Decision Record — catatan singkat alasan & trade-off sebuah keputusan teknis." },
  { term: "slo", meaning: "Service Level Objective — target keandalan terukur (mis. 99,9% sukses, latensi p95 < 100ms)." },
  { term: "onnx", meaning: "Format terbuka model AI agar hasil latihan PyTorch/TF bisa dijalankan di browser/mobile." },
  { term: "overfitting", meaning: "Model terlalu menghafal data latihan sehingga buruk saat menghadapi data baru." },
  { term: "design tokens", meaning: "Variabel terpusat untuk warna, jarak, font, dan radius agar UI konsisten." },
  { term: "wcag", meaning: "Standar internasional aksesibilitas antarmuka (mis. kontras teks minimal 4.5:1)." },
];

export function matchGlossaryForTags(tags: string[] = [], text = ""): GlossaryTerm[] {
  const haystack = `${tags.join(" ")} ${text}`.toLowerCase();
  const matched = GLOSSARY_TERMS.filter((g) => haystack.includes(g.term));
  return matched.slice(0, 8);
}
