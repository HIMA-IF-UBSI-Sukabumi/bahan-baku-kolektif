<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Pool;
use App\Models\ShippingCourier;
use Illuminate\Database\Seeder;

/**
 * Seeder pelengkap relayasi kurir untuk skenario pool QA.
 *
 * Menghubungkan kedua kurir yang ditentukan ke seluruh pool deterministik
 * dari SupplierPoolStatusScenarioSeeder lewat pivot pool_couriers.
 */
final class SupplierPoolCourierScenarioSeeder extends Seeder
{
    private const POOL_IDS = [
        '01a26fee-0001-7001-8001-000000000001',
        '01a26fee-0002-7002-8002-000000000002',
        '01a26fee-0003-7003-8003-000000000003',
        '01a26fee-0004-7004-8004-000000000004',
        '01a26fee-0005-7005-8005-000000000005',
        '01a26fee-0006-7006-8006-000000000006',
        '01a26fee-0007-7007-8007-000000000007',
    ];

    private const COURIER_IDS = [
        '01a278a6-29b8-7d58-84e9-80125532f1f6',
        '01a26fc7-2a59-7333-90f5-b02caa708284',
    ];

    public function run(): void
    {
        $couriers = ShippingCourier::query()
            ->whereIn('id', self::COURIER_IDS)
            ->get()
            ->keyBy('id');

        if ($couriers->count() !== count(self::COURIER_IDS)) {
            $this->command?->warn('Sebagian kurir skenario QA tidak ditemukan; relayasi dilewati.');

            return;
        }

        $pools = Pool::query()
            ->whereIn('id', self::POOL_IDS)
            ->get();

        foreach ($pools as $pool) {
            $pool->couriers()->syncWithoutDetaching(self::COURIER_IDS);
        }
    }
}
