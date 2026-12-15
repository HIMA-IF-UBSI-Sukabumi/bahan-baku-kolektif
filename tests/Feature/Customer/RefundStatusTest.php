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
use App\Models\Refund;
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Models\User;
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
function createRefundStatusCustomer(string $name = 'Sari Wulandari'): array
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

function createRefundStatusPool(): Pool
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
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createRefundStatusParticipant(
    Customer $customer,
    CustomerAddress $address,
    Pool $pool,
    array $overrides = [],
): PoolParticipant {
    return PoolParticipant::query()->create(array_merge([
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
        'status' => ParticipantStatus::RefundPending,
        'reservation_expires_at' => null,
        'joined_at' => now()->subDay(),
    ], $overrides));
}

function createRefundStatusTransaction(
    PoolParticipant $participant,
    string $code = 'TRX-REF-STATUS-1',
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

function createRefundStatusDelivery(PoolParticipant $participant): Delivery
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
function createRefundStatusRefund(
    PoolParticipant $participant,
    ?PoolParticipantTransaction $transaction = null,
    array $overrides = [],
): Refund {
    $transaction ??= createRefundStatusTransaction($participant);
    $delivery = createRefundStatusDelivery($participant);

    return Refund::query()->create(array_merge([
        'pool_participant_id' => $participant->id,
        'transaction_id' => $transaction->id,
        'failed_delivery_id' => $delivery->id,
        'refund_code' => 'RFD-20261203-0001',
        'refund_subtotal' => 200000,
        'refund_shipping_amount' => 5000,
        'refund_amount' => 205000,
        'refund_reason' => 'Pengiriman gagal dan kirim ulang tidak disepakati sebelum batas waktu.',
        'refund_status' => RefundStatus::Processing,
        'requested_at' => now()->subMinutes(10),
        'processed_at' => now()->subMinutes(5),
        'completed_at' => null,
        'refund_reference' => null,
    ], $overrides));
}

test('guests are redirected to login from the refund status page', function () {
    [, $customer, $address] = createRefundStatusCustomer();
    $participant = createRefundStatusParticipant($customer, $address, createRefundStatusPool());
    createRefundStatusRefund($participant);

    $this->get(route('customer.orders.refund', $participant))
        ->assertRedirect(route('login'));
});

test('admin and supplier users cannot open a refund status page', function (UserRole $role) {
    [, $customer, $address] = createRefundStatusCustomer();
    $participant = createRefundStatusParticipant($customer, $address, createRefundStatusPool());
    createRefundStatusRefund($participant);

    $this->actingAs(User::factory()->create(['role' => $role]))
        ->get(route('customer.orders.refund', $participant))
        ->assertForbidden();
})->with([UserRole::Admin, UserRole::Supplier]);

test('a customer cannot open another customer\'s refund status page', function () {
    [, $owner, $ownerAddress] = createRefundStatusCustomer('Pemilik Refund');
    $participant = createRefundStatusParticipant($owner, $ownerAddress, createRefundStatusPool());
    createRefundStatusRefund($participant);

    [$intruder] = createRefundStatusCustomer('Customer Lain');

    $this->actingAs($intruder)
        ->get(route('customer.orders.refund', $participant))
        ->assertNotFound();
});

test('a participant without a refund is redirected to the order detail page', function () {
    [$user, $customer, $address] = createRefundStatusCustomer();
    $participant = createRefundStatusParticipant($customer, $address, createRefundStatusPool());

    $this->actingAs($user)
        ->get(route('customer.orders.refund', $participant))
        ->assertRedirect(route('customer.orders.show', $participant))
        ->assertSessionHas('info');
});

test('the refund page exposes processing refund data and timeline', function () {
    [$user, $customer, $address] = createRefundStatusCustomer();
    $participant = createRefundStatusParticipant($customer, $address, createRefundStatusPool());
    $transaction = createRefundStatusTransaction($participant, 'TRX-REF-STATUS-1');
    createRefundStatusRefund($participant, $transaction);

    $this->actingAs($user)
        ->get(route('customer.orders.refund', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/refund/index')
            ->where('refund.code', 'RFD-20261203-0001')
            ->where('refund.status', 'PROCESSING')
            ->where('refund.reference', null)
            ->where('refund.reason', 'Pengiriman gagal dan kirim ulang tidak disepakati sebelum batas waktu.')
            ->where('state', 'processing')
            ->where('amounts.subtotal', 200000)
            ->where('amounts.shipping', 5000)
            ->where('amounts.total', 205000)
            ->where('method.paymentMethod', 'QRIS')
            ->where('method.transactionCode', 'TRX-REF-STATUS-1')
            ->where('order.participantId', $participant->id)
            ->where('order.poolTitle', 'Pool Tepung Terigu Protein Tinggi 25 kg')
            ->where('order.productTitle', 'Tepung Terigu Protein Tinggi')
            ->where('order.supplierName', 'CV Sumber Pangan Jaya')
            ->where('order.quantity', 2)
            ->where('order.unit', 'karung')
            ->where('order.subtotalLabel', 'Rp 200.000')
            ->where('order.imageUrl', null)
            ->where('order.detailUrl', route('customer.orders.show', $participant))
            ->where('timeline.0.key', 'requested')
            ->where('timeline.0.label', 'Refund Dibuat')
            ->where('timeline.0.status', 'done')
            ->where('timeline.1.key', 'processed')
            ->where('timeline.1.status', 'current')
            ->where('timeline.2.key', 'completed')
            ->where('timeline.2.label', 'Refund Selesai')
            ->where('timeline.2.status', 'upcoming')
            ->has('notificationCount'));
});

test('the refund page exposes completed refund reference and timeline', function () {
    [$user, $customer, $address] = createRefundStatusCustomer();
    $participant = createRefundStatusParticipant($customer, $address, createRefundStatusPool());
    $completedAt = now()->subMinute();
    createRefundStatusRefund($participant, null, [
        'refund_status' => RefundStatus::Completed,
        'completed_at' => $completedAt,
        'refund_reference' => 'SIM-RFD-ABCDEFGHIJ',
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.refund', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('state', 'completed')
            ->where('refund.status', 'COMPLETED')
            ->where('refund.reference', 'SIM-RFD-ABCDEFGHIJ')
            ->where('refund.completedAt', $completedAt->toIso8601String())
            ->where('timeline.0.status', 'done')
            ->where('timeline.1.status', 'done')
            ->where('timeline.2.status', 'done'));
});

test('the refund page exposes the failed state', function () {
    [$user, $customer, $address] = createRefundStatusCustomer();
    $participant = createRefundStatusParticipant($customer, $address, createRefundStatusPool());
    createRefundStatusRefund($participant, null, [
        'refund_status' => RefundStatus::Failed,
        'completed_at' => null,
        'refund_reference' => null,
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.refund', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('state', 'failed')
            ->where('refund.status', 'FAILED')
            ->where('refund.reference', null)
            ->where('timeline.2.status', 'upcoming'));
});

test('the refund page never recalculates amounts from current prices', function () {
    [$user, $customer, $address] = createRefundStatusCustomer();
    $pool = createRefundStatusPool();
    $participant = createRefundStatusParticipant($customer, $address, $pool, [
        'subtotal' => 900000,
        'customer_shipping_amount' => 75000,
        'total_amount' => 975000,
    ]);
    createRefundStatusRefund($participant);

    $this->actingAs($user)
        ->get(route('customer.orders.refund', $participant))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('amounts.subtotal', 200000)
            ->where('amounts.shipping', 5000)
            ->where('amounts.total', 205000)
            ->where('order.subtotalLabel', 'Rp 200.000'));
});
