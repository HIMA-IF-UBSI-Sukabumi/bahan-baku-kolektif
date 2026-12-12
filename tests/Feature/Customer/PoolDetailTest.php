<?php

use App\Enums\PoolStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function createPoolDetailFixture(array $overrides = []): array
{
    $supplierUser = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => $overrides['supplier_name'] ?? 'CV Sumber Pangan Jaya',
        'contact_name' => 'Kontak Supplier',
        'verification_status' => $overrides['verification_status'] ?? VerificationStatus::Verified,
    ]);

    $category = $overrides['category'] ?? Category::query()->create([
        'name' => 'Sembako',
        'slug' => Str::uuid()->toString(),
        'is_active' => true,
    ]);

    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => $overrides['product_name'] ?? 'Tepung Terigu Cakra 25kg',
        'description' => $overrides['product_description'] ?? 'Tepung terigu protein tinggi.',
        'retail_price' => $overrides['retail_price'] ?? 300000,
        'stock_quantity' => 500,
        'unit' => $overrides['unit'] ?? 'karung',
        'is_active' => $overrides['product_active'] ?? true,
    ]);

    $pool = Pool::query()->create([
        'product_id' => $product->id,
        'title' => $overrides['title'] ?? 'Tepung Terigu Cakra 25kg',
        'description' => $overrides['description'] ?? null,
        'retail_price_snapshot' => $overrides['retail_price'] ?? 300000,
        'pool_price' => $overrides['pool_price'] ?? 240000,
        'min_quantity' => $overrides['min_quantity'] ?? 50,
        'target_quantity' => $overrides['target_quantity'] ?? 100,
        'current_quantity' => $overrides['current_quantity'] ?? 64,
        'supplier_shipping_share_percent' => $overrides['shipping_share'] ?? 50,
        'start_at' => now()->subDay(),
        'deadline' => $overrides['deadline'] ?? now()->addDays(2),
        'status' => $overrides['status'] ?? PoolStatus::Open,
    ]);

    return [$pool, $product, $supplier];
}

function createPoolDetailCustomer(string $name = 'Sari Wulandari'): User
{
    $user = User::factory()->create(['role' => UserRole::Customer]);

    Customer::query()->create([
        'user_id' => $user->id,
        'full_name' => $name,
    ]);

    return $user;
}

test('guests are redirected to login when visiting pool detail', function () {
    [$pool] = createPoolDetailFixture();

    $this->get(route('customer.pools.show', $pool))
        ->assertRedirect(route('login'));
});

test('non-customer users receive forbidden on pool detail', function (UserRole $role) {
    [$pool] = createPoolDetailFixture();
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)
        ->get(route('customer.pools.show', $pool))
        ->assertForbidden();
})->with([
    'admin' => [UserRole::Admin],
    'supplier' => [UserRole::Supplier],
]);

test('pool detail returns basic props and unread notification count', function () {
    [$pool] = createPoolDetailFixture();
    $customer = createPoolDetailCustomer();

    Notification::query()->create([
        'user_id' => $customer->id,
        'title' => 'Pool hampir penuh',
        'message' => 'Kuota pool tersisa sedikit.',
        'notification_type' => 'POOL_UPDATE',
        'is_read' => false,
    ]);

    Notification::query()->create([
        'user_id' => $customer->id,
        'title' => 'Sudah dibaca',
        'message' => 'Notifikasi lama.',
        'notification_type' => 'POOL_UPDATE',
        'is_read' => true,
        'read_at' => now(),
    ]);

    $this->actingAs($customer)
        ->get(route('customer.pools.show', $pool))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/pools/show/index')
            ->where('pool.id', $pool->id)
            ->where('pool.unit', 'karung')
            ->where('pool.status', PoolStatus::Open->value)
            ->where('pool.statusLabel', 'Aktif')
            ->where('category.name', 'Sembako')
            ->where('supplier.businessName', 'CV Sumber Pangan Jaya')
            ->where('supplier.isVerified', true)
            ->where('notificationCount', 1));
});

test('pool detail is not found when product is inactive or supplier is not verified', function () {
    [$inactivePool] = createPoolDetailFixture(['product_active' => false]);
    [$pendingPool] = createPoolDetailFixture(['verification_status' => VerificationStatus::Pending]);
    $customer = createPoolDetailCustomer();

    $this->actingAs($customer)
        ->get(route('customer.pools.show', $inactivePool))
        ->assertNotFound();

    $this->actingAs($customer)
        ->get(route('customer.pools.show', $pendingPool))
        ->assertNotFound();
});
