<div align="center">

# Tandain eSign
### Digital Signature Platform · Powered By <b>Tandain</b>

<img src="https://github.com/MarsXynexis/Tandain/blob/main/assets/img/app-icon.png?raw=true" width="200">

<br>
<br>

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Visit_Site-success?style=for-the-badge)](https://machina.ai.id/)
[![Github](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/MarsXynexis/Tandain/)

**Submission for Mini Expo TIK PNJ 2026**

**By denganNama**

</div>

## 📋 Daftar Isi
- [Tentang Proyek](#-tentang-proyek)
- [Fitur Unggulan](#-fitur-unggulan)
- [Demo & Screenshot](#-demo--screenshot)
- [Teknologi](#-teknologi)
- [Arsitektur Sistem](#-arsitektur-sistem)
- [Instalasi & Setup](#-instalasi--setup)
- [Penggunaan](#-penggunaan)
- [Testing](#-testing)
- [Tim Developer](#-tim-pengembang)

---

## 👥 Tim Developer
| Nama | Peran | Github |
|------|-------|--------|
| **M Abdul Raziq Siddiq** | Sertifikat Digital, Review TTE + Signing | [@MarsXynexis](https://github.com/MarsXynexis/) |
| **Farhan Ibra Andhika** | Login, Manajemen Akun, Audit, Template | [@fhn-ibra](https://github.com/fhn-ibra/) |
| **Jeremy Theo Ginting** | Verification Page | [@theox06](https://github.com/theox06) |
| **Muhammad Nadhif Athallah Susatyo** | Pengajuan Dokumen | [@athallah14](https://github.com/athallah14) |
| **Nayla Julita** | Daftar, Progress Dokumen, Detail | [@naylajulita](https://github.com/naylajulita) |

---

## 🎯 Tentang Proyek

### Latar Belakang

Proses administrasi dan persuratan di lingkungan akademik—khususnya di Jurusan Teknik Informatika dan Komputer (TIK) Politeknik Negeri Jakarta—masih sering menghadapi kendala ketika persetujuan dokumen dilakukan secara manual. Mahasiswa, dosen, dan tenaga kependidikan kerap harus mencetak berkas, mengantre atau menunggu tanda tangan fisik secara berurutan, serta melakukan disposisi melalui Tata Usaha secara luring, yang memakan waktu dan berisiko menyulitkan pelacakan status dokumen. Selain itu, dokumen digital yang sekadar ditempeli gambar tanda tangan biasa tanpa perlindungan kriptografi rentan terhadap pemalsuan dan sulit dibuktikan keasliannya.

### Solusi yang Ditawarkan

**Tandain** hadir sebagai platform tanda tangan elektronik (TTE) terpadu untuk mendigitalisasi alur pengajuan, disposisi, hingga pengesahan dokumen resmi secara aman dan terstruktur. Melalui sistem ini, civitas akademika dapat mengajukan dokumen PDF maupun membuatnya langsung dari template surat resmi, mengatur alur penandatangan (paralel, berurutan, atau melalui meja disposisi Tata Usaha), serta menentukan posisi stempel visual TTE dan QR verifikasi secara interaktif. Dari sisi keamanan dan keabsahan, setiap penandatangan dilengkapi sertifikat digital RSA-2048 yang terenkripsi passphrase untuk membubuhkan tanda tangan kriptografis RSA-SHA256 berantai sekaligus mengikat integritas berkas dengan hash SHA-256. Pihak eksternal maupun internal dapat memverifikasi keaslian dokumen kapan saja melalui halaman verifikasi publik—baik dengan memindai QR Code pada dokumen maupun mengunggah berkas PDF—yang didukung pencatatan riwayat audit (audit log) secara menyeluruh.

### Tujuan Proyek

- **Mendigitalisasi Alur Persuratan Akademik**  
   Menggantikan proses pengajuan, disposisi, dan penandatanganan dokumen fisik di lingkungan Jurusan TIK Politeknik Negeri Jakarta menjadi alur elektronik yang lebih cepat, tertib, dan mudah dipantau.
- **Menyediakan Mekanisme Routing & Disposisi yang Fleksibel**  
   Mendukung penandatanganan langsung (paralel maupun berurutan) serta alur berbantuan meja disposisi Tata Usaha untuk penetapan nomor surat dan pejabat penandatangan.
- **Menjamin Keaslian dan Integritas Dokumen Secara Kriptografis**  
   Menggunakan sertifikat digital RSA-2048 terenkripsi *passphrase*, tanda tangan digital RSA-SHA256 berantai, dan validasi hash SHA-256 berkas PDF agar setiap pemalsuan atau modifikasi dokumen dapat terdeteksi.
- **Menyederhanakan Pembuatan Surat Resmi & Penempatan Stempel TTE**  
   Menyediakan generator surat A4 berbasis template HTML dinamis serta editor posisi stempel PDF interaktif (tanda tangan visual, QR Code, atau kombinasi keduanya).
- **Menghadirkan Verifikasi Publik yang Mudah dan Transparan**  
   Memudahkan siapa saja memverifikasi keabsahan dokumen secara mandiri melalui pemindaian QR Code maupun unggah berkas PDF.
- **Menjaga Akuntabilitas Melalui Audit Trail dan Arsip Terpusat**  
   Mencatat seluruh riwayat aksi dokumen (*audit log*) dan menyimpan arsip dokumen selesai, ditolak, maupun dibatalkan secara terstruktur.

---

## ✨ Fitur Utama

| Fitur | Deskripsi | Keunggulan |
|-------|-----------|------------|
| **Autentikasi Ganda & Manajemen Akun Civitas** | Mendukung login menggunakan Email/NIP/NIM serta **Google OAuth2**, dilengkapi manajemen akun oleh Admin TU (peran *Admin TU*, *Dosen/Tendik*, *Mahasiswa*, status `ACTIVE`/`SUSPENDED`, dan reset kata sandi). | Akses lebih praktis dengan akun Google institusi namun tetap terkendali karena hanya akun terdaftar dan berstatus aktif yang dapat masuk, serta status akun tersinkronisasi langsung pada setiap permintaan. |
| **Sertifikat Digital RSA-2048 & Kanvas Tanda Tangan** | Penerbitan pasangan kunci **RSA-2048** terenkripsi *passphrase*, pencabutan sertifikat aktif, serta unggah gambar PNG atau menggambar tanda tangan langsung di kanvas HTML5. | Kunci privat selalu terlindungi oleh *passphrase* pengguna, sistem menjaga hanya satu sertifikat aktif per akun, dan kanvas mendukung resolusi tinggi (*HiDPI*) serta pemotongan area transparan (*auto-crop*) otomatis. |
| **Pengajuan Dokumen & Generator Template Surat A4** | Dua mode pengajuan dokumen: unggah berkas PDF langsung atau buat surat resmi otomatis dari template HTML A4 dengan isian dinamis dan pratinjau langsung. | Mempercepat pembuatan surat resmi standar kampus dengan penomoran naskah otomatis, mencegah duplikasi nomor surat, dan menghasilkan PDF siap tanda tangan langsung di browser. |
| **Alur Penandatanganan Fleksibel & Meja Disposisi (*Triage*)** | Mendukung urutan tanda tangan **paralel** maupun **berurutan (*sequential*)**, serta pengiriman ke **Meja Disposisi Admin TU** jika pemohon belum mengetahui pejabat penandatangan. | Mengakomodasi berbagai skenario birokrasi akademik—baik pengajuan langsung maupun melalui penelaahan dan penomoran resmi oleh Tata Usaha terlebih dahulu. |
| **Editor Posisi TTE Interaktif & Multi-Mode Stempel PDF** | Penempatan kotak tanda tangan berbasis **PDF.js** dengan kontrol zoom dan validasi tumpang-tindih, serta pembubuhan stempel PDF via FPDI/TCPDF dalam mode `DUAL_DISPLAY`, `SIGNATURE_ONLY`, atau `QR_ONLY`. | Koordinat tersimpan secara ternormalisasi sehingga presisi di berbagai ukuran halaman PDF, mencegah kotak saling bertumpuk, dan slot `{{kolom_ttd_n}}` dari template terpetakan otomatis tanpa atur posisi manual. |
| **Tanda Tangan Kriptografis RSA-SHA256 Berantai** | Setiap persetujuan dokumen diverifikasi menggunakan *passphrase* sertifikat dan menghasilkan tanda tangan **RSA-SHA256** yang mencatat rantai `parent_hash` dan `signed_hash` di atas hash **SHA-256** dokumen asli. | Menjamin keaslian dan nir-sangkal (*non-repudiation*) secara kriptografis, aman dari *race condition* berkat penguncian transaksi database, serta memastikan setiap modifikasi PDF dapat terdeteksi. | 
| **Verifikasi Publik via QR Code & Unggah PDF** | Halaman verifikasi terbuka tanpa login melalui pemindaian **QR Code** pada dokumen atau pengunggahan ulang berkas PDF. | Memudahkan pihak internal maupun eksternal memvalidasi integritas file SHA-256, tanda tangan RSA-SHA256 tiap penandatangan, masa berlaku dokumen, dan status sertifikat (`ACTIVE`, `REVOKED`, `EXPIRED`). |
| **Template Builder, Arsip, & Audit Log Terpusat** | Admin TU dapat merancang template surat HTML dengan *placeholder* dinamis dan uji cetak PDF, memantau arsip dokumen akhir, serta menelusuri riwayat aktivitas pada **Audit Log**. | Memudahkan pengelolaan format surat baru tanpa mengubah kode, melindungi HTML dari tag berbahaya, dan menyediakan jejak audit lengkap untuk setiap aksi pada dokumen. |

### Fitur Tambahan

Selain fitur utama di atas, **Tandain** juga dilengkapi berbagai fitur pendukung untuk kenyamanan pengguna dan keamanan sistem:

- **Dashboard Berbasis Peran (*Role-Based Dashboard*)**  
  Menampilkan ringkasan statistik dokumen (*Total*, *Selesai*, *Sedang Diproses*, *Menunggu Disposisi*) bagi Admin TU serta daftar 5 aktivitas dokumen terbaru yang disesuaikan dengan hak akses masing-masing pengguna.
- **Dukungan Tanda Tangan Mandiri (*Self-Sign*)**  
  Pengguna aktif yang memiliki sertifikat TTE dapat menambahkan dirinya sendiri sebagai penandatangan saat mengajukan dokumen, lalu langsung diarahkan ke halaman persetujuan setelah posisi TTE ditetapkan.
- **Pengaturan Masa Berlaku Dokumen (*Expiration Date*)**  
  Pemohon maupun Admin TU dapat menentukan tanggal kedaluwarsa (`expires_at`) pada dokumen. Dokumen yang melewati batas tanggal otomatis tidak dapat ditandatangani dan akan ditandai berstatus kedaluwarsa saat diverifikasi.
- **Pelacakan Progres & Detail Penandatangan**  
  Menampilkan persentase progres penandatanganan, status giliran tiap penandatangan (`WAITING`, `CURRENT_TURN`, `SIGNED`, `REJECTED`, `CANCELLED`), serta akses pratinjau/unduh versi PDF asli maupun PDF final.
- **Pembatalan & Penolakan dengan Alasan Tercatat**  
  Pemohon dapat membatalkan dokumen selama belum ada tanda tangan yang masuk (dan Admin TU dapat membatalkan pengajuan yang sedang berjalan), sementara penandatangan dapat menolak dokumen dengan alasan yang wajib diisi dan langsung tercatat di *audit log*.
- **Pencarian & Pengurutan Penandatangan Dinamis**  
  Pencarian kandidat penandatangan secara *real-time* lengkap dengan indikator status sertifikat aktif, serta pengaturan urutan penandatangan menggunakan *drag-and-drop* maupun tombol kontrol aksesibilitas.
- **Generator QR Code & Unduhan PDF Terkontrol**  
  Menyediakan endpoint khusus untuk menghasilkan gambar PNG QR Code verifikasi dokumen serta pengunduhan berkas PDF asli, bertanda tangan, maupun terverifikasi dengan validasi hak akses.
- **Proteksi Keamanan Lapis Aplikasi**  
  Dilengkapi validasi token **CSRF** pada aksi formulir, regenerasi ID sesi saat login, sinkronisasi status akun `SUSPENDED` secara *real-time*, validasi *magic bytes* `%PDF-` pada unggahan PDF, serta penyaringan tag/atribut HTML berbahaya pada *template builder*.

## 📸 Demo & Screenshot

### Live Demo

| Platform | Link |
|----------|------|
| 🌐 Website | https://machina.ai.id

### Screenshot Aplikasi

<div align="center">
   <img src="docs/1-halaman-login.png" alt="Login" width="800"/>
   <p><em>Login - Tampilan Aplikasi Tandain</em></p>

   <img src="docs/2-halaman-dashboard-admin.png" alt="Dashboard Admin" width="800"/>
   <p><em>Dashboard Admin - Tampilan Aplikasi Tandain</em></p>

   <img src="docs/3-halaman-disposisi-dokumen-admin.png" alt="Disposisi Dokumen" width="800"/>
   <p><em>Disposisi Dokumen Admin - Tampilan Aplikasi Tandain</em></p>

   <img src="docs/4-halaman-arsip-dokumen-admin.png" alt="Login" width="800"/>
   <p><em>Arsip Dokumen Admin - Tampilan Aplikasi Tandain</em></p>

   <img src="docs/5-halaman-template-surat-admin.png" alt="Login" width="800"/>
   <p><em>Template Surat Admin - Tampilan Aplikasi Tandain</em></p>

   <img src="docs/6-halaman-manajemen-akun-admin.png" alt="Login" width="800"/>
   <p><em>Halaman Manajemen Akun Admin - Tampilan Aplikasi Tandain</em></p>

   <img src="docs/7-halaman-log-audit-dokumen-admin.png" alt="Login" width="800"/>
   <p><em>Log Audit Dokumen Admin - Tampilan Aplikasi Tandain</em></p>

   <img src="docs/8-halaman-dashboard-mahasiswa-dosen.png" alt="Login" width="800"/>
   <p><em>Halaman Dashboard Mahasiswa/Dosen - Tampilan Aplikasi Tandain</em></p>

   <img src="docs/9-halaman-ajukan-dokumen-mahasiswa-dosen.png" width="800"/>
   <p><em>Halaman Ajukan Dokumen Mahasiswa/Dosen - Tampilan Aplikasi Tandain</em></p>

   <img src="docs/10-halaman-dokumen-diunggah-mahasiswa-dosen.png" alt="Login" width="800"/>
   <p><em>Halaman Dokumen Di Unggah Mahasiswa/Dosen - Tampilan Aplikasi Tandain</em></p>

   <img src="docs/11-halaman-persetujuan-dokumen-mahasiswa-dosen.png" alt="Login" width="800"/>
   <p><em>Halaman Persetujuan Dokumen Mahasiswa/Dosen - Tampilan Aplikasi Tandain</em></p>

   <img src="docs/12-halaman-sertifikat-digital-mahasiswa-dosen.png" alt="Login" width="800"/>
   <p><em>Halaman Sertifikat Digital Mahasiswa/Dosen - Tampilan Aplikasi Tandain</em></p>

   <img src="docs/halaman-verifikasi.png" alt="Login" width="800"/>
   <p><em>Verifikasi Dokumen - Tampilan Aplikasi Tandain</em></p>
</div>

### Prasyarat (*Prerequisites*)

Pastikan lingkungan server/lokal Anda telah memenuhi kebutuhan berikut sebelum menjalankan aplikasi **Tandain**:

- **Web Server**: Apache dengan modul **`mod_rewrite`** aktif dan konfigurasi `AllowOverride All` (dibutuhkan oleh `.htaccess` untuk *clean URL routing* dan proteksi direktori). Lingkungan seperti **Laragon** atau **XAMPP** direkomendasikan.
- **PHP**: Versi **>= 8.0** dengan ekstensi berikut aktif:
  - `pdo_pgsql` (koneksi database PostgreSQL)
  - `openssl` (pembuatan sertifikat RSA-2048, tanda tangan, dan verifikasi `RSA-SHA256`)
  - `fileinfo` (validasi MIME type berkas unggahan PDF & PNG)
  - `mbstring` (validasi panjang karakter teks multibyte)
  - `gd` (rendering gambar PNG pada generator QR Code TCPDF)
  - *(Khusus Windows)*: File konfigurasi **`openssl.cnf`** tersedia (melalui variabel `OPENSSL_CONF` atau bawaan folder `extras/ssl/openssl.cnf` pada PHP/Apache).
- **Database**: **PostgreSQL** (disarankan versi 13+) dengan ekstensi **`pgcrypto`** aktif untuk menghasilkan `UUID` otomatis (`gen_random_uuid()`).
- **Composer**: Untuk menginstal dependensi PHP (`tecnickcom/tcpdf`, `setasign/fpdi`, dan `league/oauth2-google`).
- **Browser Modern**: Chrome, Edge, atau Firefox versi terbaru dengan JavaScript aktif (untuk *PDF.js*, *html2canvas*, *jsPDF*, dan kanvas tanda tangan).
- **Google OAuth 2.0 *(Opsional)***: Kredensial *Client ID* dan *Client Secret* dari Google Cloud Console apabila ingin mengaktifkan fitur login menggunakan akun Google.

## ⚙️ Instalasi & Setup

Ikuti langkah-langkah berikut untuk menjalankan **Tandain** di lingkungan lokal:

### 1. Clone Repositori
Letakkan proyek di dalam *document root* web server (misalnya `C:\laragon\www\Tandain` atau `/var/www/html/Tandain`).

```bash
git clone https://github.com/MarsXynexis/Tandain.git Tandain
cd Tandain
```

> **Catatan:** Pastikan nama folder atau path akses tetap menggunakan `/Tandain` karena rute aplikasi dan aturan `.htaccess` mengarah ke prefix tersebut.

### 2. Instal Dependensi PHP
Jalankan Composer untuk mengunduh pustaka `tcpdf`, `fpdi`, dan `league/oauth2-google`:

```bash
composer install
```

### 3. Siapkan Database PostgreSQL
1. Buat database baru di PostgreSQL (misalnya bernama `tandain`).
2. Jalankan file [database/schema.sql](file:///c:/laragon/www/Tandain/database/schema.sql) menggunakan `psql` atau tool seperti pgAdmin/DBeaver:

```bash
psql -U postgres -d tandain -f database/schema.sql
```

Skrip ini akan mengaktifkan ekstensi `pgcrypto`, membuat 7 tabel utama, serta mengisi data awal (*seeder*) untuk peran dan akun uji coba (kata sandi default akun seeder: `password`).

### 4. Konfigurasi File `.env`
Buat file `.env` di direktori root proyek, lalu sesuaikan variabel koneksi database, URL aplikasi, dan kredensial Google OAuth (opsional):

```ini
APP_URL=http://localhost/Tandain

DB_HOST=localhost
DB_PORT=5432
DB_NAME=tandain
DB_USER=postgres
DB_PASS=your_database_password

# Opsional: untuk fitur Login dengan Google
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost/Tandain/auth/googleCallback
```

### 5. Pastikan Izin Direktori `uploads/`
Pastikan web server memiliki izin baca/tulis pada direktori penyimpanan berkas (aplikasi akan membuat subfoldernya secara otomatis jika belum ada):
- `uploads/documents/` (berkas PDF pengajuan awal)
- `uploads/signed/` (berkas PDF hasil pembubuhan stempel TTE)
- `uploads/signatures/` (gambar tanda tangan PNG pengguna)

### 6. Jalankan Aplikasi
1. Pastikan layanan **Apache** (dengan `mod_rewrite` aktif) dan **PostgreSQL** sudah berjalan.
2. Buka browser dan akses:

```text
http://localhost/Tandain
```

## Struktur File

```text
Tandain/
├── assets/
│   ├── css/                # Stylesheet lokal & kustomisasi UI (.css)
│   ├── fonts/              # Berkas typeface & ikon lokal (.ttf, .woff2)
│   ├── img/                # Aset grafis statis aplikasi (.png, .jpg, .svg)
│   └── js/                 # Pustaka & skrip interaktif sisi klien (.js)
├── controllers/         # Kelas pengendali permintaan HTTP (*Controller.php)
├── core/                   # Kelas infrastruktur inti & helper global (.php)
├── database/               # Skema DDL & data awal PostgreSQL (schema.sql)
├── models/               	# Kelas akses data, transaksi, & kriptografi (.php)
├── uploads/                # Penyimpanan operasional runtime (diabaikan Git)
│   ├── documents/          # Berkas PDF draf awal unggahan pemohon
│   ├── signatures/         # Spesimen gambar tanda tangan PNG transparan
│   └── signed/             # Berkas PDF final bertanda tangan & QR Code
├── vendor/                 # Pustaka pihak ketiga Composer (diabaikan Git)
├── views/                  # Templat presentasi HTML/PHP per modul
│   ├── errors/             # Halaman kesalahan HTTP (mis. 404.php)
│   ├── layouts/            # Kerangka halaman & komponen UI reusable
│   ├── templates/          # Kerangka tata letak surat resmi
│   └── <nama_modul>/       # Tampilan spesifik modul
├── .env                    # Konfigurasi rahasia lingkungan aktif
├── .gitignore              # Daftar berkas/folder yang dikecualikan dari Git
├── .htaccess               # Aturan URL rewriting & pembatasan akses Apache
├── composer.json           # Deklarasi dependensi PHP
├── composer.lock           # Penguncian versi dependensi Composer
└── index.php               # Titik masuk tunggal (Single Entry Point)
```
