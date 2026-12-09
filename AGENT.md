# AGENT GUIDELINES & PROJECT CONTEXT: BAHAN BAKU KOLEKTIF

Panduan kerja, standar arsitektur, tech stack, dan instruksi khusus pengembangan aplikasi **BahanBakuKolektif** — platform pengadaan/pembelian kolektif bahan baku untuk UMKM kuliner Indonesia (Laravel + Inertia.js + React + Supabase).

---

## 1. Aturan Komunikasi & Kerja AI Assistant (User Rules)

* **Jawaban Langsung & Ringkas**:
  - Jika pengguna hanya bertanya, jawab langsung dan to the point tanpa penjelasan bertele-tele.
* **Penggunaan Skill Otomatis (wajib)**:
  - Terapkan `.agent/skills/laravel-specialist/SKILL.md` setiap kali mengerjakan backend Laravel: Eloquent, migrasi, relasi, queue/job, Sanctum/auth, API, dan testing.
  - Terapkan `.agent/skills/laravel-inertia-react/SKILL.md` setiap kali mengerjakan frontend Inertia + React: page component, `useForm`, shared data, layout, navigasi, dan validasi.
  - Untuk skill `laravel-inertia-react`, baca file `rules/*.md` yang relevan dari folder tersebut sebelum mengimplementasikan (mis. `page-props-typing.md`, `form-useform-basic.md`, `layout-persistent.md`, `shared-*-.md`, `nav-*.md`). Abaikan bagian adaptasi "Laravel for Rust"/"Laravel for Go" pada skill — proyek ini memakai Laravel PHP.
* **Sumber Kebenaran Desain**:
  - Gunakan **`system-design.md` di root proyek** sebagai acuan utama (keputusan #4). File `.stitch-design/autumn_harvest_design_system.md` hanya sebagai tambahan token palet `light-*`/`dark-*` lengkap.
  - Referensi visual: 20 layar HTML di `.stitch-design/<nama-layar>/code.html` (desktop & mobile). Tidak ada folder `components/` sticker sheet — komponen dibangun dari HTML layar tersebut.
* **Sumber Kebenaran Bisnis**:
  - Dokumen rancangan: `Rancangan_Collective_Procurement_Platform.pdf` (13 halaman, satu folder di atas proyek) — 19 tabel, aktor, status, alur, dan aturan finansial. Jangan mengarang aturan yang belum diputuskan; ikuti keputusan pada bagian 6.
* **Bahasa & Konten**:
  - Seluruh copy UI menggunakan **Bahasa Indonesia** yang hangat, transparan, dan community-driven ("Belanja bareng, harga lebih hemat"). Hindari jargon korporat.
  - Heading/deskripsi: sentence case. Label navigasi & tombol: title case ringkas (`Gabung Pool`, `Mulai Gabung Pool`, `Daftar Sebagai Supplier`).
  - Format mata uang Rupiah dengan `tabular-nums` (`Rp 11.500/kg`), satuan jelas (`kg`, `liter`, `karung`), dan progres MOQ eksplisit (`64 / 100 kg, MOQ 50 kg`).
* **Keamanan & Data**:
  - Jangan pernah menulis nilai `.env`, kredensial Supabase, ataupun kunci API ke dalam kode, test, atau dokumentasi. `.env` tidak masuk Git.
  - Jangan mempercayai angka final (harga, ongkir, subsidi, total) dari frontend. Semua dihitung di backend dan disimpan sebagai snapshot.
  - Jangan soft-delete catatan finansial/riwayat transaksi (participant, transaksi, refund, payout, delivery). Gunakan status/`inactive`.
* **Verifikasi Wajib Sebelum Selesai**:
  - Backend: `composer test` (Pint `--test`, PHPStan level 7, `php artisan test`) dan `php artisan migrate:status` / `php artisan route:list`.
  - Frontend: `npm run check`, `npm run types:check`, `npm run build`.
  - Target cakupan tes >85% untuk logika finansial/status.

---

## 2. Tech Stack & Environment

* **Platform**: Web monolith — Laravel (backend) + Inertia.js v3 (adapter) + React 19 (frontend), Vite 8.
* **PHP**: constraint `^8.3` di `composer.json`; terpasang **8.5.13**; CI memakai **8.5**.
* **Laravel**: constraint `^13.17`; terpasang **13.45.0** (PHP 8.3+ diperlukan Laravel 13).
* **Inertia**: `inertiajs/inertia-laravel` **3.8.0**, `@inertiajs/react` **3.11.0**, `@inertiajs/vite` **3.11.0**.
  - Inertia v3: `Inertia::lazy()`/`LazyProp` dihapus → `Inertia::optional()`; `router.cancel()` → `router.cancelAll()`; `useHttp` untuk request JSON non-visit (Axios tidak dibundel); arrow-function layout dibungkus array (`Page.layout = [Layout]`).
* **Frontend**: React **19.3.1**, TypeScript **5.9.3**, Tailwind CSS v4 **4.3.5** (`@tailwindcss/vite`), Vite **8.3.8001** (`@voidzero-dev/vite-plus-core`), `vite-plus` 1.8.0, `@vitejs/plugin-react` 6.x, `@laravel/vite-plugin-wayfinder` **0.1.11**.
* **Routing JS**: **Wayfinder** (`laravel/wayfinder` **0.1.23**) — hasil generate di `resources/js/wayfinder/`. Jangan pakai Ziggy; jangan hardcode URL jika ada route helper Wayfinder.
* **Database / Supabase**:
  - PostgreSQL via koneksi `pgsql` ke **Supabase pooler** (`aws-0-ap-southeast-2.pooler.supabase.com`, port `5432`, database `postgres`). Kredensial ada di `.env` — jangan pernah disalin ke dokumen/kode.
  - `SESSION_DRIVER=database`, `QUEUE_CONNECTION=database`, `CACHE_STORE=database`, `FILESYSTEM_DISK=local`, `BROADCAST_CONNECTION=log`.
  - CI (`tests.yml`) memakai **MySQL 8.0** dengan `DB_CONNECTION=mysql`. Jaga agar migrasi tetap portabel (hindari SQL spesifik PostgreSQL kecuali ada perlindungan kondisional).
  - Gunakan UUID PK, `NUMERIC(14,2)` untuk uang, `timestamptz` untuk audit, transaction + row locking/RPC untuk reservasi kuota atomic.
* **Testing & Kualitas**: Pest **5.3.7** + `pest-plugin-laravel`, PHPStan/Larastan **3.15.0** (`level: 7`), Pint **1.32.3** (`preset: laravel`), Laravel Boost/Pail.
* **Font & Tema**: **Inter** dari Google Fonts di `resources/css/app.css` sesuai `system-design.md`. Token Tailwind v4 didefinisikan di `@theme` (`bg-warm-cream`, `text-warm-brown`, `bg-pool-red`, `text-info-blue`, dan `light-*` / `dark-*`). Jangan menambah font lain tanpa konfirmasi.
* **Perintah umum**: `composer run dev`, `composer setup`, `composer test`, `composer ci:check`, `npm run dev`, `npm run build`, `php artisan boost:install`.

---

## 3. Dependencies Utama (`composer.json` & `package.json`)

Setara dengan `pubspec.yaml` pada proyek Flutter — dua manifest ini adalah sumber versi dependensi.

### **Backend (`composer.json`)**
* `laravel/framework` **13.45.0** — framework utama.
* `inertiajs/inertia-laravel` **3.8.0** — integrasi Inertia sisi server.
* `laravel/wayfinder` **0.1.23** — route helper typed untuk frontend.
* `laravel/tinker` ^3.0, `laravel/boost` ^2.2 (konfigurasi agent coding).
* **Dev**: `pestphp/pest` **5.3.7**, `pestphp/pest-plugin-laravel` ^5.0, `larastan/larastan` **3.15.0**, `laravel/pint` **1.32.3**, `laravel/pail` ^1.2.5, `fakerphp/faker`, `mockery/mockery`, `nunomaduro/collision`, `laravel/sail`.

### **Frontend (`package.json`)**
* `@inertiajs/react` **3.11.0**, `@inertiajs/vite` **3.11.0** — Inertia v3 React + plugin Vite.
* `react` / `react-dom` **19.3.1**, `@types/react` / `@types/react-dom` ^19.2.0.
* `typescript` **5.9.3**, `vite` **8.3.8001** (`@voidzero-dev/vite-plus-core`), `vite-plus` 1.8.0, `@vitejs/plugin-react` ^6.2.0, `laravel-vite-plugin` ^3.1.
* `tailwindcss` **4.3.5**, `@tailwindcss/vite` **4.3.5**, `clsx` ^2.1.1, `tailwind-merge` ^3.0.1.
* `@laravel/vite-plugin-wayfinder` **0.1.11** (`formVariants: true`), `@laravel/multiplex` ^0.4.1 (opsional).

### **Script & Konfigurasi**
* Composer: `setup`, `dev`, `lint`, `lint:check`, `types:check`, `test` (config:clear → pint → phpstan → artisan test), `ci:check` (npm check → types:check → @test).
* npm: `build`, `build:ssr`, `dev`, `check`, `check:fix`, `types:check`.
* Config: `pint.json` (preset laravel), `phpstan.neon` (level 7, path `app/`, `bootstrap/app.php`, `config/`, `database/`, `routes/`), `tsconfig.json`, `vite.config.ts`.

---

## 4. Struktur Folder & Arsitektur

```
app/
├── Enums/                    # Backed enum untuk status (pool, participant, payment, delivery, refund, payout, role)
├── Http/
│   ├── Controllers/          # Controller tipis: validasi + panggil service + Inertia::render/redirect
│   ├── Middleware/           # HandleInertiaRequests (share props: name, auth.user)
│   ├── Requests/             # FormRequest untuk semua input user
│   └── Resources/            # JsonResource bila endpoint JSON diperlukan
├── Models/                   # Eloquent model + relasi + casts + scope
├── Providers/                # AppServiceProvider dll.
└── Services/                 # Business logic (pricing, ongkir, reservasi, refund, payout)
bootstrap/app.php             # Inertia middleware terdaftar; JSON render untuk api/* atau expectsJson
config/                       # database.php (pgsql), session, queue, cache, dll.
database/
├── migrations/               # 19 tabel sesuai dokumen rancangan
├── factories/
└── seeders/
resources/
├── css/app.css               # Token Tailwind v4 @theme + Inter (Autumn Harvest)
├── js/
│   ├── pages/                # Inertia page components (lowercase, cth: pools/index.tsx)
│   ├── components/           # Komponen UI reusable hasil ekstraksi sticker sheet
│   ├── layouts/              # Persistent layouts (AppLayout, GuestLayout)
│   ├── types/                # PageProps, model types, global.d.ts
│   ├── lib/                  # utils (cn/clsx + tailwind-merge)
│   ├── routes/               # Generated Wayfinder routes (jangan edit manual)
│   ├── wayfinder/            # Generated Wayfinder actions (jangan edit manual)
│   └── app.tsx               # createInertiaApp (tanpa resolve — plugin Vite yang resolve)
└── views/                    # app.blade.php (root template Inertia)
routes/web.php, routes/console.php
tests/                        # Pest Feature/Unit
.stitch-design/                # 20 layar HTML referensi visual
.agent/skills/                # laravel-specialist + laravel-inertia-react
system-design.md              # Design system otoritatif
```

---

## 5. Best Practices Implementasi

### **Laravel (backend)**
1. PHP 8.3+: `declare(strict_types=1)`, typed properties, type hint parameter & return, backed enum untuk semua status, hindari fitur deprecated.
2. Eloquent: relasi yang benar + eager loading (`with`) di call site — hindari N+1. Gunakan `withCount`/`withExists`, `chunk`/`lazy` untuk dataset besar.
3. Pisahkan business logic ke `app/Services/`; controller hanya orchestration. Dependency injection lewat container.
4. Validasi semua input via `FormRequest`. Jangan hardcode config — pakai `config()`/`.env`.
5. Reservasi kuota: transaksi database + `lockForUpdate()` atau RPC atomic. `current_quantity` dan status pool hanya dipercaya dari backend, bukan frontend.
6. Queue job untuk proses lama (notifikasi, expiry reservasi, retry deadline, refund, payout). Catat kegagalan di `failed()` — jangan diamkan. Job harus idempotent (unique code / idempotency key).
7. Scheduled job wajib berjalan di server/database scheduler untuk expiry & refund — jangan bergantung pada user membuka halaman.
8. Simpan snapshot: `retail_price_snapshot`, `unit_price_snapshot`, alamat pengiriman, `shipping_cost_snapshot`, dan tujuan payout. Jangan soft-delete data finansial.
9. Uji dengan Pest: feature test untuk alur pool/pembayaran/delivery/refund/payout, unit test untuk perhitungan ongkir & status.

### **Inertia + React (frontend)**
1. Page component bertipe TypeScript: `interface Props extends PageProps`; `PageProps` hanya berisi props yang benar-benar di-share (`name`, `auth.user` saat ini — tambahkan di `HandleInertiaRequests::share()` sebelum dipakai).
2. Form: selalu `useForm` (data, setData, errors, processing, reset, transform). Tampilkan error validasi inline. Lacak `isDirty` untuk konfirmasi kehilangan perubahan. Upload dengan progress.
3. Navigasi: `<Link>` untuk internal, `router` untuk programmatic, `<a>` biasa untuk eksternal. Gunakan `preserveState`/`preserveScroll` untuk filter & pagination, `replace: true` untuk perubahan filter, `useHttp` untuk request JSON non-visit.
4. Layout: persistent via `Page.layout = [AppLayout]` (array wajib untuk arrow function di v3). Gunakan `createInertiaApp({ layout })` untuk default layout. Nested layout sebagai array outermost-first.
5. `<Head title="..." />` untuk judul/meta. `Inertia::optional()` / `Inertia::defer()` + `<Deferred>` untuk props berat; `usePoll` sesuai kebutuhan.
6. Flash message: baca dari props yang memang di-share (saat ini belum ada `flash` — tambahkan di middleware bila diperlukan). Tipe `unknown` harus dicek sebelum dirender.
7. Route: gunakan hasil Wayfinder (`resources/js/wayfinder/`), bukan URL hardcode dan bukan Ziggy.
8. Ikuti token Autumn Harvest: `rounded-xl` (12px) untuk button/input/pool card, `rounded-2xl` (16px) untuk panel, `150ms ease-out` untuk state change, border `#FDE68A`, shadow halus. Hormati `prefers-reduced-motion`.
9. **Gaya penulisan & struktur folder halaman (`resources/js/pages/`)**:
   - Gunakan huruf kecil penuh (`index.tsx`) untuk entry page di dalam folder fitur (contoh: `login/index.tsx`, `register/index.tsx`, `landing/index.tsx`), serta kebab-case untuk semua file subkomponen dan custom hook di dalamnya (`components/login-card.tsx`, `use-login-form.ts`).
   - File `index.tsx` bertindak sebagai orchestrator tipis yang hanya merangkai `<Head>`, layout/section, dan props ke komponen di `./components/`, dengan `export default function NamaHalaman(...)`.
   - Subkomponen di `./components/` dan custom hook menggunakan **named export** (`export function NamaKomponen(...)`) dengan interface props lokal yang eksplisit.
   - Ikon menggunakan `lucide-react` sesuai standar `Iconography` di `system-design.md` (`strokeWidth={2}` / default Lucide).
10. File index.tsx harus clean dan tidak berisi logic, hanya render halaman. Jika ada component reusable maka pisahkan ke components folder pada root folder index.tsx yang sama.
11. Styling tailwind harus selalu mobile-first. 

---

## 6. Konteks Proyek & Keputusan Bisnis (Final)

### **Ringkasan sistem**
Aktor: **Admin**, **Customer**, **Supplier/penyelenggara pool**. 19 tabel: `users`, `customers`, `customer_address`, `suppliers`, `categories`, `products`, `product_images`, `product_reviews`, `review_images`, `pools`, `pool_participants`, `pool_participant_transactions`, `supplier_payout_accounts`, `supplier_payouts`, `shipping_couriers`, `deliveries`, `delivery_tracking_history`, `refunds`, `notifications`.

Aturan inti: satu pool = satu produk; MOQ (`min_quantity`) berbeda dari `target_quantity`; retail price di-snapshot di pool; supplier menanggung ongkir `0/25/50/75/100%`; pembayaran/refund/payout **disimulasikan** (tanpa integrasi nyata); supplier wajib terverifikasi sebelum membuka pool; satu review per customer per produk; notifikasi MOQ **tidak** menutup pool otomatis — supplier yang menutup manual.

Status: pool `OPEN, MOQ_REACHED, LOCKED, PROCESSING, COMPLETED, EXPIRED, CANCELED`; participant `PENDING_PAYMENT, PAID, FULFILLING, DELIVERY_ISSUE, COMPLETED, REFUND_PENDING, REFUNDED, CANCELLED`; transaksi `PENDING, PAID, FAILED, EXPIRED`; delivery `PENDING, READY_TO_SHIP, SHIPPED, IN_TRANSIT, DELIVERED, FAILED`; refund `PENDING, PROCESSING, COMPLETED, FAILED`; payout `PENDING, PROCESSING, PAID, FAILED`.

### **Empat keputusan yang sudah disepakati (ikuti tanpa ditanyakan ulang)**
1. **Alokasi ongkir ke participant**: persentase `0/25/50/75/100%` adalah **subsidi supplier** yang membagi total ongkir antara supplier dan customer. Sisa porsi customer dialokasikan **per alamat berdasarkan tarif kurir untuk tiap participant** (`shipping_cost_snapshot` per participant dikurangi `supplier_shipping_amount`). Bukan rata per pesanan, bukan proporsional kuantitas.
2. **Payout**: **satu payout per pool** (rekomendasi MVP), dihitung dari participant yang berhasil delivered/completed; participant refunded tidak dihitung. Snapshot tujuan payout wajib disimpan.
3. **Deadline tercapai sebelum MOQ**: supplier mendapat notifikasi dan memilih **perpanjang deadline atau batalkan pool**. Jika tidak ada perpanjangan dalam **24 jam**, pool otomatis batal, seluruh dana customer yang sudah dibayar di-refund, dan notifikasi otomatis dikirim.
4. **Design system**: **`system-design.md` di root** adalah acuan implementasi; `.stitch-design/autumn_harvest_design_system.md` hanya tambahan token palet lengkap.

### **Urutan implementasi yang disarankan**
1. Migration + constraint `users`, `customers`, `suppliers`, `categories`, `products`, gambar.
2. `pools` + `pool_participants` (snapshot harga/ongkir, reservasi atomic).
3. Payment attempts + expiry reservasi.
4. Notifikasi MOQ + penutupan pool manual oleh supplier.
5. `shipping_couriers`, `deliveries`, tracking history.
6. Persetujuan retry 24 jam, scheduled job, refunds, idempotency.
7. `supplier_payout_accounts` + simulasi payout.
8. Review, dashboard, notifikasi tambahan.
9. Uji skenario konkuren: kuota terakhir, retry pembayaran, expiry, retry delivery, refund otomatis, payout setelah refund.

---

## 7. Referensi Cepat

| Kebutuhan | Sumber |
| --- | --- |
| Aturan backend | `.agent/skills/laravel-specialist/SKILL.md` + `references/*.md` |
| Aturan frontend | `.agent/skills/laravel-inertia-react/SKILL.md` + `rules/*.md` |
| Desain (otoritatif) | `system-design.md` |
| Referensi layar | `.stitch-design/*/code.html` |
| Rancangan DB & bisnis | `Rancangan_Collective_Procurement_Platform.pdf` |
| Versi dependensi | `composer.json`, `package.json` (+ lock files) |
| Setup & perintah | `README.md` |
