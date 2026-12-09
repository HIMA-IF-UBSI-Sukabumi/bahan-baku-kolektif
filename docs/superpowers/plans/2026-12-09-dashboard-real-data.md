# Admin Dashboard Real Data Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace every dummy value on the admin `/dashboard` with aggregates queried from the real database, keeping the existing layout and range filter.

**Architecture:** `GET /dashboard` moves from `Route::inertia` to an invokable `Admin\DashboardController` that validates `?range=7d|30d|month` through `DashboardRequest` and delegates to `AdminDashboardService`. The service runs all aggregate/group-by queries and returns one serializable props array; `dashboard.tsx` renders those props and re-requests them on range changes via an Inertia partial reload.

**Tech Stack:** Laravel 13 (PHP 8.5), Inertia v3, React 19, TypeScript, Tailwind CSS v4, Pest, SQLite in-memory for tests, PostgreSQL in local/production.

**Spec:** Approved design from the implementation conversation (recorded under "Approved design" below). Issue: #12.

## Approved design

- **Data is real, never dummy.** No seeded demo data, no fabricated trend percentages.
- **Range filter** `?range=7d|30d|month`, default `30d`. It applies to `Nilai Transaksi` (stat card + chart), `Distribusi Status Pesanan`, and the two trends. Snapshot metrics ignore it.
- **Snapshot metrics:** Total Pengguna = `count(users)`; Supplier Terverifikasi = verified suppliers; Pool Aktif = `OPEN` + `MOQ_REACHED`; Nilai Transaksi = sum of `PAID` transactions with `paid_at` in range; Refund Diproses = `PENDING` + `PROCESSING`; Payout Menunggu = `PENDING`.
- **Trends only** on Total Pengguna (new signups this period vs previous period) and Nilai Transaksi. No previous data means no badge (`trend: null`).
- **Pool per Status:** Aktif, MOQ Tercapai, Diproses (`LOCKED` + `PROCESSING`), Selesai, Berakhir / Gagal (`EXPIRED` + `CANCELED`).
- **Distribusi Status Pesanan** (`pool_participants.joined_at` in range): Selesai (`COMPLETED`), Diproses (`PAID` + `FULFILLING`), Menunggu Bayar (`PENDING_PAYMENT`), Refund / Gagal (`DELIVERY_ISSUE` + `REFUND_PENDING` + `REFUNDED` + `CANCELLED`).
- **Perlu Perhatian** rows appear only when count > 0: pending suppliers, failed refunds, failed payouts, expired pools below MOQ.
- **Aktivitas Terbaru:** newest 5 events across pool creation, successful payment, failed delivery, completed refund; relative time in Indonesian.
- **Bell:** unread notifications for the signed-in admin.
- **Empty database:** zeros, empty tables, pie empty state, flat zero chart. No errors.
- **Non-goals:** new admin pages, actions on `Tinjau/Lihat/Pantau` (routes do not exist), realtime updates, demo seeding.

## Data contract (server → page)

```ts
{
  range: '7d' | '30d' | 'month';
  rangeLabel: string; // '7 hari terakhir' | '30 hari terakhir' | 'Bulan ini'
  notificationCount: number;
  statCards: Array<{
    title: string;
    value: string; // preformatted, e.g. '3', 'Rp 250,0 rb'
    iconKey: 'users' | 'supplier' | 'pool' | 'transaction' | 'refund' | 'payout';
    iconTone: 'primary' | 'positive' | 'negative';
    trend: { value: string; direction: 'up' | 'down'; tone: 'positive' | 'negative' | 'neutral' } | null;
  }>;
  transactionTrend: Array<{ label: string; value: number }>; // millions of rupiah, zero-filled per day
  poolStatus: Array<{ label: string; value: number; color: string }>;
  poolStatusTotal: number;
  orderDistribution: Array<{ label: string; value: number; color: string; tone?: 'default' | 'danger' }>;
  orderDistributionTotal: number;
  attentionItems: Array<{ id: string; description: string; actionLabel: string; actionTone: 'primary' | 'secondary' }>;
  recentActivities: Array<{
    id: string;
    title: string;
    description: string;
    iconKey: 'pool' | 'payment' | 'shipment' | 'refund';
    tone: 'primary' | 'positive' | 'negative';
    time: string; // e.g. '5 menit yang lalu'
  }>;
}
```

## Global Constraints

- No new Composer/npm dependencies.
- Server is the only data source. Do not recreate dummy exports.
- App timezone is UTC; range windows, day grouping, and chart labels all use the app timezone consistently.
- Currency formatting uses Indonesian separators: `Rp 250,0 rb`, `Rp 1,5 jt`, `Rp 2,0 M`, `Rp 0`.
- Icons are React components; PHP sends `iconKey` strings only.
- Range changes use `router.get` with `preserveState`, `preserveScroll`, and `only` for the range-dependent props.
- PHP: explicit return types, curly braces, PHPDoc array shapes, Pint preset `laravel`.
- Tests run on SQLite in-memory: queries must stay portable (no Postgres-only SQL).
- Never stage `browser-test/` and never use `git add -A`; stage only the paths listed per task.
- Verify with `vp check --fix` on touched TSX files, `npm run types:check`, and `npm run build` (Tailwind v4 / Vite).
- UI copy stays Bahasa Indonesia; the existing layout, tokens, and spacing do not change.

## Review Focus

- **Empty database:** `/dashboard` with only an admin user must render zeros, empty tables, an empty pie state, and a 30-point flat chart without throwing.
- **Zero previous period:** when the previous window has no signups/transactions, the trend is `null`; never `NaN%`, `INF%`, or a divide-by-zero error.
- **Status coverage:** every enum value must land in a bucket; `poolStatusTotal` and `orderDistributionTotal` must equal the raw table counts, so no status silently disappears.
- **Range boundaries and validation:** a row exactly at the window start is included, one second earlier is excluded; an unsupported `range` returns a field error, never a 500.
- **Activity ordering and cap:** exactly the five newest events across all four event types, sorted by their own timestamp, even when one table has more recent rows.

---

### Task 1: Backend dashboard data (request, service, controller, route, tests)

**Files:**
- Create: `app/Http/Requests/Admin/DashboardRequest.php`
- Create: `app/Services/AdminDashboardService.php`
- Create: `app/Http/Controllers/Admin/DashboardController.php`
- Modify: `routes/web.php:28-30`
- Test: `tests/Feature/Admin/DashboardTest.php`

**Interfaces:**
- Consumes: `App\Models\User`, `Supplier`, `Pool`, `PoolParticipant`, `PoolParticipantTransaction`, `Delivery`, `Refund`, `SupplierPayout`, `Notification`; enums `UserRole`, `VerificationStatus`, `PoolStatus`, `ParticipantStatus`, `PaymentStatus`, `DeliveryStatus`, `RefundStatus`, `PayoutStatus`; existing `role` middleware alias.
- Produces: route `dashboard` (GET, name unchanged) handled by `Admin\DashboardController`; `AdminDashboardService::build(string $range, User $admin): array` returning the Data contract above; `DashboardRequest::rules()` limiting `range` to `7d`, `30d`, `month`.

- [ ] **Step 1: Replace the dashboard test file with the failing suite**

Replace `tests/Feature/Admin/DashboardTest.php` with:

```php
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
use Illuminate\Support\Carbon;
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
    ?Carbon $paidAt = null,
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
            ->component('dashboard')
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
            ->where('transactionTrend.0.value', 0.0));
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
            ->where('attentionItems.0', [
                'id' => 'supplier-verification',
                'description' => '2 supplier menunggu verifikasi',
                'actionLabel' => 'Tinjau',
                'actionTone' => 'primary',
            ])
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `php artisan test --compact tests/Feature/Admin/DashboardTest.php`
Expected: FAIL — the page props `range`, `statCards`, and friends do not exist yet because the route still renders the page without data.

- [ ] **Step 3: Create `DashboardRequest`**

Run: `php artisan make:request Admin/DashboardRequest --no-interaction`

Replace its body with:

```php
<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DashboardRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'range' => $this->filled('range') ? $this->input('range') : '30d',
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'range' => ['required', 'string', Rule::in(['7d', '30d', 'month'])],
        ];
    }
}
```

- [ ] **Step 4: Create `AdminDashboardService`**

Run: `php artisan make:class Services/AdminDashboardService --no-interaction`

Replace its body with the following. Add the class imports listed at the top.

```php
<?php

namespace App\Services;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PayoutStatus;
use App\Enums\PoolStatus;
use App\Enums\RefundStatus;
use App\Enums\VerificationStatus;
use App\Models\Delivery;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Refund;
use App\Models\Supplier;
use App\Models\SupplierPayout;
use App\Models\User;
use Carbon\CarbonImmutable;

class AdminDashboardService
{
    /**
     * @return array<string, mixed>
     */
    public function build(string $range, User $admin): array
    {
        $window = $this->resolveWindow($range);

        $currentTransactions = $this->paidTransactionSum($window['start'], $window['end']);
        $previousTransactions = $this->paidTransactionSum($window['previousStart'], $window['previousEnd']);

        $currentUsers = User::query()
            ->whereBetween('created_at', [$window['start'], $window['end']])
            ->count();
        $previousUsers = User::query()
            ->whereBetween('created_at', [$window['previousStart'], $window['previousEnd']])
            ->count();

        $poolStatus = $this->poolStatusBreakdown();
        $orderDistribution = $this->orderDistributionBreakdown($window);

        return [
            'range' => $range,
            'rangeLabel' => $window['label'],
            'notificationCount' => Notification::query()
                ->where('user_id', $admin->id)
                ->where('is_read', false)
                ->count(),
            'statCards' => [
                [
                    'title' => 'Total Pengguna',
                    'value' => number_format(User::query()->count(), 0, ',', '.'),
                    'iconKey' => 'users',
                    'iconTone' => 'primary',
                    'trend' => $this->trendFor($currentUsers, $previousUsers),
                ],
                [
                    'title' => 'Supplier Terverifikasi',
                    'value' => number_format(
                        Supplier::query()->where('verification_status', VerificationStatus::Verified)->count(),
                        0,
                        ',',
                        '.',
                    ),
                    'iconKey' => 'supplier',
                    'iconTone' => 'positive',
                    'trend' => null,
                ],
                [
                    'title' => 'Pool Aktif',
                    'value' => number_format(
                        Pool::query()->whereIn('status', [PoolStatus::Open, PoolStatus::MoqReached])->count(),
                        0,
                        ',',
                        '.',
                    ),
                    'iconKey' => 'pool',
                    'iconTone' => 'primary',
                    'trend' => null,
                ],
                [
                    'title' => 'Nilai Transaksi',
                    'value' => $this->formatCompactRupiah($currentTransactions),
                    'iconKey' => 'transaction',
                    'iconTone' => 'primary',
                    'trend' => $this->trendFor($currentTransactions, $previousTransactions),
                ],
                [
                    'title' => 'Refund Diproses',
                    'value' => number_format(
                        Refund::query()->whereIn('refund_status', [RefundStatus::Pending, RefundStatus::Processing])->count(),
                        0,
                        ',',
                        '.',
                    ),
                    'iconKey' => 'refund',
                    'iconTone' => 'negative',
                    'trend' => null,
                ],
                [
                    'title' => 'Payout Menunggu',
                    'value' => number_format(
                        SupplierPayout::query()->where('payout_status', PayoutStatus::Pending)->count(),
                        0,
                        ',',
                        '.',
                    ),
                    'iconKey' => 'payout',
                    'iconTone' => 'primary',
                    'trend' => null,
                ],
            ],
            'transactionTrend' => $this->transactionTrend($window),
            'poolStatus' => $poolStatus['data'],
            'poolStatusTotal' => $poolStatus['total'],
            'orderDistribution' => $orderDistribution['data'],
            'orderDistributionTotal' => $orderDistribution['total'],
            'attentionItems' => $this->attentionItems(),
            'recentActivities' => $this->recentActivities(),
        ];
    }

    /**
     * @return array{start: CarbonImmutable, end: CarbonImmutable, previousStart: CarbonImmutable, previousEnd: CarbonImmutable, label: string}
     */
    private function resolveWindow(string $range): array
    {
        $now = CarbonImmutable::now();

        [$start, $label] = match ($range) {
            '7d' => [$now->subDays(6)->startOfDay(), '7 hari terakhir'],
            'month' => [$now->startOfMonth(), 'Bulan ini'],
            default => [$now->subDays(29)->startOfDay(), '30 hari terakhir'],
        };

        $days = (int) $start->diffInDays($now) + 1;
        $previousEnd = $start->subSecond();
        $previousStart = $previousEnd->subDays($days - 1)->startOfDay();

        return [
            'start' => $start,
            'end' => $now,
            'previousStart' => $previousStart,
            'previousEnd' => $previousEnd,
            'label' => $label,
        ];
    }

    private function paidTransactionSum(CarbonImmutable $start, CarbonImmutable $end): float
    {
        return (float) PoolParticipantTransaction::query()
            ->where('payment_status', PaymentStatus::Paid)
            ->whereBetween('paid_at', [$start, $end])
            ->sum('amount');
    }

    /**
     * @param  array{start: CarbonImmutable, end: CarbonImmutable}  $window
     * @return list<array{label: string, value: float}>
     */
    private function transactionTrend(array $window): array
    {
        $totals = PoolParticipantTransaction::query()
            ->where('payment_status', PaymentStatus::Paid)
            ->whereBetween('paid_at', [$window['start'], $window['end']])
            ->selectRaw('DATE(paid_at) as day, SUM(amount) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        $points = [];
        $cursor = $window['start']->startOfDay();
        $last = $window['end']->startOfDay();

        while ($cursor->lessThanOrEqualTo($last)) {
            $key = $cursor->toDateString();

            $points[] = [
                'label' => $cursor->locale('id')->translatedFormat('d M'),
                'value' => round(((float) ($totals[$key] ?? 0)) / 1_000_000, 2),
            ];

            $cursor = $cursor->addDay();
        }

        return $points;
    }

    /**
     * @return array{value: string, direction: 'up'|'down', tone: 'positive'|'negative'|'neutral'}|null
     */
    private function trendFor(float|int $current, float|int $previous): ?array
    {
        if ($previous <= 0) {
            return null;
        }

        $percent = round((($current - $previous) / $previous) * 100, 1);

        return [
            'value' => ($percent > 0 ? '+' : '').number_format($percent, 1, ',', '.').'%',
            'direction' => $percent < 0 ? 'down' : 'up',
            'tone' => $percent > 0 ? 'positive' : ($percent < 0 ? 'negative' : 'neutral'),
        ];
    }

    private function formatCompactRupiah(float $amount): string
    {
        if ($amount >= 1_000_000_000) {
            return 'Rp '.number_format($amount / 1_000_000_000, 1, ',', '.').' M';
        }

        if ($amount >= 1_000_000) {
            return 'Rp '.number_format($amount / 1_000_000, 1, ',', '.').' jt';
        }

        if ($amount >= 1_000) {
            return 'Rp '.number_format($amount / 1_000, 1, ',', '.').' rb';
        }

        return 'Rp '.number_format($amount, 0, ',', '.');
    }

    /**
     * @return array{data: list<array{label: string, value: int, color: string}>, total: int}
     */
    private function poolStatusBreakdown(): array
    {
        $counts = Pool::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $sum = static fn (array $statuses): int => (int) collect($statuses)
            ->sum(static fn (PoolStatus $status): int => (int) ($counts[$status->value] ?? 0));

        $data = [
            ['label' => 'Aktif', 'value' => $sum([PoolStatus::Open]), 'color' => '#D97706'],
            ['label' => 'MOQ Tercapai', 'value' => $sum([PoolStatus::MoqReached]), 'color' => '#15803D'],
            ['label' => 'Diproses', 'value' => $sum([PoolStatus::Locked, PoolStatus::Processing]), 'color' => '#1E40AF'],
            ['label' => 'Selesai', 'value' => $sum([PoolStatus::Completed]), 'color' => '#78350F'],
            ['label' => 'Berakhir / Gagal', 'value' => $sum([PoolStatus::Expired, PoolStatus::Canceled]), 'color' => '#B91C1C'],
        ];

        return ['data' => $data, 'total' => (int) $counts->sum()];
    }

    /**
     * @param  array{start: CarbonImmutable, end: CarbonImmutable}  $window
     * @return array{data: list<array{label: string, value: int, color: string, tone?: string}>, total: int}
     */
    private function orderDistributionBreakdown(array $window): array
    {
        $counts = PoolParticipant::query()
            ->whereBetween('joined_at', [$window['start'], $window['end']])
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $sum = static fn (array $statuses): int => (int) collect($statuses)
            ->sum(static fn (ParticipantStatus $status): int => (int) ($counts[$status->value] ?? 0));

        $data = [
            ['label' => 'Selesai', 'value' => $sum([ParticipantStatus::Completed]), 'color' => '#15803D'],
            ['label' => 'Diproses', 'value' => $sum([ParticipantStatus::Paid, ParticipantStatus::Fulfilling]), 'color' => '#1E40AF'],
            ['label' => 'Menunggu Bayar', 'value' => $sum([ParticipantStatus::PendingPayment]), 'color' => '#D97706'],
            [
                'label' => 'Refund / Gagal',
                'value' => $sum([
                    ParticipantStatus::DeliveryIssue,
                    ParticipantStatus::RefundPending,
                    ParticipantStatus::Refunded,
                    ParticipantStatus::Cancelled,
                ]),
                'color' => '#B91C1C',
                'tone' => 'danger',
            ],
        ];

        return ['data' => $data, 'total' => (int) $counts->sum()];
    }

    /**
     * @return list<array{id: string, description: string, actionLabel: string, actionTone: string}>
     */
    private function attentionItems(): array
    {
        $items = [];

        $pendingSuppliers = Supplier::query()
            ->where('verification_status', VerificationStatus::Pending)
            ->count();

        if ($pendingSuppliers > 0) {
            $items[] = [
                'id' => 'supplier-verification',
                'description' => $pendingSuppliers.' supplier menunggu verifikasi',
                'actionLabel' => 'Tinjau',
                'actionTone' => 'primary',
            ];
        }

        $failedRefunds = Refund::query()
            ->where('refund_status', RefundStatus::Failed)
            ->count();

        if ($failedRefunds > 0) {
            $items[] = [
                'id' => 'refund-failed',
                'description' => $failedRefunds.' refund gagal diproses',
                'actionLabel' => 'Lihat',
                'actionTone' => 'secondary',
            ];
        }

        $failedPayouts = SupplierPayout::query()
            ->where('payout_status', PayoutStatus::Failed)
            ->count();

        if ($failedPayouts > 0) {
            $items[] = [
                'id' => 'payout-failed',
                'description' => $failedPayouts.' payout gagal',
                'actionLabel' => 'Lihat',
                'actionTone' => 'secondary',
            ];
        }

        $expiredPools = Pool::query()
            ->where('status', PoolStatus::Expired)
            ->whereColumn('current_quantity', '<', 'min_quantity')
            ->count();

        if ($expiredPools > 0) {
            $items[] = [
                'id' => 'pool-deadline',
                'description' => $expiredPools.' pool lewat deadline sebelum MOQ',
                'actionLabel' => 'Pantau',
                'actionTone' => 'secondary',
            ];
        }

        return $items;
    }

    /**
     * @return list<array{id: string, title: string, description: string, iconKey: string, tone: string, time: string}>
     */
    private function recentActivities(): array
    {
        /** @var \Illuminate\Support\Collection<int, array{id: string, title: string, description: string, iconKey: string, tone: string, at: \Carbon\CarbonInterface}> $activities */
        $activities = collect();

        Pool::query()
            ->with(['product.supplier'])
            ->latest('created_at')
            ->limit(5)
            ->get()
            ->each(function (Pool $pool) use ($activities): void {
                $activities->push([
                    'id' => 'pool-'.$pool->id,
                    'title' => 'Pool dibuat: '.$pool->title,
                    'description' => $pool->product->supplier->business_name
                        .' • Target '.number_format($pool->target_quantity, 0, ',', '.')
                        .' '.$pool->product->unit,
                    'iconKey' => 'pool',
                    'tone' => 'primary',
                    'at' => $pool->created_at,
                ]);
            });

        PoolParticipantTransaction::query()
            ->with(['participant.customer'])
            ->where('payment_status', PaymentStatus::Paid)
            ->whereNotNull('paid_at')
            ->latest('paid_at')
            ->limit(5)
            ->get()
            ->each(function (PoolParticipantTransaction $transaction) use ($activities): void {
                $activities->push([
                    'id' => 'payment-'.$transaction->id,
                    'title' => 'Pembayaran berhasil: '.$transaction->transaction_code,
                    'description' => $transaction->participant->customer->full_name
                        .' • '.$this->formatCompactRupiah((float) $transaction->amount),
                    'iconKey' => 'payment',
                    'tone' => 'positive',
                    'at' => $transaction->paid_at,
                ]);
            });

        Delivery::query()
            ->with(['participant.customer'])
            ->where('delivery_status', DeliveryStatus::Failed)
            ->whereNotNull('failed_at')
            ->latest('failed_at')
            ->limit(5)
            ->get()
            ->each(function (Delivery $delivery) use ($activities): void {
                $activities->push([
                    'id' => 'shipment-'.$delivery->id,
                    'title' => 'Pengiriman gagal: '.($delivery->tracking_number ?? 'tanpa resi'),
                    'description' => 'Percobaan ke-'.$delivery->attempt_number
                        .' • '.$delivery->participant->customer->full_name,
                    'iconKey' => 'shipment',
                    'tone' => 'negative',
                    'at' => $delivery->failed_at,
                ]);
            });

        Refund::query()
            ->where('refund_status', RefundStatus::Completed)
            ->whereNotNull('completed_at')
            ->latest('completed_at')
            ->limit(5)
            ->get()
            ->each(function (Refund $refund) use ($activities): void {
                $activities->push([
                    'id' => 'refund-'.$refund->id,
                    'title' => 'Refund selesai: '.$refund->refund_code,
                    'description' => $this->formatCompactRupiah((float) $refund->refund_amount)
                        .' dikembalikan ke customer',
                    'iconKey' => 'refund',
                    'tone' => 'positive',
                    'at' => $refund->completed_at,
                ]);
            });

        return $activities
            ->sortByDesc('at')
            ->take(5)
            ->map(function (array $activity): array {
                /** @var \Carbon\CarbonInterface $at */
                $at = $activity['at'];

                return [
                    'id' => $activity['id'],
                    'title' => $activity['title'],
                    'description' => $activity['description'],
                    'iconKey' => $activity['iconKey'],
                    'tone' => $activity['tone'],
                    'time' => $at->locale('id')->diffForHumans(),
                ];
            })
            ->values()
            ->all();
    }
}
```

- [ ] **Step 5: Create `DashboardController`**

Run: `php artisan make:controller Admin/DashboardController --invokable --no-interaction`

Replace its body with:

```php
<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\DashboardRequest;
use App\Models\User;
use App\Services\AdminDashboardService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(DashboardRequest $request, AdminDashboardService $service): Response
    {
        $admin = $request->user();

        if (! $admin instanceof User) {
            abort(401);
        }

        return Inertia::render('dashboard', $service->build(
            (string) $request->validated('range'),
            $admin,
        ));
    }
}
```

- [ ] **Step 6: Point the dashboard route at the controller**

In `routes/web.php`, replace:

```php
Route::inertia('/dashboard', 'dashboard')
    ->middleware(['auth', 'role:ADMIN'])
    ->name('dashboard');
```

with:

```php
Route::get('/dashboard', DashboardController::class)
    ->middleware(['auth', 'role:ADMIN'])
    ->name('dashboard');
```

Add the import at the top of the file:

```php
use App\Http\Controllers\Admin\DashboardController;
```

- [ ] **Step 7: Run the tests to verify they pass**

Run: `php artisan test --compact tests/Feature/Admin/DashboardTest.php`
Expected: PASS (all dashboard tests, including the dataset cases). If `recentActivities.1.time` fails, print the actual string and align it with Carbon's Indonesian `ago` translation (`:time yang lalu`).

- [ ] **Step 8: Format PHP and commit**

Run: `vendor/bin/pint --dirty --format agent`

```bash
git add app/Http/Requests/Admin/DashboardRequest.php app/Services/AdminDashboardService.php app/Http/Controllers/Admin/DashboardController.php routes/web.php tests/Feature/Admin/DashboardTest.php
git commit -m "feat(admin): serve real dashboard metrics from the database"
```

---

### Task 2: Frontend consumes server props

**Files:**
- Create: `resources/js/pages/dashboard.types.ts`
- Create: `resources/js/pages/dashboard-icons.ts`
- Modify: `resources/js/components/stat-card.tsx`
- Modify: `resources/js/components/pie-chart-widget.tsx`
- Modify: `resources/js/pages/dashboard.tsx`
- Modify: `resources/js/pages/dashboard-columns.tsx`
- Delete: `resources/js/pages/dashboard.mock.ts`

**Interfaces:**
- Consumes: the Data contract from Task 1; `dashboard` route helper from `@/routes`; existing `StatCard`, `ChartCard`, `DataTable`, `LineChartWidget`, `BarChartWidget`, `PieChartWidget`, `AdminLayout`.
- Produces: `DashboardProps`, `DashboardRange`, `StatCardData`, `AttentionItem`, `ActivityItem` types; `statIcons` and `activityIcons` maps; `StatCardProps.trend` becomes optional/nullable; `PieChartWidgetProps.emptyMessage`.

- [ ] **Step 1: Create the shared types**

Create `resources/js/pages/dashboard.types.ts`:

```ts
import type { BarChartDatum } from '@/components/bar-chart-widget';
import type { LineChartPoint } from '@/components/line-chart-widget';
import type { PieChartDatum } from '@/components/pie-chart-widget';
import type { StatTrend } from '@/components/stat-card';

export type DashboardRange = '7d' | '30d' | 'month';

export type StatIconKey =
    | 'users'
    | 'supplier'
    | 'pool'
    | 'transaction'
    | 'refund'
    | 'payout';

export type ActivityIconKey = 'pool' | 'payment' | 'shipment' | 'refund';

export type ActivityTone = 'primary' | 'positive' | 'negative';

export type AttentionTone = 'primary' | 'secondary';

export interface StatCardData {
    title: string;
    value: string;
    iconKey: StatIconKey;
    iconTone?: 'primary' | 'positive' | 'negative';
    trend: StatTrend | null;
}

export interface AttentionItem {
    id: string;
    description: string;
    actionLabel: string;
    actionTone: AttentionTone;
}

export interface ActivityItem {
    id: string;
    title: string;
    description: string;
    time: string;
    iconKey: ActivityIconKey;
    tone: ActivityTone;
}

export interface DashboardProps {
    range: DashboardRange;
    rangeLabel: string;
    notificationCount: number;
    statCards: StatCardData[];
    transactionTrend: LineChartPoint[];
    poolStatus: BarChartDatum[];
    poolStatusTotal: number;
    orderDistribution: PieChartDatum[];
    orderDistributionTotal: number;
    attentionItems: AttentionItem[];
    recentActivities: ActivityItem[];
}
```

- [ ] **Step 2: Create the icon maps**

Create `resources/js/pages/dashboard-icons.ts`:

```ts
import {
    CircleCheck,
    CircleDollarSign,
    Layers,
    PackagePlus,
    RefreshCcw,
    ShieldCheck,
    Truck,
    Users,
    Wallet,
    type LucideIcon,
} from 'lucide-react';
import type { ActivityIconKey, StatIconKey } from './dashboard.types';

export const statIcons: Record<StatIconKey, LucideIcon> = {
    users: Users,
    supplier: ShieldCheck,
    pool: Layers,
    transaction: CircleDollarSign,
    refund: RefreshCcw,
    payout: Wallet,
};

export const activityIcons: Record<ActivityIconKey, LucideIcon> = {
    pool: PackagePlus,
    payment: CircleCheck,
    shipment: Truck,
    refund: RefreshCcw,
};
```

- [ ] **Step 3: Make the stat card trend optional**

In `resources/js/components/stat-card.tsx`:

Change the interface field from `trend: StatTrend;` to:

```ts
    trend?: StatTrend | null;
```

Replace the `TrendIcon` constant and the badge block so the badge only renders when `trend` exists:

```tsx
    const TrendIcon = trend
        ? trend.direction === 'up'
            ? ArrowUpRight
            : ArrowDownRight
        : null;
```

```tsx
                {trend && TrendIcon ? (
                    <span
                        className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-body text-label-sm whitespace-nowrap tabular-nums',
                            trendToneClasses[trend.tone],
                        )}
                    >
                        <TrendIcon size={14} aria-hidden="true" />
                        <span>{trend.value}</span>
                    </span>
                ) : null}
```

- [ ] **Step 4: Add a pie empty state**

In `resources/js/components/pie-chart-widget.tsx`:

Add to `PieChartWidgetProps`:

```ts
    emptyMessage?: string;
```

Add `emptyMessage = 'Belum ada data.'` to the destructured params, and after `const total = ...` add:

```tsx
    if (total === 0) {
        return (
            <div className="flex min-h-[128px] items-center justify-center rounded-lg border border-dashed border-card-border px-4 py-6 text-center font-body text-body-sm text-medium-brown">
                {emptyMessage}
            </div>
        );
    }
```

- [ ] **Step 5: Rewrite the dashboard page**

Replace `resources/js/pages/dashboard.tsx` with:

```tsx
import { Head, router } from '@inertiajs/react';
import { TriangleAlert } from 'lucide-react';
import { AdminLayout } from '@/components/admin-layout';
import { BarChartWidget } from '@/components/bar-chart-widget';
import { ChartCard } from '@/components/chart-card';
import { DataTable } from '@/components/data-table';
import { LineChartWidget } from '@/components/line-chart-widget';
import { PieChartWidget } from '@/components/pie-chart-widget';
import { StatCard } from '@/components/stat-card';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { activityColumns, attentionColumns } from './dashboard-columns';
import { statIcons } from './dashboard-icons';
import type { DashboardProps, DashboardRange } from './dashboard.types';

const dateRanges: ReadonlyArray<{ label: string; value: DashboardRange }> = [
    { label: '7 hari', value: '7d' },
    { label: '30 hari', value: '30d' },
    { label: 'Bulan ini', value: 'month' },
];

const numberFormatter = new Intl.NumberFormat('id-ID');

export default function Dashboard({
    range,
    rangeLabel,
    notificationCount,
    statCards,
    transactionTrend,
    poolStatus,
    poolStatusTotal,
    orderDistribution,
    orderDistributionTotal,
    attentionItems,
    recentActivities,
}: DashboardProps) {
    const changeRange = (value: DashboardRange): void => {
        router.get(
            dashboard.url(),
            { range: value },
            {
                preserveState: true,
                preserveScroll: true,
                only: [
                    'range',
                    'rangeLabel',
                    'statCards',
                    'transactionTrend',
                    'orderDistribution',
                    'orderDistributionTotal',
                ],
            },
        );
    };

    return (
        <>
            <Head title="Dashboard Admin" />

            <AdminLayout
                title="Dashboard Admin"
                notificationCount={notificationCount}
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-body text-body-sm text-medium-brown">
                        Ringkasan operasional platform
                    </span>

                    <div
                        role="group"
                        aria-label="Rentang waktu"
                        className="inline-flex gap-1 rounded-lg border border-card-border bg-light-surface-container-lowest p-1 shadow-sm"
                    >
                        {dateRanges.map((option) => {
                            const isActive = range === option.value;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => changeRange(option.value)}
                                    aria-pressed={isActive}
                                    className={cn(
                                        'cursor-pointer rounded px-3.5 py-1.5 font-body text-label-sm whitespace-nowrap transition-colors',
                                        isActive
                                            ? 'bg-harvest-amber text-on-harvest-amber'
                                            : 'bg-pale-cream text-warm-brown hover:bg-light-surface-container-high',
                                    )}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <section
                    aria-label="Metrik Utama Platform"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                >
                    {statCards.map(({ iconKey, ...card }) => (
                        <StatCard
                            key={card.title}
                            {...card}
                            icon={statIcons[iconKey]}
                        />
                    ))}
                </section>

                <ChartCard
                    title="Perlu Perhatian"
                    icon={TriangleAlert}
                    iconTone="danger"
                    action={
                        <span className="rounded-full bg-light-error-container px-2.5 py-0.5 font-body text-label-sm text-danger-red tabular-nums">
                            {attentionItems.length} item
                        </span>
                    }
                >
                    <DataTable
                        columns={attentionColumns}
                        rows={attentionItems}
                        rowKey={(item) => item.id}
                        emptyMessage="Tidak ada item yang perlu perhatian."
                    />
                </ChartCard>

                <section
                    aria-label="Grafik Transaksi dan Status Pool"
                    className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                    <ChartCard
                        title="Nilai Transaksi"
                        subtitle={`${rangeLabel} (dalam juta Rp)`}
                        className="lg:col-span-7"
                    >
                        <LineChartWidget
                            data={transactionTrend}
                            valueFormatter={(value) =>
                                `${numberFormatter.format(value)} jt`
                            }
                        />
                    </ChartCard>

                    <ChartCard
                        title="Pool per Status"
                        subtitle={`Total ${numberFormatter.format(poolStatusTotal)} pool`}
                        className="lg:col-span-5"
                    >
                        <BarChartWidget data={poolStatus} />
                    </ChartCard>
                </section>

                <section
                    aria-label="Distribusi Pesanan dan Aktivitas Terbaru"
                    className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                    <ChartCard
                        title="Distribusi Status Pesanan"
                        className="lg:col-span-5"
                    >
                        <PieChartWidget
                            data={orderDistribution}
                            centerValue={numberFormatter.format(
                                orderDistributionTotal,
                            )}
                            centerLabel="Pesanan"
                            emptyMessage="Belum ada pesanan pada periode ini."
                        />
                    </ChartCard>

                    <ChartCard
                        title="Aktivitas Terbaru"
                        className="lg:col-span-7"
                    >
                        <DataTable
                            columns={activityColumns}
                            rows={recentActivities}
                            rowKey={(item) => item.id}
                            emptyMessage="Belum ada aktivitas."
                        />
                    </ChartCard>
                </section>
            </AdminLayout>
        </>
    );
}
```

- [ ] **Step 6: Update the table columns to use icon keys**

Replace `resources/js/pages/dashboard-columns.tsx` with:

```tsx
import type { DataTableColumn } from '@/components/data-table';
import { cn } from '@/lib/utils';
import { activityIcons } from './dashboard-icons';
import type {
    ActivityItem,
    ActivityTone,
    AttentionItem,
} from './dashboard.types';

const activityToneClasses: Record<ActivityTone, string> = {
    primary:
        'border border-card-border bg-light-primary-container text-warm-brown',
    positive: 'bg-savings-bg text-savings-green',
    negative: 'bg-light-error-container text-danger-red',
};

export const attentionColumns: DataTableColumn<AttentionItem>[] = [
    {
        key: 'description',
        cell: (item) => (
            <span className="font-body text-body-sm text-warm-brown">
                {item.description}
            </span>
        ),
    },
    {
        key: 'action',
        className: 'text-right',
        cell: (item) => (
            <button
                type="button"
                className={cn(
                    'shrink-0 cursor-pointer rounded px-3.5 py-1.5 font-body text-label-sm whitespace-nowrap transition-colors',
                    item.actionTone === 'primary'
                        ? 'bg-harvest-amber text-on-harvest-amber hover:bg-amber-hover'
                        : 'border border-card-border bg-light-surface-container-lowest text-warm-brown hover:bg-pale-cream',
                )}
            >
                {item.actionLabel}
            </button>
        ),
    },
];

export const activityColumns: DataTableColumn<ActivityItem>[] = [
    {
        key: 'activity',
        cell: (item) => {
            const Icon = activityIcons[item.iconKey];

            return (
                <span className="flex items-center gap-3">
                    <span
                        className={cn(
                            'flex size-9 shrink-0 items-center justify-center rounded-full',
                            activityToneClasses[item.tone],
                        )}
                    >
                        <Icon size={18} aria-hidden="true" />
                    </span>

                    <span className="flex min-w-0 flex-col">
                        <span className="font-body text-label-lg text-warm-brown">
                            {item.title}
                        </span>
                        <span className="font-body text-body-sm text-medium-brown">
                            {item.description}
                        </span>
                    </span>
                </span>
            );
        },
    },
    {
        key: 'time',
        className: 'whitespace-nowrap text-right align-top',
        cell: (item) => (
            <span className="font-body text-label-sm text-medium-brown">
                {item.time}
            </span>
        ),
    },
];
```

- [ ] **Step 7: Delete the dummy data file**

```bash
rm resources/js/pages/dashboard.mock.ts
```

The file is still untracked on this branch, so `rm` is correct; `git rm` would fail because the path is not in the index.

- [ ] **Step 8: Type-check and build**

Run: `npm run types:check`
Expected: PASS, no TypeScript errors.

Run: `npm run build`
Expected: PASS. The existing dashboard chunk warning about Recharts size is acceptable.

- [ ] **Step 9: Commit the frontend**

```bash
git add resources/js/pages/dashboard.types.ts resources/js/pages/dashboard-icons.ts resources/js/pages/dashboard.tsx resources/js/pages/dashboard-columns.tsx resources/js/components/stat-card.tsx resources/js/components/pie-chart-widget.tsx
git commit -m "feat(admin): render real dashboard data in the admin UI"
```

---

### Task 3: Final verification

**Files:**
- Modify: any files needing formatting only.

- [ ] **Step 1: Format PHP**

Run: `vendor/bin/pint --dirty --format agent`
Expected: PASS, no remaining style issues.

- [ ] **Step 2: Run the dashboard tests and the full suite**

Run: `php artisan test --compact tests/Feature/Admin/DashboardTest.php`
Expected: PASS (all dashboard tests).

Run: `php artisan test --compact`
Expected: PASS for the whole suite.

- [ ] **Step 3: Verify frontend checks**

Run: `vp check --fix resources/js/pages/dashboard.tsx resources/js/pages/dashboard-columns.tsx resources/js/pages/dashboard-icons.ts resources/js/pages/dashboard.types.ts resources/js/components/stat-card.tsx resources/js/components/pie-chart-widget.tsx`
Expected: PASS or auto-fixed files.

Run: `npm run types:check && npm run build`
Expected: PASS.

- [ ] **Step 4: Confirm no dummy data remains**

Run: `grep -rn "dashboard.mock" resources/js`
Expected: no matches.

Run: `git status --short`
Expected: the files from Tasks 1–2 are present; the pre-existing admin UI files on this branch (`sidebar.tsx`, `topbar.tsx`, `admin-layout.tsx`, `config/`, `bootstrap/app.php`, middleware) may still be uncommitted; `browser-test/` stays untracked and unstaged.

- [ ] **Step 5: Commit any formatting changes**

If `pint` or `vp` changed files, stage only those paths explicitly (for example `git add app/Services/AdminDashboardService.php resources/js/pages/dashboard.tsx`) and commit:

```bash
git commit -m "chore(admin): format dashboard data changes"
```

If nothing changed, skip this commit.

---

## Self-Review

- **Spec coverage:** real metrics, range filter, trends, pool/order buckets, attention items, activities, bell count, empty state, and the existing layout are all covered by Tasks 1–2. Dummy deletion is Task 2 Step 7. Tests cover every data group and the empty database.
- **Type consistency:** prop names in the Data contract match `DashboardProps` and `dashboard.tsx`; `statCards` keys match `StatCardData`; `iconKey` keys match both icon maps; `attentionItems`/`recentActivities` shapes match `AttentionItem`/`ActivityItem` and `dashboard-columns.tsx`.
- **Review Focus:** empty database (Task 1 test), zero previous period (Task 1 trend test), status coverage/totals (Task 1 bucket tests), range boundaries and invalid range (Task 1 tests), activity order and five-item cap (Task 1 activity tests).
