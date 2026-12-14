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
use App\Services\CustomerPaymentService;
use App\Services\PaymentSimulationService;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

function createPaymentPageFixture(
    ?PaymentStatus $transactionStatus = null,
    ?ParticipantStatus $participantStatus = null,
    ?CarbonInterface $reservationExpiresAt = null,
    int $poolCurrentQuantity = 50,
    int $poolMinQuantity = 50,
    string $paymentMethod = 'QRIS',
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
        'min_quantity' => $poolMinQuantity,
        'target_quantity' => 100,
        'current_quantity' => $poolCurrentQuantity,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDay(),
        'deadline' => now()->addDays(3),
        'status' => PoolStatus::Open,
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

    $participant = PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 50,
        'unit_price_snapshot' => 25000,
        'subtotal' => 1250000,
        'shipping_cost_snapshot' => 80000,
        'supplier_shipping_amount' => 40000,
        'customer_shipping_amount' => 40000,
        'total_amount' => 1290000,
        'status' => $participantStatus ?? ParticipantStatus::PendingPayment,
        'reservation_expires_at' => $reservationExpiresAt ?? now()->addMinutes(30),
        'joined_at' => now(),
    ]);

    $transaction = PoolParticipantTransaction::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_code' => 'TRX-'.strtoupper(Str::random(12)),
        'attempt_number' => 1,
        'amount' => 1290000,
        'payment_method' => $paymentMethod,
        'payment_status' => $transactionStatus ?? PaymentStatus::Pending,
    ]);

    return [$user, $participant, $transaction];
}

test('payment page exposes pending state and transaction summary', function () {
    [$user, $participant, $transaction] = createPaymentPageFixture();

    $this->actingAs($user)
        ->get(route('customer.orders.payment', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/payment/index')
            ->where('state', 'pending')
            ->where('participant.id', $participant->id)
            ->where('summary.totalAmount', 1290000)
            ->where('latestAttempt.transactionCode', $transaction->transaction_code)
            ->where('latestAttempt.method', 'QRIS'));
});

test('paying marks participant and transaction as paid', function () {
    [$user, $participant, $transaction] = createPaymentPageFixture();

    $this->actingAs($user)->post(route('customer.orders.payment.store', $participant), [
        'payment_method' => 'BANK_TRANSFER',
    ])->assertRedirect(route('customer.orders.payment', $participant));

    expect($participant->fresh()->status)->toBe(ParticipantStatus::Paid)
        ->and($transaction->fresh()->payment_status)->toBe(PaymentStatus::Paid)
        ->and($transaction->fresh()->payment_method)->toBe('BANK_TRANSFER');
});

test('simulate failed marks the attempt failed and exposes failed state', function () {
    [$user, $participant, $transaction] = createPaymentPageFixture();

    $this->actingAs($user)
        ->post(route('customer.orders.payment.store', $participant).'?simulate=failed', [
            'payment_method' => 'EWALLET',
        ])->assertRedirect(route('customer.orders.payment', $participant));

    expect($transaction->fresh()->payment_status)->toBe(PaymentStatus::Failed)
        ->and($transaction->fresh()->payment_method)->toBe('EWALLET')
        ->and($participant->fresh()->status)->toBe(ParticipantStatus::PendingPayment);

    $this->actingAs($user)
        ->get(route('customer.orders.payment', $participant))
        ->assertInertia(fn (Assert $page) => $page->where('state', 'failed'));
});

test('retry creates the next attempt and returns to pending', function () {
    [$user, $participant] = createPaymentPageFixture(transactionStatus: PaymentStatus::Failed);

    $this->actingAs($user)
        ->post(route('customer.orders.payment.retry', $participant))
        ->assertRedirect(route('customer.orders.payment', $participant));

    $this->assertDatabaseHas('pool_participant_transactions', [
        'pool_participant_id' => $participant->id,
        'attempt_number' => 2,
        'payment_status' => 'PENDING',
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.payment', $participant))
        ->assertInertia(fn (Assert $page) => $page->where('state', 'pending'));
});

test('expired reservation exposes expired state and rejects payment', function () {
    [$user, $participant, $transaction] = createPaymentPageFixture(
        reservationExpiresAt: now()->subMinute(),
    );

    $this->actingAs($user)
        ->get(route('customer.orders.payment', $participant))
        ->assertInertia(fn (Assert $page) => $page->where('state', 'expired'));

    $this->actingAs($user)->post(route('customer.orders.payment.store', $participant), [
        'payment_method' => 'QRIS',
    ])->assertRedirect(route('customer.orders.payment', $participant))
        ->assertSessionHas('error');

    $this->actingAs($user)->post(route('customer.orders.payment.retry', $participant))
        ->assertRedirect(route('customer.orders.payment', $participant))
        ->assertSessionHas('error');

    expect($participant->fresh()->status)->toBe(ParticipantStatus::Cancelled)
        ->and($transaction->fresh()->payment_status)->toBe(PaymentStatus::Expired);

    $this->assertDatabaseHas('pools', [
        'id' => $participant->pool_id,
        'current_quantity' => 0,
    ])->assertDatabaseMissing('pool_participant_transactions', [
        'pool_participant_id' => $participant->id,
        'attempt_number' => 2,
    ]);
});

test('payment redirects when reservation expires while the attempt is being processed', function () {
    [$user, $participant, $transaction] = createPaymentPageFixture();

    app()->instance(CustomerPaymentService::class, new class(app(PaymentSimulationService::class)) extends CustomerPaymentService
    {
        public function pay(PoolParticipant $participant, string $paymentMethod, bool $succeed): PoolParticipantTransaction
        {
            $participant->update(['reservation_expires_at' => now()->subSecond()]);

            return parent::pay($participant, $paymentMethod, $succeed);
        }
    });

    $this->actingAs($user)->post(route('customer.orders.payment.store', $participant), [
        'payment_method' => 'QRIS',
    ])->assertRedirect(route('customer.orders.payment', $participant))
        ->assertSessionHas('error');

    expect($participant->fresh()->status)->toBe(ParticipantStatus::Cancelled)
        ->and($transaction->fresh()->payment_status)->toBe(PaymentStatus::Expired);
});

test('retry redirects when reservation expires while creating the next attempt', function () {
    [$user, $participant, $transaction] = createPaymentPageFixture(transactionStatus: PaymentStatus::Failed);

    app()->instance(CustomerPaymentService::class, new class(app(PaymentSimulationService::class)) extends CustomerPaymentService
    {
        public function retry(PoolParticipant $participant): PoolParticipantTransaction
        {
            $participant->update(['reservation_expires_at' => now()->subSecond()]);

            return parent::retry($participant);
        }
    });

    $this->actingAs($user)->post(route('customer.orders.payment.retry', $participant))
        ->assertRedirect(route('customer.orders.payment', $participant))
        ->assertSessionHas('error');

    expect($participant->fresh()->status)->toBe(ParticipantStatus::Cancelled)
        ->and($transaction->fresh()->payment_status)->toBe(PaymentStatus::Failed);

    $this->assertDatabaseMissing('pool_participant_transactions', [
        'pool_participant_id' => $participant->id,
        'attempt_number' => 2,
    ]);
});

test('paid participant always sees success state', function () {
    [$user, $participant] = createPaymentPageFixture(
        participantStatus: ParticipantStatus::Paid,
        transactionStatus: PaymentStatus::Paid,
    );

    $this->actingAs($user)
        ->get(route('customer.orders.payment', $participant))
        ->assertInertia(fn (Assert $page) => $page->where('state', 'success'));
});

test('participant owned by another customer returns not found', function () {
    [, $participant] = createPaymentPageFixture();
    $other = User::factory()->create(['role' => UserRole::Customer]);
    Customer::query()->create(['user_id' => $other->id, 'full_name' => 'Customer Lain']);

    $this->actingAs($other)
        ->get(route('customer.orders.payment', $participant))
        ->assertNotFound();
});

test('reaching MOQ sends supplier notification', function () {
    [$user, $participant] = createPaymentPageFixture(
        poolMinQuantity: 50,
        poolCurrentQuantity: 50,
    );

    $this->actingAs($user)->post(route('customer.orders.payment.store', $participant), [
        'payment_method' => 'QRIS',
    ]);

    expect($participant->pool->fresh()->status)->toBe(PoolStatus::MoqReached);

    $this->assertDatabaseHas('notifications', [
        'pool_id' => $participant->pool_id,
        'notification_type' => 'POOL_MOQ_REACHED',
    ]);
});
