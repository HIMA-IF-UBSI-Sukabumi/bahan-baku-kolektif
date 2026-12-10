<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * Tabel supplier_payout_accounts sengaja tidak diisi: data rekening payout
 * sebaiknya diinput supplier sendiri.
 */
final class SupplierPayoutAccountSeeder extends Seeder
{
    public function run(): void
    {
        // Tidak ada rekening payout.
    }
}
