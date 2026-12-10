<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Product;
use App\Models\ProductImage;
use Database\Seeders\Support\SupplierFixtures;
use Illuminate\Database\Seeder;

final class ProductImageSeeder extends Seeder
{
    public function run(): void
    {
        Product::query()->each(function (Product $product): void {
            ProductImage::query()->firstOrCreate(
                [
                    'product_id' => $product->id,
                    'image_path' => SupplierFixtures::PLACEHOLDER_IMAGE,
                ],
                ['is_primary' => true],
            );
        });
    }
}
