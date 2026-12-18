# Bahan Baku Kolektif (Collective Procurement Platform)

## Ringkasan Tech Stack

Aplikasi ini dibangun dengan arsitektur *full-stack* modern yang menggabungkan:

- **Backend & Routing:** Laravel (dengan Inertia.js sebagai *bridge* dan Wayfinder untuk *routing* terketik)
- **Frontend:** React (TypeScript) + Vite (antarmuka responsif *mobile* & *desktop*, termasuk referensi desain Stitch dan token Autumn Harvest)
- **Database & Infrastruktur Data:** Supabase (PostgreSQL dengan UUID PK, `TIMESTAMPTZ`, `NUMERIC(14,2)`, serta dukungan transaksi *atomic* / RPC dan *scheduled job*)

## Table of Contents

- [Ringkasan Tech Stack](#ringkasan-tech-stack)
- [Akun Uji / Auth User](#akun-uji--auth-user)
- [Ringkasan Project](#ringkasan-project)
- [Alur Project](#alur-project)
- [Role Pengguna & Tanggung Jawab](#role-pengguna--tanggung-jawab)
- [Instruksi Setelah Clone Project](#instruksi-setelah-clone-project)

## Akun Uji / Auth User

| Username | Password | Role | Keterangan |
| :--- | :--- | :--- | :--- |
| `admin123` | `admin123` | `admin` | - |
| `user01` | `User1234` | `customer` | - |
| `sumber-pangan-jaya` | `user1234` | `supplier` | supplier verified |
| `supplier-baru` | `User1234` | `supplier` | supplier yang belum verified |

## Ringkasan Project

**Bahan Baku Kolektif** adalah platform pengadaan/pembelian kolektif (*collective procurement*) yang memungkinkan pembeli bergabung ke dalam *pool* untuk membeli satu produk tertentu dari *supplier* dengan harga *pool*, ketentuan MOQ (*Minimum Order Quantity*), target kuantitas, batas waktu (*deadline*), serta pembagian biaya pengiriman. Pada fase *baseline* rancangan ini, proses pembayaran, *refund*, dan *payout* disimulasikan di *backend* dengan pencatatan *snapshot* (harga, ongkir, alamat, dan tujuan pencairan) serta aturan integritas data yang ketat.

## Alur Project

1. **Registrasi & Profil:** Pengguna mendaftar sesuai *role*, melengkapi profil serta alamat pengiriman (untuk *customer*) atau profil usaha & verifikasi (untuk *supplier*).
2. **Produk & Pool:** *Supplier* (terverifikasi) menyiapkan produk dan membuka *pool* satu produk dengan harga *pool*, MOQ, target, *deadline*, serta persentase subsidi ongkir (0%, 25%, 50%, 75%, atau 100%).
3. **Bergabung & Reservasi Kuota:** *Customer* memilih kuantitas dan alamat; *backend* melakukan validasi serta reservasi kuota secara *atomic* agar tidak terjadi *oversell*.
4. **Pembayaran Simulasi & MOQ:** *Customer* dapat melakukan beberapa percobaan bayar sebelum reservasi *expired*. Saat kuantitas terbayar memenuhi MOQ, status *pool* menjadi `MOQ_REACHED` dan *supplier* menutup *pool* secara manual (`LOCKED`).
5. **Pengiriman & Retry 24 Jam:** *Supplier* memproses *delivery* per *participant* dengan riwayat *tracking*. Jika `FAILED`, kedua pihak memiliki waktu 24 jam untuk menyetujui pengiriman ulang; jika ditolak atau lewat batas waktu, sistem memicu *refund* otomatis (`subtotal + ongkir customer`).
6. **Penyelesaian, Payout & Review:** Dana ditahan sementara oleh platform hingga seluruh *delivery* tuntas (`COMPLETED` / `REFUNDED`) dan *pool* selesai, lalu *supplier* dapat mengajukan *payout* dari pesanan yang berhasil diserahkan. *Customer* yang memenuhi syarat dapat memberikan ulasan.

## Role Pengguna & Tanggung Jawab

- **Admin:** Mengelola operasional platform serta memantau *pool*, pengguna, verifikasi *supplier* (supplier yang ditolak verifikasi bisa ditinjau ulang di dashboard admin->verifikasi supplier), transaksi, *delivery*, *refund*, dan *payout* sesuai kewenangan.
- **Customer:** Mendaftar, mengelola profil dan alamat, bergabung ke *pool*, melakukan pembayaran simulasi, memantau *delivery*, menyetujui/menolak *retry* pengiriman, memantau *refund*, dan memberi ulasan.
- **Supplier (Penyelenggara Pool):** Mengelola profil usaha, produk, *pool*, persentase subsidi ongkir, menutup *pool* secara manual setelah MOQ tercapai, mengatur kurir (platform atau milik *supplier*), mengelola pengiriman & keputusan *retry*, serta mengajukan *payout*.

## Instruksi Setelah Clone Project

Pastikan lingkungan lokal memiliki PHP 8.3+, Composer, Node.js & npm, serta akses database (PostgreSQL/Supabase sesuai konfigurasi proyek, atau MySQL jika masih memakai pengaturan lokal lama).

### Persiapan pertama setelah clone

1. Masuk ke folder proyek:

```bash
   cd bahan-baku-kolektif

```

2. Pasang dependency PHP dan JavaScript:
```bash
composer install
npm install

```


3. Buat konfigurasi lokal dan kunci aplikasi:
```bash
cp .env.example .env
php artisan key:generate

```


Jika `.env` sudah ada, jangan ditimpa. Sesuaikan kredensial database/Supabase di `.env` (`.env` tidak ikut ter-commit ke Git).


4. Jalankan migrasi database dan *build* aset frontend:
```bash
php artisan migrate
npm run build

```


5. Pasang konfigurasi Laravel Boost (opsional, bila menggunakan *coding agent*):
```bash
php artisan boost:install

```


6. Jalankan aplikasi lokal:
```bash
composer run dev

```


Buka URL yang tampil di terminal (umumnya `http://localhost:8000`) dan hentikan dengan `Ctrl+C`.

### Setelah `git pull`

```bash
composer install
npm install
php artisan migrate
npm run build

```

Cek perubahan di `.env.example` dan tambahkan *key* baru ke `.env` secara manual bila diperlukan, lalu jalankan `composer run dev` untuk mode pengembangan.

### Perintah berguna

```bash
npm run dev               # Menjalankan Vite untuk pengembangan frontend
php artisan migrate       # Menerapkan migrasi database terbaru
npm run build             # Membuat aset frontend untuk aplikasi
php artisan boost:install # Memasang atau membuat ulang konfigurasi agent Laravel Boost
php artisan db:seed --class=JuryScenarioSeeder # Membuat data skenario uji juri

```

Seeder `JuryScenarioSeeder` menyiapkan data skenario pool, pengiriman, keputusan kirim ulang, dan payout untuk akun uji. Seeder dapat dijalankan kembali: jika data skenario sudah ada, proses akan berhenti tanpa membuat duplikat. Untuk membangun ulang skenario dari awal, reset hanya data milik seeder ini lalu jalankan kembali:

```bash
# Bash / macOS / Linux
QA_JURY_SCENARIO_RESET=1 php artisan db:seed --class=JuryScenarioSeeder

# PowerShell
$env:QA_JURY_SCENARIO_RESET = "1"; php artisan db:seed --class=JuryScenarioSeeder; Remove-Item Env:QA_JURY_SCENARIO_RESET
```
