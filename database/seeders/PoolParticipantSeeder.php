<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * Tabel pool_participants sengaja tidak diisi agar seed pool tidak membuat transaksi customer.
 */
final class PoolParticipantSeeder extends Seeder
{
    public function run(): void
    {
        // Tidak ada partisipan pool.
    }
}
