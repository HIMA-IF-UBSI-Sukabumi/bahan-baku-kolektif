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
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

/**
 * @param  array{pool?: PoolStatus, transaction?: PaymentStatus, delivery?: DeliveryStatus, refund?: RefundStatus, payout?: PayoutStatus}  $statuses
 * @return array{pool: Pool, transaction: PoolParticipantTransaction, delivery: Delivery, refund: Refund, payout: SupplierPayout}
 */
function operationalMonitoringFixture(
    string $poolTitle = 'Pool Tepung Target',
    string $timestamp = '2026-12-05 10:00:00',
    array $statuses = [],
): array {
    $supplierUser = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => 'Supplier '.$poolTitle,
        'contact_name' => 'Kontak Supplier',
        'verification_status' => VerificationStatus::Verified,
    ]);
    $category = Category::query()->create([
        'name' => 'Tepung',
        'slug' => Str::uuid()->toString(),
    ]);
    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => 'Tepung '.$poolTitle,
        'retail_price' => 20000,
        'stock_quantity' => 100,
        'unit' => 'kg',
    ]);
    $pool = Pool::query()->create([
        'product_id' => $product->id,
        'title' => $poolTitle,
        'retail_price_snapshot' => 20000,
        'pool_price' => 18000,
        'min_quantity' => 10,
        'target_quantity' => 100,
        'current_quantity' => 20,
        'start_at' => $timestamp,
        'deadline' => Carbon::parse($timestamp)->addDays(5),
        'status' => $statuses['pool'] ?? PoolStatus::Open,
    ]);

    $customerUser = User::factory()->create(['role' => UserRole::Customer]);
    $customer = Customer::query()->create([
        'user_id' => $customerUser->id,
        'full_name' => 'Customer '.$poolTitle,
    ]);
    $address = CustomerAddress::query()->create([
        'customer_id' => $customer->id,
        'label' => 'Alamat utama',
        'contact_name' => $customer->full_name,
        'phone' => '081234567890',
        'province' => 'Jawa Barat',
        'city' => 'Sukabumi',
        'district' => 'Cikole',
        'full_address' => 'Jl. Contoh No. 1',
    ]);
    $participant = PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 2,
        'unit_price_snapshot' => 18000,
        'subtotal' => 36000,
        'total_amount' => 36000,
        'status' => ParticipantStatus::Paid,
        'joined_at' => $timestamp,
    ]);
    $transaction = PoolParticipantTransaction::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_code' => 'TRX-'.Str::uuid()->toString(),
        'attempt_number' => 1,
        'amount' => 36000,
        'payment_method' => 'VA_BCA',
        'payment_status' => $statuses['transaction'] ?? PaymentStatus::Failed,
        'failed_at' => $timestamp,
        'created_at' => $timestamp,
    ]);
    $transaction->forceFill([
        'created_at' => Carbon::parse($timestamp),
    ])->saveQuietly();
    $courier = ShippingCourier::query()->create([
        'courier_name' => 'Kurir Kolektif',
        'courier_type' => CourierType::Platform,
    ]);
    $delivery = Delivery::query()->create([
        'pool_participant_id' => $participant->id,
        'courier_id' => $courier->id,
        'tracking_number' => 'RESI-'.Str::upper(Str::random(8)),
        'attempt_number' => 1,
        'shipping_cost' => 10000,
        'delivery_status' => $statuses['delivery'] ?? DeliveryStatus::Failed,
        'failed_at' => $timestamp,
        'created_at' => $timestamp,
    ]);
    $delivery->forceFill([
        'created_at' => Carbon::parse($timestamp),
    ])->saveQuietly();
    $refund = Refund::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_id' => $transaction->id,
        'failed_delivery_id' => $delivery->id,
        'refund_code' => 'REF-'.Str::uuid()->toString(),
        'refund_subtotal' => 36000,
        'refund_shipping_amount' => 0,
        'refund_amount' => 36000,
        'refund_reason' => 'Pengiriman gagal',
        'refund_status' => $statuses['refund'] ?? RefundStatus::Failed,
        'requested_at' => $timestamp,
    ]);
    $payoutAccount = SupplierPayoutAccount::query()->create([
        'supplier_id' => $supplier->id,
        'payment_type' => PayoutMethod::Bank,
        'provider_name' => 'BCA',
        'account_identifier' => '1234567890',
    ]);
    $payout = SupplierPayout::query()->create([
        'pool_id' => $pool->id,
        'supplier_id' => $supplier->id,
        'payout_account_id' => $payoutAccount->id,
        'payout_method_snapshot' => PayoutMethod::Bank,
        'provider_name_snapshot' => 'BCA',
        'account_identifier_snapshot' => '1234567890',
        'payout_code' => 'PAY-'.Str::uuid()->toString(),
        'amount' => 36000,
        'payout_status' => $statuses['payout'] ?? PayoutStatus::Failed,
        'requested_at' => $timestamp,
    ]);

    return compact('pool', 'transaction', 'delivery', 'refund', 'payout');
}

test('admin can view monitoring operational records with summary and anomaly counts', function () {
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    operationalMonitoringFixture();

    $this->actingAs($admin)
        ->get(route('admin.operational-monitoring.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/operational-monitoring/index')
            ->has('pools.data', 1)
            ->has('transactions.data', 1)
            ->has('deliveries.data', 1)
            ->has('refunds.data', 1)
            ->has('payouts.data', 1)
            ->where('poolStats.total', 1)
            ->where('poolStats.active', 1)
            ->where('poolStats.moqReached', 0)
            ->where('poolStats.endedOrCanceled', 0)
            ->where('anomalies.failedTransactions', 1)
            ->where('anomalies.failedDeliveries', 1)
            ->where('anomalies.failedRefunds', 1)
            ->where('anomalies.failedPayouts', 1));
});

test('guests are redirected to login from operational monitoring', function () {
    $this->get(route('admin.operational-monitoring.index'))
        ->assertRedirect(route('login'));
});

test('non-admin users cannot view operational monitoring', function (UserRole $role) {
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)
        ->get(route('admin.operational-monitoring.index'))
        ->assertForbidden();
})->with([
    'customer' => UserRole::Customer,
    'supplier' => UserRole::Supplier,
]);

test('filters each section by search date and its own status', function () {
    $this->travelTo(Carbon::parse('2026-12-09 12:00:00'));
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    operationalMonitoringFixture('Pool Tepung Target');
    operationalMonitoringFixture('Pool Tepung Target Lama', '2026-11-15 10:00:00');

    $this->actingAs($admin)
        ->get(route('admin.operational-monitoring.index', [
            'search' => 'Target',
            'date_from' => '2026-12-01',
            'date_to' => '2026-12-10',
            'pool_status' => PoolStatus::Open->value,
            'transaction_status' => PaymentStatus::Failed->value,
            'delivery_status' => DeliveryStatus::Failed->value,
            'refund_status' => RefundStatus::Failed->value,
            'payout_status' => PayoutStatus::Failed->value,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.search', 'Target')
            ->has('pools.data', 1)
            ->has('transactions.data', 1)
            ->has('deliveries.data', 1)
            ->has('refunds.data', 1)
            ->has('payouts.data', 1)
            ->where('pools.data.0.title', 'Pool Tepung Target')
            ->where('transactions.data.0.status', PaymentStatus::Failed->value)
            ->where('deliveries.data.0.status', DeliveryStatus::Failed->value)
            ->where('refunds.data.0.status', RefundStatus::Failed->value)
            ->where('payouts.data.0.status', PayoutStatus::Failed->value));
});

test('rejects invalid date ranges and unsupported statuses', function () {
    $admin = User::factory()->create(['role' => UserRole::Admin]);

    $this->actingAs($admin)
        ->from(route('admin.operational-monitoring.index'))
        ->get(route('admin.operational-monitoring.index', [
            'date_from' => '2026-12-11',
            'date_to' => '2026-12-10',
            'pool_status' => 'NOT_A_POOL_STATUS',
        ]))
        ->assertRedirect(route('admin.operational-monitoring.index'))
        ->assertSessionHasErrors(['date_to', 'pool_status']);
});

test('preserves independent section filters during pagination', function () {
    $admin = User::factory()->create(['role' => UserRole::Admin]);

    foreach (range(1, 11) as $number) {
        operationalMonitoringFixture('Pool Tepung '.$number);
    }

    $this->actingAs($admin)
        ->get(route('admin.operational-monitoring.index', [
            'pools_page' => 2,
            'search' => 'Tepung',
            'payout_status' => PayoutStatus::Failed->value,
            'transactions_page' => 3,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('pools.current_page', 2)
            ->where('transactions.current_page', 3)
            ->where('payouts.current_page', 1)
            ->where('pools.links.2.url', fn (string $url): bool => str_contains($url, 'payout_status=FAILED')
                && str_contains($url, 'transactions_page=3')));
});

test('returns safe empty defaults when no operational records exist', function () {
    $admin = User::factory()->create(['role' => UserRole::Admin]);

    $this->actingAs($admin)
        ->get(route('admin.operational-monitoring.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('pools.data', 0)
            ->has('transactions.data', 0)
            ->has('deliveries.data', 0)
            ->has('refunds.data', 0)
            ->has('payouts.data', 0)
            ->where('poolStats.total', 0)
            ->where('anomalies.failedTransactions', 0)
            ->where('anomalies.failedDeliveries', 0)
            ->where('anomalies.failedRefunds', 0)
            ->where('anomalies.failedPayouts', 0));
});

test('admin can export a filtered csv for each monitoring section', function () {
    $this->travelTo(Carbon::parse('2026-12-09 12:00:00'));
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    operationalMonitoringFixture('Pool Tepung Target');
    operationalMonitoringFixture('Pool Beras Lain');
    $filters = [
        'search' => 'Target',
        'date_from' => '2026-12-01',
        'date_to' => '2026-12-10',
        'pool_status' => PoolStatus::Open->value,
        'transaction_status' => PaymentStatus::Failed->value,
        'delivery_status' => DeliveryStatus::Failed->value,
        'refund_status' => RefundStatus::Failed->value,
        'payout_status' => PayoutStatus::Failed->value,
    ];
    $sectionHeaders = [
        'pools' => 'Judul Pool',
        'transactions' => 'Kode Transaksi',
        'deliveries' => 'Nomor Resi',
        'refunds' => 'Kode Refund',
        'payouts' => 'Kode Payout',
    ];

    foreach ($sectionHeaders as $section => $expectedHeader) {
        $response = $this->actingAs($admin)
            ->get(route('admin.operational-monitoring.export', [
                ...$filters,
                'section' => $section,
            ]));

        $response->assertOk()
            ->assertStreamed()
            ->assertDownload('monitoring-'.$section.'.csv');
        expect($response->headers->get('content-type'))->toContain('text/csv');
        expect($response->streamedContent())
            ->toContain($expectedHeader)
            ->toContain('Pool Tepung Target')
            ->not->toContain('Pool Beras Lain');
    }
});

test('guests cannot export operational data', function () {
    $this->get(route('admin.operational-monitoring.export', ['section' => 'pools']))
        ->assertRedirect(route('login'));
});

test('non-admin users cannot export operational data', function (UserRole $role) {
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)
        ->get(route('admin.operational-monitoring.export', ['section' => 'pools']))
        ->assertForbidden();
})->with([
    'customer' => UserRole::Customer,
    'supplier' => UserRole::Supplier,
]);

test('payout export masks account identifiers and neutralizes spreadsheet formulas', function () {
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    $formulaValues = ['=2+3', '+SUM(A1:A2)', '-2+3', '@SUM(A1:A2)'];

    foreach ($formulaValues as $formula) {
        $fixture = operationalMonitoringFixture('Pool Formula');
        Supplier::query()->findOrFail($fixture['payout']->supplier_id)
            ->update(['business_name' => $formula]);
    }

    $pageResponse = $this->actingAs($admin)
        ->get(route('admin.operational-monitoring.index'));
    $pageResponse->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('payouts.data.0.accountIdentifier', '•••• 7890'));
    expect($pageResponse->getContent())->not->toContain('1234567890');

    $exportResponse = $this->actingAs($admin)
        ->get(route('admin.operational-monitoring.export', ['section' => 'payouts']));
    $exportResponse->assertOk()->assertStreamed();
    $rows = array_map(
        static fn (string $row): array => str_getcsv($row),
        array_filter(explode("\n", trim($exportResponse->streamedContent()))),
    );
    $supplierNames = array_column(array_slice($rows, 1), 1);

    foreach ($formulaValues as $formula) {
        expect($supplierNames)->toContain("'{$formula}");
    }

    expect($exportResponse->streamedContent())
        ->toContain('•••• 7890')
        ->not->toContain('1234567890');
});
