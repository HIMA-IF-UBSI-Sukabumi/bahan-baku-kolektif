<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * Tabel supplier_payouts sengaja tidak diisi: payout dihitung dari transaksi nyata.
 */
final class SupplierPayoutSeeder extends Seeder
{
    public function run(): void
    {
        // Tidak ada payout.
    }
}
