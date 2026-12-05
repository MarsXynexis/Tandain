# Tandain

Merupakan aplikasi Tanda Tangan Elektronik (TTE) yang dibuat untuk mempermudah kebutuhan administrasi surat-menyurat di Lingkungan Sivitias Akademika Politeknik Negeri Jakarta (PNJ)

![Screenshot Aplikasi](aplikasi_Tandain.png)

**Live Demo** [https://www.figma.com/proto/jLefHDNK5UYLypeYEG9ofe/Tandain-Final?node-id=12-1273&scaling=scale-down&content-scaling=fixed&page-id=4%3A2&starting-point-node-id=8%3A17&show-proto-sidebar=1](https://www.figma.com/proto/jLefHDNK5UYLypeYEG9ofe/Tandain-Final?node-id=12-1273&scaling=scale-down&content-scaling=fixed&page-id=4%3A2&starting-point-node-id=8%3A17&show-proto-sidebar=1)

## Fitur Utama
- Ajukan tanda tangan lebih dari satu orang dan berurutan
- Tanda tangan dokumen dengan sertifikat dan QR-Code
- Template Surat yang dapat disesuaikan oleh admin
- Audit trail admin secara berkala

## Teknologi yang digunakan
- **Frontend:** Tailwind CSS
- **Backend:** PHP 8.2
- **Database:** PostgreSQL

## Cara Instalasi

### Prasyarat
- Aplikasi Local Development Environment (Laragon atau XAMPP)
- Web Server Apache atau Nginx
- PostgreSQL
- Composer

### Langkah-langkah
1. Clone repository ini:
   ```bash 
   git clone https://github.com/MarsXynexis/Tandain.git
   ke directory root aplikasi Local Development Environment (Jika menggunakan Laragon di direktori www)

2. Kemudian export database PostgreSQL nya menggunaan pgAdmin

3. Copy .env.example dan ganti nama file nya menjadi .env, kemudian sesuaikan konfigurasi koneksi database PostgreSQL nya

4. Buka Visual Studio Code dan jalankan perintah ini:
   ```bash
   composer install

5. Login dengan email **admin@pnj.ac.id** dan password **admin**
