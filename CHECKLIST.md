
---

### Status Progres Saat Ini (Baseline)

* **[DONE]** Autentikasi (`Login` & `Register` – `users` + pembuatan profil dasar `customers`/`suppliers`)
* **[DONE - Butuh Final Check]** `Landing Page` (penyesuaian data dinamis *pool* aktif/kategori setelah *page* lain beres)
* **[PROGRESS]** `Admin Panel` (monitoring pengguna, verifikasi *supplier*, *pool*, transaksi, *delivery*, *refund*, dan *payout*)

---

### Daftar Implementasi & Checklist per Page / Fitur (Full-Stack + Responsive)

#### Modul A: Profil & Master Data (Prasyarat Transaksi)

* **[ ] Page Profil & Alamat Customer (`/customer/profile` & `/customer/addresses`)**
    * **DB & BE:** CRUD `customers` & `customer_address` (termasuk flag `is_default`, koordinat/wilayah untuk simulasi ongkir).
    * **FE (Stitch + Responsive):** Form edit profil, daftar kartu alamat, modal tambah/edit alamat, dan penanda alamat utama.
* **[ ] Page Profil Usaha & Rekening Payout Supplier (`/supplier/profile` & `/supplier/payout-accounts`)**
    * **DB & BE:** CRUD `suppliers` (`business_email` terpisah dari email akun) & `supplier_payout_accounts` (`BANK`, `E_WALLET`, `QRIS` + *soft delete* `deleted_at`).
    * **FE (Stitch + Responsive):** Form profil usaha + upload foto/banner, tampilan status `verification_status`, serta manajemen tujuan *payout*.
* **[ ] Page Manajemen Produk & Kurir Supplier (`/supplier/products` & `/supplier/couriers`)**
    * **DB & BE:** CRUD `products` (relasi ke `categories`), `product_images` (`is_primary`), dan `shipping_couriers` khusus supplier (`courier_type = SUPPLIER`).
    * **FE (Stitch + Responsive):** Tabel/grid produk supplier, form tambah/edit produk + multi-gambar, serta daftar kurir milik supplier.
---

#### Modul B: Core Pool, Join & Pembayaran Simulasi (Jalur Kritis)
* **[ ] Page Katalog & Detail Pool (`/pools` & `/pools/{id}`)**
    * **DB & BE:** Query `pools` (`OPEN`, `MOQ_REACHED`, dll.) + relasi `products`, `suppliers`, `categories`, kalkulasi progres MOQ vs `target_quantity`, serta tampilkan `product_reviews`.
    * **FE (Stitch + Responsive):** Halaman eksplorasi *pool* (filter kategori/status), *progress bar* MOQ & target, *countdown deadline*, informasi persentase subsidi ongkir supplier, dan form input kuantitas + pilih alamat untuk *join*.
* **[ ] Action Join Pool & Page Checkout/Pembayaran Simulasi (`/orders/{participant_id}/pay`)**
    * **DB & BE:** *Atomic quota reservation* (`row locking` / RPC Supabase) pada `pools` & `pool_participants`, simpan *snapshot* harga & pembagian ongkir (`subtotal`, `supplier_shipping_amount`, `customer_shipping_amount`), serta pembuatan `pool_participant_transactions`.
    * **FE (Stitch + Responsive):** Halaman ringkasan biaya, *timer* batas waktu reservasi (`reservation_expires_at`), tombol simulasi bayar (Sukses/Gagal), dan tombol **coba bayar ulang** selama reservasi belum *expired*.
* **[ ] Page Kelola Pool Supplier (`/supplier/pools`)**
    * **DB & BE:** Buat *pool* baru (hanya jika supplier `VERIFIED`), validasi pencapaian MOQ (`MOQ_REACHED`), aksi **tutup pool manual** (`LOCKED`), serta opsi perpanjangan *deadline* jika dibutuhkan.
    * **FE (Stitch + Responsive):** Form pembuatan *pool* (pilih produk, harga *pool*, MOQ, target, *deadline*, subsidi ongkir `0/25/50/75/100%`), daftar *participant* yang sudah `PAID`, dan tombol *Lock Pool*.

---

#### Modul C: Fulfillment, Delivery & Retry 24 Jam

* **[ ] Page Pesanan Saya & Tracking Customer (`/customer/orders` & `/customer/orders/{id}`)**
    * **DB & BE:** Ambil data `pool_participants`, `deliveries`, dan `delivery_tracking_history`; endpoint aksi **Setujui / Tolak Retry** dalam batas 24 jam setelah status `FAILED`.
    * **FE (Stitch + Responsive):** Daftar pesanan per status, *timeline* riwayat pengiriman, dan *banner* aksi persetujuan *retry* lengkap dengan *countdown* 24 jam (`retry_decision_deadline`).
* **[ ] Page Manajemen Pengiriman Supplier (`/supplier/pools/{id}/deliveries`)**
    * **DB & BE:** Buat record `deliveries` per *participant*, pilih kurir (`PLATFORM` atau `SUPPLIER`), update status pengiriman (`READY_TO_SHIP` → `SHIPPED` → `IN_TRANSIT` → `DELIVERED` / `FAILED`) + insert `delivery_tracking_history`, serta aksi persetujuan *retry* (`previous_delivery_id`).
    * **FE (Stitch + Responsive):** Daftar pesanan siap kirim per *pool*, form input kurir & nomor resi, tombol update status tracking, dan panel persetujuan *retry* 24 jam.
---

#### Modul D: Finansial Otomatis (Refund & Payout), Review & Notifikasi

* **[ ] Background Job & Page Refund (`/customer/refunds`)**
    * **DB & BE:** *Scheduled job* / *command* *idempotent* untuk: (1) *expiry* reservasi kuota & transaksi, dan (2) pembuatan `refunds` otomatis (`subtotal + ongkir customer`) jika *retry* ditolak atau melewati 24 jam.
    * **FE (Stitch + Responsive):** Halaman riwayat & status *refund* customer (`PENDING`, `PROCESSING`, `COMPLETED`).
* **[ ] Page Pencairan Dana / Payout Supplier (`/supplier/payouts`)**
    * **DB & BE:** Kalkulasi `supplier_payouts` dari pesanan yang `DELIVERED`/`COMPLETED` (mengabaikan yang di-*refund*), menyimpan *snapshot* rekening tujuan saat *payout* dibuat.
    * **FE (Stitch + Responsive):** Ringkasan saldo siap cair, riwayat pencairan dana, dan detail *snapshot* tujuan transfer/QRIS.
* **[ ] Fitur Review Produk & Pusat Notifikasi (`notifications`)**
    * **DB & BE:** Simpan `product_reviews` + `review_images` (`UNIQUE(product_id, customer_id)` dengan syarat pembayaran `PAID` & barang `DELIVERED`), serta trigger & endpoint baca `notifications` (`POOL_MOQ_REACHED`, `DELIVERY_FAILED`, `REFUND_COMPLETED`, dll.).
    * **FE (Stitch + Responsive):** Modal/form tulis ulasan + upload foto pada detail pesanan selesai, serta *dropdown*/halaman notifikasi dengan badge *unread*.

---

### Saran Pembagian Jadwal Eksekusi (Asumsi 7–8 Hari Sisa)

| Rentang Hari | Fokus Pengerjaan Full-Stack (FE Stitch + BE Laravel/Supabase) | Target Deliverable |
| --- | --- | --- |
| **Hari 1–2** | **Modul A** (Profil/Alamat Customer, Profil/Rekening Supplier, Produk & Kurir) + mulai **Katalog & Detail Pool** | Supplier bisa input produk & buat *pool*; Customer bisa atur alamat.
| **Hari 3–4** | **Modul B** (Atomic Join Pool, Pembayaran Simulasi + Retry sebelum *expiry*, Kelola & Lock Pool Supplier) | Alur transaksi utama berjalan dari *join* hingga *pool* `MOQ_REACHED` & `LOCKED`.
| **Hari 5–6** | **Modul C** (Manajemen Delivery Supplier, Tracking History, Alur Persetujuan Retry 24 Jam Customer & Supplier) | Siklus pengiriman selesai (`DELIVERED`) atau masuk skenario gagal (`FAILED`).
| **Hari 7** | **Modul D** (Scheduled Job Expiry & Refund Otomatis, Simulasi Payout Supplier, Review Produk, Notifikasi) | Seluruh fitur *edge-case* finansial dan interaksi pasca-pesanan berfungsi.
| **Hari 8** | **Final Check & QA** (Sinkronisasi data dinamis `Landing Page`, cek responsivitas mobile/desktop semua *page*, uji *concurrency* kuota & *refund*) | Aplikasi siap demo/deploy tanpa *broken link* atau *bug* perhitungan.

---

### Catatan Praktis Agar Tim Full-Stack Tetap Sinkron

1. **Satu Shared Component/Layout per Role:** Pastikan semua anggota memakai *layout wrapper* Inertia yang sama (`CustomerLayout`, `SupplierLayout`, `GuestLayout`) agar gaya desain Stitch, navbar, dan responsivitas mobile-nya seragam.
2. **Jangan Hitung Uang di React:** Meski dikerjakan full-stack per orang, pastikan rumus `subtotal`, pembagian ongkir, `refund_amount`, dan `payout` selalu dihitung di Controller/Service Laravel, bukan dari *state* frontend.
3. **Kunci Halaman Setelah Selesai:** Begitu satu orang menyelesaikan satu *page* (misalnya *Detail Pool*), informasikan ke tim agar anggota yang mengerjakan *Landing Page* atau *Pesanan Saya* bisa langsung menyambungkan tautan (*Inertia `<Link>*`) tanpa menunggu akhir minggu.
