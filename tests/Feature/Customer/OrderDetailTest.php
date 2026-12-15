<?php

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\RefundStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Delivery;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Product;
use App\Models\ProductReview;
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
function createDetailCustomer(string $name = 'Sari Wulandari'): array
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
function createDetailPool(array $overrides = []): Pool
{
    $supplierUser = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => $overrides['supplier_name'] ?? 'CV Sumber Pangan Jaya',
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
        'name' => $overrides['product_name'] ?? 'Tepung Terigu Protein Tinggi',
        'retail_price' => $overrides['retail_price'] ?? 300000,
        'stock_quantity' => 500,
        'unit' => $overrides['unit'] ?? 'karung',
        'is_active' => true,
    ]);

    return Pool::query()->create([
        'product_id' => $product->id,
        'title' => $overrides['title'] ?? 'Pool Tepung Terigu Protein Tinggi 25 kg',
        'retail_price_snapshot' => $overrides['retail_price'] ?? 300000,
        'pool_price' => $overrides['pool_price'] ?? 240000,
        'min_quantity' => $overrides['min_quantity'] ?? 50,
        'target_quantity' => $overrides['target_quantity'] ?? 100,
        'current_quantity' => $overrides['current_quantity'] ?? 64,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDays(3),
        'deadline' => now()->addDays(3),
        'locked_at' => $overrides['locked_at'] ?? null,
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createDetailParticipant(
    Customer $customer,
    CustomerAddress $address,
    Pool $pool,
    array $overrides = [],
): PoolParticipant {
    return PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => $overrides['quantity'] ?? 2,
        'unit_price_snapshot' => $overrides['unit_price_snapshot'] ?? 100000,
        'subtotal' => $overrides['subtotal'] ?? 200000,
        'shipping_cost_snapshot' => $overrides['shipping_cost_snapshot'] ?? 10000,
        'supplier_shipping_amount' => $overrides['supplier_shipping_amount'] ?? 5000,
        'customer_shipping_amount' => $overrides['customer_shipping_amount'] ?? 5000,
        'total_amount' => $overrides['total_amount'] ?? 205000,
        'status' => $overrides['status'] ?? ParticipantStatus::PendingPayment,
        'reservation_expires_at' => $overrides['reservation_expires_at'] ?? now()->addHour(),
        'cancelled_at' => $overrides['cancelled_at'] ?? null,
        'cancellation_reason' => $overrides['cancellation_reason'] ?? null,
        'joined_at' => $overrides['joined_at'] ?? now()->subDay(),
    ]);
}

function createDetailTransaction(
    PoolParticipant $participant,
    string $code,
    int $attemptNumber = 1,
    PaymentStatus $status = PaymentStatus::Pending,
    string $method = 'QRIS',
    ?CarbonInterface $paidAt = null,
): PoolParticipantTransaction {
    return PoolParticipantTransaction::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_code' => $code,
        'attempt_number' => $attemptNumber,
        'amount' => $participant->total_amount,
        'payment_method' => $method,
        'payment_status' => $status,
        'paid_at' => $paidAt ?? ($status === PaymentStatus::Paid ? now() : null),
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createDetailDelivery(PoolParticipant $participant, array $overrides = []): Delivery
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
        'shipping_cost' => 10000,
        'delivery_status' => $overrides['delivery_status'] ?? DeliveryStatus::InTransit,
        'failed_at' => $overrides['failed_at'] ?? null,
        'retry_decision_deadline' => $overrides['retry_decision_deadline'] ?? null,
        'shipped_at' => $overrides['shipped_at'] ?? null,
        'delivered_at' => $overrides['delivered_at'] ?? null,
        'estimated_arrival' => $overrides['estimated_arrival'] ?? null,
    ]);
}

test('guest is redirected to login when visiting order detail', function () {
    [$user, $customer, $address] = createDetailCustomer();
    $participant = createDetailParticipant($customer, $address, createDetailPool());

    $this->get(route('customer.orders.show', $participant))
        ->assertRedirect(route('login'));
});

test('non-customer users receive forbidden on order detail', function (UserRole $role) {
    $user = User::factory()->create(['role' => $role]);
    [$owner, $customer, $address] = createDetailCustomer();
    $participant = createDetailParticipant($customer, $address, createDetailPool());

    $this->actingAs($user)
        ->get(route('customer.orders.show', $participant))
        ->assertForbidden();
})->with([
    'admin' => [UserRole::Admin],
    'supplier' => [UserRole::Supplier],
]);

test('customer cannot view another customers order detail', function () {
    [$user] = createDetailCustomer('Pemilik');
    [$otherUser, $otherCustomer, $otherAddress] = createDetailCustomer('Orang Lain');
    $participant = createDetailParticipant($otherCustomer, $otherAddress, createDetailPool());

    $this->actingAs($user)
        ->get(route('customer.orders.show', $participant))
        ->assertNotFound();
});

test('customer can view their own order detail', function () {
    [$user, $customer, $address] = createDetailCustomer();
    $participant = createDetailParticipant($customer, $address, createDetailPool());

    $this->actingAs($user)
        ->get(route('customer.orders.show', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/show/index')
            ->where('order.id', $participant->id)
            ->has('notificationCount'));
});

test('order detail uses participant payment snapshot and latest paid transaction', function () {
    [$user, $customer, $address] = createDetailCustomer();
    $pool = createDetailPool([
        'pool_price' => 999999,
        'retail_price' => 888888,
        'unit' => 'karung',
    ]);

    $participant = createDetailParticipant($customer, $address, $pool, [
        'quantity' => 3,
        'unit_price_snapshot' => 100000,
        'subtotal' => 300000,
        'shipping_cost_snapshot' => 20000,
        'supplier_shipping_amount' => 10000,
        'customer_shipping_amount' => 10000,
        'total_amount' => 310000,
        'status' => ParticipantStatus::Fulfilling,
    ]);

    createDetailTransaction($participant, 'TRX-FAILED', 1, PaymentStatus::Failed, 'QRIS');
    createDetailTransaction($participant, 'TRX-PAID', 2, PaymentStatus::Paid, 'Bank Transfer', now()->subHour());

    $this->actingAs($user)
        ->get(route('customer.orders.show', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/show/index')
            ->where('order.transactionCode', 'TRX-PAID')
            ->where('payment.quantity', 3)
            ->where('payment.unit', 'karung')
            ->where('payment.unitPrice', 100000)
            ->where('payment.subtotal', 300000)
            ->where('payment.shippingCost', 20000)
            ->where('payment.supplierShippingShare', 10000)
            ->where('payment.customerShippingAmount', 10000)
            ->where('payment.totalAmount', 310000)
            ->where('payment.paymentMethod', 'Bank Transfer')
            ->has('payment.paidAt')
        );
});

test('order detail builds stepper timestamps from real order data', function () {
    [$user, $customer, $address] = createDetailCustomer();
    $lockedAt = now()->subDays(2)->startOfHour();
    $pool = createDetailPool(['locked_at' => $lockedAt]);

    $participant = createDetailParticipant($customer, $address, $pool, [
        'status' => ParticipantStatus::Completed,
    ]);

    $paidAt = now()->subDays(3)->startOfHour();
    createDetailTransaction($participant, 'TRX-STEP', 1, PaymentStatus::Paid, 'QRIS', $paidAt);

    $firstDelivery = createDetailDelivery($participant, [
        'attempt_number' => 1,
        'delivery_status' => DeliveryStatus::Failed,
        'failed_at' => now()->subDay(),
        'tracking_number' => 'JTR-001',
    ]);
    $firstDelivery->forceFill(['created_at' => now()->subDays(2)->addHour()])->save();

    $secondDelivery = createDetailDelivery($participant, [
        'attempt_number' => 2,
        'delivery_status' => DeliveryStatus::Delivered,
        'previous_delivery_id' => $firstDelivery->id,
        'tracking_number' => 'JTR-002',
        'shipped_at' => now()->subHours(10),
        'delivered_at' => now()->subHours(2),
    ]);
    $secondDelivery->forceFill(['created_at' => now()->subDay()])->save();

    $this->actingAs($user)
        ->get(route('customer.orders.show', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/show/index')
            ->where('stepper.0.key', 'paid')
            ->where('stepper.0.status', 'done')
            ->where('stepper.0.at', $paidAt->toIso8601String())
            ->where('stepper.1.key', 'pool_closed')
            ->where('stepper.1.at', $lockedAt->toIso8601String())
            ->where('stepper.2.key', 'supplier_processing')
            ->where('stepper.2.at', $firstDelivery->created_at?->toIso8601String())
            ->where('stepper.3.key', 'shipped')
            ->where('stepper.3.at', $secondDelivery->shipped_at?->toIso8601String())
            ->where('stepper.4.key', 'delivered')
            ->where('stepper.4.at', $secondDelivery->delivered_at?->toIso8601String())
            ->where('stepper.4.status', 'done')
        );
});

test('order detail includes tracking history and delivery attempts ordered correctly', function () {
    [$user, $customer, $address] = createDetailCustomer();
    $participant = createDetailParticipant($customer, $address, createDetailPool(), [
        'status' => ParticipantStatus::DeliveryIssue,
    ]);

    $first = createDetailDelivery($participant, [
        'attempt_number' => 1,
        'delivery_status' => DeliveryStatus::Failed,
        'failed_at' => now()->subDays(2),
        'tracking_number' => 'JTR-001',
    ]);

    $second = createDetailDelivery($participant, [
        'attempt_number' => 2,
        'delivery_status' => DeliveryStatus::Failed,
        'previous_delivery_id' => $first->id,
        'failed_at' => now()->subDay(),
        'retry_decision_deadline' => now()->addDay(),
        'tracking_number' => 'JTR-002',
    ]);

    $older = $second->trackingHistory()->create([
        'status' => DeliveryStatus::Shipped,
        'status_label' => 'Paket dikirim',
        'description' => 'Paket diserahkan ke kurir',
        'location' => 'Bandung',
    ]);
    $older->forceFill(['created_at' => now()->subHours(5)])->save();

    $newer = $second->trackingHistory()->create([
        'status' => DeliveryStatus::Failed,
        'status_label' => null,
        'description' => 'Alamat tidak ditemukan',
        'location' => 'Bandung',
    ]);
    $newer->forceFill(['created_at' => now()->subHour()])->save();

    $this->actingAs($user)
        ->get(route('customer.orders.show', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/show/index')
            ->where('order.state', 'delivery_issue')
            ->where('delivery.attemptNumber', 2)
            ->where('delivery.trackingHistory.0.statusLabel', 'Alamat tidak ditemukan')
            ->where('delivery.trackingHistory.1.statusLabel', 'Paket dikirim')
            ->where('delivery.attempts.0.attemptNumber', 2)
            ->where('delivery.attempts.0.isFailed', true)
            ->where('delivery.attempts.0.previousDeliveryId', $first->id)
            ->where('delivery.attempts.1.attemptNumber', 1)
            ->where('retry.deadline', fn ($value) => is_string($value))
            ->where('retry.retryUrl', route('customer.orders.delivery-retry', $participant))
        );
});

test('order detail exposes review refund and cancelled state data', function () {
    [$user, $customer, $address] = createDetailCustomer();
    $pool = createDetailPool();

    $unreviewed = createDetailParticipant($customer, $address, $pool, [
        'status' => ParticipantStatus::Completed,
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.show', $unreviewed))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/show/index')
            ->where('order.state', 'completed')
            ->where('review.isReviewed', false)
            ->where('review.reviewUrl', route('customer.orders.review', $unreviewed))
        );

    $completed = createDetailParticipant($customer, $address, $pool, [
        'status' => ParticipantStatus::Completed,
    ]);
    ProductReview::query()->create([
        'product_id' => $pool->product_id,
        'customer_id' => $customer->id,
        'rate' => 5,
        'description' => 'Bagus',
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.show', $completed))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/show/index')
            ->where('order.state', 'completed')
            ->where('review.isReviewed', true)
            ->where('review.reviewUrl', null)
        );

    $refunded = createDetailParticipant($customer, $address, $pool, [
        'status' => ParticipantStatus::Refunded,
        'total_amount' => 205000,
        'customer_shipping_amount' => 5000,
        'subtotal' => 200000,
    ]);
    $refundTx = createDetailTransaction($refunded, 'TRX-REF', 1, PaymentStatus::Paid, 'QRIS', now()->subDay());
    $failedDelivery = createDetailDelivery($refunded, [
        'attempt_number' => 1,
        'delivery_status' => DeliveryStatus::Failed,
        'failed_at' => now()->subHours(2),
        'tracking_number' => 'JTR-REF-001',
    ]);
    Refund::query()->create([
        'pool_participant_id' => $refunded->id,
        'transaction_id' => $refundTx->id,
        'failed_delivery_id' => $failedDelivery->id,
        'refund_code' => 'RFD-001',
        'refund_subtotal' => 200000,
        'refund_shipping_amount' => 5000,
        'refund_amount' => 205000,
        'refund_reason' => 'Pengiriman gagal',
        'refund_status' => RefundStatus::Completed,
        'requested_at' => now()->subHour(),
        'completed_at' => now(),
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.show', $refunded))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/show/index')
            ->where('order.state', 'refund')
            ->where('refund.refundCode', 'RFD-001')
            ->where('refund.amount', 205000)
            ->where('refund.refundUrl', route('customer.orders.refund', $refunded))
        );

    $cancelled = createDetailParticipant($customer, $address, $pool, [
        'status' => ParticipantStatus::Cancelled,
        'cancelled_at' => now(),
        'cancellation_reason' => 'Melewati batas pembayaran',
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.show', $cancelled))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/show/index')
            ->where('order.state', 'cancelled')
            ->where('order.cancellationReason', 'Melewati batas pembayaran')
        );
});
