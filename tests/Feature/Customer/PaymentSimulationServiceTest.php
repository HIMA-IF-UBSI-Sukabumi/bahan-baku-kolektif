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
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use App\Services\PaymentSimulationService;

function createPaymentSimulationFixture(): PoolParticipant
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
        'target_quantity' => 10,
        'current_quantity' => 5,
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

    return PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 5,
        'unit_price_snapshot' => 600000,
        'subtotal' => 3000000,
        'shipping_cost_snapshot' => 40000,
        'supplier_shipping_amount' => 20000,
        'customer_shipping_amount' => 20000,
        'total_amount' => 3020000,
        'status' => ParticipantStatus::PendingPayment,
        'reservation_expires_at' => now()->addMinutes(30),
        'joined_at' => now(),
    ]);
}

test('ensure pending attempt reuses the existing pending attempt', function () {
    $participant = createPaymentSimulationFixture();
    $service = app(PaymentSimulationService::class);

    $first = $service->ensurePendingAttempt($participant);
    $second = $service->ensurePendingAttempt($participant->fresh());

    expect($second->id)->toBe($first->id)
        ->and($second->payment_status)->toBe(PaymentStatus::Pending);
});

test('process attempt updates the payment method before finalizing', function () {
    $participant = createPaymentSimulationFixture();
    $service = app(PaymentSimulationService::class);
    $attempt = $service->createAttempt($participant, 'QRIS');

    $paid = $service->processAttempt($attempt, true, null, 'BANK_TRANSFER');

    expect($paid->payment_method)->toBe('BANK_TRANSFER')
        ->and($paid->payment_status)->toBe(PaymentStatus::Paid);
});

test('a failed attempt keeps the participant pending payment', function () {
    $participant = createPaymentSimulationFixture();
    $service = app(PaymentSimulationService::class);
    $attempt = $service->createAttempt($participant, 'QRIS');

    $service->processAttempt($attempt, false);

    expect($participant->fresh()->status)->toBe(ParticipantStatus::PendingPayment)
        ->and($attempt->fresh()->payment_status)->toBe(PaymentStatus::Failed);
});
