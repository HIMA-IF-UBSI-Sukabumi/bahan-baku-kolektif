<?php

use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PoolStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use App\Services\PoolReservationService;

function createExpiryFixture(int $minutesUntilExpiry): PoolParticipant
{
    $supplierUser = User::factory()->create([
        'username' => 'supplier_'.uniqid(),
        'role' => UserRole::Supplier,
    ]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => 'PT Sumber Bahan',
        'contact_name' => 'Budi',
        'verification_status' => VerificationStatus::Verified,
    ]);

    $category = Category::query()->create([
        'name' => 'Bahan Pokok',
        'slug' => 'bahan-pokok-'.uniqid(),
        'is_active' => true,
    ]);

    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => 'Gula Pasir 50kg',
        'retail_price' => 750000,
        'stock_quantity' => 100,
        'unit' => 'karung',
        'is_active' => true,
    ]);

    $pool = Pool::query()->create([
        'product_id' => $product->id,
        'title' => 'Pool Gula Pasir',
        'retail_price_snapshot' => 750000,
        'pool_price' => 600000,
        'min_quantity' => 5,
        'target_quantity' => 20,
        'current_quantity' => 10,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subHour(),
        'deadline' => now()->addDays(3),
        'status' => PoolStatus::Open,
    ]);

    $user = User::factory()->create([
        'username' => 'cust_'.uniqid(),
        'role' => UserRole::Customer,
    ]);
    $customer = Customer::query()->create([
        'user_id' => $user->id,
        'full_name' => 'Siti Aminah',
    ]);
    $address = CustomerAddress::query()->create([
        'customer_id' => $customer->id,
        'label' => 'Toko',
        'contact_name' => 'Siti Aminah',
        'phone' => '08123456789',
        'province' => 'Jawa Barat',
        'city' => 'Bandung',
        'district' => 'Coblong',
        'full_address' => 'Jl. Ganesha No. 10',
        'is_default' => true,
    ]);

    $participant = PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 10,
        'unit_price_snapshot' => 600000,
        'subtotal' => 6000000,
        'shipping_cost_snapshot' => 40000,
        'supplier_shipping_amount' => 20000,
        'customer_shipping_amount' => 20000,
        'total_amount' => 6020000,
        'status' => ParticipantStatus::PendingPayment,
        'reservation_expires_at' => now()->addMinutes($minutesUntilExpiry),
        'joined_at' => now(),
    ]);

    PoolParticipantTransaction::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_code' => 'TRX-'.strtoupper(uniqid()),
        'attempt_number' => 1,
        'amount' => 6020000,
        'payment_method' => 'QRIS',
        'payment_status' => PaymentStatus::Pending,
    ]);

    return $participant;
}

test('expired participant releases quota and expires pending transactions', function () {
    $participant = createExpiryFixture(minutesUntilExpiry: -1);

    expect(app(PoolReservationService::class)->expireParticipant($participant))->toBeTrue();

    expect($participant->fresh()->status)->toBe(ParticipantStatus::Cancelled)
        ->and($participant->pool->fresh()->current_quantity)->toBe(0);

    $this->assertDatabaseHas('pool_participant_transactions', [
        'pool_participant_id' => $participant->id,
        'payment_status' => 'EXPIRED',
    ]);
});

test('active participant is not expired', function () {
    $participant = createExpiryFixture(minutesUntilExpiry: 10);

    expect(app(PoolReservationService::class)->expireParticipant($participant))->toBeFalse();
    expect($participant->fresh()->status)->toBe(ParticipantStatus::PendingPayment);
});

test('expiring twice is idempotent', function () {
    $participant = createExpiryFixture(minutesUntilExpiry: -1);
    $service = app(PoolReservationService::class);

    expect($service->expireParticipant($participant))->toBeTrue()
        ->and($service->expireParticipant($participant->fresh()))->toBeFalse();
});
