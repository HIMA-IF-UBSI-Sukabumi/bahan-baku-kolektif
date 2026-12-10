<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\Support\SupplierFixtures;
use Illuminate\Database\Seeder;

final class ProductSeeder extends Seeder
{
    public function run(): void
    {
        foreach (SupplierFixtures::SUPPLIERS as $fixture) {
            $user = User::query()
                ->where('username', $fixture['user']['username'])
                ->firstOrFail();

            $supplier = Supplier::query()
                ->where('user_id', $user->id)
                ->firstOrFail();

            foreach ($fixture['products'] as $product) {
                $category = Category::query()
                    ->where('slug', $product['category_slug'])
                    ->firstOrFail();

                Product::query()->firstOrCreate(
                    [
                        'supplier_id' => $supplier->id,
                        'name' => $product['name'],
                    ],
                    [
                        'category_id' => $category->id,
                        'description' => $product['description'],
                        'retail_price' => $product['retail_price'],
                        'stock_quantity' => $product['stock_quantity'],
                        'unit' => $product['unit'],
                        'is_active' => true,
                    ],
                );
            }
        }
    }
}
