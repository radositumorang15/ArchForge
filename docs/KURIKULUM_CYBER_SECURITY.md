# Kurikulum Cyber Security ArchForge

Dec 24, 2026 · @Rado

Track K membawa pemula sampai siap magang atau junior, dengan fokus pertahanan: 16 modul dalam 4 level, plus lab, proyek, dan ujian.

## Aturan main

- **Prasyarat:** Track 0 (terminal, jaringan) dan dasar Python.
- **Lab:** hanya target tiruan yang terisolasi, tanpa akses ke sistem asli.
- **Etika:** materi pengujian selalu meminta izin tertulis dan batas cakupan.
- **Alur tiap materi:** tebak, coba, lihat akibat, penjelasan, kuis.

## Level 1: Pemula

| Modul | Materi | Praktik | Fitur seru |
| --- | --- | --- | --- |
| K1 Pengantar | CIA triad; aset, ancaman, kerentanan, risiko; jenis penyerang; peran di industri | Petakan risiko sebuah toko online | Kartu Geser Ancaman |
| K2 Etika dan Hukum | UU ITE, UU PDP, izin dan cakupan, pelaporan bertanggung jawab | Nilai kasus: boleh atau tidak | Pengadilan Mini |
| K3 Keamanan Diri | Password dan passphrase, password manager, MFA, update, backup 3-2-1 | Audit keamanan akun sendiri | Skor Benteng |
| K4 Rekayasa Sosial | Phishing, smishing, penipuan telepon, pretexting, file APK palsu, QR palsu | Tandai ciri penipuan | Detektif Pesan |
| K5 Jaringan untuk Security | TCP/IP, port, DNS, HTTP/TLS, NAT, VPN, firewall, Wi-Fi | Baca tangkapan paket contoh | Penjaga Gerbang |

## Level 2: Dasar Teknis

| Modul | Materi | Praktik | Fitur seru |
| --- | --- | --- | --- |
| K6 Linux dan Windows | User, grup, izin, proses, service, log, hardening dasar | Perbaiki server yang salah konfigurasi | Escape Room Terminal |
| K7 Scripting | Python dan Bash untuk parsing log, cek integritas file, otomasi | Skrip pencari login gagal | Robot Analis |
| K8 Kriptografi | Encoding vs hashing vs enkripsi, salt, simetris, asimetris, tanda tangan, sertifikat, TLS | Simpan password dengan Argon2 atau bcrypt | Brankas Kunci |
| K9 Identitas dan Akses | Autentikasi, otorisasi, RBAC, sesi, cookie, JWT, OAuth 2.0, OIDC, passkey | Rancang hak akses aplikasi kasir | Satpam Pintu |

## Level 3: Membangun dan Bertahan

| Modul | Materi | Praktik | Fitur seru |
| --- | --- | --- | --- |
| K10 Keamanan Web | OWASP Top 10:2025 (rincian di bawah), CSRF, XSS, header keamanan | Temukan lalu tambal celah di app latihan | Perbaiki Celah |
| K11 API dan Mobile | Otorisasi per objek, rate limit, validasi, penyimpanan aman di Flutter dan Android, rahasia di app | Amankan API dan app contoh | Review PR |
| K12 DevSecOps | Threat modeling STRIDE, code review, SAST, DAST, pemindaian dependensi dan rahasia, SBOM | Pasang pemeriksaan di pipeline CI | Pabrik Rilis Aman |
| K13 Cloud dan Container | Shared responsibility, IAM, secrets, jaringan cloud, Docker, Kubernetes dasar | Perbaiki konfigurasi yang terbuka | Tutup Kebocoran |

## Level 4: Operasi dan Karier

| Modul | Materi | Praktik | Fitur seru |
| --- | --- | --- | --- |
| K14 Deteksi dan Respons | SIEM, IDS/IPS, EDR, MITRE ATT&CK, jenis malware dan gejalanya, tahapan insiden, forensik dasar | Susun kronologi insiden dari log | Ruang Kontrol |
| K15 Tata Kelola | Manajemen risiko, kebijakan, ISO 27001, NIST CSF, kelangsungan bisnis, audit | Buat register risiko | Simulator CISO |
| K16 Pengujian Berizin dan Karier | Metodologi, cakupan, penilaian CVSS, menulis laporan, CTF, keamanan AI dan prompt injection | Laporan temuan untuk lab sendiri | Misi Konsultan |

## OWASP Top 10:2025 untuk K10

| Kode | Kategori | Latihan pertahanan |
| --- | --- | --- |
| A01 | Broken Access Control | Cek kepemilikan data di server |
| A02 | Security Misconfiguration | Matikan default yang berbahaya |
| A03 | Software Supply Chain Failures | Kunci versi dan pindai dependensi |
| A04 | Cryptographic Failures | Ganti penyimpanan password yang lemah |
| A05 | Injection | Pakai query berparameter |
| A06 | Insecure Design | Perbaiki alur reset password |
| A07 | Authentication Failures | Tambah MFA dan pembatasan percobaan |
| A08 | Software or Data Integrity Failures | Verifikasi tanda tangan update |
| A09 | Security Logging and Alerting Failures | Catat dan beri peringatan |
| A10 | Mishandling of Exceptional Conditions | Tangani error tanpa membocorkan data |

## Proyek

1. **Pemula:** pemeriksa integritas file.
2. **Menengah:** aplikasi login aman dengan MFA dan log audit.
3. **Lanjut:** penganalisis log dengan dashboard peringatan.
4. **Capstone:** amankan satu aplikasi penuh, dari threat model sampai laporan.

## Proyek real-time

Semua trafik dan serangan di bawah ini adalah data simulasi di dalam ArchForge.

| Level | Proyek | Yang terjadi secara langsung | Yang dipelajari |
| --- | --- | --- | --- |
| 1 | Pengukur Kekuatan Password | Skor berubah saat mengetik password contoh | Entropi, passphrase |
| 1 | Inbox Phishing Live | Pesan berdatangan, pilih aman atau lapor sebelum waktu habis | Ciri penipuan |
| 1 | Kuis Duel | Dua pemain menjawab soal yang sama | Konsep dasar |
| 2 | Monitor Integritas File | Peringatan muncul saat file latihan diubah | Hashing |
| 2 | Chat Terenkripsi | Bandingkan pesan asli dan isi yang lewat server | Enkripsi, pertukaran kunci |
| 2 | Pemantau Login | Percobaan gagal masuk ke grafik, akun dikunci | Log, rate limit |
| 2 | Penjaga Firewall | Paket berjalan, aturanmu menentukan yang lolos | Port, protokol |
| 3 | Tambal Sebelum Jebol | Serangan simulasi berjalan sementara kamu memperbaiki kode | OWASP Top 10 |
| 3 | API Shield | Grafik request melonjak, pasang pembatas | Rate limit, otorisasi |
| 3 | Pipeline Aman | Commit diperiksa tahap demi tahap | Pemindaian rahasia dan dependensi |
| 3 | Kebocoran Cloud | Tagihan dan alarm naik sampai konfigurasi diperbaiki | IAM, akses publik |
| 4 | Mini SIEM | Log mengalir, buat aturan peringatan | Deteksi |
| 4 | Ruang Krisis | Tim membagi peran saat insiden berjalan | Respons insiden |
| 4 | Tim Merah vs Biru | Satu tim memilih kartu skenario serangan, tim lain memasang pertahanan | Strategi pertahanan |
| 4 | Simulator CISO | Anggaran terbatas, kejadian muncul tiap putaran | Manajemen risiko |

### Unsur seru

- Timer dan bar kesehatan sistem.
- Papan skor per sesi.
- Replay insiden untuk melihat keputusan yang keliru.
- Mode tim 2 sampai 4 orang.

### Teknis

- Satu arah (grafik, log): Server-Sent Events.
- Dua arah (duel, tim): WebSocket lewat layanan terpisah atau penyedia realtime.
- Mulai dari **Inbox Phishing Live**: bisa jalan di browser tanpa server.

## Proyek pertahanan server nyata

Dikerjakan di VM lokal atau VPS milik peserta sendiri, tidak di server orang lain.

| No | Proyek | Alat | Bukti berhasil |
| --- | --- | --- | --- |
| 1 | Amankan SSH: kunci, tanpa login root dan password | OpenSSH | Login password ditolak |
| 2 | Firewall hanya membuka port yang perlu | ufw atau nftables | Pemindaian server sendiri hanya menampilkan port itu |
| 3 | Blokir percobaan login berulang | Fail2ban atau CrowdSec | IP uji terblokir |
| 4 | Update keamanan otomatis | unattended-upgrades | Log update tercatat |
| 5 | HTTPS dan header keamanan | Caddy atau Nginx | Sertifikat valid, HTTP dialihkan |
| 6 | Container tanpa root dan bebas celah berat | Docker, Trivy | Hasil pindai bersih dari temuan kritis |
| 7 | Database tertutup dari internet, hak akses minimal | PostgreSQL | Koneksi dari luar gagal |
| 8 | Backup terenkripsi dan uji pemulihan | restic | Data kembali utuh di server baru |
| 9 | Monitoring dan peringatan | Prometheus, Grafana atau Wazuh | Notifikasi masuk saat login gagal melonjak |
| 10 | Audit hardening | Lynis | Skor naik dibanding awal |
| 11 | Latihan insiden: akun bocor | Log dan playbook | Akses dicabut, kunci diganti, laporan selesai |

**Awas terkunci:** sebelum mematikan login password atau menyalakan firewall, pastikan kunci SSH berhasil di sesi kedua dan port SSH diizinkan.

**Di ArchForge:** peserta mengerjakan di servernya, lalu skrip pemeriksa mengirim hasil lulus atau gagal. Skrip tidak mengirim password atau kunci.

## Penilaian

| Bentuk | Kapan | Lulus jika |
| --- | --- | --- |
| Kuis | Tiap materi | Benar minimal 80% |
| Lab | Tiap modul | Semua uji otomatis lolos |
| Boss Level | Akhir level | Skenario selesai tanpa kebocoran |

## Urutan pembuatan

1. K1 sampai K4: cukup kuis dan Kartu Geser, tanpa server.
2. K10: daya tarik utama, butuh lab ter-sandbox.
3. K5 sampai K9, lalu K11 sampai K16.

Materi keamanan di F9 (Track F) tetap sebagai sudut pandang arsitek dan ditautkan ke K10 dan K12.

## Peta lengkap bidang cyber security

Tidak ada orang yang ahli di semuanya. Targetnya: paham luas semua bidang, lalu dalam di satu atau dua.

| Bidang | Materi | Latihan | Modul |
| --- | --- | --- | --- |
| Fondasi | OS, jaringan, scripting, virtualisasi | Bangun lab VM | K1, K5 sampai K7 |
| Jaringan | Segmentasi, VLAN, IDS/IPS, VPN, zero trust, Wi-Fi, DDoS | Rancang jaringan kantor | K5 |
| Sistem | Hardening Linux dan Windows, Active Directory, patching, endpoint | Amankan domain lab | K6 |
| Kriptografi | Hash, simetris, asimetris, PKI, TLS, manajemen kunci, pasca-kuantum | Buat CA sendiri | K8 |
| Identitas | IAM, MFA, SSO, PAM, passkey | Rancang SSO | K9 |
| Aplikasi | Web, API, mobile, desktop, secure coding, supply chain | Tambal app latihan | K10 sampai K12 |
| Cloud | IAM cloud, container, Kubernetes, IaC, CSPM | Audit konfigurasi | K13 |
| SOC | SIEM, EDR, triase peringatan, threat hunting | Buat aturan deteksi | K14 |
| Forensik dan respons | Disk, memori, jaringan, rantai bukti | Analisis image latihan | K14 |
| Analisis malware | Analisis statis dan dinamis di sandbox, indikator kompromi, aturan YARA | Laporan sampel latihan | Lanjutan |
| Reverse engineering | Assembly, debugger, format file, celah memori | Crackme dan CTF legal | Lanjutan |
| Threat intelligence | Sumber terbuka, ATT&CK, profil ancaman | Laporan ancaman | Lanjutan |
| Pengujian ofensif berizin | Recon, web, jaringan, AD, pelaporan | Lab dan CTF | K16 |
| IoT dan OT | Firmware, protokol industri, segmentasi | Audit perangkat milik sendiri | Lanjutan |
| Keamanan AI | Prompt injection, kebocoran data, izin agen, peracunan data | Uji chatbot buatan sendiri | K16 |
| Tata kelola dan privasi | Risiko, ISO 27001, NIST CSF 2.0, UU PDP, audit, kontinuitas | Susun kebijakan | K15 |
| Keamanan fisik | Akses ruangan, perangkat hilang, pembuangan data | Checklist kantor | K3, K15 |

## Peta jalan belajar

Perkiraan untuk 10 sampai 15 jam per minggu.

| Tahap | Lama | Fokus | Tanda selesai |
| --- | --- | --- | --- |
| 1 | Bulan 1 sampai 3 | K1 sampai K5 | Bisa menjelaskan jalur sebuah request |
| 2 | Bulan 4 sampai 6 | K6 sampai K9 | Server lab aman dan bisa dipulihkan |
| 3 | Bulan 7 sampai 12 | K10 sampai K14 | Proyek lanjut selesai |
| 4 | Tahun kedua | K15, K16, satu spesialisasi | Portofolio dan sertifikat |

## Jalur spesialisasi

| Jalur | Cocok jika suka | Sertifikat yang umum |
| --- | --- | --- |
| Blue team atau SOC | Investigasi dan pola | Security+, CySA+ |
| AppSec atau DevSecOps | Ngoding | CSSLP |
| Cloud security | Infrastruktur | Sertifikasi security dari AWS atau Azure |
| Penetration testing | Memecahkan teka-teki | eJPT, OSCP |
| GRC | Proses dan dokumen | ISO 27001, CISA |

## Tempat latihan legal

- [OverTheWire](https://overthewire.org) dan [picoCTF](https://picoctf.org) untuk dasar.
- [TryHackMe](https://tryhackme.com) dan [Hack The Box](https://www.hackthebox.com) untuk lab.
- [PortSwigger Web Security Academy](https://portswigger.net/web-security) untuk web.
- [CyberDefenders](https://cyberdefenders.org) untuk blue team.
