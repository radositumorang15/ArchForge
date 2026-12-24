/**
 * Track K — Cyber Security (16 Modul dalam 4 Level, Fokus Pertahanan)
 * Sesuai docs/KURIKULUM_CYBER_SECURITY.md
 */
export const CYBER_GUIDES: Record<string, string> = {
  "cyber-k1-pengantar-01": `## Peta Dunia Keamanan Siber (CIA Triad)
Keamanan siber bukan tentang menjadi "hacker misterius", melainkan melindungi sistem dan data manusia agar tetap aman dipakai sehari-hari. Seluruh keputusan keamanan bertumpu pada **CIA Triad**:

| Pilar | Arti Sederhana | Contoh Pelanggaran |
| :--- | :--- | :--- |
| **Confidentiality** (Kerahasiaan) | Hanya pihak berwenang yang boleh melihat data | Database pelanggan bocor ke forum gelap |
| **Integrity** (Keutuhan) | Data tidak diubah diam-diam tanpa izin | Harga barang di toko online diubah penyerang dari Rp1.000.000 menjadi Rp1 |
| **Availability** (Ketersediaan) | Sistem tetap bisa diakses saat dibutuhkan | Server tumbang 6 jam akibat serangan DDoS atau ransomware |

## Rumus Risiko: Aset × Ancaman × Kerentanan
- **Aset (*Asset*):** sesuatu yang bernilai (data pelanggan, saldo kasir, reputasi, server).
- **Kerentanan (*Vulnerability*):** kelemahan pada sistem (password lemah, library lama belum di-update, port DB terbuka).
- **Ancaman (*Threat*):** pihak/kejadian yang bisa memanfaatkan kerentanan (penipu phishing, ransomware, human error).
- **Risiko (*Risk*):** dampak × kemungkinan ancaman mengeksploitasi kerentanan pada aset.

## Peran di Industri Cyber Security
- **Blue Team / SOC:** memantau log, mendeteksi serangan, dan merespons insiden.
- **AppSec / DevSecOps:** membantu developer menulis kode aman & memasang pemeriksaan di CI/CD.
- **GRC (Governance, Risk, Compliance):** kebijakan, audit ISO 27001, kepatuhan UU PDP.
- **Red Team / Pentester Berizin:** menguji pertahanan secara legal dengan izin tertulis.

> **Praktik K1:** Bayangkan sebuah toko online kecil. Tuliskan 3 aset terpentingnya (mis. data pelanggan, akun admin, server kasir), 1 ancaman per aset, lalu urutkan mana yang risikonya paling tinggi.`,

  "cyber-k2-etika-hukum-01": `## Aturan Main: Izin Tertulis & Batas Cakupan (*Scope*)
Di dunia cyber security profesional, **perbedaan antara profesional dan pelaku kriminal hanya satu: izin tertulis dan batas cakupan (*Rules of Engagement*)**.

Sebelum menyentuh sistem apa pun untuk pengujian, pastikan 3 hal ini selalu ada secara tertulis:
1. **Siapa pemilik sah sistem** yang memberi izin.
2. **Scope tegas:** domain/IP mana yang boleh diuji dan mana yang dilarang (*out of scope*).
3. **Batas teknik:** tidak boleh merusak data, tidak boleh DDoS, dan tidak boleh mengambil data pribadi pengguna lain.

## Regulasi Kunci di Indonesia
- **UU ITE:** melarang akses ilegal tanpa hak (Pasal 30), penyadapan ilegal (Pasal 31), dan pengubahan/perusakan sistem elektronik (Pasal 32–33). Niat "cuma mau bantu cek celah" tanpa izin tetap melanggar hukum!
- **UU PDP (UU No. 27 Tahun 2022):** mengatur kewajiban pengendali data melindungi data pribadi warga (NIK, email, alamat, biometrik) dan kewajiban notifikasi maksimal 3×24 jam saat terjadi kebocoran data.

## Pelaporan Bertanggung Jawab (*Responsible Disclosure*)
Jika kamu tidak sengaja melihat celah (misalnya URL publik yang menampilkan data sensitif):
1. **Berhenti segera** — jangan mengunduh seluruh database atau mengeksplorasi lebih dalam.
2. Catat bukti minimal (URL, waktu, dampak ringkas).
3. Laporkan secara privat ke kontak keamanan resmi (\`security.txt\` / email resmi) dan beri waktu wajar untuk perbaikan.

> **Prinsip ArchForge:** Semua lab praktik di sini berjalan di target tiruan terisolasi. Jangan pernah menguji situs atau server orang lain tanpa izin tertulis.`,

  "cyber-k3-keamanan-diri-01": `## Benteng Pertama: Keamanan Akun Pribadi
Sebelum mengamankan server perusahaan, seorang engineer wajib mengamankan identitas digitalnya sendiri. Kebocoran akun pribadi developer (GitHub, email, cloud) sering menjadi gerbang utama peretasan perusahaan.

## 1. Passphrase & Password Manager
- **Lupakan password rumit pendek** seperti \`P@ss123!\` — komputer menebaknya dalam hitungan detik.
- **Gunakan Passphrase panjang** (≥ 16 karakter, 4–5 kata acak) atau password acak 20+ karakter yang **berbeda untuk setiap situs**.
- Simpan di **Password Manager** (mis. Bitwarden, 1Password, KeePassXC) agar kamu cukup menghafal 1 master passphrase kuat.

## 2. Multi-Factor Authentication (MFA)
Urutan kekuatan MFA dari paling lemah ke paling kuat:
1. **SMS OTP** *(rentan SIM swap & phishing)* — lebih baik dari tanpa MFA, tapi hindari untuk akun kritis.
2. **Aplikasi Authenticator (TOTP)** *(mis. Aegis, Google/Ente Auth)* — kode berubah tiap 30 detik secara lokal.
3. **Passkey / FIDO2 Hardware Key** — **terkuat & tahan phishing**, karena terikat secara kriptografis pada domain situs asli.

## 3. Update & Strategi Backup 3-2-1
Ransomware bisa mengenkripsi seluruh laptop dalam 2 menit. Solusi paling ampuh adalah **Backup 3-2-1**:
- **3** salinan data (1 asli + 2 cadangan)
- Di **2** jenis media berbeda (mis. SSD lokal + cloud terenkripsi)
- Minimal **1** salinan disimpan **offsite / offline** (tidak selalu terhubung agar tidak ikut terenkripsi).`,

  "cyber-k4-rekayasa-sosial-01": `## Kenapa Manusia Menjadi Target Termudah?
**Rekayasa sosial (*Social Engineering*)** tidak menyerang kode atau firewall, melainkan memanipulasi emosi manusia: **panik, terburu-buru, takut, atau tergiur hadiah**.

## Modus Penipuan Paling Sering di Indonesia
1. **Phishing Email:** mengatasnamakan bank, pajak, atau HRD dengan domain mirip (*typosquatting*), mis. \`bank-resmi-verif.xyz\` bukannya \`bankresmi.co.id\`.
2. **File APK Palsu (WhatsApp):** berkedok *Undangan Pernikahan*, *Resi Paket Kurir*, atau *Surat Tilang* berekstensi \`.apk\`. Jika dipasang, malware meminta izin baca SMS untuk mencuri OTP m-banking!
3. **Smishing & Vishing (Telepon):** penelepon mengaku petugas bank menakut-nakuti "ada transaksi Rp15 juta" lalu meminta kode OTP untuk "pembatalan".
4. **QR Palsu (*Quishing*):** stiker QRIS atau QR login palsu yang ditempel menimpa QR asli di tempat umum.

## Checklist 5 Detik Sebelum Klik
- **Cek pengirim & domain asli** (bukan hanya nama tampilan).
- **Waspadai rasa terburu-buru** ("Akun diblokir dalam 10 menit!").
- **Jangan pernah instal \`.apk\` dari chat** — selalu gunakan Play Store / App Store resmi.
- **Verifikasi lewat kanal terpisah:** tutup telepon/chat, lalu hubungi nomor resmi yang kamu cari sendiri.

> Coba langsung **Inbox Phishing Live** di halaman Track K untuk melatih refleksmu mendeteksi penipuan secara real-time!`,

  "cyber-k5-jaringan-security-01": `## Jaringan dari Kacamata Pertahanan
Setiap serangan jarak jauh melewati jaringan. Memahami jalur paket membuatmu tahu **di mana harus menutup pintu dan memantau anomali**.

## Port Umum & Risiko Eksposur
| Port | Layanan | Boleh Terbuka ke Internet? |
| :--- | :--- | :--- |
| \`443\` | HTTPS (Web/API terenkripsi) | Ya (lewat Reverse Proxy/CDN) |
| \`22\` | SSH (Admin server) | Hanya lewat kunci SSH + dibatasi IP/VPN |
| \`5432 / 3306\` | PostgreSQL / MySQL | **TIDAK!** Wajib private/localhost |
| \`6379\` | Redis Cache | **TIDAK!** Wajib private + auth |

## 4 Lapisan Pertahanan Jaringan
1. **Firewall Default-Deny:** blokir semua koneksi masuk secara bawaan, lalu buka hanya port yang benar-benar diperlukan (mis. 443).
2. **TLS (HTTPS):** mengenkripsi isi komunikasi agar penyadap di Wi-Fi publik tidak bisa membaca token/password, sekaligus memverifikasi identitas server lewat sertifikat.
3. **NAT & Segmentasi:** memisahkan jaringan publik (web server) dari jaringan privat (database & internal worker).
4. **VPN (WireGuard / Tailscale):** membuat terowongan terenkripsi untuk mengakses layanan admin internal tanpa membukanya ke internet publik.

## Membaca Tangkapan Paket Dasar
Di alat seperti \`tcpdump\` atau Wireshark, pola SYN flood terlihat dari ratusan paket \`[S]\` (SYN) beruntun ke banyak port berbeda (*port scanning*) dari satu IP sumber dalam hitungan detik.`,

  "cyber-k6-os-hardening-01": `## Hardening OS: Perkecil Permukaan Serang (*Attack Surface*)
Server Linux/Windows bawaan sering terlalu longgar. **Hardening** berarti mematikan layanan tak terpakai, membatasi hak akses, dan memastikan log tercatat rapi.

## Prinsip Least Privilege & Izin File Linux
Jangan pernah menjalankan aplikasi web sebagai \`root\`. Buat user khusus dengan hak minimum, lalu atur izin file sensitif:
\`\`\`bash
# Kunci privat SSH hanya boleh dibaca pemilik (rw-------)
chmod 600 ~/.ssh/id_ed25519

# File .env rahasia hanya milik user aplikasi
chmod 600 /srv/app/.env

# Cek port dan service yang sedang mendengarkan
ss -tulnp
\`\`\`

## Hardening SSH Wajib (Hati-hati Terkunci!)
Sebelum mengubah \`/etc/ssh/sshd_config\`, **pastikan login SSH key sudah berhasil di terminal kedua** dan port SSH diizinkan di firewall:
\`\`\`ini
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
MaxAuthTries 3
\`\`\`

## Di Mana Mencari Bukti? (Log Penting)
- **Linux:** \`/var/log/auth.log\` (login SSH & sudo), \`journalctl -u nginx\`, \`/var/log/syslog\`.
- **Windows:** Event Viewer → *Security Logs* (Event ID \`4624\` login sukses, \`4625\` login gagal, \`4688\` proses baru).
- Aktifkan **unattended-upgrades** (Linux) / Windows Update otomatis agar celah kernel & OpenSSL segera tertutup.`,

  "cyber-k7-scripting-01": `## Otomasi Pertahanan dengan Python & Bash
Analis keamanan tidak membaca puluhan ribu baris log dengan mata telanjang. Dengan 15–20 baris Python, kamu bisa mendeteksi serangan brute-force dan perubahan file mencurigakan secara otomatis.

## 1. Parsing Log SSH untuk Deteksi Brute-Force
\`\`\`python
import re
from collections import Counter

logs = [
    "Failed password for root from 192.168.1.50 port 51200",
    "Failed password for admin from 192.168.1.50 port 51201",
    "Accepted publickey for deploy from 10.0.0.2 port 40100",
    "Failed password for root from 192.168.1.50 port 51202",
]

ip_pattern = re.compile(r"from (\\d+\\.\\d+\\.\\d+\\.\\d+)")
failed_ips = Counter()

for line in logs:
    if "Failed password" in line:
        m = ip_pattern.search(line)
        if m:
            failed_ips[m.group(1)] += 1

for ip, count in failed_ips.items():
    if count >= 3:
        print(f"[ALERT] Dugaan brute-force dari {ip} ({count}x gagal)")
\`\`\`

## 2. File Integrity Monitoring (FIM) dengan SHA-256
\`\`\`python
import hashlib

def sha256_text(content: str) -> str:
    return hashlib.sha256(content.encode("utf-8")).hexdigest()

baseline = sha256_text("PermitRootLogin no\\n")
current  = sha256_text("PermitRootLogin yes\\n")
print("Utuh?" , baseline == current)  # False — langsung terdeteksi!
\`\`\`

Kombinasi skrip kecil ini + cronjob sudah menjadi fondasi deteksi dini yang sangat berguna di server nyata.`,

  "cyber-k8-kriptografi-01": `## Jangan Tertukar: Encoding vs Hashing vs Enkripsi!
Salah satu sumber celah keamanan paling fatal di dunia nyata adalah mencampuradukkan 3 konsep ini:

| Konsep | Tujuan | Bisa Dibalik? | Contoh |
| :--- | :--- | :--- | :--- |
| **Encoding** | Mengubah format agar aman dikirim | **Ya, oleh siapa saja** (tanpa kunci) | Base64, URL encoding |
| **Hashing** | Sidik jari data satu arah (*integrity*) | **Tidak** (satu arah) | SHA-256, Argon2id |
| **Enkripsi** | Menjaga kerahasiaan data | **Ya, hanya dengan kunci** | AES-256-GCM (simetris), RSA/Ed25519 (asimetris) |

## Cara Benar Menyimpan Password: Salt + Argon2id / bcrypt
- Jangan pernah pakai **Base64** (itu bukan enkripsi!) atau **MD5 / SHA-256 polos** (GPU modern bisa menebak miliaran hash SHA-256 per detik!).
- Gunakan **Argon2id** atau **bcrypt** yang sengaja lambat, *memory-hard*, dan otomatis menyertakan **salt acak unik** per pengguna sehingga dua user dengan password sama tetap punya hash berbeda.

## Enkripsi Simetris, Asimetris & TLS
- **Simetris (AES-256-GCM):** 1 kunci yang sama untuk enkripsi & dekripsi — sangat cepat untuk data besar.
- **Asimetris (RSA / X25519 / Ed25519):** pasangan *Public Key* & *Private Key* — dipakai untuk pertukaran kunci dan tanda tangan digital (*digital signature*).
- **TLS (HTTPS):** menggabungkan keduanya! Sertifikat X.509 memverifikasi server via kriptografi asimetris, lalu menyepakati kunci sesi simetris AES untuk trafik cepat.`,

  "cyber-k9-iam-01": `## Autentikasi (AuthN) vs Otorisasi (AuthZ)
- **Autentikasi (AuthN):** memverifikasi *siapa* pengguna tersebut (login email+password, Passkey, OIDC).
- **Otorisasi (AuthZ):** menentukan *apa yang boleh dilakukan* pengguna tersebut (RBAC / ABAC).

Kesalahan paling sering di aplikasi kasir atau toko: developer mengecek user sudah login (AuthN), tapi lupa mengecek apakah rolenya \`admin\` atau \`kasir\` (AuthZ)!

## Merancang RBAC yang Bersih
| Role | Lihat Produk | Buat Transaksi | Ubah Harga | Hapus Laporan |
| :--- | :---: | :---: | :---: | :---: |
| \`kasir\` | ✅ | ✅ | ❌ | ❌ |
| \`manager\` | ✅ | ✅ | ✅ | ❌ |
| \`admin\` | ✅ | ✅ | ✅ | ✅ |

## Session Cookie vs JWT
- **Session Cookie (\`HttpOnly; Secure; SameSite=Lax\`):** paling aman untuk aplikasi web karena tidak bisa dibaca JavaScript (tahan pencurian XSS) dan sesi bisa langsung dicabut di server saat logout.
- **JWT:** cocok untuk token berumur pendek (5–15 menit) antar-layanan. Jangan simpan rahasia di payload JWT (payload hanya Base64, bukan terenkripsi!), dan selalu verifikasi signature + \`exp\`.

## OAuth 2.0, OIDC & Passkey
- **OAuth 2.0** = delegasi izin akses (*Access Token*).
- **OpenID Connect (OIDC)** = lapisan identitas di atas OAuth 2.0 (*ID Token*).
- **Passkey (WebAuthn/FIDO2)** = login modern tanpa password yang tahan phishing.`,

  "cyber-k10-keamanan-web-01": `## OWASP Top 10:2025 — Peta Pertahanan Web Modern
Hampir semua peretasan aplikasi web bermula dari 10 pola klasik ini. Berikut ringkasan lengkap **OWASP Top 10:2025** beserta pola tambalannya:

| Kode | Kategori (OWASP Top 10:2025) | Latihan & Pola Pertahanan |
| :--- | :--- | :--- |
| **A01** | **Broken Access Control** | Selalu verifikasi kepemilikan data & role di server (\`WHERE id=$1 AND user_id=$2\`) |
| **A02** | **Security Misconfiguration** | Matikan debug mode/default password, tutup direktori listing, pasang security headers |
| **A03** | **Software Supply Chain Failures** | Kunci versi (\`package-lock.json\` / \`Cargo.lock\`), pindai dependensi & SBOM di CI |
| **A04** | **Cryptographic Failures** | Wajib HTTPS/TLS, simpan password dengan Argon2id/bcrypt, jangan hardcode secret |
| **A05** | **Injection** | Wajib **Parameterized Query** (\`$1, $2\`), hindari merangkai string SQL/shell mentah |
| **A06** | **Insecure Design** | Threat modeling sejak awal (mis. token reset password sekali pakai & kedaluwarsa 15m) |
| **A07** | **Authentication Failures** | Rate limit brute-force, MFA/Passkey, rotasi session ID setelah login |
| **A08** | **Software or Data Integrity Failures** | Verifikasi signature update/webhook (HMAC) dan hindari deserialisasi data tak tepercaya |
| **A09** | **Security Logging and Alerting Failures** | Catat login gagal, perubahan role, akses ditolak; kirim alert tanpa mencatat password |
| **A10** | **Mishandling of Exceptional Conditions** | Tangani error dengan rapi; jangan kirim stack trace/SQL error mentah ke browser |

## Contoh Tambalan Cepat: SQL Injection (A05)
\`\`\`python
# BURUK — rentan SQL Injection (' OR '1'='1)
cursor.execute(f"SELECT * FROM users WHERE email = '{email}'")

# AMAN — Parameterized Query
cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
\`\`\`

## XSS, CSRF & Security Headers Wajib
- **XSS:** selalu escape output HTML, hindari \`dangerouslySetInnerHTML\` pada input user, pasang **Content-Security-Policy (CSP)**.
- **CSRF:** gunakan cookie \`SameSite=Lax\` (atau \`Strict\`) + verifikasi Origin/CSRF token.
- **Header wajib:** \`Strict-Transport-Security\`, \`X-Content-Type-Options: nosniff\`, \`X-Frame-Options: DENY\`.`,

  "cyber-k11-api-mobile-01": `## Keamanan API: Tutup BOLA, Rate Limit & Validasi Ketat
API modern adalah tulang punggung aplikasi web dan mobile. Tiga pertahanan wajib di setiap endpoint:
1. **Cegah BOLA / IDOR (Otorisasi per Objek):** jangan pernah percaya \`user_id\` yang dikirim dari body klien! Ambil \`user_id\` dari sesi/JWT yang terverifikasi di server lalu filter query:
   \`SELECT * FROM orders WHERE id = $1 AND user_id = $2\`.
2. **Rate Limiting & Pagination:** batasi request per IP/user (mis. 60 req/menit) dan wajibkan \`LIMIT\` agar penyerang tidak bisa menguras seluruh tabel atau melakukan brute-force OTP.
3. **Validasi Skema & Cegah Mass Assignment:** gunakan Zod / Pydantic untuk hanya menerima field yang diizinkan (jangan sampai user bisa menyisipkan \`"role": "admin"\` di JSON update profil!).

## Keamanan Mobile (Flutter & Android)
- **Jangan pernah menaruh API secret/admin key di kode Flutter/Kotlin!** File APK/IPA bisa di-decompile siapa saja dalam 10 detik. Letakkan secret di backend proxy.
- **Penyimpanan Lokal Aman:** simpan token login di **\`flutter_secure_storage\`** (Android Keystore / iOS Keychain), bukan \`SharedPreferences\` polos.
- **Jaringan Aman:** wajib HTTPS, matikan \`usesCleartextTraffic\` di AndroidManifest, dan pertimbangkan certificate pinning untuk aplikasi finansial.

> **Praktik K11:** Lakukan *Security PR Review* di lab interaktif di bawah untuk menangkap bug BOLA dan kebocoran token sebelum merge!`,

  "cyber-k12-devsecops-01": `## Shift-Left Security: DevSecOps di Pipeline CI/CD
Menemukan celah keamanan saat fase desain atau Pull Request biayanya 10–100× lebih murah dibanding saat aplikasi sudah di produksi.

## 1. Threat Modeling dengan STRIDE
Sebelum menulis kode fitur baru, tanyakan 6 huruf **STRIDE**:
- **S**poofing (bisakah seseorang menyamar jadi user lain?)
- **T**ampering (bisakah data diubah di tengah jalan?)
- **R**epudiation (bisakah pelaku menyangkal aksinya karena tidak ada audit log?)
- **I**nformation Disclosure (bisakah data sensitif bocor di response/log?)
- **D**enial of Service (bisakah endpoint dibuat hang/macet?)
- **E**levation of Privilege (bisakah user biasa naik jadi admin?)

## 2. Lapisan Pemeriksaan Otomatis di CI/CD
| Tahap | Alat Contoh | Apa yang Dicegah |
| :--- | :--- | :--- |
| **Secret Scanning** | Gitleaks, TruffleHog | API key / password ikut ter-commit ke Git |
| **SAST** | Semgrep, CodeQL | Pola kode rentan (SQLi, XSS, eval) |
| **SCA & SBOM** | \`npm audit\`, \`cargo-audit\`, Syft/Trivy | Dependensi pihak ketiga ber-CVE kritis |
| **DAST** | OWASP ZAP | Celah runtime & misconfiguration di staging |

Dengan **SBOM (Software Bill of Materials)**, saat muncul kerentanan besar baru (seperti Log4Shell), tim bisa tahu dalam hitungan menit aplikasi mana saja yang terdampak.`,

  "cyber-k13-cloud-container-01": `## Shared Responsibility Model di Cloud
Kesalahan pola pikir paling umum: *"Kita sudah pakai AWS/GCP/Netlify/Neon, jadi pasti sudah aman."*
Padahal berlaku **Shared Responsibility Model**:
- **Penyedia Cloud:** mengamankan fisik data center, hardware, dan hypervisor (*Security OF the Cloud*).
- **Tim Kita:** mengamankan IAM, secrets, konfigurasi bucket/firewall, kode aplikasi, dan data pelanggan (*Security IN the Cloud*).

## 3 Kebocoran Cloud Paling Sering & Cara Menutupnya
1. **IAM Terlalu Luas (\`*\`):** ganti wildcard admin dengan prinsip *least privilege* dan gunakan peran sementara (*short-lived credentials / OIDC*) daripada access key statis.
2. **Storage Bucket Publik:** aktifkan *Block Public Access* secara default; gunakan *pre-signed URL* berbatas waktu untuk file privat.
3. **Secrets Hardcoded:** simpan rahasia di Secrets Manager / Environment Variables terenkripsi, bukan di repo atau image Docker.

## Hardening Docker & Kubernetes Dasar
\`\`\`dockerfile
# Multi-stage build + image minimal + NON-ROOT user
FROM node:22-alpine AS runner
RUN addgroup -S app && adduser -S app -G app
USER app
WORKDIR /app
COPY --from=builder --chown=app:app /app/dist ./dist
CMD ["node", "dist/server.js"]
\`\`\`
- Pindai image dengan **Trivy** di CI sebelum deploy.
- Di Kubernetes: matikan \`privileged: true\`, aktifkan \`readOnlyRootFilesystem: true\`, dan batasi trafik antar-pod dengan **NetworkPolicy**.`,

  "cyber-k14-deteksi-respons-01": `## Deteksi & Respons Insiden (Blue Team / SOC)
Tidak ada sistem yang 100% kebal. Keunggulan organisasi yang matang ada pada **MTTD (*Mean Time to Detect*)** dan **MTTR (*Mean Time to Respond*)**.

## Perangkat Inti SOC
- **SIEM** *(Wazuh, Elastic, Splunk)*: mengumpulkan & mengkorelasikan log dari server, firewall, cloud, dan aplikasi untuk memicu alert.
- **IDS / IPS:** mendeteksi (IDS) atau langsung memblokir (IPS) pola lalu lintas jaringan mencurigakan.
- **EDR:** memantau proses, file, dan perilaku mencurigakan di laptop/server (*endpoint*).
- **MITRE ATT&CK:** kamus standar taktik dan teknik penyerang (Initial Access → Persistence → Lateral Movement → Exfiltration) untuk menyusun aturan deteksi.

## 6 Tahap Incident Response (NIST)
1. **Preparation:** siapkan playbook, kontak darurat, backup teruji, dan logging terpusat sebelum insiden terjadi.
2. **Detection & Analysis:** verifikasi alert (pisahkan *false positive* dari insiden nyata) dan susun kronologi (*timeline*).
3. **Containment:** isolasi host/akun terdampak agar serangan berhenti menyebar — **jangan langsung format** agar bukti tidak hilang!
4. **Eradication:** hapus malware, tutup celah awal, dan putar (*rotate*) semua kunci/password yang mungkin bocor.
5. **Recovery:** pulihkan dari backup bersih lalu pantau ketat.
6. **Lessons Learned:** lakukan post-mortem tanpa menyalahkan individu (*blameless*) dan perkuat deteksi.`,

  "cyber-k15-tata-kelola-01": `## Tata Kelola, Risiko & Kepatuhan (GRC)
Anggaran dan waktu tim engineering selalu terbatas. **GRC (*Governance, Risk, and Compliance*)** memastikan pertahanan selaras dengan tujuan bisnis dan regulasi.

## Menyusun Risk Register
Setiap risiko dinilai dengan **Likelihood (1–5) × Impact (1–5)**:
| Risiko | Kemungkinan | Dampak | Skor | Strategi |
| :--- | :---: | :---: | :---: | :--- |
| Kebocoran DB pelanggan | 3 | 5 | **15 (Kritis)** | **Mitigate** (enkripsi, IAM, audit) |
| Server down saat promo | 3 | 4 | **12 (Tinggi)** | **Mitigate** (auto-scale, BCP) |
| Kerugian finansial siber besar | 2 | 5 | **10 (Tinggi)** | **Transfer** (asuransi siber) |

Empat respon risiko: **Mitigate** (kurangi), **Transfer** (alihkan), **Avoid** (hindari fitur berisiko), atau **Accept** (terima secara sadar oleh manajemen).

## Framework Standar Industri
- **NIST CSF 2.0 (6 Fungsi):** *Govern → Identify → Protect → Detect → Respond → Recover*.
- **ISO/IEC 27001:** standar internasional Sistem Manajemen Keamanan Informasi (SMKI/ISMS) yang sering menjadi syarat kerja sama enterprise & perbankan.
- **BCP & DRP:** rencana kelangsungan bisnis dengan target jelas **RTO** (*seberapa cepat pulih*) dan **RPO** (*maksimal berapa menit data boleh hilang*).`,

  "cyber-k16-pengujian-karier-01": `## Pengujian Berizin, CVSS & Laporan Profesional
Pengujian penetrasi (*pentest*) yang etis selalu mengikuti alur: **Perizinan & Scope → Recon → Identifikasi Celah → Verifikasi Dampak Minimal → Penilaian CVSS → Laporan & Retest**.

- **CVSS (0.0 – 10.0):** mengukur tingkat keparahan teknis (Low, Medium, High, Critical) berdasarkan kemudahan eksploitasi dan dampaknya pada CIA Triad.
- **Laporan yang Baik:** mencakup *Ringkasan Eksekutif* (untuk manajemen), *Langkah Reproduksi* yang jelas, *Dampak Bisnis*, dan *Rekomendasi Tambalan Kode* yang langsung bisa dikerjakan developer.

## Keamanan AI Modern & Prompt Injection
Aplikasi yang memakai LLM/AI Agent membawa kelas risiko baru (**OWASP Top 10 for LLM**):
1. **Prompt Injection (Direct & Indirect):** teks tersembunyi di web/dokumen yang membajak instruksi sistem AI.
2. **Kebocoran Data Sensitif:** AI tanpa sengaja membocorkan data user lain dari RAG/context.
3. **Excessive Agency:** AI agent diberi izin tulis/hapus database tanpa konfirmasi manusia (*human-in-the-loop*).
- **Pertahanan AI:** perlakukan seluruh output LLM sebagai input tak tepercaya, terapkan *least privilege* pada tool AI, dan wajibkan konfirmasi untuk aksi berdampak besar.

## Memilih Jalur Spesialisasi Karier
- **Blue Team / SOC:** investigasi log & respons insiden (*Security+, CySA+*).
- **AppSec / DevSecOps:** cocok jika suka ngoding (*CSSLP*).
- **Cloud Security:** arsitektur IAM & container (*AWS/Azure Security*).
- **Pentest:** suka teka-teki & CTF (*eJPT, OSCP*).
- **GRC:** tata kelola, risiko & audit (*ISO 27001, CISA*).`,
};
