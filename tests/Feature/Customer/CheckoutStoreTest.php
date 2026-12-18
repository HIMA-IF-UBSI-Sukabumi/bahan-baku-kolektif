<?php

use App\Enums\CourierType;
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
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;

function createCheckoutStoreFixture(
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

    $address = CustomerAddress::query()->create([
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
            'customer_address_id' => $address->id,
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

    return [$user, $pool, $address, $participant];
}

test('checkout store creates participant and first transaction with snapshots', function () {
    [$user, $pool, $address] = createCheckoutStoreFixture(currentQuantity: 0, targetQuantity: 100);

    $response = $this->actingAs($user)->post(route('customer.pools.checkout.store', $pool), [
        'quantity' => 50,
        'customer_address_id' => $address->id,
    ]);

    $participant = PoolParticipant::query()->firstOrFail();

    $response->assertRedirect(route('customer.orders.payment', $participant));

    $this->assertDatabaseHas('pool_participants', [
        'id' => $participant->id,
        'quantity' => 50,
        'unit_price_snapshot' => 25000,
        'subtotal' => 1250000,
        'shipping_cost_snapshot' => 80000,
        'supplier_shipping_amount' => 40000,
        'customer_shipping_amount' => 40000,
        'total_amount' => 1290000,
        'status' => 'PENDING_PAYMENT',
    ]);
    $this->assertDatabaseHas('pool_participant_transactions', [
        'pool_participant_id' => $participant->id,
        'attempt_number' => 1,
        'amount' => 1290000,
        'payment_method' => 'QRIS',
        'payment_status' => 'PENDING',
    ]);
    expect($pool->fresh()->current_quantity)->toBe(50);
    expect($participant->reservation_expires_at->between(now()->addMinutes(29), now()->addMinutes(31)))->toBeTrue();
});

test('checkout store joins a pool that already has couriers attached', function () {
    [$user, $pool, $address] = createCheckoutStoreFixture(currentQuantity: 0, targetQuantity: 100);

    $courier = ShippingCourier::query()->create([
        'courier_name' => 'JNE Cargo',
        'courier_code' => 'JNE',
        'courier_type' => CourierType::Platform,
        'is_active' => true,
    ]);
    $pool->couriers()->attach($courier->id);

    $this->actingAs($user)->post(route('customer.pools.checkout.store', $pool), [
        'quantity' => 5,
        'customer_address_id' => $address->id,
    ])->assertRedirect();

    $participant = PoolParticipant::query()->firstOrFail();
    expect($participant->preferred_courier_id)->toBe($courier->id)
        ->and($pool->fresh()->current_quantity)->toBe(5);
});

test('quantity above remaining quota is rejected', function () {
    [$user, $pool, $address] = createCheckoutStoreFixture(currentQuantity: 80);

    $this->actingAs($user)->post(route('customer.pools.checkout.store', $pool), [
        'quantity' => 50,
        'customer_address_id' => $address->id,
    ])->assertSessionHasErrors('quantity');

    $this->assertDatabaseCount('pool_participants', 0);
});

test('address owned by another customer is rejected', function () {
    [$user, $pool] = createCheckoutStoreFixture();
    $otherUser = User::factory()->create(['role' => UserRole::Customer]);
    $otherCustomer = Customer::query()->create([
        'user_id' => $otherUser->id,
        'full_name' => 'Customer Lain',
    ]);
    $foreignAddress = CustomerAddress::query()->create([
        'customer_id' => $otherCustomer->id,
        'label' => 'Rumah',
        'contact_name' => 'Lain',
        'phone' => '081234567890',
        'province' => 'DKI Jakarta',
        'city' => 'Jakarta Barat',
        'district' => 'Kebon Jeruk',
        'full_address' => 'Jl. Melati No. 1',
        'is_default' => true,
    ]);

    $this->actingAs($user)->post(route('customer.pools.checkout.store', $pool), [
        'quantity' => 5,
        'customer_address_id' => $foreignAddress->id,
    ])->assertSessionHasErrors('customer_address_id');

    $this->assertDatabaseCount('pool_participants', 0);
});

test('double submit redirects both requests to the same payment', function () {
    [$user, $pool, $address] = createCheckoutStoreFixture(currentQuantity: 0);
    $payload = ['quantity' => 10, 'customer_address_id' => $address->id];

    $this->actingAs($user)->post(route('customer.pools.checkout.store', $pool), $payload);
    $participant = PoolParticipant::query()->firstOrFail();

    $this->actingAs($user)
        ->post(route('customer.pools.checkout.store', $pool), $payload)
        ->assertRedirect(route('customer.orders.payment', $participant));

    $this->assertDatabaseCount('pool_participants', 1);
    $this->assertDatabaseCount('pool_participant_transactions', 1);
    expect($pool->fresh()->current_quantity)->toBe(10);
});

test('existing pending participant is reused instead of duplicated', function () {
    [$user, $pool, $address, $participant] = createCheckoutStoreFixture(
        currentQuantity: 10,
        participantStatus: ParticipantStatus::PendingPayment,
        participantQuantity: 10,
    );

    $this->actingAs($user)->post(route('customer.pools.checkout.store', $pool), [
        'quantity' => 5,
        'customer_address_id' => $address->id,
    ])->assertRedirect(route('customer.orders.payment', $participant));

    $this->assertDatabaseCount('pool_participants', 1);
    expect($pool->fresh()->current_quantity)->toBe(10);
});

test('expired existing reservation is released before creating a new one', function () {
    [$user, $pool, $address, $expired] = createCheckoutStoreFixture(
        currentQuantity: 10,
        participantStatus: ParticipantStatus::PendingPayment,
        participantQuantity: 10,
        reservationExpiresAt: now()->subMinute(),
    );

    $this->actingAs($user)->post(route('customer.pools.checkout.store', $pool), [
        'quantity' => 20,
        'customer_address_id' => $address->id,
    ])->assertRedirect();

    $newParticipant = PoolParticipant::query()->whereKeyNot($expired->id)->firstOrFail();

    expect($expired->fresh()->status)->toBe(ParticipantStatus::Cancelled)
        ->and($newParticipant->quantity)->toBe(20)
        ->and($pool->fresh()->current_quantity)->toBe(20);
});

test('closed pool is rejected', function () {
    [$user, $pool, $address] = createCheckoutStoreFixture(status: PoolStatus::Locked);

    $this->actingAs($user)->post(route('customer.pools.checkout.store', $pool), [
        'quantity' => 5,
        'customer_address_id' => $address->id,
    ])->assertRedirect(route('customer.pools.show', $pool))
        ->assertSessionHas('error');

    $this->assertDatabaseCount('pool_participants', 0);
});
