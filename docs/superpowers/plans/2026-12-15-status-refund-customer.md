# Customer Refund Status Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give customers a refund status page backed by a staged simulated refund lifecycle (`PROCESSING` → `COMPLETED`) driven by a scheduled command.

**Architecture:** A new `DeliveryAndRefundService::completeProcessingRefunds()` completes aged `PROCESSING` refunds and is invoked by `app:process-refunds` every minute. A thin `Customer\RefundController@show` authorizes ownership and renders an Inertia page whose props come from a new `CustomerRefundStatusService`, following the `CustomerOrderDetailService` pattern. The React page lives in `resources/js/pages/customer/orders/refund/` and is linked from order history, order detail, and the retry decision page.

**Tech Stack:** Laravel 13, PHP 8.5, Pest 5, Inertia.js v3, React 19, TypeScript, Tailwind CSS v4 (Autumn Harvest tokens), Wayfinder, lucide-react.

**Spec:** GitHub issue `[CUSTOMER-7] Status Refund` (#33) in `HIMA-IF-UBSI-Sukabumi/bahan-baku-kolektif`; visual reference `.stitch-design/status_refund_desktop/code.html` and `.stitch-design/status_refund_mobile/code.html`; design tokens `system-design.md`.

## Global Constraints

- No new migrations, columns, dependencies, or config entries; use the existing `refunds` columns (`refund_status`, `requested_at`, `processed_at`, `completed_at`, `refund_reference`) and the existing `RefundStatus` / `ParticipantStatus` enums.
- Refunds are only ever created by `DeliveryAndRefundService::createRefundForFailedDelivery()` (already creates `PROCESSING` on current `main`); the refund page must never create or mutate a refund.
- Simulation interval for completing a refund is **2 minutes** (`processed_at <= now()->subMinutes(2)`), command scheduled **every minute**.
- Money must come from the refund snapshot (`refund_subtotal`, `refund_shipping_amount`, `refund_amount`); never recompute from current product prices, never calculate money in the frontend. Amounts travel to the page as backend numbers (repo convention, as in `CustomerOrderDetailService`); the UI only formats them with `Intl.NumberFormat` — no arithmetic.
- Null `completed_at` / `refund_reference` must never render as epoch/1970 or an empty reference; reference copy is `Tersedia setelah selesai`.
- Container/authorization: guest → login redirect, `ADMIN`/`SUPPLIER` → 403, other customer's participant → 404, participant without refund → redirect to `customer.orders.show` with flash `info`.
- All UI copy in Bahasa Indonesia, wrapped in `CustomerLayout` with `notificationCount`, breadcrumb `Pesanan Saya → Detail Pesanan → Status Refund`.
- Buttons without a real destination (e.g. **Hubungi Bantuan**) stay disabled with `title` + `TODO` comment; no fictional routes.
- Do not render the design's **"Variasi Status Refund"** section as page content.

## Review Focus

- Refund exists but is still `PROCESSING`: page must render the processing state (hero copy, current stepper stage, reference `Tersedia setelah selesai`) and must not redirect — the refund row exists from the moment retry is rejected.
- Refund `COMPLETED` with `completed_at` / `refund_reference` set: stepper shows all three stages done and the reference replaces the placeholder; no epoch dates anywhere.
- Refund `FAILED` (produced only by admin/seeder data today): red alert `Refund gagal diproses. Tim kami akan mencoba kembali.` plus help button, and the stepper must not claim **Refund Selesai**.
- Command re-run or concurrent scheduler tick: `COMPLETED` refunds keep their reference, no duplicate `REFUND_COMPLETED` notification, participant/pool state unchanged (idempotent).
- Cross-tenant access: another customer's participant id returns 404 (not 403/500) and no refund, address, or transaction data leaks into a rendered page.

---

## Setup

- [ ] **Step 1: Update `main` and create the feature branch**

`origin/main` must already contain PR #38 (`400bed3`, which makes failed-delivery refunds `PROCESSING`).

```bash
git fetch origin
git switch -c feature/customer-status-refund-33 origin/main
git log --oneline -3
```

Expected: branch created at `400bed3` (or newer) and `74a32d5 feat: create failed-delivery refunds as processing` is an ancestor.

---

### Task 1: Complete aged processing refunds from the scheduler

**Files:**
- Modify: `app/Services/DeliveryAndRefundService.php` (add `completeProcessingRefunds()` + `notifyRefundCompleted()` near `createRefundForFailedDelivery()`)
- Modify: `routes/console.php`
- Test: `tests/Feature/RefundCompletionTest.php` (create)
- Test: `tests/Feature/CollectiveProcurementFlowTest.php` (update refund expectations)

**Interfaces:**
- Produces: `DeliveryAndRefundService::completeProcessingRefunds(): int` — returns the number of refunds transitioned to `COMPLETED` in this call; touches only `PROCESSING` refunds whose `processed_at <= now()->subMinutes(2)`.
- Produces: console command `app:process-refunds` (artisan name used by `Schedule::command('app:process-refunds')->everyMinute()`).
- Private constant: `DeliveryAndRefundService::REFUND_SIMULATION_DELAY_MINUTES = 2`.

- [ ] **Step 1: Write the failing command/service tests**

Create `tests/Feature/RefundCompletionTest.php` with `uses(RefreshDatabase::class)`. Copy the minimal fixture helpers from `tests/Feature/Customer/OrderDetailTest.php` (`createDetailPool`-style pool + product + supplier, participant, paid transaction, failed delivery) into file-local helpers named `createRefundPool()`, `createRefundParticipant()`, `createRefundTransaction()`, `createRefundDelivery()`, plus:

```php
function createProcessingRefund(PoolParticipant $participant, Delivery $delivery, PoolParticipantTransaction $transaction, array $overrides = []): Refund
{
    return Refund::query()->create([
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
    ] + $overrides);
}
```

Tests (names are the contract):

1. `it('completes an aged processing refund and refunds the participant', ...)` — assert `completeProcessingRefunds()` returns `1`; refund `refund_status === RefundStatus::Completed`, `completed_at` not null, `refund_reference` starts with `SIM-RFD-` and has 8 characters after the prefix; participant status `ParticipantStatus::Refunded`; pool status `PoolStatus::Completed` when every participant is terminal.
2. `it('creates a refund completed notification for the customer', ...)` — one `Notification` row with `notification_type === 'REFUND_COMPLETED'`, `user_id` equal to the customer's `user_id`, `pool_id` equal to the pool id, title `Refund Selesai`.
3. `it('does not touch recent processing refunds', ...)` — refund with `processed_at => now()` (or `now()->subMinute()`); command returns `0`; status stays `Processing`, `completed_at` null, participant stays `RefundPending`.
4. `it('is idempotent for completed refunds', ...)` — run the service twice on an aged refund; second call returns `0`, `refund_reference` unchanged, `Notification::count()` still `1`, participant stays `Refunded`.
5. `it('leaves failed refunds untouched', ...)` — `refund_status => RefundStatus::Failed` with aged `processed_at`; returns `0` and status/participant unchanged.

- [ ] **Step 2: Run the new test file and confirm it fails**

Run: `php artisan test --compact tests/Feature/RefundCompletionTest.php`
Expected: FAIL — `Call to undefined method ...completeProcessingRefunds()`.

- [ ] **Step 3: Implement `completeProcessingRefunds()` and the notification helper**

In `DeliveryAndRefundService`, add private constant `REFUND_SIMULATION_DELAY_MINUTES = 2` and:

```php
public function completeProcessingRefunds(): int
{
    $refunds = Refund::query()
        ->where('refund_status', RefundStatus::Processing)
        ->where('processed_at', '<=', now()->subMinutes(self::REFUND_SIMULATION_DELAY_MINUTES))
        ->get();

    $completed = 0;

    foreach ($refunds as $refund) {
        DB::transaction(function () use ($refund, &$completed): void {
            /** @var Refund $lockedRefund */
            $lockedRefund = Refund::query()->whereKey($refund->id)->lockForUpdate()->firstOrFail();

            if ($lockedRefund->refund_status !== RefundStatus::Processing) {
                return;
            }

            $lockedRefund->update([
                'refund_status' => RefundStatus::Completed,
                'completed_at' => now(),
                'refund_reference' => 'SIM-RFD-'.strtoupper(Str::random(10)),
            ]);

            /** @var PoolParticipant $participant */
            $participant = PoolParticipant::query()
                ->whereKey($lockedRefund->pool_participant_id)
                ->lockForUpdate()
                ->firstOrFail();

            $participant->update(['status' => ParticipantStatus::Refunded]);
            $this->refreshPoolCompletion($participant->pool);
            $this->notifyRefundCompleted($lockedRefund->fresh(), $participant);

            $completed++;
        });
    }

    return $completed;
}

private function notifyRefundCompleted(Refund $refund, PoolParticipant $participant): void
{
    $participant->loadMissing('customer', 'pool');

    Notification::query()->create([
        'user_id' => $participant->customer->user_id,
        'pool_id' => $participant->pool_id,
        'title' => 'Refund Selesai',
        'message' => 'Refund '.$refund->refund_code.' telah selesai diproses. Dana dikembalikan ke metode pembayaran awal kamu.',
        'notification_type' => 'REFUND_COMPLETED',
    ]);
}
```

Keep the `SIM-RFD-` prefix and 10 random characters exactly as `createRefundForFailedDelivery()` uses today, so both paths produce the same reference shape.

- [ ] **Step 4: Register the command and schedule it**

In `routes/console.php`, after `app:process-delivery-retries-and-refunds`:

```php
Artisan::command('app:process-refunds', function (DeliveryAndRefundService $service): void {
    $count = $service->completeProcessingRefunds();
    $this->info("Completed {$count} refund(s).");
})->purpose('Complete simulated processing refunds');

Schedule::command('app:process-refunds')->everyMinute();
```

- [ ] **Step 5: Update `CollectiveProcurementFlowTest` for the new two-stage lifecycle**

In `it('handles delivery failure, 24h retry approval, idempotent refund, and supplier payout')`, keep the refund assertions but change the participant/pool expectations, then complete the refund through the new method:

```php
expect($deliveryService->processRetriesAndRefunds())->toBe(1)
    ->and($deliveryService->processRetriesAndRefunds())->toBe(0)
    ->and(Refund::query()->count())->toBe(1)
    ->and($p2->fresh()->status)->toBe(ParticipantStatus::RefundPending)
    ->and($pool->fresh()->status)->toBe(PoolStatus::Processing);

$refund = Refund::query()->first();
expect($refund->refund_status)->toBe(RefundStatus::Processing)
    ->and($refund->completed_at)->toBeNull()
    ->and($refund->refund_reference)->toBeNull()
    ->and((float) $refund->refund_amount)->toBe(1810000.0);

Refund::query()->update(['processed_at' => now()->subMinutes(5)]);

expect($deliveryService->completeProcessingRefunds())->toBe(1)
    ->and($refund->fresh()->refund_status)->toBe(RefundStatus::Completed)
    ->and($refund->fresh()->refund_reference)->not->toBeNull()
    ->and($p2->fresh()->status)->toBe(ParticipantStatus::Refunded)
    ->and($pool->fresh()->status)->toBe(PoolStatus::Completed);
```

- [ ] **Step 6: Run the affected tests**

Run: `php artisan test --compact tests/Feature/RefundCompletionTest.php tests/Feature/CollectiveProcurementFlowTest.php`
Expected: PASS (no notification-count assertion in the flow test; if it counts notifications, adjust it to include the new `REFUND_COMPLETED` row).

- [ ] **Step 7: Format and commit**

```bash
vendor/bin/pint --dirty --format agent
git add app/Services/DeliveryAndRefundService.php routes/console.php tests/Feature/RefundCompletionTest.php tests/Feature/CollectiveProcurementFlowTest.php
git commit -m "feat: complete simulated processing refunds on schedule"
```

---

### Task 2: Refund status route, thin controller, and presentation service

**Files:**
- Create: `app/Services/CustomerRefundStatusService.php`
- Create: `app/Http/Controllers/Customer/RefundController.php`
- Modify: `routes/web.php` (after `customer.orders.payment` routes)
- Test: `tests/Feature/Customer/RefundStatusTest.php` (create)

**Interfaces:**
- Consumes: `PoolParticipant::refund()` (HasOne) and `Refund::participant()`, `Refund::transaction()`.
- Produces: `GET /customer/orders/{participant}/refund`, name `customer.orders.refund`, middleware `['auth', 'role:CUSTOMER']`, controller `Customer\RefundController@show`.
- Produces: `CustomerRefundStatusService::getStatus(PoolParticipant $participant): ?array` returning `null` when the participant has no refund, otherwise exactly:

```php
array{
  refund: array{code:string, status:string, requestedAt:?string, processedAt:?string, completedAt:?string, reference:?string, reason:string},
  amounts: array{subtotal:float, shipping:float, total:float},
  method: array{paymentMethod:?string, transactionCode:?string},
  order: array{participantId:string, poolTitle:string, productTitle:string, supplierName:string, quantity:int, unit:string, subtotalLabel:string, imageUrl:?string, detailUrl:string},
  timeline: list<array{key:string, label:string, at:?string, status:string}>,
  state: string // 'processing' | 'completed' | 'failed'
}
```

- Produces Inertia component name: `customer/orders/refund/index`; page props spread that array plus `notificationCount` from `CustomerAccountService::notificationCount($user)`.

- [ ] **Step 1: Write the failing feature tests**

Create `tests/Feature/Customer/RefundStatusTest.php` with `uses(RefreshDatabase::class)` and `beforeEach(fn () => $this->withoutVite())`. Copy the fixture helpers from `tests/Feature/Customer/OrderDetailTest.php` (`createDetailCustomer`, pool/product/supplier, participant, transaction, failed delivery) under refund-specific names, plus a `createRefundRecord()` helper mirroring `createProcessingRefund()` from Task 1.

Tests (names are the contract):

1. `test('guests are redirected to login from the refund status page', ...)` — `get(route('customer.orders.refund', $participant))->assertRedirect(route('login'))`.
2. `test('admin and supplier users cannot open a refund status page', ...)` — `actingAs` an `ADMIN` user, then a `SUPPLIER` user; both `assertForbidden()`.
3. `test('a customer cannot open another customer\'s refund status page', ...)` — `assertNotFound()`.
4. `test('a participant without a refund is redirected to the order detail page', ...)` — no `Refund` row; `assertRedirect(route('customer.orders.show', $participant))`; `assertSessionHas('info')`.
5. `test('the refund page exposes processing refund data and timeline', ...)` — refund `PROCESSING`, `requested_at` `now()->subMinutes(10)`, `processed_at` `now()->subMinutes(5)`, `completed_at` null, `refund_reference` null; participant `RefundPending`; assert component `customer/orders/refund/index` and:
   - `refund.status` = `'PROCESSING'`, `state` = `'processing'`, `refund.reference` = `null`, `refund.reason` equals the stored string verbatim
   - `amounts.subtotal` = `200000.0`, `amounts.shipping` = `5000.0`, `amounts.total` = `205000.0`
   - `method.paymentMethod` = `'QRIS'`, `method.transactionCode` = the stored transaction code
   - `order.participantId` = participant id, `order.quantity`, `order.unit`, `order.subtotalLabel` = `'Rp 200.000'`, `order.imageUrl` = `null` when the product has no image, `order.detailUrl` = `route('customer.orders.show', $participant)`
   - `timeline.0` = `['key' => 'requested', 'label' => 'Refund Dibuat', 'status' => 'done']`, `timeline.1.status` = `'current'`, `timeline.2` = `['key' => 'completed', 'label' => 'Refund Selesai', 'status' => 'upcoming']`
   - `notificationCount` present.
6. `test('the refund page exposes completed refund reference and timeline', ...)` — `COMPLETED` with `completed_at` `now()->subMinute()` and `refund_reference` `'SIM-RFD-ABCDEFGHIJ'`; assert `state` = `'completed'`, `refund.reference` = `'SIM-RFD-ABCDEFGHIJ'`, `refund.completedAt` non-null, and every timeline `status` = `'done'`.
7. `test('the refund page exposes the failed state', ...)` — `FAILED`, `completed_at` null; assert `refund.status` = `'FAILED'`, `state` = `'failed'`, `refund.reference` = `null`, and `timeline.2.status` = `'upcoming'`.
8. `test('the refund page never recalculates amounts from current prices', ...)` — set participant `subtotal`/`customer_shipping_amount`/product `unit_price` to different values than the refund snapshot; assert `amounts` still equal the refund snapshot values.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `php artisan test --compact tests/Feature/Customer/RefundStatusTest.php`
Expected: FAIL — route `customer.orders.refund` not defined.

- [ ] **Step 3: Implement `CustomerRefundStatusService`**

`final class CustomerRefundStatusService` with `public function getStatus(PoolParticipant $participant): ?array`:

- `$participant->loadMissing(['refund.transaction', 'refund.participant.address', 'pool.product.supplier:id,business_name', 'pool.product.images' => fn ($q) => $q->orderByDesc('is_primary')->orderBy('created_at'), 'address'])`; eager-load only what the props use — `pool.product.images` exists for `order.imageUrl`.
- Return `null` when `$participant->refund === null`.
- `state` mapping: `RefundStatus::Completed → 'completed'`, `RefundStatus::Failed → 'failed'`, everything else (`Pending`, `Processing`) `→ 'processing'`.
- `refund.status` uses the enum backing value (`$refund->refund_status->value`); timestamps use `?->toIso8601String()`.
- `amounts` are `(float)` casts of the snapshot columns; `order.subtotalLabel` uses the existing private formatter style from `AdminOperationalMonitoringService` (`'Rp '.number_format((float) $amount, 0, ',', '.')`), duplicated privately (no new shared helper).
- `order.poolTitle` = `$pool->title`, `order.productTitle` = `$product->name`, `order.supplierName` = `$product->supplier->business_name`, `order.quantity` = `(int) $participant->quantity`, `order.unit` = `$product->unit`, `order.imageUrl` = `Storage::url($product->images->first()->image_path)` when a primary image exists, otherwise `null`.
- `timeline` stages `[['key' => 'requested', 'label' => 'Refund Dibuat', 'at' => requested_at], ['key' => 'processed', 'label' => 'Dana Diproses', 'at' => processed_at], ['key' => 'completed', 'label' => 'Refund Selesai', 'at' => completed_at]]`; stage status = `done` when its timestamp is non-null, else the first timestamp-less stage is `current` and later ones `upcoming`. For `state === 'completed'` every stage is `done`.
- `method` comes from `$refund->transaction` (`payment_method`, `transaction_code`), never hardcoded.

- [ ] **Step 4: Add the route and controller**

`routes/web.php` (next to the other `customer.orders.*` routes):

```php
Route::get('/customer/orders/{participant}/refund', [CustomerRefundController::class, 'show'])
    ->middleware(['auth', 'role:CUSTOMER'])
    ->name('customer.orders.refund');
```

Import as `use App\Http\Controllers\Customer\RefundController as CustomerRefundController;`, keeping the imports alphabetically consistent with the existing block.

`Customer\RefundController@show(Request $request, PoolParticipant $participant): Response|RedirectResponse` mirrors `DeliveryRetryController`: resolve `User` + `Customer` (403 when missing), `abort_unless($participant->customer_id === $customer->id, 404)`, call the service, and redirect to `customer.orders.show` with `->with('info', 'Pesanan ini tidak memiliki data refund.')` when it returns `null`; otherwise `Inertia::render('customer/orders/refund/index', [...$data, 'notificationCount' => $this->account->notificationCount($user)])`.

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `php artisan test --compact tests/Feature/Customer/RefundStatusTest.php`
Expected: PASS.

- [ ] **Step 6: Format and commit**

```bash
vendor/bin/pint --dirty --format agent
git add app/Services/CustomerRefundStatusService.php app/Http/Controllers/Customer/RefundController.php routes/web.php tests/Feature/Customer/RefundStatusTest.php
git commit -m "feat: expose customer refund status page data"
```

---

### Task 3: Build the refund status page (desktop + mobile)

**Files:**
- Create: `resources/js/pages/customer/orders/refund/index.tsx`
- Create: `resources/js/pages/customer/orders/refund/types.ts`
- Create: `resources/js/pages/customer/orders/refund/components/refund-hero-card.tsx`
- Create: `resources/js/pages/customer/orders/refund/components/refund-stepper.tsx`
- Create: `resources/js/pages/customer/orders/refund/components/refund-detail-card.tsx`
- Create: `resources/js/pages/customer/orders/refund/components/refund-reason-card.tsx`
- Create: `resources/js/pages/customer/orders/refund/components/refund-method-card.tsx`
- Create: `resources/js/pages/customer/orders/refund/components/related-order-card.tsx`
- Create: `resources/js/pages/customer/orders/refund/components/refund-timeline-card.tsx`
- Create: `resources/js/pages/customer/orders/refund/components/refund-failed-alert.tsx`

**Interfaces:**
- Consumes: Task 2 props shape; Wayfinder `show as refundShow` from `@/routes/customer/orders/refund` (the entry-point wiring lands in Task 4, so this page itself only needs `order.detailUrl`).
- Produces: default-exported `RefundStatusPage` component registered at `customer/orders/refund/index`; local `types.ts` exporting `RefundStatusPageProps` plus `RefundTimelineStage`, `RefundOrderSummary`, `RefundAmounts`, `RefundMethod` interfaces consumed by the components.

- [ ] **Step 1: Add `types.ts`**

Mirror the Task 2 props exactly (camelCase keys already are): `refund.status` is `string` (`'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'` union is fine), `refund.state` is `'processing' | 'completed' | 'failed'`, `timeline[].status` is `'done' | 'current' | 'upcoming'`, `amounts` are `number`, `notificationCount` is `number`.

- [ ] **Step 2: Add `index.tsx` shell**

```tsx
export default function RefundStatusPage({ refund, amounts, method, order, timeline, state, notificationCount }: RefundStatusPageProps)
```

Render `<Head title="Status Refund" />`, `<CustomerLayout title="Status Refund" notificationCount={notificationCount}>`, the breadcrumb (`Pesanan Saya` → `Detail Pesanan` via `order.detailUrl` → `Status Refund` as `aria-current="page"`), then `<RefundHeroCard>`, `<RefundStepper>`, a `grid grid-cols-1 lg:grid-cols-12` with left column `lg:col-span-7` (detail, reason, method) and right column `lg:col-span-5` (related order, timeline). Import formatters locally per component the way `payment-summary-card.tsx` does (`Intl.NumberFormat` id-ID, `Asia/Jakarta`, `maximumFractionDigits: 0`; `day/month/year/hour/minute` dates). The status is shown once, in the hero.

- [ ] **Step 3: Implement `RefundHeroCard`**

Props `{ state, code, requestedAt, reference, total }`. Card on `bg-light-surface-container-lowest border-card-border rounded-xl`; icon per state (`RefreshCw`/`Clock` for processing, `CheckCircle2` for completed, `AlertTriangle` for failed from lucide-react); title copy exactly `Refund sedang diproses` / `Refund selesai` / `Refund gagal`; description `Dana akan dikembalikan otomatis ke metode pembayaran awal kamu.` for processing and the completed sentence with the formatted `completedAt` for completed; `TOTAL REFUND` label above `formatCurrency(total)` with `font-mono tabular-nums`.

- [ ] **Step 4: Implement `RefundStepper`**

Props `{ stages: RefundTimelineStage[] }` with labels `Refund Dibuat`, `Diproses`, `Selesai` — derive the middle/third labels from `stage.label` so backend copy stays authoritative. Render vertical on mobile (`flex-col`) and horizontal on desktop (`sm:flex-row`); completed stages use `bg-primary-green text-white`, current uses `border-primary-green text-primary-green`, upcoming uses `border-card-border text-muted-brown`; each completed stage shows the formatted timestamp.

- [ ] **Step 5: Implement `RefundDetailCard`, `RefundReasonCard`, `RefundMethodCard`**

- `RefundDetailCard` props `{ amounts }`: rows `Subtotal produk dikembalikan`, `Ongkir yang kamu bayar dikembalikan`, and a emphasized `Total refund`, plus the info box `Ongkir yang ditanggung supplier tidak dikembalikan kepadamu.`
- `RefundReasonCard` props `{ reason }`: renders `reason` verbatim in a `text-body-sm` paragraph; no mock fallback text.
- `RefundMethodCard` props `{ paymentMethod, transactionCode, reference }`: badge `Mode simulasi`, rows `Metode Pembayaran Awal` (`paymentMethod ?? '-'`), `Kode Transaksi Awal` (`transactionCode ?? '-'`), `Nomor Referensi` (`reference ?? 'Tersedia setelah selesai'`).

- [ ] **Step 6: Implement `RelatedOrderCard` and `RefundTimelineCard`**

- `RelatedOrderCard` props `{ order }`: title `Pesanan Terkait`, product thumbnail (`<img src={order.imageUrl}>` with `object-cover`, falling back to a lucide `Package` icon box when `order.imageUrl` is null), pool title, `{quantity} {unit} • {subtotalLabel}`, and a `<Link href={order.detailUrl}>Lihat Detail Pesanan</Link>` styled with the existing secondary button classes.
- `RefundTimelineCard` props `{ timeline, state }`: title `Riwayat Proses Refund`, newest stage first (reverse order of `timeline`), each row showing label, formatted timestamp (`-` when null), and status text `Selesai` / `Sedang berlangsung` / `Menunggu konfirmasi`.

- [ ] **Step 7: Implement `RefundFailedAlert` and render it only for `state === 'failed'`**

Props: none. Red alert using `bg-light-error-container text-danger-red` with copy `Refund gagal diproses. Tim kami akan mencoba kembali.` and a **Hubungi Bantuan** button that is `disabled` with `title="Kanal bantuan belum tersedia"` and `{/* TODO: [CUSTOMER-7] wire help channel when available */}` above it. Render it directly under `<RefundHeroCard>` inside `index.tsx`, gated by `state === 'failed'`.

- [ ] **Step 8: Generate Wayfinder routes and type-check**

```bash
php artisan wayfinder:generate
npm run types:check
```

Expected: `resources/js/routes/customer/orders/refund/index.ts` exists and `npm run types:check` exits 0.

- [ ] **Step 9: Commit**

```bash
git add resources/js/pages/customer/orders/refund resources/js/routes
git commit -m "feat: build customer refund status page"
```

---

### Task 4: Wire the refund page entry points

**Files:**
- Modify: `app/Services/CustomerOrderDetailService.php` (the `refund` prop's `refundUrl`)
- Modify: `app/Services/CustomerDeliveryRetryService.php` (the `refund.url` prop)
- Modify: `resources/js/pages/customer/orders/components/order-card.tsx`
- Modify: `resources/js/pages/customer/orders/show/components/order-actions-card.tsx`
- Modify: `resources/js/pages/customer/orders/delivery-retry/components/retry-outcome-panel.tsx`
- Test: `tests/Feature/Customer/OrderDetailTest.php`
- Test: `tests/Feature/Customer/DeliveryRetryDecisionTest.php`

**Interfaces:**
- Consumes: route `customer.orders.refund` from Task 2; generated `show as refundShow` from `@/routes/customer/orders/refund`.
- Produces: non-null `refund.refundUrl` / `refund.url` pointing to `route('customer.orders.refund', $participant)`.

- [ ] **Step 1: Update the two PHP prop tests first**

In `OrderDetailTest`, change `->where('refund.refundUrl', null)` to `->where('refund.refundUrl', route('customer.orders.refund', $refunded))`.
In `DeliveryRetryDecisionTest`, change `->where('refund.url', null)` to `->where('refund.url', route('customer.orders.refund', $participant))`.

Run: `php artisan test --compact tests/Feature/Customer/OrderDetailTest.php tests/Feature/Customer/DeliveryRetryDecisionTest.php`
Expected: FAIL on the two refund URL assertions.

- [ ] **Step 2: Return real URLs from the services**

Replace the `// TODO: [CUSTOMER-7]` lines with:
- `CustomerOrderDetailService`: `'refundUrl' => route('customer.orders.refund', $participant),`
- `CustomerDeliveryRetryService`: `'url' => route('customer.orders.refund', $participant),`

- [ ] **Step 3: Replace the frontend placeholders**

- `order-card.tsx`: import `{ show as refundShow } from '@/routes/customer/orders/refund'`; replace the `placeholderHref('refund', order.id)` anchor with `<Link href={refundShow.url({ participant: order.id })}>` and drop its `title="Halaman refund segera tersedia"`. Keep `placeholderHref()` for the review action that still uses it.
- `order-actions-card.tsx`: replace the disabled `Lihat Status Refund` button with `<Link href={refund.refundUrl}>` when `refund?.refundUrl` is non-null; keep the disabled button as the fallback when `refund` is null and remove the `TODO: [CUSTOMER-7]` line.
- `retry-outcome-panel.tsx`: replace the disabled `Lihat Status Refund` button with `<Link href={refund.url}>` and remove its `TODO: [CUSTOMER-7]` line.

- [ ] **Step 4: Run the affected tests and type-check**

```bash
php artisan test --compact tests/Feature/Customer/OrderDetailTest.php tests/Feature/Customer/DeliveryRetryDecisionTest.php tests/Feature/Customer/OrderHistoryTest.php
npm run types:check
```

Expected: PASS and `tsc` exits 0.

- [ ] **Step 5: Commit**

```bash
vendor/bin/pint --dirty --format agent
git add app/Services/CustomerOrderDetailService.php app/Services/CustomerDeliveryRetryService.php resources/js/pages/customer/orders tests/Feature/Customer/OrderDetailTest.php tests/Feature/Customer/DeliveryRetryDecisionTest.php
git commit -m "feat: link refund status page from orders and retry pages"
```

---

### Task 5: Full verification

**Files:** none (verification only)

- [ ] **Step 1: Run the issue's required suite**

```bash
vendor/bin/pint --dirty --format agent
vendor/bin/pest tests/Feature/Customer/RefundStatusTest.php tests/Feature/CollectiveProcurementFlowTest.php tests/Feature/Customer/OrderHistoryTest.php tests/Feature/RefundCompletionTest.php
npm run types:check
```

Expected: Pint reports no style issues on the modified files; all tests PASS; `tsc --noEmit` exits 0.

- [ ] **Step 2: Confirm the scheduled command is registered**

```bash
php artisan schedule:list | grep process-refunds
```

Expected: one entry for `app:process-refunds` running every minute.

- [ ] **Step 3: Build the frontend once to prove the page compiles**

```bash
npm run build
```

Expected: build succeeds and `public/build/manifest.json` includes the customer refund page chunk.

- [ ] **Step 4: Final commit (if formatting touched files)**

```bash
git add -A
git commit -m "chore: verify refund status feature"
```
