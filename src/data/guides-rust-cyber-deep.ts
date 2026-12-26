/**
 * Deep technical addenda closing all Rust core gaps & Cyber Security enterprise gaps
 * Appended directly to the corresponding lesson guides in beginner-guides.ts.
 */
export const RUST_CYBER_DEEP_ADDENDA: Record<string, string> = {
  // === TRACK B: RUST (6 deep upgrades) ===
  "rust-koleksi-modul-01": `

---

## Membangun CLI Produksi dengan \`clap\`
Salah satu *use case* nomor satu Rust di dunia nyata adalah CLI tools (\`ripgrep\`, \`fd\`, \`bat\`, \`uv\`). Crate standar industri untuk parsing argumen CLI adalah **\`clap\`** dengan fitur \`derive\`:

\`\`\`rust
use clap::{Parser, Subcommand};

#[derive(Parser)]
#[command(name = "inv", version, about = "CLI Inventaris cepat")]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    /// Tambah barang baru ke stok
    Add {
        name: String,
        #[arg(short, long, default_value_t = 1)]
        qty: u32,
    },
    /// Tampilkan semua stok
    List,
}

fn main() {
    let cli = Cli::parse();
    match cli.command {
        Commands::Add { name, qty } => println!("Tambah {name} x{qty}"),
        Commands::List => println!("Menampilkan daftar stok..."),
    }
}
\`\`\`

\`clap\` otomatis menghasilkan \`--help\`, validasi tipe angka, dan pesan error ramah pengguna tanpa menulis parser manual.`,

  "rust-error-handling-01": `

---

## Ekosistem Error Standar: \`thiserror\` vs \`anyhow\`
Di proyek Rust nyata, aturan praktisnya sangat jelas:
- **Library crate → pakai \`thiserror\`:** menghasilkan enum error terstruktur yang bisa di-\`match\` oleh pemanggil.
- **Binary / Aplikasi CLI / Server → pakai \`anyhow\`:** memudahkan penambahan konteks (\`.context(...)\`) di sepanjang rantai \`?\`.

\`\`\`rust
// 1. Library error dengan thiserror
use thiserror::Error;

#[derive(Debug, Error)]
pub enum StorageError {
    #[error("file konfigurasi tidak ditemukan: {0}")]
    NotFound(String),
    #[error("gagal membaca I/O")]
    Io(#[from] std::io::Error),
}

// 2. Application error dengan anyhow::Context
use anyhow::{Context, Result};

fn load_config(path: &str) -> Result<String> {
    std::fs::read_to_string(path)
        .with_context(|| format!("gagal memuat config dari {path}"))
}
\`\`\`

Dengan pola ini, kode produksi bebas dari \`.unwrap()\` dan setiap error memberi jejak konteks yang jelas untuk debugging.`,

  "rust-closure-iterator-01": `

---

## Smart Pointers (\`Box\`, \`Rc\`, \`Deref\`, \`Drop\`) & Interior Mutability (\`Cell\`, \`RefCell\`)
Sebelum masuk ke \`Arc<Mutex<T>>\` di multithreading, kamu wajib menguasai fondasi **Smart Pointers & Interior Mutability** pada *single-thread*:

| Tipe | Kegunaan Utama | Pengecekan Aturan Borrow |
| :--- | :--- | :--- |
| **\`Box<T>\`** | Alokasi 1 nilai di Heap (wajib untuk tipe rekursif / trait object \`Box<dyn Trait>\`) | Compile-time |
| **\`Rc<T>\`** | *Reference Counted* — banyak pemilik (*shared ownership*) di 1 thread | Compile-time (read-only) |
| **\`Cell<T>\`** | Interior mutability untuk tipe \`Copy\` (tanpa borrow, langsung get/set) | Tanpa panic |
| **\`RefCell<T>\`** | Interior mutability untuk tipe non-\`Copy\` (\`borrow()\` / \`borrow_mut()\`) | **Runtime** (panic jika melanggar) |
| **\`Deref\` & \`Drop\`** | \`Deref\` memberi akses otomatis \`*ptr\`; \`Drop\` menjalankan RAII cleanup saat keluar scope | Otomatis |

\`\`\`rust
use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    // Pola klasik single-thread: Rc<RefCell<T>>
    let shared_log = Rc::new(RefCell::new(vec!["init".to_string()]));
    let worker_a = Rc::clone(&shared_log);
    let worker_b = Rc::clone(&shared_log);

    worker_a.borrow_mut().push("step-1".into());
    worker_b.borrow_mut().push("step-2".into());
    println!("{:?}", shared_log.borrow()); // ["init", "step-1", "step-2"]
}
\`\`\`

**Kapan pakai \`Rc<RefCell<T>>\` vs \`Arc<Mutex<T>>\`?** \`Rc/RefCell\` hanya untuk **1 thread** (lebih ringan, tidak implement \`Send\`); \`Arc/Mutex\` untuk **lintas thread**.`,

  "rust-trait-generics-01": `

---

## Rust Modern: Const Generics, Typestate Pattern & \`PhantomData\`
Tiga pola *zero-cost abstraction* yang sering muncul di kode Rust senior dan wawancara:

1. **Const Generics (\`const N: usize\`):** membuat ukuran array menjadi bagian dari tipe compile-time tanpa alokasi Heap:
\`\`\`rust
struct RingBuffer<T, const N: usize> {
    data: [T; N],
}
\`\`\`

2. **Typestate Pattern + \`PhantomData<State>\`:** memindahkan validasi urutan state dari runtime ke **compile-time**!
\`\`\`rust
use std::marker::PhantomData;

struct Draft;
struct Published;

struct Article<S> {
    title: String,
    _state: PhantomData<S>,
}

impl Article<Draft> {
    fn publish(self) -> Article<Published> {
        Article { title: self.title, _state: PhantomData }
    }
}
// Method send_newsletter() hanya didefinisikan pada impl Article<Published>
// -> mustahil mengirim artikel Draft secara tidak sengaja!
\`\`\``,

  "rust-testing-docs-01": `

---

## Property-Based Testing (\`proptest\`) & Fuzzing (\`cargo-fuzz\`)
Unit test biasa hanya menguji contoh input yang *kamu ingat*. Untuk parser, protokol, dan kode \`unsafe\`, gunakan:
- **\`proptest\`:** menghasilkan ratusan input acak otomatis untuk membuktikan *invariant* (mis. \`decode(encode(x)) == x\`) dan otomatis menyusutkan (*shrinking*) input gagal ke kasus terkecil.
- **\`cargo-fuzz\` (libFuzzer):** membombardir fungsi dengan jutaan mutasi byte per menit untuk menemukan *panic*, *integer overflow*, atau *crash* yang tak terpikirkan manusia:

\`\`\`rust
// fuzz/fuzz_targets/parse_json.rs
#![no_main]
use libfuzzer_sys::fuzz_target;

fuzz_target!(|data: &[u8]| {
    if let Ok(s) = std::str::from_utf8(data) {
        let _ = my_parser::parse(s); // tidak boleh pernah panic!
    }
});
\`\`\``,

  "rust-async-tokio-01": `

---

## Structured Concurrency di Tokio: \`JoinSet\`, \`select!\`, Cancellation & Backpressure
Menjalankan \`tokio::spawn\` tanpa melacak handle-nya bisa membocorkan task (*orphan tasks*). Di produksi, gunakan pola **Structured Concurrency**:
- **\`tokio::task::JoinSet\`:** mengelompokkan banyak async task dan otomatis membatalkan semuanya jika \`JoinSet\` di-drop.
- **\`tokio::select!\`:** menunggu beberapa future sekaligus (mis. request HTTP vs \`CancellationToken\` shutdown Ctrl+C).
- **Backpressure dengan \`tokio::sync::mpsc::channel(kapasitas)\`:** selalu pakai *bounded channel* (bukan \`unbounded_channel\`) agar produsen cepat otomatis melambat saat konsumen penuh — mencegah Out-of-Memory (OOM)!

\`\`\`rust
use tokio::task::JoinSet;
use tokio::time::{timeout, Duration};

async fn fetch_all(urls: Vec<String>) -> Vec<String> {
    let mut set = JoinSet::new();
    for url in urls {
        set.spawn(async move { format!("ok:{url}") });
    }
    let mut out = Vec::new();
    while let Ok(Some(Ok(res))) = timeout(Duration::from_secs(5), set.join_next()).await {
        out.push(res);
    }
    out
}
\`\`\``,

  // === TRACK K: CYBER SECURITY (6 deep enterprise upgrades) ===
  "cyber-k4-rekayasa-sosial-01": `

---

## Keamanan Email: SPF, DKIM, DMARC & Analisis Header
Di pekerjaan harian SOC/IT Security, memverifikasi keaslian email bukan sekadar melihat nama pengirim, melainkan memeriksa **3 catatan DNS otentikasi email** dan header asli (\`Show Original\`):

| Standar | Fungsi Inti | Contoh Record DNS |
| :--- | :--- | :--- |
| **SPF** | Daftar IP server mana saja yang sah mengirim email atas nama domain | \`v=spf1 include:_spf.google.com -all\` |
| **DKIM** | Tanda tangan kriptografis pada isi & header email agar tidak diubah di jalan | Public key di TXT \`selector._domainkey\` |
| **DMARC** | Kebijakan apa yang dilakukan penerima jika SPF & DKIM gagal (\`none\` / \`quarantine\` / \`reject\`) | \`v=DMARC1; p=reject; rua=mailto:dmarc@domain.com\` |

**Cara Cepat Membaca Header Email:**
1. Cek \`Authentication-Results:\` → pastikan \`spf=pass\`, \`dkim=pass\`, dan \`dmarc=pass\`.
2. Bandingkan \`From:\` dengan \`Return-Path:\` dan \`Reply-To:\` — penipu sering menyamarkan \`From:\` tetapi mengarahkan balasan ke domain gratis lain.
3. Telusuri header \`Received:\` dari **bawah ke atas** untuk melihat IP server pengirim pertama yang asli.`,

  "cyber-k8-kriptografi-01": `

---

## Realita Hash Cracking (\`hashcat\` / \`John the Ripper\`) — Kenapa MD5/SHA-256 Gagal untuk Password
Memahami cara kerja *offline password cracking* (hanya di lab milik sendiri!) membuatmu paham **mengapa pemilihan algoritma hash itu hidup-mati**:
- Pada GPU konsumer modern, **MD5 / SHA-256 polos** bisa ditebak **> 10 miliar kombinasi per detik** — password 8 karakter biasa jebol dalam hitungan menit lewat wordlist + aturan mutasi (*rule-based attack*).
- Sebaliknya, **Argon2id** (dengan parameter memori 64MB) dan **bcrypt** (cost 12+) memaksa GPU hanya bisa menebak **ratusan hingga ribuan kali per detik** — jutaan kali lebih mahal untuk dibobol!
- **Pelajaran defensif:** selain memakai Argon2id/bcrypt + salt unik, terapkan kebijakan **passphrase ≥ 16 karakter** + pengecekan daftar password bocor (*breached password check*) saat registrasi.`,

  "cyber-k10-keamanan-web-01": `

---

## Kedalaman Eksploitasi & Pertahanan Web Klasik
Selain daftar OWASP Top 10:2025, setiap praktisi AppSec & pentester wajib memahami mekanisme dan tambalan **6 celah web klasik berikut**:

| Celah | Mekanisme Serangan | Pola Tambalan Defensif |
| :--- | :--- | :--- |
| **SSRF** *(Server-Side Request Forgery)* | Menipu server agar mengakses URL internal (mis. \`http://169.254.169.254\` metadata cloud) | Allowlist domain/skema HTTPS, blokir rentang IP privat/link-local setelah DNS resolve |
| **XXE** *(XML External Entity)* | Parser XML memproses entitas eksternal untuk membaca file lokal (\`/etc/passwd\`) | Matikan DTD & external entities pada XML parser (atau gunakan JSON) |
| **SSTI** *(Server-Side Template Injection)* | Input user dirender langsung sebagai template (\`{{7*7}}\`) hingga eksekusi kode | Jangan pernah menyisipkan input user ke string template; selalu kirim sebagai variabel konteks |
| **Insecure Deserialization** | Mengirim objek serialized berbahaya (\`pickle.loads\`, Java ObjectInputStream) | Jangan pernah \`pickle.loads\` data dari klien; gunakan format data murni (JSON + skema Zod/Pydantic) |
| **Path Traversal / File Inclusion** | Mengirim \`../../etc/passwd\` pada parameter nama file | Normalisasi path (\`path.resolve\`), pastikan hasil tetap di dalam direktori dasar, atau pakai ID acak |
| **SQLi Lanjutan (Blind / Time-based)** | Menebak data bit per bit lewat respons boolean atau \`SLEEP(5)\` | Parameterized query secara konsisten di **semua** lapisan (termasuk \`ORDER BY\` via allowlist kolom) |`,

  "cyber-k12-devsecops-01": `

---

## Keamanan Rantai Pasok Software (*Supply Chain Security*)
Serangan modern sering tidak menargetkan aplikasimu secara langsung, melainkan **paket dependensi dan pipeline CI-nya**:
1. **Dependency Confusion:** penyerang mengunggah paket publik di npm/PyPI dengan nama yang sama persis dengan paket internal perusahaan, tetapi versi lebih tinggi (\`99.0.0\`). **Mitigasi:** pakai *scoped registry* (\`@perusahaan/pkg\`) dan kunci sumber registry.
2. **Typosquatting:** paket tiruan dengan salah ketik 1 huruf (mis. \`reqeusts\` bukannya \`requests\`). **Mitigasi:** tinjau setiap penambahan dependensi di PR & kunci \`package-lock.json\` / \`Cargo.lock\`.
3. **Artifact Tampering & SLSA:** verifikasi checksum/tanda tangan (Sigstore/Cosign) agar binary hasil build tidak disusupi sebelum deploy.
4. **Risiko Self-Hosted CI Runner:** jangan pernah menjalankan PR dari fork publik di *self-hosted runner* yang punya akses ke jaringan internal/cloud produksi — gunakan runner ephemeral terisolasi.`,

  "cyber-security-exp-17-threat-hunting-dan-detection-enginee": `

---

## Detection Engineering as Code: Aturan Sigma & Uji Atomic Red Team
Di tim SOC modern, aturan deteksi dikelola seperti kode (*Detection-as-Code*): disimpan di Git, direview lewat PR, diuji di CI, lalu dikonversi ke query SIEM (Elastic, Splunk, Sentinel) menggunakan **Sigma Rules (YAML)**:

\`\`\`yaml
title: Suspicious Encoded PowerShell Execution
id: 9f4e2a10-archforge-demo-001
status: stable
logsource:
  category: process_creation
  product: windows
detection:
  selection:
    Image|endswith: '\\powershell.exe'
    CommandLine|contains:
      - ' -enc '
      - ' -EncodedCommand '
  condition: selection
level: high
tags:
  - attack.execution
  - attack.t1059.001
\`\`\`

**Validasi Deteksi:** gunakan **Atomic Red Team** di lab VM terisolasi untuk mensimulasikan teknik MITRE ATT&CK tertentu (mis. \`T1059.001\`) dan pastikan aturan Sigma benar-benar memicu alert di SIEM tanpa *false positive* berlebihan.`,

  "cyber-security-exp-19-keamanan-active-directory-dan-identitas-": `

---

## Active Directory Enterprise Mendalam (Konteks Kerja #1 Junior SOC & Pentest)
Mayoritas perusahaan besar menjalankan **Active Directory (AD)**. Memahami cara kerjanya membuatmu mampu menutup jalur eskalasi hak akses sebelum penyerang mencapai *Domain Admin*:

### 1. Autentikasi: Kerberos vs NTLM, LDAP & GPO
- **Kerberos:** protokol berbasis tiket (AS-REQ → **TGT** → TGS-REQ → **Service Ticket**). Lebih aman dari NTLM, tetapi tetap bisa disalahgunakan jika konfigurasi lemah.
- **NTLM:** protokol lama berbasis challenge-response — rentan *NTLM Relay* & *Pass-the-Hash*; target hardening adalah menonaktifkan NTLMv1 dan membatasi NTLM.
- **LDAP & GPO:** LDAP menyimpan struktur direktori user/grup/komputer; **GPO (Group Policy Object)** mendistribusikan kebijakan keamanan ke seluruh komputer domain.

### 2. Jalur Serangan AD Klasik & Cara Menutupnya (Defensif)
| Teknik Serangan | Cara Kerja Singkat | Pertahanan Wajib (Hardening) |
| :--- | :--- | :--- |
| **Kerberoasting** | Meminta Service Ticket (TGS) untuk akun layanan (SPN) lalu menebak hash-nya offline | Gunakan **gMSA** (password acak panjang otomatis) atau password ≥ 25 karakter + AES-256 |
| **AS-REP Roasting** | Menargetkan akun yang mematikan *Kerberos Pre-Authentication* | Pastikan *Do not require Kerberos preauthentication* **selalu mati** |
| **DCSync** | Akun dengan izin replikasi (\`DS-Replication-Get-Changes-All\`) meniru Domain Controller untuk menyedot hash | Audit & cabut izin replikasi dari akun non-DC; pantau Event ID \`4662\` |
| **AD CS Misconfiguration** | Template sertifikat terlalu longgar (mis. ESC1) memungkinkan pemalsuan identitas Domain Admin | Audit template AD CS (*Locksmith/Certify*), matikan *Enrollee Supplies Subject* yang tak perlu |

### 3. Audit Jalur Serangan dengan BloodHound (Defensif)
Tim Blue Team menggunakan **BloodHound** (graf relasi grup, ACL, dan sesi login) untuk menemukan *shortest path to Domain Admin*, lalu memutus rantai izin berlebih memakai **Tiering Model** (Tier 0 DC/AD terpisah total dari workstation user).`,
};
