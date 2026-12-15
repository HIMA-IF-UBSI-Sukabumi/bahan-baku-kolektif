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
use App\Models\Notification;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Product;
use App\Models\Refund;
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Models\User;
use App\Services\DeliveryAndRefundService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

/**
 * @return array{0: User, 1: Customer, 2: CustomerAddress}
 */
function createRefundCustomer(string $name = 'Sari Wulandari'): array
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
function createRefundPool(array $overrides = []): Pool
{
    $supplierUser = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => 'CV Sumber Pangan Jaya',
        'contact_name' => 'Budi Santoso',
        'business_email' => 'supplier@example.test',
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
        'name' => 'Tepung Terigu Protein Tinggi',
        'retail_price' => 300000,
        'stock_quantity' => 500,
        'unit' => 'karung',
        'is_active' => true,
    ]);

    return Pool::query()->create([
        'product_id' => $product->id,
        'title' => 'Pool Tepung Terigu Protein Tinggi 25 kg',
        'retail_price_snapshot' => 300000,
        'pool_price' => 240000,
        'min_quantity' => 50,
        'target_quantity' => 100,
        'current_quantity' => 64,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDays(3),
        'deadline' => now()->addDays(3),
        'status' => $overrides['status'] ?? PoolStatus::Open,
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createRefundParticipant(
    Customer $customer,
    CustomerAddress $address,
    Pool $pool,
    array $overrides = [],
): PoolParticipant {
    return PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 2,
        'unit_price_snapshot' => 100000,
        'subtotal' => 200000,
        'shipping_cost_snapshot' => 10000,
        'supplier_shipping_amount' => 5000,
        'customer_shipping_amount' => 5000,
        'total_amount' => 205000,
        'status' => $overrides['status'] ?? ParticipantStatus::RefundPending,
        'reservation_expires_at' => null,
        'joined_at' => now()->subDay(),
    ]);
}

function createRefundTransaction(
    PoolParticipant $participant,
    string $code = 'TRX-REFUND-1',
): PoolParticipantTransaction {
    return PoolParticipantTransaction::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_code' => $code,
        'attempt_number' => 1,
        'amount' => $participant->total_amount,
        'payment_method' => 'QRIS',
        'payment_status' => PaymentStatus::Paid,
        'paid_at' => now()->subDay(),
    ]);
}

function createRefundDelivery(PoolParticipant $participant): Delivery
{
    $courier = ShippingCourier::query()->create([
        'courier_name' => 'JNE Trucking',
        'courier_code' => 'JTR',
        'courier_type' => CourierType::Platform,
        'is_active' => true,
    ]);

    return Delivery::query()->create([
        'pool_participant_id' => $participant->id,
        'courier_id' => $courier->id,
        'tracking_number' => 'JTR-8849201452',
        'attempt_number' => 1,
        'shipping_cost' => 10000,
        'delivery_status' => DeliveryStatus::Failed,
        'failed_at' => now()->subDay(),
        'retry_decision_deadline' => now()->subHours(2),
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createProcessingRefund(
    PoolParticipant $participant,
    Delivery $delivery,
    PoolParticipantTransaction $transaction,
    array $overrides = [],
): Refund {
    return Refund::query()->create(array_merge([
        'pool_participant_id' => $participant->id,
        'transaction_id' => $transaction->id,
        'failed_delivery_id' => $delivery->id,
        'refund_code' => 'RFD-TEST-1',
        'refund_subtotal' => 200000,
        'refund_shipping_amount' => 5000,
        'refund_amount' => 205000,
        'refund_reason' => 'Delivery failed and retry was rejected or deadline expired.',
        'refund_status' => RefundStatus::Processing,
        'requested_at' => now()->subMinutes(10),
        'processed_at' => now()->subMinutes(5),
        'completed_at' => null,
        'refund_reference' => null,
    ], $overrides));
}

it('completes an aged processing refund and refunds the participant', function (): void {
    [, $customer, $address] = createRefundCustomer();
    $pool = createRefundPool(['status' => PoolStatus::Processing]);
    $participant = createRefundParticipant($customer, $address, $pool);
    $transaction = createRefundTransaction($participant);
    $delivery = createRefundDelivery($participant);
    $refund = createProcessingRefund($participant, $delivery, $transaction);

    $completed = app(DeliveryAndRefundService::class)->completeProcessingRefunds();

    $refund->refresh();

    expect($completed)->toBe(1)
        ->and($refund->refund_status)->toBe(RefundStatus::Completed)
        ->and($refund->completed_at)->not->toBeNull()
        ->and($refund->refund_reference)->toStartWith('SIM-RFD-')
        ->and(strlen((string) $refund->refund_reference))->toBe(18)
        ->and($participant->fresh()->status)->toBe(ParticipantStatus::Refunded)
        ->and($pool->fresh()->status)->toBe(PoolStatus::Completed);
});

it('creates a refund completed notification for the customer', function (): void {
    [$user, $customer, $address] = createRefundCustomer();
    $pool = createRefundPool(['status' => PoolStatus::Processing]);
    $participant = createRefundParticipant($customer, $address, $pool);
    $transaction = createRefundTransaction($participant);
    $delivery = createRefundDelivery($participant);
    createProcessingRefund($participant, $delivery, $transaction);

    app(DeliveryAndRefundService::class)->completeProcessingRefunds();

    $notification = Notification::query()->sole();

    expect($notification->notification_type)->toBe('REFUND_COMPLETED')
        ->and($notification->user_id)->toBe($user->id)
        ->and($notification->pool_id)->toBe($pool->id)
        ->and($notification->title)->toBe('Refund Selesai');
});

it('does not touch recent processing refunds', function (): void {
    [, $customer, $address] = createRefundCustomer();
    $pool = createRefundPool(['status' => PoolStatus::Processing]);
    $participant = createRefundParticipant($customer, $address, $pool);
    $transaction = createRefundTransaction($participant);
    $delivery = createRefundDelivery($participant);
    $refund = createProcessingRefund($participant, $delivery, $transaction, [
        'processed_at' => now(),
    ]);

    $completed = app(DeliveryAndRefundService::class)->completeProcessingRefunds();

    $refund->refresh();

    expect($completed)->toBe(0)
        ->and($refund->refund_status)->toBe(RefundStatus::Processing)
        ->and($refund->completed_at)->toBeNull()
        ->and($participant->fresh()->status)->toBe(ParticipantStatus::RefundPending);
});

it('completes a refund that is exactly at the simulation boundary', function (): void {
    [, $customer, $address] = createRefundCustomer();
    $pool = createRefundPool(['status' => PoolStatus::Processing]);
    $participant = createRefundParticipant($customer, $address, $pool);
    $transaction = createRefundTransaction($participant);
    $delivery = createRefundDelivery($participant);
    $refund = createProcessingRefund($participant, $delivery, $transaction, [
        'processed_at' => now()->subMinutes(2),
    ]);

    expect(app(DeliveryAndRefundService::class)->completeProcessingRefunds())->toBe(1)
        ->and($refund->fresh()->refund_status)->toBe(RefundStatus::Completed);
});

it('completes processing refunds through the scheduled command', function (): void {
    [, $customer, $address] = createRefundCustomer();
    $pool = createRefundPool(['status' => PoolStatus::Processing]);
    $participant = createRefundParticipant($customer, $address, $pool);
    $transaction = createRefundTransaction($participant);
    $delivery = createRefundDelivery($participant);
    $refund = createProcessingRefund($participant, $delivery, $transaction);

    $this->artisan('app:process-refunds')->assertSuccessful();

    expect($refund->fresh()->refund_status)->toBe(RefundStatus::Completed)
        ->and($participant->fresh()->status)->toBe(ParticipantStatus::Refunded)
        ->and(Notification::query()->count())->toBe(1);
});

it('is idempotent for completed refunds', function (): void {
    [, $customer, $address] = createRefundCustomer();
    $pool = createRefundPool(['status' => PoolStatus::Processing]);
    $participant = createRefundParticipant($customer, $address, $pool);
    $transaction = createRefundTransaction($participant);
    $delivery = createRefundDelivery($participant);
    $refund = createProcessingRefund($participant, $delivery, $transaction);

    $service = app(DeliveryAndRefundService::class);

    expect($service->completeProcessingRefunds())->toBe(1);

    $reference = $refund->fresh()->refund_reference;

    expect($service->completeProcessingRefunds())->toBe(0)
        ->and($refund->fresh()->refund_reference)->toBe($reference)
        ->and(Notification::query()->count())->toBe(1)
        ->and($participant->fresh()->status)->toBe(ParticipantStatus::Refunded);
});

it('leaves failed refunds untouched', function (): void {
    [, $customer, $address] = createRefundCustomer();
    $pool = createRefundPool(['status' => PoolStatus::Processing]);
    $participant = createRefundParticipant($customer, $address, $pool);
    $transaction = createRefundTransaction($participant);
    $delivery = createRefundDelivery($participant);
    $refund = createProcessingRefund($participant, $delivery, $transaction, [
        'refund_status' => RefundStatus::Failed,
    ]);

    $completed = app(DeliveryAndRefundService::class)->completeProcessingRefunds();

    expect($completed)->toBe(0)
        ->and($refund->fresh()->refund_status)->toBe(RefundStatus::Failed)
        ->and($refund->fresh()->completed_at)->toBeNull()
        ->and($participant->fresh()->status)->toBe(ParticipantStatus::RefundPending)
        ->and(Notification::query()->count())->toBe(0);
});
