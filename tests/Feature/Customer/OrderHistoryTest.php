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
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Product;
use App\Models\Refund;
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

/**
 * @return array{0: User, 1: Customer, 2: CustomerAddress}
 */
function createPesananCustomer(string $name = 'Sari Wulandari'): array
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
        'full_address' => 'Jl. Ganesha No. 10',
        'is_default' => true,
    ]);

    return [$user, $customer, $address];
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createPesananPool(array $overrides = []): Pool
{
    $supplierUser = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => $overrides['supplier_name'] ?? 'CV Sumber Pangan Jaya',
        'contact_name' => 'Budi Santoso',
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
        'deadline' => $overrides['deadline'] ?? now()->addDays(3),
        'status' => $overrides['status'] ?? PoolStatus::Open,
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createPesananParticipant(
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
        'unit_price_snapshot' => $overrides['unit_price'] ?? 100000,
        'subtotal' => $overrides['subtotal'] ?? 200000,
        'shipping_cost_snapshot' => 10000,
        'supplier_shipping_amount' => 5000,
        'customer_shipping_amount' => 5000,
        'total_amount' => $overrides['total_amount'] ?? 205000,
        'status' => $overrides['status'] ?? ParticipantStatus::PendingPayment,
        'reservation_expires_at' => $overrides['reservation_expires_at'] ?? now()->addHour(),
        'cancelled_at' => $overrides['cancelled_at'] ?? null,
        'cancellation_reason' => $overrides['cancellation_reason'] ?? null,
        'joined_at' => $overrides['joined_at'] ?? now(),
    ]);
}

function createPesananTransaction(
    PoolParticipant $participant,
    string $code,
    int $attemptNumber = 1,
    PaymentStatus $status = PaymentStatus::Pending,
): PoolParticipantTransaction {
    return PoolParticipantTransaction::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_code' => $code,
        'attempt_number' => $attemptNumber,
        'amount' => $participant->total_amount,
        'payment_method' => 'QRIS',
        'payment_status' => $status,
        'paid_at' => $status === PaymentStatus::Paid ? now() : null,
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createPesananDelivery(PoolParticipant $participant, array $overrides = []): Delivery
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
        'tracking_number' => $overrides['tracking_number'] ?? 'JTR-8849201452',
        'attempt_number' => $overrides['attempt_number'] ?? 1,
        'shipping_cost' => 10000,
        'delivery_status' => $overrides['delivery_status'] ?? DeliveryStatus::InTransit,
        'failed_at' => $overrides['failed_at'] ?? null,
        'retry_decision_deadline' => $overrides['retry_decision_deadline'] ?? null,
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function createPesananRefund(
    PoolParticipant $participant,
    PoolParticipantTransaction $transaction,
    Delivery $delivery,
    array $overrides = [],
): Refund {
    return Refund::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_id' => $transaction->id,
        'failed_delivery_id' => $delivery->id,
        'refund_code' => 'RFD-'.Str::upper(Str::random(10)),
        'refund_subtotal' => $overrides['refund_subtotal'] ?? 300000,
        'refund_shipping_amount' => 5000,
        'refund_amount' => $overrides['refund_amount'] ?? 305000,
        'refund_reason' => 'Delivery failed.',
        'refund_status' => $overrides['refund_status'] ?? RefundStatus::Processing,
        'requested_at' => now(),
    ]);
}

test('guests are redirected to login when visiting pesanan saya', function () {
    $this->get(route('customer.orders.index'))
        ->assertRedirect(route('login'));
});

test('non-customer users receive forbidden on pesanan saya', function (UserRole $role) {
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)
        ->get(route('customer.orders.index'))
        ->assertForbidden();
})->with([
    'admin' => [UserRole::Admin],
    'supplier' => [UserRole::Supplier],
]);

test('customer sees only their own orders with card details and latest transaction', function () {
    [$user, $customer, $address] = createPesananCustomer();
    $pool = createPesananPool();

    $participant = createPesananParticipant($customer, $address, $pool, [
        'status' => ParticipantStatus::Paid,
        'quantity' => 2,
        'total_amount' => 1370000,
        'joined_at' => now()->subDay(),
    ]);
    createPesananTransaction($participant, 'TRX-20261202-0001', 1, PaymentStatus::Failed);
    createPesananTransaction($participant, 'TRX-20261202-0084', 2, PaymentStatus::Paid);

    [$extraUser, $extraCustomer, $extraAddress] = createPesananCustomer('Peserta Lain Pool');
    createPesananParticipant($extraCustomer, $extraAddress, $pool, [
        'status' => ParticipantStatus::Paid,
        'quantity' => 62,
    ]);

    [$otherUser, $otherCustomer, $otherAddress] = createPesananCustomer('Pelanggan Lain');
    $otherParticipant = createPesananParticipant(
        $otherCustomer,
        $otherAddress,
        createPesananPool(['title' => 'Pool Milik Orang Lain']),
    );
    createPesananTransaction($otherParticipant, 'TRX-20261202-9999');

    $this->actingAs($user)
        ->get(route('customer.orders.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/orders/index')
            ->has('orders', 1)
            ->where('orders.0.id', $participant->id)
            ->where('orders.0.transactionCode', 'TRX-20261202-0084')
            ->where('orders.0.state', 'paid')
            ->where('orders.0.statusLabel', 'Dibayar')
            ->where('orders.0.product.title', 'Pool Tepung Terigu Protein Tinggi 25 kg')
            ->where('orders.0.product.supplierName', 'CV Sumber Pangan Jaya')
            ->where('orders.0.product.quantityLabel', '2 karung')
            ->where('orders.0.totalAmount', 1370000)
            ->where('orders.0.joinedAt', $participant->joined_at->toIso8601String())
            ->where('orders.0.moq.current', 64)
            ->where('orders.0.moq.min', 50)
            ->where('orders.0.moq.target', 100)
            ->where('orders.0.moq.progressPercent', 64)
            ->where('orders.0.moq.markerPercent', 50)
            ->where('orders.0.delivery', null)
            ->where('orders.0.refund', null)
            ->where('orders.0.cancellationReason', null)
            ->where('pagination.total', 1)
            ->where('pagination.currentPage', 1)
            ->where('pagination.lastPage', 1)
            ->where('pagination.perPage', 10)
            ->where('counts.all', 1)
            ->where('counts.pending_payment', 0)
            ->where('counts.paid', 1)
            ->where('counts.shipping', 0)
            ->where('counts.completed', 0)
            ->where('counts.refund', 0)
            ->where('filters.status', 'all')
            ->where('filters.search', '')
            ->where('filters.date', 'all')
            ->where('hasAnyOrders', true)
            ->missing('orders.1'));
});

test('status tabs map participant statuses and counts ignore active filters', function () {
    [$user, $customer, $address] = createPesananCustomer();
    $pool = createPesananPool();

    $statuses = [
        ParticipantStatus::PendingPayment,
        ParticipantStatus::Paid,
        ParticipantStatus::Fulfilling,
        ParticipantStatus::DeliveryIssue,
        ParticipantStatus::Completed,
        ParticipantStatus::RefundPending,
        ParticipantStatus::Refunded,
        ParticipantStatus::Cancelled,
    ];

    foreach ($statuses as $index => $status) {
        createPesananParticipant($customer, $address, $pool, [
            'status' => $status,
            'joined_at' => now()->subMinutes($index),
        ]);
    }

    $this->actingAs($user)
        ->get(route('customer.orders.index', [
            'status' => 'paid',
            'search' => 'tidak-akan-cocok',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 0)
            ->where('hasAnyOrders', true)
            ->where('counts.all', 8)
            ->where('counts.pending_payment', 1)
            ->where('counts.paid', 1)
            ->where('counts.shipping', 2)
            ->where('counts.completed', 1)
            ->where('counts.refund', 2));

    $this->actingAs($user)
        ->get(route('customer.orders.index', ['status' => 'shipping']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 2)
            ->where('orders.0.state', 'shipping')
            ->where('orders.1.state', 'delivery_issue')
            ->where('pagination.total', 2));

    $this->actingAs($user)
        ->get(route('customer.orders.index', ['status' => 'refund']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 2)
            ->where('pagination.total', 2));

    $this->actingAs($user)
        ->get(route('customer.orders.index', ['status' => 'all']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 8)
            ->where('pagination.total', 8));
});

test('customer can search orders by product name and transaction code with literal wildcards', function () {
    [$user, $customer, $address] = createPesananCustomer();

    $flourPool = createPesananPool([
        'title' => 'Pool Tepung Terigu Cakra',
        'product_name' => 'Tepung Terigu Cakra',
    ]);
    $flour = createPesananParticipant($customer, $address, $flourPool);
    createPesananTransaction($flour, 'TRX-20261201-0001');

    $sugarPool = createPesananPool([
        'title' => 'Pool Gula Pasir Kristal',
        'product_name' => 'Gula Pasir Kristal',
    ]);
    $sugar = createPesananParticipant($customer, $address, $sugarPool);
    createPesananTransaction($sugar, 'TRX-20261201-0002');

    $discountPool = createPesananPool([
        'title' => 'Pool Diskon 100% Spesial',
        'product_name' => 'Diskon 100% Spesial',
    ]);
    $discount = createPesananParticipant($customer, $address, $discountPool);
    createPesananTransaction($discount, 'TRX-20261201-0003');

    $this->actingAs($user)
        ->get(route('customer.orders.index', ['search' => 'gula']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 1)
            ->where('orders.0.id', $sugar->id));

    $this->actingAs($user)
        ->get(route('customer.orders.index', ['search' => 'TRX-20261201-0001']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 1)
            ->where('orders.0.id', $flour->id));

    $this->actingAs($user)
        ->get(route('customer.orders.index', ['search' => '%']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 1)
            ->where('orders.0.id', $discount->id));
});

test('customer can filter orders by joined date range', function () {
    [$user, $customer, $address] = createPesananCustomer();
    $pool = createPesananPool();

    $recent = createPesananParticipant($customer, $address, $pool, [
        'joined_at' => now()->subDays(3),
    ]);
    $monthly = createPesananParticipant($customer, $address, $pool, [
        'joined_at' => now()->subDays(20),
    ]);
    $quarterly = createPesananParticipant($customer, $address, $pool, [
        'joined_at' => now()->subDays(60),
    ]);
    $older = createPesananParticipant($customer, $address, $pool, [
        'joined_at' => now()->subDays(120),
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.index', ['date' => '7d']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 1)
            ->where('orders.0.id', $recent->id)
            ->where('filters.date', '7d'));

    $this->actingAs($user)
        ->get(route('customer.orders.index', ['date' => '30d']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 2)
            ->where('pagination.total', 2));

    $this->actingAs($user)
        ->get(route('customer.orders.index', ['date' => '90d']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 3)
            ->where('pagination.total', 3));

    $this->actingAs($user)
        ->get(route('customer.orders.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 4)
            ->where('orders.0.id', $recent->id)
            ->where('orders.3.id', $older->id));
});

test('orders are paginated newest first and keep filters across pages', function () {
    [$user, $customer, $address] = createPesananCustomer();
    $pool = createPesananPool();

    $participants = [];

    foreach (range(1, 12) as $index) {
        $participants[] = createPesananParticipant($customer, $address, $pool, [
            'joined_at' => now()->subDays(13 - $index),
        ]);
    }

    $newest = $participants[11];
    $secondPageFirst = $participants[1];

    $this->actingAs($user)
        ->get(route('customer.orders.index', [
            'status' => 'pending_payment',
            'search' => 'Tepung',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 10)
            ->where('orders.0.id', $newest->id)
            ->where('pagination.total', 12)
            ->where('pagination.currentPage', 1)
            ->where('pagination.lastPage', 2)
            ->where('pagination.perPage', 10));

    $this->actingAs($user)
        ->get(route('customer.orders.index', [
            'status' => 'pending_payment',
            'search' => 'Tepung',
            'page' => 2,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 2)
            ->where('orders.0.id', $secondPageFirst->id)
            ->where('pagination.currentPage', 2)
            ->where('filters.status', 'pending_payment')
            ->where('filters.search', 'Tepung'));
});

test('out of range page returns an empty order list without errors', function () {
    [$user, $customer, $address] = createPesananCustomer();
    $pool = createPesananPool();
    createPesananParticipant($customer, $address, $pool);

    $this->actingAs($user)
        ->get(route('customer.orders.index', ['page' => 99]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 0)
            ->where('pagination.currentPage', 99)
            ->where('pagination.total', 1)
            ->where('hasAnyOrders', true));
});

test('customer without orders receives the never ordered empty state', function () {
    [$user] = createPesananCustomer();

    $this->actingAs($user)
        ->get(route('customer.orders.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 0)
            ->where('hasAnyOrders', false)
            ->where('counts.all', 0));
});

test('every participant status renders the matching card state and extra payload', function () {
    [$user, $customer, $address] = createPesananCustomer();
    $pool = createPesananPool();

    $cases = [
        ParticipantStatus::PendingPayment->value => 'pending_payment',
        ParticipantStatus::Paid->value => 'paid',
        ParticipantStatus::Fulfilling->value => 'shipping',
        ParticipantStatus::DeliveryIssue->value => 'delivery_issue',
        ParticipantStatus::Completed->value => 'completed',
        ParticipantStatus::RefundPending->value => 'refund',
        ParticipantStatus::Refunded->value => 'refund',
        ParticipantStatus::Cancelled->value => 'cancelled',
    ];

    foreach ($cases as $status => $state) {
        createPesananParticipant($customer, $address, $pool, [
            'status' => ParticipantStatus::from($status),
            'joined_at' => now()->subMinutes(array_search($status, array_keys($cases), true)),
        ]);
    }

    $this->actingAs($user)
        ->get(route('customer.orders.index'))
        ->assertOk()
        ->assertInertia(function (Assert $page) use ($cases): void {
            $page->has('orders', 8);

            foreach (array_values($cases) as $index => $state) {
                $page->where("orders.{$index}.state", $state);
            }
        });

    $pendingPool = createPesananPool(['title' => 'Pool Menunggu Bayar']);
    $pending = createPesananParticipant($customer, $address, $pendingPool, [
        'status' => ParticipantStatus::PendingPayment,
        'joined_at' => now()->addMinute(),
    ]);
    createPesananTransaction($pending, 'TRX-PENDING-0001');

    $shippingPool = createPesananPool(['title' => 'Pool Sedang Dikirim']);
    $shipping = createPesananParticipant($customer, $address, $shippingPool, [
        'status' => ParticipantStatus::Fulfilling,
        'joined_at' => now()->addMinutes(2),
    ]);
    createPesananDelivery($shipping);

    $issuePool = createPesananPool(['title' => 'Pool Kendala']);
    $issue = createPesananParticipant($customer, $address, $issuePool, [
        'status' => ParticipantStatus::DeliveryIssue,
        'joined_at' => now()->addMinutes(3),
    ]);
    createPesananDelivery($issue, [
        'delivery_status' => DeliveryStatus::Failed,
        'retry_decision_deadline' => now()->addHours(18),
    ]);

    $refundPool = createPesananPool(['title' => 'Pool Refund']);
    $refunded = createPesananParticipant($customer, $address, $refundPool, [
        'status' => ParticipantStatus::RefundPending,
        'joined_at' => now()->addMinutes(4),
    ]);
    $refundTransaction = createPesananTransaction($refunded, 'TRX-REFUND-0001', 1, PaymentStatus::Paid);
    $failedDelivery = createPesananDelivery($refunded, ['delivery_status' => DeliveryStatus::Failed]);
    createPesananRefund($refunded, $refundTransaction, $failedDelivery, ['refund_amount' => 305000]);

    $cancelledPool = createPesananPool(['title' => 'Pool Dibatalkan']);
    $cancelled = createPesananParticipant($customer, $address, $cancelledPool, [
        'status' => ParticipantStatus::Cancelled,
        'cancellation_reason' => 'Waktu pembayaran habis',
        'joined_at' => now()->addMinutes(5),
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('orders.0.id', $cancelled->id)
            ->where('orders.0.state', 'cancelled')
            ->where('orders.0.statusLabel', 'Dibatalkan')
            ->where('orders.0.cancellationReason', 'Waktu pembayaran habis')
            ->where('orders.1.id', $refunded->id)
            ->where('orders.1.transactionCode', 'TRX-REFUND-0001')
            ->where('orders.1.refund.amount', 305000)
            ->where('orders.1.refund.status', RefundStatus::Processing->value)
            ->where('orders.2.id', $issue->id)
            ->where('orders.2.state', 'delivery_issue')
            ->where('orders.2.retryDeadline', $issue->fresh()->latestDelivery->retry_decision_deadline->toIso8601String())
            ->where('orders.3.id', $shipping->id)
            ->where('orders.3.state', 'shipping')
            ->where('orders.3.delivery.courierName', 'JNE Trucking')
            ->where('orders.3.delivery.trackingNumber', 'JTR-8849201452')
            ->where('orders.4.id', $pending->id)
            ->where('orders.4.state', 'pending_payment')
            ->where('orders.4.reservationExpiresAt', $pending->reservation_expires_at->toIso8601String()));
});

test('pending payment order without a transaction exposes a null transaction code', function () {
    [$user, $customer, $address] = createPesananCustomer();
    $pool = createPesananPool();
    createPesananParticipant($customer, $address, $pool, [
        'status' => ParticipantStatus::PendingPayment,
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 1)
            ->where('orders.0.transactionCode', null)
            ->where('orders.0.state', 'pending_payment'));
});

test('pending payment order on an expired pool cannot be paid', function () {
    [$user, $customer, $address] = createPesananCustomer();
    $pool = createPesananPool([
        'status' => PoolStatus::Expired,
        'deadline' => now()->subDay(),
    ]);
    createPesananParticipant($customer, $address, $pool, [
        'status' => ParticipantStatus::PendingPayment,
        'reservation_expires_at' => now()->addHour(),
    ]);

    $this->actingAs($user)
        ->get(route('customer.orders.index', ['status' => 'pending_payment']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('orders', 1)
            ->where('orders.0.state', 'pending_payment')
            ->where('orders.0.canPay', false));
});

test('order history does not aggregate uuid primary keys when loading latest delivery and refund', function () {
    [$user, $customer, $address] = createPesananCustomer();
    $pool = createPesananPool();
    $participant = createPesananParticipant($customer, $address, $pool, [
        'status' => ParticipantStatus::RefundPending,
    ]);
    $transaction = createPesananTransaction($participant, 'TRX-UUID-AGGREGATE', 1, PaymentStatus::Paid);
    $delivery = createPesananDelivery($participant, ['delivery_status' => DeliveryStatus::Failed]);
    createPesananRefund($participant, $transaction, $delivery);

    DB::flushQueryLog();
    DB::enableQueryLog();

    $this->actingAs($user)
        ->get(route('customer.orders.index'))
        ->assertOk();

    $queries = DB::getQueryLog();
    DB::disableQueryLog();

    $uuidAggregateQueries = collect($queries)
        ->pluck('query')
        ->filter(fn (string $sql): bool => (bool) preg_match(
            '/\b(?:max|min)\s*\(\s*"(?:deliveries|refunds)"\."id"\s*\)/i',
            $sql,
        ));

    expect($uuidAggregateQueries)->toBeEmpty();
});
