<?php

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PoolStatus;
use App\Enums\RefundStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Delivery;
use App\Models\DeliveryTrackingHistory;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Product;
use App\Models\Refund;
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->withoutVite();
});

/**
 * @return array{0: User, 1: Customer, 2: CustomerAddress}
 */
function createRetryCustomer(string $name = 'Sari Wulandari'): array
{
    $user = User::factory()->create([
        'name' => $name,
        'role' => UserRole::Customer,
    ]);

    $customer = Customer::query()->create([
        'user_id' => $user->id,
        'full_name' => $name,
    ]);

    $address = CustomerAddress::query()->create([
        'customer_id' => $customer->id,
        'label' => 'Rumah',
        'contact_name' => $name,
        'phone' => '081234567890',
        'province' => 'Jawa Barat',
        'city' => 'Bandung',
        'district' => 'Coblong',
        'postal_code' => '40132',
        'full_address' => 'Jl. Ganesha No. 10',
        'is_default' => true,
    ]);

    return [$user, $customer, $address];
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createRetryPool(array $overrides = []): Pool
{
    $supplierUser = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => $overrides['supplier_name'] ?? 'PT Agro Nabati Sejahtera',
        'contact_name' => 'Budi Santoso',
        'business_email' => $overrides['supplier_email'] ?? 'supplier@example.test',
        'verification_status' => VerificationStatus::Verified,
    ]);

    $category = Category::query()->create([
        'name' => $overrides['category_name'] ?? 'Sembako',
        'slug' => Str::uuid()->toString(),
        'is_active' => true,
    ]);

    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => $overrides['product_name'] ?? 'Minyak Goreng Sawit 18L',
        'retail_price' => $overrides['retail_price'] ?? 300000,
        'stock_quantity' => 500,
        'unit' => $overrides['unit'] ?? 'jerigen',
        'is_active' => true,
    ]);

    return Pool::query()->create([
        'product_id' => $product->id,
        'title' => $overrides['title'] ?? 'Pool Minyak Goreng Sawit 18L',
        'retail_price_snapshot' => $overrides['retail_price'] ?? 300000,
        'pool_price' => $overrides['pool_price'] ?? 268000,
        'min_quantity' => $overrides['min_quantity'] ?? 50,
        'target_quantity' => $overrides['target_quantity'] ?? 100,
        'current_quantity' => $overrides['current_quantity'] ?? 64,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDays(3),
        'deadline' => now()->addDays(3),
        'locked_at' => $overrides['locked_at'] ?? now()->subDay(),
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createRetryParticipant(
    Customer $customer,
    CustomerAddress $address,
    Pool $pool,
    array $overrides = [],
): PoolParticipant {
    return PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => $overrides['quantity'] ?? 4,
        'unit_price_snapshot' => $overrides['unit_price_snapshot'] ?? 268000,
        'subtotal' => $overrides['subtotal'] ?? 1072000,
        'shipping_cost_snapshot' => $overrides['shipping_cost_snapshot'] ?? 80000,
        'supplier_shipping_amount' => $overrides['supplier_shipping_amount'] ?? 40000,
        'customer_shipping_amount' => $overrides['customer_shipping_amount'] ?? 40000,
        'total_amount' => $overrides['total_amount'] ?? 1112000,
        'status' => $overrides['status'] ?? ParticipantStatus::DeliveryIssue,
        'reservation_expires_at' => $overrides['reservation_expires_at'] ?? now()->subDays(2),
        'joined_at' => $overrides['joined_at'] ?? now()->subDays(2),
    ]);
}

function createRetryTransaction(
    PoolParticipant $participant,
    string $code = 'TRX-RETRY',
    PaymentStatus $status = PaymentStatus::Paid,
    ?CarbonInterface $paidAt = null,
): PoolParticipantTransaction {
    return PoolParticipantTransaction::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_code' => $code,
        'attempt_number' => 1,
        'amount' => $participant->total_amount,
        'payment_method' => 'QRIS',
        'payment_status' => $status,
        'paid_at' => $paidAt ?? now()->subDay(),
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createRetryDelivery(PoolParticipant $participant, array $overrides = []): Delivery
{
    $courier = ShippingCourier::query()->create([
        'courier_name' => $overrides['courier_name'] ?? 'JNE Trucking',
        'courier_code' => 'JTR',
        'courier_type' => CourierType::Platform,
        'is_active' => true,
    ]);

    return Delivery::query()->create([
        'pool_participant_id' => $participant->id,
        'courier_id' => $courier->id,
        'previous_delivery_id' => $overrides['previous_delivery_id'] ?? null,
        'tracking_number' => $overrides['tracking_number'] ?? 'JTR-8849201452',
        'attempt_number' => $overrides['attempt_number'] ?? 1,
        'shipping_cost' => $overrides['shipping_cost'] ?? 80000,
        'delivery_status' => $overrides['delivery_status'] ?? DeliveryStatus::Failed,
        'failed_at' => $overrides['failed_at'] ?? now()->subHours(6),
        'retry_decision_deadline' => $overrides['retry_decision_deadline'] ?? now()->addHours(18),
        'customer_retry_approved_at' => $overrides['customer_retry_approved_at'] ?? null,
        'customer_retry_rejected_at' => $overrides['customer_retry_rejected_at'] ?? null,
        'supplier_retry_approved_at' => $overrides['supplier_retry_approved_at'] ?? null,
        'supplier_retry_rejected_at' => $overrides['supplier_retry_rejected_at'] ?? null,
        'shipped_at' => $overrides['shipped_at'] ?? now()->subDay(),
        'delivered_at' => $overrides['delivered_at'] ?? null,
        'estimated_arrival' => $overrides['estimated_arrival'] ?? null,
    ]);
}

function createRetryTracking(Delivery $delivery, string $description, ?string $location = null, DeliveryStatus $status = DeliveryStatus::Failed): DeliveryTrackingHistory
{
    return DeliveryTrackingHistory::query()->create([
        'delivery_id' => $delivery->id,
        'status' => $status,
        'status_label' => null,
        'description' => $description,
        'location' => $location,
    ]);
}

test('guest is redirected to login when visiting retry decision', function () {
    [$user, $customer, $address] = createRetryCustomer();
    $participant = createRetryParticipant($customer, $address, createRetryPool());

    $this->get(route('customer.orders.delivery-retry', $participant))
        ->assertRedirect(route('login'));
});

test('non-customer users receive forbidden on retry decision', function (UserRole $role) {
    $user = User::factory()->create(['role' => $role]);
    [, $customer, $address] = createRetryCustomer();
    $participant = createRetryParticipant($customer, $address, createRetryPool());

    $this->actingAs($user)
        ->get(route('customer.orders.delivery-retry', $participant))
        ->assertForbidden();
})->with([
    'admin' => [UserRole::Admin],
    'supplier' => [UserRole::Supplier],
]);

test('customer cannot view another customers retry decision', function () {
    [$user] = createRetryCustomer('Pemilik');
    [, $otherCustomer, $otherAddress] = createRetryCustomer('Orang Lain');
    $participant = createRetryParticipant($otherCustomer, $otherAddress, createRetryPool());

    $this->actingAs($user)
        ->get(route('customer.orders.delivery-retry', $participant))
        ->assertNotFound();
});

test('participant without failed delivery redirects to order detail', function () {
    [$user, $customer, $address] = createRetryCustomer();
    $participant = createRetryParticipant($customer, $address, createRetryPool(), [
        'status' => ParticipantStatus::Paid,
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.delivery-retry', $participant))
        ->assertRedirect(route('customer.orders.show', $participant))
        ->assertSessionHas('info');
});

test('retry page exposes database-backed alert deadline approval estimate and attempts', function () {
    [$user, $customer, $address] = createRetryCustomer();
    $pool = createRetryPool(['title' => 'Pool Tepung Terigu']);

    $participant = createRetryParticipant($customer, $address, $pool, [
        'status' => ParticipantStatus::DeliveryIssue,
        'subtotal' => 200000,
        'shipping_cost_snapshot' => 10000,
        'supplier_shipping_amount' => 5000,
        'customer_shipping_amount' => 5000,
        'total_amount' => 205000,
    ]);
    createRetryTransaction($participant, 'TRX-RETRY');

    $failed = createRetryDelivery($participant, [
        'attempt_number' => 1,
        'delivery_status' => DeliveryStatus::Failed,
        'failed_at' => now()->subHours(6),
        'retry_decision_deadline' => now()->addHours(18),
        'supplier_retry_approved_at' => now()->subHour(),
        'tracking_number' => 'JTR-001',
    ]);
    createRetryTracking($failed, 'Alamat tidak ditemukan', 'Bandung');

    $this->actingAs($user)
        ->get(route('customer.orders.delivery-retry', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/delivery-retry/index')
            ->where('order.transactionCode', 'TRX-RETRY')
            ->where('order.poolTitle', 'Pool Tepung Terigu')
            ->where('alert.reason', 'Alamat tidak ditemukan')
            ->where('alert.attemptNumber', 1)
            ->where('deadline.remainingPercent', 75)
            ->where('deadline.isExpired', false)
            ->where('approval.customer.status', 'waiting')
            ->where('approval.supplier.status', 'approved')
            ->where('state', 'awaiting_customer')
            ->where('refundEstimate.subtotal', 200000)
            ->where('refundEstimate.customerShippingAmount', 5000)
            ->where('refundEstimate.total', 205000)
            ->where('attempts.0.attemptNumber', 1)
            ->where('attempts.0.isFailed', true)
            ->where('refund', null)
            ->where('newDeliveryUrl', null)
            ->has('notificationCount'));
});

test('retry page treats expired deadline as rejected or expired and creates refund', function () {
    [$user, $customer, $address] = createRetryCustomer();
    $participant = createRetryParticipant($customer, $address, createRetryPool(), [
        'status' => ParticipantStatus::DeliveryIssue,
        'subtotal' => 200000,
        'customer_shipping_amount' => 5000,
        'total_amount' => 205000,
    ]);
    createRetryTransaction($participant, 'TRX-EXPIRED');

    createRetryDelivery($participant, [
        'delivery_status' => DeliveryStatus::Failed,
        'failed_at' => now()->subDay(),
        'retry_decision_deadline' => now()->subMinute(),
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.delivery-retry', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/delivery-retry/index')
            ->where('deadline.isExpired', true)
            ->where('state', 'rejected_or_expired')
            ->where('refund.refundCode', fn ($code) => is_string($code) && str_starts_with($code, 'RFD-'))
            ->where('refund.url', route('customer.orders.refund', $participant)));

    expect(Refund::query()->count())->toBe(1)
        ->and(Refund::query()->first()->refund_status)->toBe(RefundStatus::Processing);
});

test('retry page falls back to default reason when tracking history is empty', function () {
    [$user, $customer, $address] = createRetryCustomer();
    $participant = createRetryParticipant($customer, $address, createRetryPool());
    createRetryTransaction($participant);

    createRetryDelivery($participant, [
        'delivery_status' => DeliveryStatus::Failed,
        'retry_decision_deadline' => now()->addHours(2),
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.delivery-retry', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/delivery-retry/index')
            ->where('alert.reason', 'Pengiriman gagal.'));
});

test('customer approve fills approval timestamp and is idempotent', function () {
    [$user, $customer, $address] = createRetryCustomer();
    $participant = createRetryParticipant($customer, $address, createRetryPool());
    createRetryTransaction($participant);

    $failed = createRetryDelivery($participant, [
        'retry_decision_deadline' => now()->addHours(6),
    ]);

    $this->actingAs($user)
        ->post(route('customer.orders.delivery-retry.approve', $participant))
        ->assertRedirect();

    $failed->refresh();
    expect($failed->customer_retry_approved_at)->not->toBeNull();

    $this->actingAs($user)
        ->post(route('customer.orders.delivery-retry.approve', $participant))
        ->assertRedirect();

    $failed->refresh();
    expect($failed->customer_retry_approved_at)->not->toBeNull()
        ->and(Delivery::query()->where('previous_delivery_id', $failed->id)->count())->toBe(0);
});

test('customer approve after supplier approve creates next attempt', function () {
    [$user, $customer, $address] = createRetryCustomer();
    $pool = createRetryPool(['locked_at' => now()->subDay()]);
    $pool->update(['status' => PoolStatus::Processing]);
    $participant = createRetryParticipant($customer, $address, $pool);
    createRetryTransaction($participant);

    $failed = createRetryDelivery($participant, [
        'attempt_number' => 1,
        'supplier_retry_approved_at' => now()->subMinutes(10),
        'retry_decision_deadline' => now()->addHours(6),
    ]);

    $pool->couriers()->attach($failed->courier_id);

    $this->actingAs($user)
        ->post(route('customer.orders.delivery-retry.approve', $participant))
        ->assertRedirect();

    $replacement = Delivery::query()
        ->where('previous_delivery_id', $failed->id)
        ->first();

    expect($replacement)->not->toBeNull()
        ->and($replacement->attempt_number)->toBe(2);

    $this->actingAs($user)
        ->get(route('customer.orders.delivery-retry', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/delivery-retry/index')
            ->where('state', 'approved_both')
            ->where('newDeliveryUrl', route('customer.orders.show', $participant)));
});

test('customer reject creates exactly one processing refund', function () {
    [$user, $customer, $address] = createRetryCustomer();
    $participant = createRetryParticipant($customer, $address, createRetryPool(), [
        'subtotal' => 200000,
        'customer_shipping_amount' => 5000,
        'total_amount' => 205000,
    ]);
    createRetryTransaction($participant, 'TRX-REJECT');

    $failed = createRetryDelivery($participant, [
        'retry_decision_deadline' => now()->addHours(6),
    ]);

    $this->actingAs($user)
        ->post(route('customer.orders.delivery-retry.reject', $participant))
        ->assertRedirect();

    $failed->refresh();

    expect($failed->customer_retry_rejected_at)->not->toBeNull()
        ->and(Refund::query()->count())->toBe(1)
        ->and(Refund::query()->first()->refund_status)->toBe(RefundStatus::Processing);

    $this->actingAs($user)
        ->post(route('customer.orders.delivery-retry.reject', $participant))
        ->assertRedirect();

    expect(Refund::query()->count())->toBe(1);
});

test('customer cannot reject after approving', function () {
    [$user, $customer, $address] = createRetryCustomer();
    $participant = createRetryParticipant($customer, $address, createRetryPool());
    createRetryTransaction($participant);

    $failed = createRetryDelivery($participant, [
        'customer_retry_approved_at' => now()->subHour(),
        'retry_decision_deadline' => now()->addHours(6),
    ]);

    $this->actingAs($user)
        ->post(route('customer.orders.delivery-retry.reject', $participant))
        ->assertSessionHasErrors('decision');

    expect(Refund::query()->count())->toBe(0)
        ->and($failed->fresh()->customer_retry_rejected_at)->toBeNull();
});

test('approve and reject are rejected after deadline', function () {
    [$user, $customer, $address] = createRetryCustomer();
    $participant = createRetryParticipant($customer, $address, createRetryPool());
    createRetryTransaction($participant);

    $failed = createRetryDelivery($participant, [
        'retry_decision_deadline' => now()->subMinute(),
    ]);

    $this->actingAs($user)
        ->post(route('customer.orders.delivery-retry.approve', $participant))
        ->assertSessionHasErrors('decision');

    $this->actingAs($user)
        ->post(route('customer.orders.delivery-retry.reject', $participant))
        ->assertSessionHasErrors('decision');

    expect($failed->fresh()->customer_retry_approved_at)->toBeNull()
        ->and($failed->fresh()->customer_retry_rejected_at)->toBeNull()
        ->and(Delivery::query()->where('previous_delivery_id', $failed->id)->count())->toBe(0)
        ->and(Refund::query()->where('failed_delivery_id', $failed->id)->count())->toBe(1);
});

test('approve after supplier reject does not create a retry', function () {
    [$user, $customer, $address] = createRetryCustomer();
    $participant = createRetryParticipant($customer, $address, createRetryPool());
    createRetryTransaction($participant);

    $failed = createRetryDelivery($participant, [
        'supplier_retry_rejected_at' => now()->subHour(),
        'retry_decision_deadline' => now()->addHours(6),
    ]);

    $this->actingAs($user)
        ->post(route('customer.orders.delivery-retry.approve', $participant))
        ->assertSessionHasErrors('decision');

    expect(Delivery::query()->where('previous_delivery_id', $failed->id)->count())->toBe(0)
        ->and($failed->fresh()->customer_retry_approved_at)->toBeNull();
});
