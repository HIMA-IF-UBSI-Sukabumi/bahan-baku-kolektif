<?php

use App\Enums\PoolStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Pool;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('renders the public landing page without authentication', function (): void {
    $response = $this->get(route('home'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('landing/index')
            ->where('appName', config('app.name'))
            ->has('summary', fn (Assert $summary): Assert => $summary
                ->where('activePoolsCount', 0)
                ->where('verifiedSuppliersCount', 0)
                ->where('activeProductsCount', 0)
            )
        );
});

it('allows authenticated users to access the public landing page', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('landing/index')
        );
});

it('resolves the home route name to the root path', function (): void {
    expect(route('home', absolute: false))->toBe('/');
});

it('includes accurate summary counts on the landing page', function (): void {
    $verifiedUser = User::factory()->create([
        'role' => UserRole::Supplier,
    ]);
    $verifiedSupplier = Supplier::query()->create([
        'user_id' => $verifiedUser->id,
        'business_name' => 'Supplier Terverifikasi',
        'contact_name' => 'Budi',
        'business_email' => 'budi@supplier.test',
        'phone' => '081234567890',
        'address' => 'Jl. Merdeka No. 1',
        'verification_status' => VerificationStatus::Verified,
    ]);

    $pendingUser = User::factory()->create([
        'role' => UserRole::Supplier,
    ]);
    Supplier::query()->create([
        'user_id' => $pendingUser->id,
        'business_name' => 'Supplier Pending',
        'contact_name' => 'Ani',
        'business_email' => 'ani@supplier.test',
        'phone' => '081234567891',
        'address' => 'Jl. Merdeka No. 2',
        'verification_status' => VerificationStatus::Pending,
    ]);

    $category = Category::query()->create([
        'name' => 'Bumbu Dapur',
        'slug' => 'bumbu-dapur',
    ]);

    $activeProduct = Product::query()->create([
        'supplier_id' => $verifiedSupplier->id,
        'category_id' => $category->id,
        'name' => 'Gula Pasir',
        'description' => 'Gula pasir putih 1kg',
        'retail_price' => 15000,
        'stock_quantity' => 500,
        'unit' => 'kg',
        'is_active' => true,
    ]);

    Product::query()->create([
        'supplier_id' => $verifiedSupplier->id,
        'category_id' => $category->id,
        'name' => 'Gula Nonaktif',
        'description' => 'Produk nonaktif',
        'retail_price' => 14000,
        'stock_quantity' => 0,
        'unit' => 'kg',
        'is_active' => false,
    ]);

    Pool::query()->create([
        'product_id' => $activeProduct->id,
        'title' => 'Pool Gula Pasir Terbuka',
        'description' => 'Pool aktif',
        'retail_price_snapshot' => 15000,
        'pool_price' => 12000,
        'min_quantity' => 50,
        'target_quantity' => 100,
        'current_quantity' => 20,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDay(),
        'deadline' => now()->addDays(5),
        'status' => PoolStatus::Open,
    ]);

    Pool::query()->create([
        'product_id' => $activeProduct->id,
        'title' => 'Pool Gula Pasir Selesai',
        'description' => 'Pool selesai',
        'retail_price_snapshot' => 15000,
        'pool_price' => 12000,
        'min_quantity' => 50,
        'target_quantity' => 100,
        'current_quantity' => 100,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDays(10),
        'deadline' => now()->subDays(3),
        'status' => PoolStatus::Completed,
    ]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('landing/index')
            ->where('summary.activePoolsCount', 1)
            ->where('summary.verifiedSuppliersCount', 1)
            ->where('summary.activeProductsCount', 1)
        );
});
