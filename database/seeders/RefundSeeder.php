<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * Tabel refunds sengaja tidak diisi: refund adalah catatan finansial dari transaksi nyata.
 */
final class RefundSeeder extends Seeder
{
    public function run(): void
    {
        // Tidak ada refund.
    }
}
