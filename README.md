![contoh](https://github.com/fais-lib/kas-keuangan/blob/main/assets/Screenshot%202026-12-31%20161633.png)

# KasKu Pro — Aplikasi Pembukuan & Arus Kas Real-Time

**KasKu Pro** adalah aplikasi web manajemen keuangan dan pencatatan arus kas (pemasukan & pengeluaran) berbasis **PHP Native (MySQLi)**, **MySQL/MariaDB**, **JavaScript (Fetch API)**, dan **Tailwind CSS v4 CLI**.

Dirancang dengan antarmuka modern yang ringan serta responsif, aplikasi ini memisahkan *backend* API (JSON) dan *frontend* (DOM) sehingga seluruh interaksi berlangsung instan tanpa memuat ulang (*reload*) halaman.

---

## Fitur Utama

- **CRUD Real-Time Tanpa Reload:** Tambah, baca, ubah, dan hapus data transaksi secara instan menggunakan JavaScript `Fetch API`.
- **Ringkasan Statistik & Rasio Visual:** Kalkulasi otomatis **Saldo Bersih**, **Total Pemasukan**, dan **Total Pengeluaran** lengkap dengan *progress bar* rasio arus kas.
- **Pencarian & Filter Dinamis:** Filter transaksi berdasarkan jenis (`Semua`, `Pemasukan`, `Pengeluaran`), rentang bulan (`YYYY-MM`), maupun kata kunci keterangan/kategori.
- **Ekspor Laporan Excel (`.xlsx`):** Unduh laporan keuangan rapi dengan format mata uang Rupiah, *border* penuh, dan lebar kolom otomatis menggunakan **ExcelJS**.
- **Input Cepat & Aman:** Dilengkapi tombol preset nominal (`+10rb` hingga `+500rb`), saran kategori otomatis, modal konfirmasi hapus, serta sanitasi XSS di sisi klien dan *prepared/escaped query* di sisi server.

---

## Teknologi yang Digunakan

- **Frontend:** HTML5, Tailwind CSS v4 (CLI), Vanilla JavaScript (ES6+)
- **Backend:** PHP 8+ (Procedural MySQLi, REST-style JSON API)
- **Database:** MySQL / MariaDB
- **Library Tambahan:** ExcelJS (ekspor `.xlsx`)

---

## Struktur Proyek

```text
kas-keuangan/
├── assets/
│   └── logo.png          # Ikon & aset gambar aplikasi
├── src/
│   ├── input.css         # File sumber CSS Tailwind
│   └── output.css        # Hasil kompilasi CSS Tailwind
├── .gitignore            # Mengecualikan folder node_modules/
├── api.php               # Endpoint JSON untuk operasi CRUD & filter
├── app.js                # Logika interaksi DOM, Fetch API & ekspor Excel
├── database.sql          # Struktur tabel & data awal MySQL/MariaDB
├── index.html            # Antarmuka utama dashboard
├── koneksi.php           # Konfigurasi koneksi database
├── package.json          # Konfigurasi dependensi Tailwind CLI
└── package-lock.json
