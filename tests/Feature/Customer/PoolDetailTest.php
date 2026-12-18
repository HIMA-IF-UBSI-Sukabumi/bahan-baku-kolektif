<?php

use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductReview;
use App\Models\ReviewImage;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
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

function createPoolDetailPaidParticipant(Pool $pool, int $quantity): void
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

test('pool detail exposes pricing, progress, images, and supplier history', function () {
    [$pool, $product] = createPoolDetailFixture([
        'retail_price' => 312500,
        'pool_price' => 250000,
        'min_quantity' => 50,
        'target_quantity' => 100,
        'current_quantity' => 64,
    ]);
    createPoolDetailPaidParticipant($pool, 64);
    $customer = createPoolDetailCustomer();

    ProductImage::query()->create([
        'product_id' => $product->id,
        'image_path' => 'products/secondary.jpg',
        'is_primary' => false,
    ]);
    ProductImage::query()->create([
        'product_id' => $product->id,
        'image_path' => 'products/primary.jpg',
        'is_primary' => true,
    ]);

    foreach ([1, 2] as $index) {
        Pool::query()->create([
            'product_id' => $product->id,
            'title' => "Pool Selesai {$index}",
            'retail_price_snapshot' => 312500,
            'pool_price' => 250000,
            'min_quantity' => 50,
            'target_quantity' => 100,
            'current_quantity' => 100,
            'start_at' => now()->subMonth(),
            'deadline' => now()->subDay(),
            'status' => PoolStatus::Completed,
        ]);
    }

    createPoolDetailFixture(['status' => PoolStatus::Completed]);

    $this->actingAs($customer)
        ->get(route('customer.pools.show', $pool))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('price.poolPrice', 250000)
            ->where('price.retailPrice', 312500)
            ->where('price.savingsPercent', 20)
            ->where('price.shippingSharePercent', 50)
            ->where('progress.currentQuantity', 64)
            ->where('progress.paidQuantity', 64)
            ->where('progress.minQuantity', 50)
            ->where('progress.targetQuantity', 100)
            ->where('progress.progressPercent', 64)
            ->where('progress.moqMarkerPercent', 50)
            ->where('progress.isMoqReached', true)
            ->where('purchase.maxOrderableQuantity', 36)
            ->where('purchase.isJoinable', true)
            ->where('purchase.disabledReason', null)
            ->where('purchase.hasJoined', false)
            ->where('images.0.url', Storage::url('products/primary.jpg'))
            ->where('images.1.url', Storage::url('products/secondary.jpg'))
            ->where('supplier.completedPoolCount', 2));
});

test('pool detail handles zero target and missing images safely', function () {
    [$pool] = createPoolDetailFixture([
        'target_quantity' => 0,
        'current_quantity' => 5,
    ]);
    $customer = createPoolDetailCustomer();

    $this->actingAs($customer)
        ->get(route('customer.pools.show', $pool))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('progress.progressPercent', 0)
            ->where('progress.moqMarkerPercent', 0)
            ->where('purchase.maxOrderableQuantity', 0)
            ->has('images', 0));
});

test('pool detail disables joining for expired, full, locked, completed, and cancelled pools', function (
    PoolStatus $status,
    string $expectedReason,
    int $currentQuantity,
    bool $deadlinePassed,
) {
    [$pool] = createPoolDetailFixture([
        'status' => $status,
        'current_quantity' => $currentQuantity,
        'deadline' => $deadlinePassed ? now()->subHour() : now()->addDays(2),
    ]);
    $customer = createPoolDetailCustomer();

    $this->actingAs($customer)
        ->get(route('customer.pools.show', $pool))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('purchase.isJoinable', false)
            ->where('purchase.disabledReason', $expectedReason));
})->with([
    'expired status' => [PoolStatus::Expired, 'EXPIRED', 64, true],
    'open but deadline passed' => [PoolStatus::Open, 'EXPIRED', 64, true],
    'full quota' => [PoolStatus::Open, 'FULL', 100, false],
    'locked' => [PoolStatus::Locked, 'CLOSED', 64, false],
    'completed' => [PoolStatus::Completed, 'FINISHED', 64, false],
    'cancelled' => [PoolStatus::Canceled, 'CANCELED', 64, false],
]);

test('customer who already joined cannot join again', function () {
    [$pool] = createPoolDetailFixture();
    $customer = createPoolDetailCustomer();

    $address = CustomerAddress::query()->create([
        'customer_id' => $customer->customer->id,
        'label' => 'Rumah',
        'contact_name' => 'Sari Wulandari',
        'phone' => '081234567890',
        'province' => 'Jawa Barat',
        'city' => 'Sukabumi',
        'district' => 'Cikole',
        'full_address' => 'Jl. Contoh No. 1',
    ]);

    PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $customer->customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 5,
        'unit_price_snapshot' => 240000,
        'subtotal' => 1200000,
        'total_amount' => 1200000,
        'status' => ParticipantStatus::Paid,
        'joined_at' => now(),
    ]);

    $this->actingAs($customer)
        ->get(route('customer.pools.show', $pool))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('purchase.hasJoined', true)
            ->where('purchase.isJoinable', false)
            ->where('purchase.disabledReason', 'JOINED'));
});

test('pool detail exposes active participant for joined customers', function () {
    [$pool] = createPoolDetailFixture();
    $user = createPoolDetailCustomer();

    $address = CustomerAddress::query()->create([
        'customer_id' => $user->customer->id,
        'label' => 'Rumah',
        'contact_name' => 'Sari Wulandari',
        'phone' => '081234567890',
        'province' => 'DKI Jakarta',
        'city' => 'Jakarta Barat',
        'district' => 'Kebon Jeruk',
        'full_address' => 'Jl. Melati Raya No. 18',
        'is_default' => true,
    ]);

    $participant = PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $user->customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 10,
        'unit_price_snapshot' => $pool->pool_price,
        'subtotal' => 250000,
        'shipping_cost_snapshot' => 0,
        'supplier_shipping_amount' => 0,
        'customer_shipping_amount' => 0,
        'total_amount' => 250000,
        'status' => ParticipantStatus::PendingPayment,
        'reservation_expires_at' => now()->addMinutes(30),
        'joined_at' => now(),
    ]);

    $this->actingAs($user)
        ->get(route('customer.pools.show', $pool))
        ->assertInertia(fn (Assert $page) => $page
            ->where('purchase.hasJoined', true)
            ->where('purchase.activeParticipantId', $participant->id)
            ->where('purchase.activeParticipantStatus', 'PENDING_PAYMENT'));
});

test('pool detail aggregates product reviews and limits items to five', function () {
    [$pool, $product] = createPoolDetailFixture();
    $customer = createPoolDetailCustomer();

    $rates = [5, 5, 4, 3, 5, 5];
    $reviews = [];

    foreach ($rates as $index => $rate) {
        $reviewer = createPoolDetailCustomer("Reviewer {$index}");
        $review = ProductReview::query()->create([
            'product_id' => $product->id,
            'customer_id' => $reviewer->customer->id,
            'rate' => $rate,
            'description' => "Ulasan dari reviewer {$index}.",
        ]);
        $review->forceFill(['created_at' => now()->subMinutes($index)])->save();
        $reviews[] = $review;
    }

    ReviewImage::query()->create([
        'review_id' => $reviews[0]->id,
        'image_path' => 'reviews/tepung.jpg',
    ]);

    [, $otherProduct] = createPoolDetailFixture();
    $otherReviewer = createPoolDetailCustomer('Reviewer Produk Lain');
    ProductReview::query()->create([
        'product_id' => $otherProduct->id,
        'customer_id' => $otherReviewer->customer->id,
        'rate' => 1,
        'description' => 'Ulasan produk lain.',
    ]);

    $this->actingAs($customer)
        ->get(route('customer.pools.show', $pool))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('reviews.average', 4.5)
            ->where('reviews.total', 6)
            ->where('reviews.distribution.5', 4)
            ->where('reviews.distribution.4', 1)
            ->where('reviews.distribution.3', 1)
            ->where('reviews.distribution.2', 0)
            ->where('reviews.distribution.1', 0)
            ->has('reviews.items', 5)
            ->where('reviews.items.0.customerName', 'Reviewer 0')
            ->where('reviews.items.0.rate', 5)
            ->where('reviews.items.0.imageUrls.0', Storage::url('reviews/tepung.jpg')));
});

test('pool detail returns empty review summary when product has no reviews', function () {
    [$pool] = createPoolDetailFixture();
    $customer = createPoolDetailCustomer();

    $this->actingAs($customer)
        ->get(route('customer.pools.show', $pool))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('reviews.average', 0)
            ->where('reviews.total', 0)
            ->where('reviews.distribution.5', 0)
            ->has('reviews.items', 0));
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
