<?php

use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

function createExplorePoolFixture(array $overrides = []): Pool
{
    $supplierUser = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => $overrides['supplier_name'] ?? 'CV Sumber Pangan',
        'contact_name' => 'Kontak Supplier',
        'verification_status' => $overrides['verification_status'] ?? VerificationStatus::Verified,
    ]);

    $category = $overrides['category'] ?? Category::query()->create([
        'name' => $overrides['category_name'] ?? 'Sembako',
        'slug' => Str::uuid()->toString(),
        'is_active' => true,
    ]);

    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => $overrides['product_name'] ?? 'Tepung Terigu Cakra 25kg',
        'retail_price' => $overrides['retail_price'] ?? 300000,
        'stock_quantity' => 100,
        'unit' => 'karung',
        'is_active' => $overrides['product_active'] ?? true,
    ]);

    return Pool::query()->create([
        'product_id' => $product->id,
        'title' => $overrides['title'] ?? ($overrides['product_name'] ?? 'Tepung Terigu Cakra 25kg'),
        'retail_price_snapshot' => $overrides['retail_price'] ?? 300000,
        'pool_price' => $overrides['pool_price'] ?? 240000,
        'min_quantity' => $overrides['min_quantity'] ?? 20,
        'target_quantity' => $overrides['target_quantity'] ?? 100,
        'current_quantity' => $overrides['current_quantity'] ?? 10,
        'supplier_shipping_share_percent' => $overrides['shipping_share'] ?? 50,
        'start_at' => now()->subDay(),
        'deadline' => $overrides['deadline'] ?? now()->addDays(3),
        'status' => $overrides['status'] ?? PoolStatus::Open,
    ]);
}

function createExplorePaidParticipant(Pool $pool, int $quantity): void
{
    $user = User::factory()->create(['role' => UserRole::Customer]);
    $customer = Customer::query()->create([
        'user_id' => $user->id,
        'full_name' => fake()->name(),
    ]);
    $address = CustomerAddress::query()->create([
        'customer_id' => $customer->id,
        'label' => 'Toko',
        'contact_name' => $customer->full_name,
        'phone' => '08123456789',
        'province' => 'Jawa Barat',
        'city' => 'Bandung',
        'district' => 'Coblong',
        'full_address' => 'Jl. Contoh No. 1',
        'is_default' => true,
    ]);

    PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => $quantity,
        'unit_price_snapshot' => $pool->pool_price,
        'subtotal' => (float) $pool->pool_price * $quantity,
        'shipping_cost_snapshot' => 0,
        'supplier_shipping_amount' => 0,
        'customer_shipping_amount' => 0,
        'total_amount' => (float) $pool->pool_price * $quantity,
        'status' => ParticipantStatus::Paid,
        'joined_at' => now(),
    ]);
}

test('guests are redirected to login when visiting jelajah pool', function () {
    $this->get(route('customer.pools.index'))
        ->assertRedirect(route('login'));
});

test('non-customer users receive forbidden on jelajah pool', function (UserRole $role) {
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)
        ->get(route('customer.pools.index'))
        ->assertForbidden();
})->with([
    'admin' => [UserRole::Admin],
    'supplier' => [UserRole::Supplier],
]);

test('customer can view active pools from verified suppliers and active products only', function () {
    $customer = User::factory()->create(['role' => UserRole::Customer]);

    $visibleOpen = createExplorePoolFixture(['title' => 'Pool Tepung Terlihat', 'status' => PoolStatus::Open]);
    $visibleMoq = createExplorePoolFixture(['title' => 'Pool Minyak MOQ', 'status' => PoolStatus::MoqReached]);
    createExplorePoolFixture(['title' => 'Pool Locked Tersembunyi', 'status' => PoolStatus::Locked]);
    createExplorePoolFixture(['title' => 'Pool Supplier Pending', 'verification_status' => VerificationStatus::Pending]);
    createExplorePoolFixture(['title' => 'Pool Produk Nonaktif', 'product_active' => false]);

    $this->actingAs($customer)
        ->get(route('customer.pools.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/pools/index')
            ->has('pools', 2)
            ->where('pagination.total', 2)
            ->where('pools.0.id', $visibleOpen->id)
            ->where('pools.1.id', $visibleMoq->id));
});

test('customer can search and filter pools by category tree, price range, shipping share, and moq reached', function () {
    $customer = User::factory()->create(['role' => UserRole::Customer]);

    $parentCategory = Category::query()->create([
        'name' => 'Sembako',
        'slug' => Str::uuid()->toString(),
        'is_active' => true,
    ]);
    $childCategory = Category::query()->create([
        'category_parent_id' => $parentCategory->id,
        'name' => 'Tepung',
        'slug' => Str::uuid()->toString(),
        'is_active' => true,
    ]);
    $otherCategory = Category::query()->create([
        'name' => 'Sayuran',
        'slug' => Str::uuid()->toString(),
        'is_active' => true,
    ]);

    $matchingPool = createExplorePoolFixture([
        'title' => 'Tepung Segitiga Biru 25kg',
        'product_name' => 'Tepung Segitiga Biru 25kg',
        'category' => $childCategory,
        'pool_price' => 220000,
        'min_quantity' => 20,
        'current_quantity' => 25,
        'shipping_share' => 100,
    ]);
    createExplorePaidParticipant($matchingPool, 25);

    createExplorePoolFixture([
        'title' => 'Tepung Belum MOQ',
        'product_name' => 'Tepung Belum MOQ',
        'category' => $childCategory,
        'pool_price' => 220000,
        'min_quantity' => 20,
        'current_quantity' => 5,
        'shipping_share' => 100,
    ]);

    createExplorePoolFixture([
        'title' => 'Tomat Segar 10kg',
        'product_name' => 'Tomat Segar 10kg',
        'category' => $otherCategory,
        'pool_price' => 120000,
        'min_quantity' => 10,
        'current_quantity' => 15,
        'shipping_share' => 0,
    ]);

    $this->actingAs($customer)
        ->get(route('customer.pools.index', [
            'search' => 'Segitiga',
            'categories' => [$parentCategory->id],
            'min_price' => 200000,
            'max_price' => 250000,
            'shipping_shares' => [100],
            'moq_reached' => 1,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/pools/index')
            ->has('pools', 1)
            ->where('pools.0.id', $matchingPool->id));
});

test('customer can sort pools by savings and progress', function () {
    $customer = User::factory()->create(['role' => UserRole::Customer]);

    $lowSavingsHighProgress = createExplorePoolFixture([
        'title' => 'Pool Progres Tinggi',
        'retail_price' => 100000,
        'pool_price' => 90000,
        'target_quantity' => 100,
        'current_quantity' => 80,
    ]);
    createExplorePaidParticipant($lowSavingsHighProgress, 80);

    $highSavingsLowProgress = createExplorePoolFixture([
        'title' => 'Pool Hemat Tinggi',
        'retail_price' => 100000,
        'pool_price' => 60000,
        'target_quantity' => 100,
        'current_quantity' => 20,
    ]);
    createExplorePaidParticipant($highSavingsLowProgress, 20);

    $this->actingAs($customer)
        ->get(route('customer.pools.index', ['sort' => 'savings']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('pools.0.id', $highSavingsLowProgress->id)
            ->where('pools.1.id', $lowSavingsHighProgress->id));

    $this->actingAs($customer)
        ->get(route('customer.pools.index', ['sort' => 'progress']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('pools.0.id', $lowSavingsHighProgress->id)
            ->where('pools.1.id', $highSavingsLowProgress->id));
});

test('pool summary exposes derived pricing and progress fields', function () {
    $customer = User::factory()->create(['role' => UserRole::Customer]);

    $pool = createExplorePoolFixture([
        'retail_price' => 312500,
        'pool_price' => 250000,
        'min_quantity' => 50,
        'target_quantity' => 100,
        'current_quantity' => 64,
        'shipping_share' => 50,
    ]);
    createExplorePaidParticipant($pool, 64);

    $this->actingAs($customer)
        ->get(route('customer.pools.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('pools.0.savingsPercent', 20)
            ->where('pools.0.paidQuantity', 64)
            ->where('pools.0.progressPercent', 64)
            ->where('pools.0.moqMarkerPercent', 50)
            ->where('pools.0.isMoqReached', true)
            ->where('pools.0.shippingSharePercent', 50));
});
