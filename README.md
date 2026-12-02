# Bahan Baku Kolektif

Aplikasi ini menggunakan Laravel, Inertia.js, React, dan Vite.

## Persiapan pertama setelah clone

Pastikan komputer sudah memiliki PHP 8.3 atau lebih baru, Composer, Node.js dan npm, serta MySQL.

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

    Jika file `.env` sudah ada, jangan menimpanya. Atur nilai `DB_*` di dalamnya agar sesuai dengan MySQL lokal, lalu buat database dengan nama yang sama. `.env` berisi konfigurasi lokal dan tidak ikut dibagikan melalui Git.

4. Siapkan tabel database dan aset frontend:

    ```bash
    php artisan migrate
    npm run build
    ```

5. Pasang konfigurasi Laravel Boost untuk agent coding seperti Claude Code, Codex, dan OpenCode:

    ```bash
    php artisan boost:install
    ```

    Jalankan perintah ini jika folder atau konfigurasi agent Boost (misalnya `.claude`) belum ada atau perlu dibuat ulang.

6. Jalankan aplikasi lokal:

    ```bash
    composer run dev
    ```

    Buka alamat yang ditampilkan di terminal (biasanya `http://localhost:8000`). Hentikan server dengan `Ctrl+C`.

## Setelah `git pull`

Jalankan langkah berikut dari folder proyek:

```bash
composer install
npm install
php artisan migrate
npm run build
```

Periksa juga apakah ada perubahan konfigurasi baru di `.env.example`. Jika ada, tambahkan nilai yang diperlukan ke `.env` secara manual tanpa mengganti konfigurasi lokal yang sudah ada. Jika migrasi gagal, pastikan MySQL berjalan dan nama database serta kredensial `DB_*` di `.env` benar.

Jika hanya ingin menjalankan versi pengembangan setelah pull, gunakan:

```bash
composer run dev
```

## Perintah berguna

```bash
npm run dev          # Menjalankan Vite untuk pengembangan frontend
php artisan migrate  # Menerapkan migrasi database terbaru
npm run build        # Membuat aset frontend untuk aplikasi
php artisan boost:install # Memasang atau membuat ulang konfigurasi agent Laravel Boost
```
