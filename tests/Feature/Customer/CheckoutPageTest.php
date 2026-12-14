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
use Carbon\CarbonInterface;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

function createCheckoutFixture(
    int $currentQuantity = 80,
    int $targetQuantity = 100,
    PoolStatus $status = PoolStatus::Open,
    ?CarbonInterface $deadline = null,
    ?ParticipantStatus $participantStatus = null,
    int $participantQuantity = 10,
    ?CarbonInterface $reservationExpiresAt = null,
): array {
    $supplierUser = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => 'CV Sumber Pangan Jaya',
        'contact_name' => 'Kontak Supplier',
        'verification_status' => VerificationStatus::Verified,
    ]);

    $category = Category::query()->create([
        'name' => 'Sembako',
        'slug' => Str::uuid()->toString(),
        'is_active' => true,
    ]);

    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => 'Gula Pasir 25kg',
        'retail_price' => 300000,
        'stock_quantity' => 500,
        'unit' => 'karung',
        'is_active' => true,
    ]);

    $pool = Pool::query()->create([
        'product_id' => $product->id,
        'title' => 'Pool Gula Pasir 25kg',
        'retail_price_snapshot' => 300000,
        'pool_price' => 25000,
        'min_quantity' => 50,
        'target_quantity' => $targetQuantity,
        'current_quantity' => $currentQuantity,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDay(),
        'deadline' => $deadline ?? now()->addDays(3),
        'status' => $status,
    ]);

    $user = User::factory()->create(['role' => UserRole::Customer]);
    $customer = Customer::query()->create([
        'user_id' => $user->id,
        'full_name' => 'Sari Wulandari',
        'phone' => '081234567890',
    ]);

    $defaultAddress = CustomerAddress::query()->create([
        'customer_id' => $customer->id,
        'label' => 'Rumah',
        'contact_name' => 'Sari Wulandari',
        'phone' => '081234567890',
        'province' => 'DKI Jakarta',
        'city' => 'Jakarta Barat',
        'district' => 'Kebon Jeruk',
        'postal_code' => '11530',
        'full_address' => 'Jl. Melati Raya No. 18',
        'is_default' => true,
    ]);

    $participant = null;

    if ($participantStatus !== null) {
        $participant = PoolParticipant::query()->create([
            'pool_id' => $pool->id,
            'customer_id' => $customer->id,
            'customer_address_id' => $defaultAddress->id,
            'quantity' => $participantQuantity,
            'unit_price_snapshot' => 25000,
            'subtotal' => $participantQuantity * 25000,
            'shipping_cost_snapshot' => 80000,
            'supplier_shipping_amount' => 40000,
            'customer_shipping_amount' => 40000,
            'total_amount' => ($participantQuantity * 25000) + 40000,
            'status' => $participantStatus,
            'reservation_expires_at' => $reservationExpiresAt ?? now()->addMinutes(30),
            'joined_at' => now(),
        ]);
    }

    return [$user, $pool, $defaultAddress, $participant];
}

test('checkout exposes pool, addresses, shipping cost, and clamped quantity', function () {
    [$user, $pool, $defaultAddress] = createCheckoutFixture(currentQuantity: 80);

    CustomerAddress::query()->create([
        'customer_id' => $user->customer->id,
        'label' => 'Kantor',
        'contact_name' => 'Sari',
        'phone' => '081234567890',
        'province' => 'Jawa Barat',
        'city' => 'Bandung',
        'district' => 'Coblong',
        'full_address' => 'Jl. Ganesha No. 10',
        'is_default' => false,
    ]);

    $this->actingAs($user)
        ->get(route('customer.pools.checkout', ['pool' => $pool->id, 'quantity' => 50]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/checkout/index')
            ->where('pool.remainingQuantity', 20)
            ->where('initialQuantity', 20)
            ->where('selectedAddressId', $defaultAddress->id)
            ->where('addresses.0.id', $defaultAddress->id)
            ->where('addresses.0.shippingCost', 80000)
            ->where('courier.name', 'JNE Trucking (JTR)')
            ->where('notificationCount', 0));
});

test('pending participant is redirected to payment', function () {
    [$user, $pool, , $participant] = createCheckoutFixture(
        participantStatus: ParticipantStatus::PendingPayment,
    );

    $this->actingAs($user)
        ->get(route('customer.pools.checkout', $pool))
        ->assertRedirect(route('customer.orders.payment', $participant));
});

test('paid participant is redirected to order history', function () {
    [$user, $pool] = createCheckoutFixture(participantStatus: ParticipantStatus::Paid);

    $this->actingAs($user)
        ->get(route('customer.pools.checkout', $pool))
        ->assertRedirect(route('customer.orders.index'));
});

test('closed or expired pool redirects back to detail with error', function (PoolStatus $status, bool $expired) {
    [$user, $pool] = createCheckoutFixture(
        status: $status,
        deadline: $expired ? now()->subMinute() : now()->addDay(),
    );

    $this->actingAs($user)
        ->get(route('customer.pools.checkout', $pool))
        ->assertRedirect(route('customer.pools.show', $pool))
        ->assertSessionHas('error');
})->with([
    'locked' => [PoolStatus::Locked, false],
    'expired deadline' => [PoolStatus::Open, true],
]);

test('newly created address is preselected from flash', function () {
    [$user, $pool] = createCheckoutFixture();
    $second = CustomerAddress::query()->create([
        'customer_id' => $user->customer->id,
        'label' => 'Gudang',
        'contact_name' => 'Sari',
        'phone' => '081234567890',
        'province' => 'Jawa Barat',
        'city' => 'Bandung',
        'district' => 'Coblong',
        'full_address' => 'Jl. Ganesha No. 10',
        'is_default' => false,
    ]);

    $this->actingAs($user)
        ->withSession(['createdAddressId' => $second->id])
        ->get(route('customer.pools.checkout', $pool))
        ->assertInertia(fn (Assert $page) => $page
            ->where('selectedAddressId', $second->id));
});

test('guests and non-customer users cannot open checkout', function () {
    [$user, $pool] = createCheckoutFixture();

    $this->get(route('customer.pools.checkout', $pool))
        ->assertRedirect(route('login'));

    $admin = User::factory()->create(['role' => UserRole::Admin]);

    $this->actingAs($admin)
        ->get(route('customer.pools.checkout', $pool))
        ->assertForbidden();
});
