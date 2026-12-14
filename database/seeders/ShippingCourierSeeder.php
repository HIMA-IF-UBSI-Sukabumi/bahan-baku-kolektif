<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\CourierType;
use App\Models\ShippingCourier;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

/** Seed platform couriers shared by supplier-managed pools. */
final class ShippingCourierSeeder extends Seeder
{
    public function run(): void
    {
        $logoPath = 'public/apple-touch-icon.png';
        $sourceLogo = public_path('apple-touch-icon.png');

        if (! File::exists($sourceLogo)) {
            throw new RuntimeException('Ikon kurir platform tidak ditemukan di public/apple-touch-icon.png.');
        }

        Storage::disk('public')->put($logoPath, File::get($sourceLogo));

        $couriers = [
            'JNE Cargo' => 'Kurir Platform',
            'SiCepat Gokil' => 'Kurir Platform',
            'PengirimHandal' => 'Kurir Platform',
            'MurimDelivery' => 'Always On Time',
        ];

        foreach ($couriers as $courierName => $description) {
            ShippingCourier::query()->updateOrCreate(
                [
                    'courier_name' => $courierName,
                    'courier_type' => CourierType::Platform,
                    'supplier_id' => null,
                ],
                [
                    'courier_code' => null,
                    'logo_path' => $logoPath,
                    'description' => $description,
                    'is_active' => true,
                ],
            );
        }
    }
}
