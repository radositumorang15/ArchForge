import type { LessonInteractiveConfig } from "@/types/interactive";

export const PHASE1_STEP_FEATURES: Record<string, LessonInteractiveConfig> = {
  "fondasi-cpu-memori-01": {
    lessonId: "fondasi-cpu-memori-01",
    engine: "step-runner",
    featureTitle: "Jadi CPU",
    tagline: "Ikuti bagaimana CPU menempatkan data di Stack vs Heap langkah demi langkah.",
    payload: {
      language: "pseudocode",
      frames: [
        {
          code: "umur = 21  // integer 4 byte",
          description: "CPU menaruh angka ukuran tetap langsung di Stack Frame fungsi aktif.",
          leftTitle: "Stack (Meja Kerja Cepat)",
          leftItems: [{ id: "u", name: "umur", type: "int32", value: "21", tone: "blue" }],
          rightTitle: "Heap (Gudang Dinamis)",
          rightItems: [],
          insight: "Alokasi Stack super cepat karena CPU hanya menggeser Stack Pointer.",
        },
        {
          code: 'nama = "ArchForge"  // teks dinamis',
          description: "Teks panjang dialokasikan di Heap; Stack hanya menyimpan alamat pointer-nya.",
          leftTitle: "Stack (Meja Kerja Cepat)",
          leftItems: [
            { id: "u", name: "umur", type: "int32", value: "21", tone: "blue" },
            { id: "n", name: "nama_ptr", type: "ptr", value: "→ 0x55A1", tone: "orange" },
          ],
          rightTitle: "Heap (Gudang Dinamis)",
          rightItems: [{ id: "h1", name: "0x55A1", value: '"ArchForge" (9B)', tone: "green" }],
          insight: "Memisahkan pointer (Stack) dan isi dinamis (Heap) membuat ukuran frame fungsi tetap pasti.",
        },
        {
          code: "// fungsi selesai (return)",
          description: "Saat fungsi selesai, seluruh Stack Frame langsung dibersihkan dalam 1 operasi!",
          leftTitle: "Stack (Meja Kerja Cepat)",
          leftItems: [],
          rightTitle: "Heap (Gudang Dinamis)",
          rightItems: [{ id: "h1", name: "0x55A1", value: "Dibersihkan (GC / Drop)", tone: "neutral", invalidated: true }],
          insight: "Python/Dart memakai Garbage Collector untuk Heap; Rust membersihkannya otomatis lewat Ownership.",
        },
      ],
    },
  },

  "python-var-tipe-01": {
    lessonId: "python-var-tipe-01",
    engine: "step-runner",
    featureTitle: "Kotak Label",
    tagline: "Lihat nilai masuk ke kotak variabel sesuai warna tipenya di Python.",
    payload: {
      language: "python",
      frames: [
        {
          code: 'kota = "Dieng"\nsuhu = 12',
          description: "Python otomatis mengenali `str` (teks) dan `int` (bilangan bulat).",
          leftTitle: "Variabel Aktif",
          leftItems: [
            { id: "k", name: "kota", type: "str", value: '"Dieng"', tone: "orange" },
            { id: "s", name: "suhu", type: "int", value: "12", tone: "blue" },
          ],
          insight: "Label variabel di Python menunjuk ke objek bertipe di memori (dynamic typing).",
        },
        {
          code: "suhu_f = suhu * 9 / 5 + 32",
          description: "Operator pembagian `/` di Python selalu menghasilkan `float`.",
          leftTitle: "Variabel Aktif",
          leftItems: [
            { id: "k", name: "kota", type: "str", value: '"Dieng"', tone: "orange" },
            { id: "s", name: "suhu", type: "int", value: "12", tone: "blue" },
            { id: "f", name: "suhu_f", type: "float", value: "53.6", tone: "purple" },
          ],
          insight: "Jika butuh pembagian bulat, gunakan `//` (floor division).",
        },
        {
          code: 'angka = int("15") + 5',
          description: "Type casting `int(...)` mengubah teks input menjadi angka agar bisa dijumlahkan.",
          leftTitle: "Variabel Aktif",
          leftItems: [
            { id: "a", name: "angka", type: "int", value: "20", badge: "CAST OK", tone: "green" },
          ],
          insight: "Tanpa `int()`, `'15' + '5'` menghasilkan `'155'` (penggabungan string).",
        },
      ],
    },
  },

  "python-comprehension-generator-01": {
    lessonId: "python-comprehension-generator-01",
    engine: "step-runner",
    featureTitle: "Keran Data",
    tagline: "Bandingkan List (semua sekaligus di RAM) vs Generator (setetes demi setetes).",
    payload: {
      language: "python",
      frames: [
        {
          code: "data_list = [x * x for x in range(1_000_000)]",
          description: "List comprehension langsung membuat seluruh 1 juta angka di memori sekaligus.",
          leftTitle: "Mode Eager (List)",
          leftItems: [{ id: "l", name: "data_list", type: "list", value: "1.000.000 item", badge: "~36 MB RAM", tone: "red" }],
          rightTitle: "Mode Lazy (Generator)",
          rightItems: [],
          insight: "List bagus jika butuh akses acak `list[500]`, tapi boros RAM untuk data raksasa.",
        },
        {
          code: "gen = (x * x for x in range(1_000_000))",
          description: "Generator hanya menyimpan 'resep' posisi iterasi — belum menghitung satu angka pun!",
          leftTitle: "Mode Eager (List)",
          leftItems: [{ id: "l", name: "data_list", type: "list", value: "1.000.000 item", badge: "~36 MB", tone: "red" }],
          rightTitle: "Mode Lazy (Generator)",
          rightItems: [{ id: "g", name: "gen", type: "generator", value: "pos = 0", badge: "~200 B RAM", tone: "green" }],
          insight: "Konsumsi RAM generator tetap konstan O(1) berapapun panjang datanya.",
        },
        {
          code: "next(gen)  # -> 0, lalu next(gen) -> 1, dst.",
          description: "Setiap kali `next()` dipanggil, 1 nilai diproduksi lalu generator kembali jeda.",
          leftTitle: "Output Saat Ini",
          leftItems: [{ id: "o", name: "yielded", type: "int", value: "0 → 1 → 4", tone: "orange" }],
          rightTitle: "Mode Lazy (Generator)",
          rightItems: [{ id: "g", name: "gen", type: "generator", value: "pos = 3", badge: "O(1) RAM", tone: "green" }],
          insight: "Sangat cocok untuk membaca file log gigabyte baris demi baris.",
        },
      ],
    },
  },

  "rust-cargo-var-01": {
    lessonId: "rust-cargo-var-01",
    engine: "step-runner",
    featureTitle: "Segel Kotak",
    tagline: "Di Rust, setiap kotak variabel tergembok (immutable) kecuali kamu memasang `mut`.",
    payload: {
      language: "rust",
      frames: [
        {
          code: "let skor = 10; // tergembok default!",
          description: "`skor` dibuat immutable — compiler menolak setiap usaha mengubah nilainya.",
          leftTitle: "Stack Frame",
          leftItems: [{ id: "s", name: "skor", type: "i32", value: "10", badge: "LOCKED", tone: "blue" }],
          insight: "Immutable by default mencegah bug perubahan state yang tidak disengaja.",
        },
        {
          code: "let mut nyawa = 3;\nnyawa -= 1;",
          description: "Menambah `mut` membuka segel secara eksplisit sehingga `nyawa` boleh turun menjadi 2.",
          leftTitle: "Stack Frame",
          leftItems: [
            { id: "s", name: "skor", type: "i32", value: "10", badge: "LOCKED", tone: "blue" },
            { id: "n", name: "nyawa", type: "mut i32", value: "2", badge: "MUTABLE", tone: "orange" },
          ],
          insight: "Pembaca kode langsung tahu variabel mana yang memang dirancang untuk berubah.",
        },
        {
          code: 'let teks = "42";\nlet teks: i32 = teks.parse().unwrap(); // Shadowing!',
          description: "Shadowing membuat binding baru dengan nama sama — bahkan bisa berganti tipe dari `&str` ke `i32`!",
          leftTitle: "Stack Frame",
          leftItems: [
            { id: "t1", name: "teks (lama)", type: "&str", value: '"42"', invalidated: true, tone: "neutral" },
            { id: "t2", name: "teks (baru)", type: "i32", value: "42", badge: "SHADOWED", tone: "green" },
          ],
          insight: "Berbeda dari `mut`, shadowing tetap immutable setelah transformasi selesai.",
        },
      ],
    },
  },

  "rust-ownership-01": {
    lessonId: "rust-ownership-01",
    engine: "step-runner",
    featureTitle: "Ownership Heist",
    tagline: "Saksikan harta Heap berpindah tangan — pemilik lama langsung jadi abu-abu!",
    payload: {
      language: "rust",
      frames: [
        {
          code: "let x: i32 = 42;\nlet y = x; // Tipe Copy (Stack)",
          description: "Integer kecil mengimplementasikan trait `Copy` — nilainya disalin cepat di Stack, keduanya tetap sah.",
          leftTitle: "Stack (Pemilik)",
          leftItems: [
            { id: "x", name: "x", type: "i32", value: "42", badge: "VALID", tone: "blue" },
            { id: "y", name: "y", type: "i32", value: "42", badge: "COPIED", tone: "blue" },
          ],
          rightTitle: "Heap (Harta)",
          rightItems: [],
          insight: "Tipe skalar Stack (`i32`, `bool`, `f64`, `char`) selalu di-Copy otomatis.",
        },
        {
          code: 'let s1 = String::from("ArchForge");',
          description: "`s1` memegang pointer + length + capacity di Stack yang menunjuk ke teks di Heap.",
          leftTitle: "Stack (Pemilik)",
          leftItems: [
            { id: "s1", name: "s1", type: "String", value: "ptr → 0x55A1", badge: "OWNER", tone: "orange" },
          ],
          rightTitle: "Heap (Harta)",
          rightItems: [{ id: "h1", name: "0x55A1", value: '"ArchForge" (9B)', badge: "Milik s1", tone: "green" }],
          insight: "Setiap data di Heap hanya boleh memiliki tepat SATU pemilik pada satu waktu.",
        },
        {
          code: "let s2 = s1; // MOVE! Pemilik lama dicabut",
          description: "Kepemilikan pindah ke `s2` tanpa menyalin Heap. `s1` langsung dinonaktifkan compiler (`error[E0382]`)!",
          leftTitle: "Stack (Pemilik)",
          leftItems: [
            { id: "s1", name: "s1", type: "MOVED", value: "INVALID", badge: "CABUT", tone: "red", invalidated: true },
            { id: "s2", name: "s2", type: "String", value: "ptr → 0x55A1", badge: "NEW OWNER", tone: "green" },
          ],
          rightTitle: "Heap (Harta)",
          rightItems: [{ id: "h1", name: "0x55A1", value: '"ArchForge" (9B)', badge: "Milik s2", tone: "green" }],
          insight: "Mencegah bug Double-Free tanpa Garbage Collector! Jika perlu 2 salinan, panggil `.clone()` secara sadar.",
        },
        {
          code: "} // s2 keluar scope → Drop otomatis!",
          description: "Begitu `s2` keluar kurung kurawal, Rust memanggil `drop(s2)` dan membebaskan 0x55A1 secara deterministik.",
          leftTitle: "Stack (Pemilik)",
          leftItems: [],
          rightTitle: "Heap (Harta)",
          rightItems: [{ id: "h1", name: "0x55A1", value: "FREED", badge: "BERSIH", tone: "neutral", invalidated: true }],
          insight: "Tidak ada memory leak, tidak ada pause Garbage Collector!",
        },
      ],
    },
  },

  "rust-borrowing-lifetimes-01": {
    lessonId: "rust-borrowing-lifetimes-01",
    engine: "step-runner",
    featureTitle: "Perpustakaan Borrow",
    tagline: "Banyak pembaca (&T) boleh bareng, tapi editor (&mut T) harus eksklusif!",
    payload: {
      language: "rust",
      frames: [
        {
          code: 'let mut buku = String::from("Rust");\nlet r1 = &buku;\nlet r2 = &buku;',
          description: "Dua referensi baca (`&String`) boleh aktif bersamaan tanpa masalah.",
          leftTitle: "Kartu Pinjam Aktif",
          leftItems: [
            { id: "r1", name: "r1", type: "&String", value: "BACA", badge: "OK", tone: "blue" },
            { id: "r2", name: "r2", type: "&String", value: "BACA", badge: "OK", tone: "blue" },
          ],
          rightTitle: "Buku Asli",
          rightItems: [{ id: "b", name: "buku", value: '"Rust"', badge: "2 pembaca", tone: "green" }],
          insight: "Banyak pembaca serentak mustahil menyebabkan data race.",
        },
        {
          code: 'println!("{r1}, {r2}"); // titik terakhir r1 & r2 dipakai (NLL)',
          description: "Berkat Non-Lexical Lifetimes (NLL), masa pinjam `r1` dan `r2` selesai tepat di sini!",
          leftTitle: "Kartu Pinjam Aktif",
          leftItems: [
            { id: "r1", name: "r1", type: "&String", value: "SELESAI", invalidated: true, tone: "neutral" },
            { id: "r2", name: "r2", type: "&String", value: "SELESAI", invalidated: true, tone: "neutral" },
          ],
          rightTitle: "Buku Asli",
          rightItems: [{ id: "b", name: "buku", value: '"Rust"', badge: "Bebas pinjam", tone: "green" }],
          insight: "Borrow tidak perlu menunggu akhir fungsi — cukup sampai pemakaian terakhirnya.",
        },
        {
          code: 'let editor = &mut buku;\neditor.push_str(" 2026");',
          description: "Sekarang `editor` boleh meminjam `&mut` secara eksklusif dan mengubah isi buku!",
          leftTitle: "Kartu Pinjam Aktif",
          leftItems: [{ id: "ed", name: "editor", type: "&mut String", value: "TULIS EKSKLUSIF", badge: "LOCKED", tone: "orange" }],
          rightTitle: "Buku Asli",
          rightItems: [{ id: "b", name: "buku", value: '"Rust 2026"', badge: "Diedit", tone: "orange" }],
          insight: "Jika `r1` masih dipakai setelah baris ini, compiler langsung menolak dengan `E0502`.",
        },
      ],
    },
  },

  "rust-error-handling-01": {
    lessonId: "rust-error-handling-01",
    engine: "step-runner",
    featureTitle: "Estafet Error",
    tagline: "Lihat operator `?` mengoper error ke atas lapisan fungsi dengan rapi!",
    payload: {
      language: "rust",
      frames: [
        {
          code: 'let a: i64 = "abc".parse()?; // gagal di lapisan terdalam',
          description: "`parse()` mengembalikan `Err(ParseIntError)`. Operator `?` langsung menghentikan fungsi ini.",
          leftTitle: "Call Stack",
          leftItems: [
            { id: "f1", name: "handler_http()", value: "menunggu...", tone: "neutral" },
            { id: "f2", name: "calc()", value: "Err(ParseIntError) ↑", badge: "OPERATOR ?", tone: "red" },
          ],
          insight: "Tidak ada `.unwrap()` yang bikin seluruh server Axum crash!",
        },
        {
          code: "impl From<ParseIntError> for CalcError",
          description: "Trait `From` otomatis membungkus `ParseIntError` menjadi `CalcError::BukanAngka`.",
          leftTitle: "Call Stack",
          leftItems: [
            { id: "f1", name: "handler_http()", value: "terima CalcError::BukanAngka", badge: "CONVERTED", tone: "orange" },
          ],
          insight: "Dengan `thiserror`, implementasi `From` ini otomatis dibuat lewat `#[from]`.",
        },
        {
          code: "impl IntoResponse for AppError -> HTTP 400 JSON",
          description: "Handler mengubah error domain menjadi respons `400 Bad Request` yang aman tanpa membocorkan detail DB.",
          leftTitle: "Respons ke Client",
          leftItems: [{ id: "res", name: "HTTP 400", value: '{"error": "Input bukan angka"}', badge: "AMAN", tone: "green" }],
          insight: "Detail teknis cukup masuk log `tracing::error!`, bukan ke layar user.",
        },
      ],
    },
  },

  "rust-async-tokio-01": {
    lessonId: "rust-async-tokio-01",
    engine: "step-runner",
    featureTitle: "Satu Pelayan, Banyak Meja",
    tagline: "Lihat runtime Tokio melompat antar task saat menemui `.await` tanpa memblokir thread!",
    payload: {
      language: "rust",
      frames: [
        {
          code: "tokio::join!(ambil_db(), panggil_api());",
          description: "Task A (`ambil_db`) mulai berjalan di Worker Thread #1 sampai menyentuh `.await` jaringan.",
          leftTitle: "Worker Thread #1",
          leftItems: [{ id: "t1", name: "Task A (DB)", value: "POLL → Pending (.await)", badge: "YIELD", tone: "orange" }],
          rightTitle: "Antrean Task Tokio",
          rightItems: [{ id: "t2", name: "Task B (API)", value: "Siap jalan!", tone: "blue" }],
          insight: "`.await` tidak memblokir thread OS — ia mengembalikan kontrol ke scheduler Tokio.",
        },
        {
          code: "// Selagi DB menunggu 40ms, Worker #1 langsung kerjakan Task B!",
          description: "Task B langsung diproses di thread yang SAMA tanpa membuat thread OS baru.",
          leftTitle: "Worker Thread #1",
          leftItems: [{ id: "t2", name: "Task B (API)", value: "POLL → Pending (.await)", badge: "AKTIF", tone: "blue" }],
          rightTitle: "I/O Event Loop",
          rightItems: [
            { id: "io1", name: "Socket DB", value: "menunggu respons", tone: "orange" },
            { id: "io2", name: "Socket API", value: "menunggu respons", tone: "blue" },
          ],
          insight: "Satu thread Tokio bisa menangani ribuan koneksi TCP konkuren sekaligus.",
        },
        {
          code: "// Kedua respons tiba paralel -> total ~40ms (bukan 80ms!)",
          description: "OS membangunkan (*wake*) kedua Future; `tokio::join!` mengembalikan kedua hasil sekaligus.",
          leftTitle: "Hasil Selesai",
          leftItems: [
            { id: "r1", name: "Task A", value: "Ready(Ok(rows))", badge: "DONE", tone: "green" },
            { id: "r2", name: "Task B", value: "Ready(Ok(json))", badge: "DONE", tone: "green" },
          ],
          insight: "Jebakan umum: jangan memanggil `std::thread::sleep` atau menahan `std::sync::MutexGuard` melewati `.await`!",
        },
      ],
    },
  },

  "dsa-two-pointers-window-01": {
    lessonId: "dsa-two-pointers-window-01",
    engine: "step-runner",
    featureTitle: "Jendela Geser",
    tagline: "Lihat dua penunjuk `L` dan `R` memangkas O(n²) menjadi O(n)!",
    payload: {
      language: "python",
      frames: [
        {
          code: "prices = [2, 4, 6, 8, 11], target = 10\nl, r = 0, 4  # 2 + 11 = 13 > 10",
          description: "Jumlah 13 terlalu besar! Karena array terurut, kita geser penunjuk kanan `r` ke kiri.",
          leftTitle: "Posisi Penunjuk",
          leftItems: [
            { id: "l", name: "L (idx 0)", value: "2", tone: "blue" },
            { id: "r", name: "R (idx 4)", value: "11", badge: "TERLALU BESAR", tone: "red" },
          ],
          rightTitle: "Evaluasi",
          rightItems: [{ id: "sum", name: "L + R", value: "13 > 10 → r -= 1", tone: "orange" }],
          insight: "Setiap langkah langsung membuang 1 kandidat tanpa pernah scan ulang.",
        },
        {
          code: "l, r = 0, 3  # 2 + 8 = 10 == target!",
          description: "Tepat 10! Pasangan ditemukan hanya dalam 2 langkah (O(n) waktu, O(1) ruang).",
          leftTitle: "Posisi Penunjuk",
          leftItems: [
            { id: "l", name: "L (idx 0)", value: "2", badge: "COCOK!", tone: "green" },
            { id: "r", name: "R (idx 3)", value: "8", badge: "COCOK!", tone: "green" },
          ],
          rightTitle: "Evaluasi",
          rightItems: [{ id: "sum", name: "L + R", value: "10 == 10 ✓", tone: "green" }],
          insight: "Hemat memori O(1) dibanding Hash Map saat input sudah terurut.",
        },
      ],
    },
  },

  "dsa-binsearch-rekursi-01": {
    lessonId: "dsa-binsearch-rekursi-01",
    engine: "step-runner",
    featureTitle: "Tebak Angka",
    tagline: "Setiap tebakan langsung membuang setengah ruang pencarian (O(log n))!",
    payload: {
      language: "python",
      frames: [
        {
          code: "nums = [2, 5, 8, 12, 16, 23, 38], target = 23\nlo, hi = 0, 6 -> mid = 3 (nums[3] = 12)",
          description: "Nilai tengah `12 < 23`. Seluruh sisi kiri (indeks 0..3) langsung dibuang!",
          leftTitle: "Rentang Aktif",
          leftItems: [
            { id: "lo", name: "lo..hi", value: "0..6 (7 elemen)", tone: "blue" },
            { id: "mid", name: "mid = 3", value: "12 < 23", badge: "BUANG KIRI", tone: "orange" },
          ],
          insight: "1 langkah langsung memotong 50% kandidat.",
        },
        {
          code: "lo, hi = 4, 6 -> mid = 5 (nums[5] = 23)",
          description: "Langsung ketemu di indeks 5! Total hanya 2 perbandingan untuk 7 elemen.",
          leftTitle: "Rentang Aktif",
          leftItems: [
            { id: "lo", name: "lo..hi", value: "4..6 (3 elemen)", tone: "blue" },
            { id: "mid", name: "mid = 5", value: "23 == 23 ✓", badge: "KETEMU", tone: "green" },
          ],
          insight: "Untuk 1 juta data terurut, Binary Search maksimal hanya butuh 20 langkah!",
        },
      ],
    },
  },
};
