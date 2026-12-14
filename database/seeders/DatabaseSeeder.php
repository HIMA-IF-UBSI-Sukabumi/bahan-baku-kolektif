<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed aplikasi dengan dua supplier dan tiga produk untuk masing-masing.
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            SupplierSeeder::class,
            CategorySeeder::class,
            ProductSeeder::class,
            ProductImageSeeder::class,

            // Seeder tabel berikut sengaja kosong (tanpa data dummy transaksi/finansial).
            CustomerSeeder::class,
            CustomerAddressSeeder::class,
            ProductReviewSeeder::class,
            ReviewImageSeeder::class,
            PoolSeeder::class,
            PoolParticipantSeeder::class,
            PoolParticipantTransactionSeeder::class,
            SupplierPayoutAccountSeeder::class,
            SupplierPayoutSeeder::class,
            ShippingCourierSeeder::class,
            DeliverySeeder::class,
            DeliveryTrackingHistorySeeder::class,
            RefundSeeder::class,
            NotificationSeeder::class,

            // Data QA: transaksi & pengiriman pool yang sudah diedit.
            EditedPoolTransactionSeeder::class,
        ]);
    }
}
