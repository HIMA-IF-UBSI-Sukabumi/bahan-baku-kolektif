<?php

use App\Enums\PoolStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Pool;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

/**
 * @param  array<string, mixed>  $overrides
 */
function createLandingPoolFixture(array $overrides = []): Pool
{
    $supplierUser = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => $overrides['supplier_name'] ?? 'CV Sumber Pangan Jaya',
        'contact_name' => 'Kontak Supplier',
        'business_email' => 'supplier-'.Str::uuid().'@example.test',
        'phone' => '081234567890',
        'address' => 'Jl. Merdeka No. 1',
        'verification_status' => $overrides['verification_status'] ?? VerificationStatus::Verified,
    ]);

    $category = Category::query()->create([
        'name' => 'Sembako',
        'slug' => Str::uuid()->toString(),
        'is_active' => true,
    ]);

    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => $overrides['product_name'] ?? 'Tepung Terigu Protein 25kg',
        'retail_price' => $overrides['retail_price'] ?? 300000,
        'stock_quantity' => 100,
        'unit' => $overrides['unit'] ?? 'karung',
        'is_active' => $overrides['product_active'] ?? true,
    ]);

    if (isset($overrides['image_path'])) {
        ProductImage::query()->create([
            'product_id' => $product->id,
            'image_path' => $overrides['image_path'],
            'is_primary' => true,
        ]);
    }

    return Pool::query()->create([
        'product_id' => $product->id,
        'title' => $overrides['title'] ?? ($overrides['product_name'] ?? 'Tepung Terigu Protein 25kg'),
        'retail_price_snapshot' => $overrides['retail_price'] ?? 300000,
        'pool_price' => $overrides['pool_price'] ?? 240000,
        'min_quantity' => $overrides['min_quantity'] ?? 50,
        'target_quantity' => $overrides['target_quantity'] ?? 100,
        'current_quantity' => $overrides['current_quantity'] ?? 64,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDay(),
        'deadline' => $overrides['deadline'] ?? now()->addDays(3),
        'status' => $overrides['status'] ?? PoolStatus::Open,
    ]);
}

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
            ->has('activePools', 0)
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

it('exposes eligible active pools with real product images and derived data on the landing page', function (): void {
    $visible = createLandingPoolFixture([
        'title' => 'Pool Tepung Terigu Terbuka',
        'supplier_name' => 'CV Sumber Pangan Jaya',
        'retail_price' => 300000,
        'pool_price' => 240000,
        'min_quantity' => 50,
        'target_quantity' => 100,
        'current_quantity' => 64,
        'unit' => 'karung',
        'image_path' => 'products/tepung-terigu.jpg',
        'deadline' => now()->addDays(3),
    ]);

    createLandingPoolFixture([
        'title' => 'Pool Terkunci',
        'status' => PoolStatus::Locked,
    ]);
    createLandingPoolFixture([
        'title' => 'Pool Supplier Belum Terverifikasi',
        'verification_status' => VerificationStatus::Pending,
    ]);
    createLandingPoolFixture([
        'title' => 'Pool Produk Nonaktif',
        'product_active' => false,
    ]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('landing/index')
            ->has('activePools', 1)
            ->where('activePools.0.id', $visible->id)
            ->where('activePools.0.title', 'Pool Tepung Terigu Terbuka')
            ->where('activePools.0.supplierName', 'CV Sumber Pangan Jaya')
            ->where('activePools.0.imageUrl', Storage::url('products/tepung-terigu.jpg'))
            ->where('activePools.0.poolPrice', 240000)
            ->where('activePools.0.retailPrice', 300000)
            ->where('activePools.0.savingsPercent', 20)
            ->where('activePools.0.currentQuantity', 64)
            ->where('activePools.0.minQuantity', 50)
            ->where('activePools.0.targetQuantity', 100)
            ->where('activePools.0.unit', 'karung')
            ->where('activePools.0.progressPercent', 64)
            ->where('activePools.0.remainingLabel', 'Berakhir dalam 3 hari')
            ->where('activePools.0.isUrgent', false)
        );
});

it('sends a null image url when an active pool product has no image', function (): void {
    createLandingPoolFixture(['title' => 'Pool Tanpa Gambar']);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('landing/index')
            ->has('activePools', 1)
            ->where('activePools.0.imageUrl', null)
        );
});

it('limits landing page active pools to four', function (): void {
    foreach (range(1, 5) as $index) {
        createLandingPoolFixture(['title' => "Pool Aktif {$index}"]);
    }

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('landing/index')
            ->has('activePools', 4)
        );
});
