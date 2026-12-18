<?php

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PayoutMethod;
use App\Enums\PayoutStatus;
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
use App\Models\SupplierPayout;
use App\Models\SupplierPayoutAccount;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

function dashboardAdmin(): User
{
    return User::factory()->create(['role' => UserRole::Admin]);
}

function dashboardSupplier(VerificationStatus $status = VerificationStatus::Pending): Supplier
{
    $user = User::factory()->create(['role' => UserRole::Supplier]);

    return Supplier::query()->create([
        'user_id' => $user->id,
        'business_name' => fake()->company(),
        'contact_name' => fake()->name(),
        'verification_status' => $status,
    ]);
}

/**
 * @param  array<string, mixed>  $overrides
 */
function dashboardPool(Supplier $supplier, array $overrides = []): Pool
{
    $category = Category::query()->create([
        'name' => 'Sembako',
        'slug' => 'sembako-'.Str::uuid()->toString(),
    ]);

    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => 'Minyak Goreng 18L',
        'retail_price' => 20000,
        'stock_quantity' => 100,
        'unit' => 'jerigen',
    ]);

    return Pool::query()->create(array_merge([
        'product_id' => $product->id,
        'title' => 'Pool Minyak Goreng',
        'retail_price_snapshot' => 20000,
        'pool_price' => 18000,
        'min_quantity' => 10,
        'target_quantity' => 100,
        'current_quantity' => 0,
        'start_at' => now()->subDay(),
        'deadline' => now()->addDays(5),
        'status' => PoolStatus::Open,
    ], $overrides));
}

/**
 * @param  array<string, mixed>  $overrides
 */
function dashboardParticipant(Pool $pool, array $overrides = []): PoolParticipant
{
    $user = User::factory()->create(['role' => UserRole::Customer]);
    $customer = Customer::query()->create([
        'user_id' => $user->id,
        'full_name' => fake()->name(),
    ]);
    $address = CustomerAddress::query()->create([
        'customer_id' => $customer->id,
        'label' => 'Rumah',
        'contact_name' => $customer->full_name,
        'phone' => '081234567890',
        'province' => 'Jawa Barat',
        'city' => 'Sukabumi',
        'district' => 'Cikole',
        'full_address' => 'Jl. Contoh No. 1',
    ]);

    return PoolParticipant::query()->create(array_merge([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 2,
        'unit_price_snapshot' => 18000,
        'subtotal' => 36000,
        'total_amount' => 36000,
        'status' => ParticipantStatus::Paid,
        'joined_at' => now(),
    ], $overrides));
}

function dashboardPaidTransaction(
    PoolParticipant $participant,
    float $amount,
    ?CarbonInterface $paidAt = null,
    int $attempt = 1,
): PoolParticipantTransaction {
    return PoolParticipantTransaction::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_code' => 'TRX-'.Str::uuid()->toString(),
        'attempt_number' => $attempt,
        'amount' => $amount,
        'payment_method' => 'VA_BCA',
        'payment_status' => PaymentStatus::Paid,
        'paid_at' => $paidAt ?? now(),
    ]);
}

function dashboardFailedRefund(Pool $pool, RefundStatus $status = RefundStatus::Failed): Refund
{
    $participant = dashboardParticipant($pool, ['status' => ParticipantStatus::DeliveryIssue]);
    $transaction = dashboardPaidTransaction($participant, 50000);
    $courier = ShippingCourier::query()->create([
        'courier_name' => 'JNE',
        'courier_type' => CourierType::Platform,
    ]);
    $delivery = Delivery::query()->create([
        'pool_participant_id' => $participant->id,
        'courier_id' => $courier->id,
        'attempt_number' => 1,
        'delivery_status' => DeliveryStatus::Failed,
        'failed_at' => now()->subHours(2),
    ]);

    return Refund::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_id' => $transaction->id,
        'failed_delivery_id' => $delivery->id,
        'refund_code' => 'REF-'.Str::uuid()->toString(),
        'refund_subtotal' => 50000,
        'refund_shipping_amount' => 0,
        'refund_amount' => 50000,
        'refund_reason' => 'Pengiriman gagal',
        'refund_status' => $status,
        'requested_at' => now()->subHour(),
    ]);
}

function dashboardPayout(Pool $pool, Supplier $supplier, PayoutStatus $status = PayoutStatus::Pending): SupplierPayout
{
    $account = SupplierPayoutAccount::query()->create([
        'supplier_id' => $supplier->id,
        'payment_type' => PayoutMethod::Bank,
        'provider_name' => 'BCA',
        'account_identifier' => '1234567890',
    ]);

    return SupplierPayout::query()->create([
        'pool_id' => $pool->id,
        'supplier_id' => $supplier->id,
        'payout_account_id' => $account->id,
        'payout_method_snapshot' => PayoutMethod::Bank,
        'provider_name_snapshot' => 'BCA',
        'account_identifier_snapshot' => '1234567890',
        'payout_code' => 'PAY-'.Str::uuid()->toString(),
        'amount' => 100000,
        'payout_status' => $status,
        'requested_at' => now()->subHour(),
    ]);
}

test('admin can view the admin dashboard', function () {
    $admin = dashboardAdmin();

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/index')
            ->where('range', '30d')
            ->has('statCards', 6));
});

test('non-admin users cannot view the admin dashboard', function (UserRole $role) {
    $user = User::factory()->create([
        'role' => $role,
    ]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertForbidden();
})->with([
    UserRole::Customer,
    UserRole::Supplier,
]);

test('guests are redirected to login from the admin dashboard', function () {
    $this->get(route('dashboard'))
        ->assertRedirect(route('login'));
});

test('rejects an unsupported range', function () {
    $admin = dashboardAdmin();

    $this->actingAs($admin)
        ->get(route('dashboard', ['range' => '90d']))
        ->assertSessionHasErrors('range');
});

test('builds the requested range window', function (string $range, string $label, int $points) {
    $admin = dashboardAdmin();

    $this->actingAs($admin)
        ->get(route('dashboard', ['range' => $range]))
        ->assertInertia(fn (Assert $page) => $page
            ->where('range', $range)
            ->where('rangeLabel', $label)
            ->has('transactionTrend', $points));
})->with([
    '7 days' => ['7d', '7 hari terakhir', 7],
    '30 days' => ['30d', '30 hari terakhir', 30],
    'current month' => ['month', 'Bulan ini', now()->day],
]);

test('passes real aggregate metrics to the page', function () {
    $admin = dashboardAdmin();
    $supplier = dashboardSupplier(VerificationStatus::Verified);
    $pool = dashboardPool($supplier);
    $participant = dashboardParticipant($pool, ['status' => ParticipantStatus::Completed]);
    dashboardPaidTransaction($participant, 250000, now()->subDay());

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('notificationCount', 0)
            ->has('statCards', 6)
            ->where('statCards.0.title', 'Total Pengguna')
            ->where('statCards.0.value', '3')
            ->where('statCards.1.value', '1')
            ->where('statCards.2.value', '1')
            ->where('statCards.3.value', 'Rp 250,0 rb')
            ->where('statCards.4.value', '0')
            ->where('statCards.5.value', '0')
            ->has('transactionTrend', 30)
            ->where('poolStatusTotal', 1)
            ->where('orderDistributionTotal', 1));
});

test('zero fills the transaction trend for every day in the range', function () {
    $admin = dashboardAdmin();
    $supplier = dashboardSupplier();
    $pool = dashboardPool($supplier);
    $participant = dashboardParticipant($pool);

    dashboardPaidTransaction($participant, 250000, now());
    dashboardPaidTransaction($participant, 750000, now()->subDays(3), 2);

    $this->actingAs($admin)
        ->get(route('dashboard', ['range' => '7d']))
        ->assertInertia(fn (Assert $page) => $page
            ->has('transactionTrend', 7)
            ->where('transactionTrend.6.value', 0.25)
            ->where('transactionTrend.3.value', 0.75)
            ->where('transactionTrend.0.value', 0));
});

test('includes only payments inside the range and compares with the previous window', function () {
    $this->travelTo(Carbon::parse('2026-12-09 12:00:00'));

    $admin = dashboardAdmin();
    $supplier = dashboardSupplier();
    $pool = dashboardPool($supplier);
    $participant = dashboardParticipant($pool);

    dashboardPaidTransaction($participant, 100000, Carbon::parse('2026-11-09 23:59:59'));
    dashboardPaidTransaction($participant, 200000, Carbon::parse('2026-11-10 00:00:00'), 2);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('statCards.3.value', 'Rp 200,0 rb')
            ->where('statCards.3.trend.value', '+100,0%')
            ->where('statCards.3.trend.direction', 'up')
            ->where('statCards.3.trend.tone', 'positive'));
});

test('omits the trend badge when there is no previous data', function () {
    $admin = dashboardAdmin();
    $supplier = dashboardSupplier();
    $pool = dashboardPool($supplier);
    $participant = dashboardParticipant($pool);
    dashboardPaidTransaction($participant, 250000, now());

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('statCards.0.trend', null)
            ->where('statCards.3.trend', null));
});

test('counts unread notifications for the signed in admin only', function () {
    $admin = dashboardAdmin();
    $otherAdmin = dashboardAdmin();

    Notification::query()->create([
        'user_id' => $admin->id,
        'title' => 'Refund baru',
        'message' => 'Ada refund baru.',
        'notification_type' => 'REFUND',
    ]);
    Notification::query()->create([
        'user_id' => $admin->id,
        'title' => 'Sudah dibaca',
        'message' => 'Notifikasi lama.',
        'notification_type' => 'REFUND',
        'is_read' => true,
    ]);
    Notification::query()->create([
        'user_id' => $otherAdmin->id,
        'title' => 'Milik admin lain',
        'message' => 'Bukan untuk admin ini.',
        'notification_type' => 'REFUND',
    ]);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->where('notificationCount', 1));
});

test('groups pools into dashboard status buckets', function () {
    $admin = dashboardAdmin();
    $supplier = dashboardSupplier(VerificationStatus::Verified);

    dashboardPool($supplier, ['status' => PoolStatus::Open]);
    dashboardPool($supplier, ['status' => PoolStatus::MoqReached]);
    dashboardPool($supplier, ['status' => PoolStatus::Locked]);
    dashboardPool($supplier, ['status' => PoolStatus::Processing]);
    dashboardPool($supplier, ['status' => PoolStatus::Completed]);
    dashboardPool($supplier, ['status' => PoolStatus::Expired]);
    dashboardPool($supplier, ['status' => PoolStatus::Canceled]);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('poolStatus', [
                ['label' => 'Aktif', 'value' => 1, 'color' => '#D97706'],
                ['label' => 'MOQ Tercapai', 'value' => 1, 'color' => '#15803D'],
                ['label' => 'Diproses', 'value' => 2, 'color' => '#1E40AF'],
                ['label' => 'Selesai', 'value' => 1, 'color' => '#78350F'],
                ['label' => 'Berakhir / Gagal', 'value' => 2, 'color' => '#B91C1C'],
            ])
            ->where('poolStatusTotal', 7));
});

test('groups participant orders into dashboard status buckets', function () {
    $admin = dashboardAdmin();
    $supplier = dashboardSupplier();
    $pool = dashboardPool($supplier);

    dashboardParticipant($pool, ['status' => ParticipantStatus::Completed]);
    dashboardParticipant($pool, ['status' => ParticipantStatus::Paid]);
    dashboardParticipant($pool, ['status' => ParticipantStatus::Fulfilling]);
    dashboardParticipant($pool, ['status' => ParticipantStatus::PendingPayment]);
    dashboardParticipant($pool, ['status' => ParticipantStatus::Refunded]);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('orderDistribution', [
                ['label' => 'Selesai', 'value' => 1, 'color' => '#15803D'],
                ['label' => 'Diproses', 'value' => 2, 'color' => '#1E40AF'],
                ['label' => 'Menunggu Bayar', 'value' => 1, 'color' => '#D97706'],
                ['label' => 'Refund / Gagal', 'value' => 1, 'color' => '#B91C1C', 'tone' => 'danger'],
            ])
            ->where('orderDistributionTotal', 5));
});

test('lists attention items only for issues that exist', function () {
    $admin = dashboardAdmin();
    $pendingSupplier = dashboardSupplier(VerificationStatus::Pending);
    dashboardSupplier(VerificationStatus::Pending);
    dashboardSupplier(VerificationStatus::Verified);

    $expiredPool = dashboardPool($pendingSupplier, [
        'status' => PoolStatus::Expired,
        'current_quantity' => 3,
        'min_quantity' => 10,
    ]);
    dashboardFailedRefund($expiredPool, RefundStatus::Failed);
    dashboardPayout($expiredPool, $pendingSupplier, PayoutStatus::Failed);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('attentionItems', 4)
            ->where('attentionItems.0.id', 'supplier-verification')
            ->where('attentionItems.0.description', '2 supplier menunggu verifikasi')
            ->where('attentionItems.0.actionLabel', 'Tinjau')
            ->where('attentionItems.0.actionTone', 'primary')
            ->where('attentionItems.0.handled', false)
            ->where('attentionItems.1.id', 'refund-failed')
            ->where('attentionItems.1.description', '1 refund gagal diproses')
            ->where('attentionItems.2.id', 'payout-failed')
            ->where('attentionItems.3.id', 'pool-deadline')
            ->where('attentionItems.3.description', '1 pool lewat deadline sebelum MOQ'));
});

test('builds recent activities from the newest events', function () {
    $admin = dashboardAdmin();
    $supplier = dashboardSupplier(VerificationStatus::Verified);
    $pool = dashboardPool($supplier, ['title' => 'Pool Minyak Goreng']);
    $participant = dashboardParticipant($pool);
    $transaction = dashboardPaidTransaction($participant, 125000, now()->subMinutes(5));

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('recentActivities', 2)
            ->where('recentActivities.0.iconKey', 'pool')
            ->where('recentActivities.0.title', 'Pool dibuat: Pool Minyak Goreng')
            ->where('recentActivities.1.iconKey', 'payment')
            ->where('recentActivities.1.title', 'Pembayaran berhasil: '.$transaction->transaction_code)
            ->where('recentActivities.1.time', '5 menit yang lalu'));
});

test('caps recent activities at the five newest events', function () {
    $admin = dashboardAdmin();
    $supplier = dashboardSupplier();
    $pool = dashboardPool($supplier);
    $participant = dashboardParticipant($pool);

    $transactions = [];

    foreach (range(1, 6) as $minutes) {
        $transactions[$minutes] = dashboardPaidTransaction(
            $participant,
            10000 * $minutes,
            now()->subMinutes($minutes),
            $minutes,
        );
    }

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('recentActivities', 5)
            ->where('recentActivities.4.title', 'Pembayaran berhasil: '.$transactions[4]->transaction_code));
});

test('returns empty safe defaults when the database has no operational data', function () {
    $admin = dashboardAdmin();

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('notificationCount', 0)
            ->where('statCards.0.value', '1')
            ->where('statCards.3.value', 'Rp 0')
            ->where('attentionItems', [])
            ->where('recentActivities', [])
            ->where('poolStatusTotal', 0)
            ->where('orderDistributionTotal', 0)
            ->has('transactionTrend', 30));
});

test('handling an attention item notifies the related supplier and marks it handled', function () {
    config(['cache.default' => 'array']);
    Cache::flush();

    $admin = dashboardAdmin();
    $supplier = dashboardSupplier(VerificationStatus::Pending);

    $this->actingAs($admin)
        ->post(route('admin.dashboard.attention.handle', 'supplier-verification'))
        ->assertRedirect()
        ->assertSessionHas('success');

    $notification = Notification::query()
        ->where('user_id', $supplier->user_id)
        ->where('notification_type', 'VERIFICATION_REVIEW_NOTICE')
        ->firstOrFail();
    expect($notification->message)->toContain($supplier->business_name);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('attentionItems.0.id', 'supplier-verification')
            ->where('attentionItems.0.handled', true));
});
