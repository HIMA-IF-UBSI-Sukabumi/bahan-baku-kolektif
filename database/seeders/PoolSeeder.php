<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Models\Pool;
use App\Models\Product;
use Illuminate\Database\Seeder;

final class PoolSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        Product::query()
            ->where('is_active', true)
            ->whereHas('supplier', fn ($query) => $query->where('verification_status', VerificationStatus::Verified))
            ->orderBy('name')
            ->get()
            ->each(function (Product $product) use ($now): void {
                $targetQuantity = max(1, min((int) $product->stock_quantity, 100));
                $minQuantity = max(1, (int) ceil($targetQuantity * 0.5));

                Pool::query()->firstOrCreate(
                    ['product_id' => $product->id],
                    [
                        'title' => "Pool {$product->name}",
                        'description' => "Pembelian kolektif untuk {$product->name}.",
                        'retail_price_snapshot' => $product->retail_price,
                        'pool_price' => max(1, round((float) $product->retail_price * 0.9, -2)),
                        'min_quantity' => $minQuantity,
                        'target_quantity' => $targetQuantity,
                        'current_quantity' => (int) floor($targetQuantity * 0.35),
                        'supplier_shipping_share_percent' => 50,
                        'start_at' => $now->copy()->subDay(),
                        'deadline' => $now->copy()->addDays(7),
                        'status' => PoolStatus::Open,
                    ],
                );
            });
    }
}
