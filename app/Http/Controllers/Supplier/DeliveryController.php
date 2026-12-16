<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Http\Requests\Supplier\FailDeliveryRequest;
use App\Http\Requests\Supplier\RetryDeliveryDecisionRequest;
use App\Http\Requests\Supplier\StoreDeliveryRequest;
use App\Http\Requests\Supplier\UpdateDeliveryStatusRequest;
use App\Models\Delivery;
use App\Models\DeliveryTrackingHistory;
use App\Models\Pool;
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Services\DeliveryAndRefundService;
use Brick\Math\BigDecimal;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

class DeliveryController extends SupplierController
{
    public function index(Request $request): Response
    {
        $supplier = $this->supplier($request);
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:180'],
            'status' => [
                'nullable',
                Rule::in(array_map(
                    static fn (DeliveryStatus $status): string => $status->value,
                    DeliveryStatus::cases(),
                )),
            ],
            'pool_id' => ['nullable', 'uuid'],
            'courier_id' => ['nullable', 'uuid'],
        ]);

        $baseQuery = $this->supplierDeliveryQuery($supplier);
        $counts = (clone $baseQuery)
            ->select('delivery_status', DB::raw('count(*) as total'))
            ->groupBy('delivery_status')
            ->pluck('total', 'delivery_status');

        $statusCounts = [];
        foreach (DeliveryStatus::cases() as $status) {
            $statusCounts[$status->value] = (int) ($counts[$status->value] ?? 0);
        }

        $deliveries = (clone $baseQuery)
            ->with([
                'participant.customer:id,full_name',
                'participant.address:id,city',
                'participant.latestTransaction:id,pool_participant_id,transaction_code',
                'participant.pool:id,title,product_id',
                'participant.pool.product:id,name,unit',
                'courier:id,courier_name,courier_type',
            ])
            ->when($filters['search'] ?? null, fn (Builder $query, string $search) => $query
                ->where(function (Builder $query) use ($search): void {
                    $query->where('tracking_number', 'like', '%'.$search.'%')
                        ->orWhereHas(
                            'participant.customer',
                            fn (Builder $query) => $query->where('full_name', 'like', '%'.$search.'%'),
                        );
                }))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query
                ->where('delivery_status', $status))
            ->when($filters['pool_id'] ?? null, fn (Builder $query, string $poolId) => $query
                ->whereHas('participant', fn (Builder $query) => $query
                    ->where('pool_id', $poolId)))
            ->when($filters['courier_id'] ?? null, fn (Builder $query, string $courierId) => $query
                ->where('courier_id', $courierId))
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Delivery $delivery): array => [
                'id' => $delivery->id,
                'orderCode' => $this->orderCode($delivery),
                'status' => $delivery->delivery_status->value,
                'attemptNumber' => $delivery->attempt_number,
                'customerName' => $delivery->participant->customer->full_name,
                'city' => $delivery->participant->address->city ?? '-',
                'poolTitle' => $delivery->participant->pool->title,
                'courierName' => $delivery->courier->courier_name,
                'trackingNumber' => $delivery->tracking_number,
                'shippingCost' => (string) $delivery->shipping_cost,
                'estimatedArrival' => $delivery->estimated_arrival?->toIso8601String(),
                'createdAt' => $delivery->created_at?->toIso8601String() ?? '',
                'canReady' => $delivery->delivery_status === DeliveryStatus::Pending,
                'canShip' => $delivery->delivery_status === DeliveryStatus::ReadyToShip,
                'canDeliver' => $delivery->delivery_status === DeliveryStatus::InTransit,
            ]);

        $pools = $this->supplierPoolQuery($supplier)
            ->get(['id', 'title'])
            ->map(fn (Pool $pool): array => ['id' => $pool->id, 'title' => $pool->title])
            ->all();

        $couriers = ShippingCourier::query()
            ->where('is_active', true)
            ->where(function (Builder $query) use ($supplier): void {
                $query->where('courier_type', CourierType::Platform->value)
                    ->orWhere('supplier_id', $supplier->id);
            })
            ->orderBy('courier_name')
            ->get(['id', 'courier_name', 'courier_type'])
            ->map(fn (ShippingCourier $courier): array => [
                'id' => $courier->id,
                'name' => $courier->courier_name,
                'type' => $courier->courier_type->value,
            ])
            ->all();

        return Inertia::render('supplier/deliveries/index', [
            'title' => 'Pengiriman',
            'businessName' => $supplier->business_name,
            'deliveries' => $deliveries,
            'statusCounts' => $statusCounts,
            'pools' => $pools,
            'couriers' => $couriers,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'status' => $filters['status'] ?? '',
                'pool_id' => $filters['pool_id'] ?? '',
                'courier_id' => $filters['courier_id'] ?? '',
            ],
        ]);
    }

    public function store(
        StoreDeliveryRequest $request,
        string $pool,
        DeliveryAndRefundService $service,
    ): RedirectResponse {
        $supplier = $this->supplier($request);
        $ownedPool = $this->supplierPoolQuery($supplier)->findOrFail($pool);
        $data = $request->validated();

        $participant = $ownedPool->participants()->whereKey($data['participant_id'])->firstOrFail();
        $courierId = $data['courier_id'] ?? $participant->preferred_courier_id;

        if ($courierId === null) {
            throw ValidationException::withMessages([
                'courier_id' => 'Customer belum memilih kurir. Pilih salah satu kurir yang tersedia di pool.',
            ]);
        }

        $courier = $ownedPool->couriers()
            ->where('is_active', true)
            ->whereKey((string) $courierId)
            ->firstOrFail();

        try {
            $service->createDelivery(
                $participant,
                $courier,
                (string) $data['shipping_cost'],
                trackingNumber: $data['tracking_number'] ?? null,
                estimatedArrival: $data['estimated_arrival'] ?? null,
            );
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['delivery' => $exception->getMessage()]);
        }

        return to_route('supplier.deliveries.index')->with('success', 'Pengiriman berhasil dibuat.');
    }

    public function show(Request $request, string $delivery): Response
    {
        $supplier = $this->supplier($request);
        $ownedDelivery = $this->supplierDeliveryQuery($supplier)
            ->with([
                'participant.customer:id,full_name,phone',
                'participant.address:id,full_address,city,district,province,postal_code',
                'participant.pool:id,title,status,supplier_shipping_share_percent',
                'participant.pool.couriers:id,courier_name,courier_type',
                'courier:id,courier_name,courier_type',
                'previousDelivery:id,tracking_number,delivery_status,attempt_number',
                'refund:id,failed_delivery_id,refund_code,refund_amount,refund_status',
                'trackingHistory' => fn ($query) => $query->orderBy('created_at'),
            ])
            ->findOrFail($delivery);

        $participant = $ownedDelivery->participant;
        $address = $participant->address;
        $addressText = implode(', ', array_filter([
            $address->full_address,
            $address->district,
            $address->city,
            $address->province,
            $address->postal_code,
        ]));

        $couriers = $participant->pool->couriers
            ->map(fn (ShippingCourier $courier): array => [
                'id' => $courier->id,
                'name' => $courier->courier_name,
                'type' => $courier->courier_type->value,
            ])
            ->all();

        /** @var Collection<int, DeliveryTrackingHistory> $histories */
        $histories = $ownedDelivery->trackingHistory;
        $trackingHistory = $histories
            ->map(static function (DeliveryTrackingHistory $history): array {
                return [
                    'id' => $history->id,
                    'label' => $history->status_label ?? $history->status->value,
                    'status' => $history->status->value,
                    'description' => $history->description,
                    'location' => $history->location,
                    'occurredAt' => $history->created_at?->toIso8601String() ?? '',
                ];
            })
            ->all();

        $share = (int) $participant->pool->supplier_shipping_share_percent;
        $supplierAmount = BigDecimal::of((string) $participant->supplier_shipping_amount)
            ->toScale(2)->toString();
        $customerAmount = BigDecimal::of((string) $participant->customer_shipping_amount)
            ->toScale(2)->toString();

        $nextStatuses = match ($ownedDelivery->delivery_status) {
            DeliveryStatus::Pending => [DeliveryStatus::ReadyToShip->value],
            DeliveryStatus::ReadyToShip => [DeliveryStatus::Shipped->value],
            DeliveryStatus::Shipped => [DeliveryStatus::InTransit->value],
            DeliveryStatus::InTransit => [DeliveryStatus::Delivered->value],
            default => [],
        };

        $supplierDecision = $ownedDelivery->supplierRetryDecision();
        $customerDecision = $ownedDelivery->customer_retry_approved_at !== null
            ? 'APPROVED'
            : ($ownedDelivery->customer_retry_rejected_at !== null
                ? 'REJECTED'
                : 'PENDING');
        $deadline = $ownedDelivery->retry_decision_deadline;
        $refund = $ownedDelivery->refund;
        $retryDeliveryId = Delivery::query()
            ->where('previous_delivery_id', $ownedDelivery->id)
            ->value('id');

        return Inertia::render('supplier/deliveries/show', [
            'title' => 'Detail Pengiriman & Tandai Gagal',
            'businessName' => $supplier->business_name,
            'delivery' => [
                'id' => $ownedDelivery->id,
                'orderCode' => $this->orderCode($ownedDelivery),
                'status' => $ownedDelivery->delivery_status->value,
                'attemptNumber' => $ownedDelivery->attempt_number,
                'canFail' => ! in_array(
                    $ownedDelivery->delivery_status,
                    [DeliveryStatus::Failed, DeliveryStatus::Delivered],
                    true,
                ),
                'nextStatuses' => $nextStatuses,
                'recipient' => [
                    'name' => $participant->customer->full_name,
                    'phone' => $participant->customer->phone,
                    'address' => $addressText,
                ],
                'courierId' => $ownedDelivery->courier_id,
                'couriers' => $couriers,
                'courierName' => $ownedDelivery->courier->courier_name,
                'courierType' => $ownedDelivery->courier->courier_type->value,
                'trackingNumber' => $ownedDelivery->tracking_number,
                'estimatedArrival' => $ownedDelivery->estimated_arrival?->toDateString() ?? '',
                'shippingCost' => (string) $ownedDelivery->shipping_cost,
                'shippingSharePercent' => $share,
                'supplierShippingAmount' => $supplierAmount,
                'customerShippingAmount' => $customerAmount,
                'previousDelivery' => $ownedDelivery->previousDelivery ? [
                    'trackingNumber' => $ownedDelivery->previousDelivery->tracking_number,
                    'status' => $ownedDelivery->previousDelivery->delivery_status->value,
                    'attemptNumber' => $ownedDelivery->previousDelivery->attempt_number,
                ] : null,
                'retryDecision' => [
                    'failedAt' => $ownedDelivery->failed_at?->toIso8601String() ?? null,
                    'deadline' => $deadline?->toIso8601String() ?? null,
                    'supplierDecision' => $supplierDecision,
                    'customerDecision' => $customerDecision,
                    'canDecide' => $supplierDecision === 'PENDING'
                        && $deadline !== null
                        && $deadline->isFuture(),
                    'refund' => $refund === null ? null : [
                        'code' => $refund->refund_code,
                        'amount' => (string) $refund->refund_amount,
                        'status' => $refund->getRawOriginal('refund_status'),
                    ],
                    'retryDeliveryId' => $retryDeliveryId,
                ],
            ],
            'trackingHistory' => $trackingHistory,
        ]);
    }

    public function updateStatus(
        UpdateDeliveryStatusRequest $request,
        string $delivery,
        DeliveryAndRefundService $service,
    ): RedirectResponse {
        $ownedDelivery = $this->supplierDeliveryQuery($this->supplier($request))->findOrFail($delivery);
        $data = $request->validated();

        try {
            $service->updateDeliveryStatus(
                $ownedDelivery,
                DeliveryStatus::from($data['status']),
                $data['description'] ?? null,
                $data['location'] ?? null,
            );
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['status' => $exception->getMessage()]);
        }

        return back()->with('success', 'Status pengiriman berhasil diperbarui.');
    }

    public function fail(
        FailDeliveryRequest $request,
        string $delivery,
        DeliveryAndRefundService $service,
    ): RedirectResponse {
        $ownedDelivery = $this->supplierDeliveryQuery($this->supplier($request))->findOrFail($delivery);
        $data = $request->validated();

        try {
            $service->markDeliveryFailed(
                $ownedDelivery,
                $data['description'],
                $data['location'] ?? null,
            );
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['delivery' => $exception->getMessage()]);
        }

        return back()->with('success', 'Pengiriman ditandai gagal. Keputusan kirim ulang tersedia selama 24 jam.');
    }

    public function retryDecision(
        RetryDeliveryDecisionRequest $request,
        string $delivery,
        DeliveryAndRefundService $service,
    ): RedirectResponse {
        $ownedDelivery = $this->supplierDeliveryQuery($this->supplier($request))->findOrFail($delivery);

        try {
            $service->decideRetryAsSupplier($ownedDelivery, $request->validated('decision') === 'approve');
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['decision' => $exception->getMessage()]);
        }

        return back()->with('success', 'Keputusan kirim ulang berhasil disimpan.');
    }

    public function updateDetails(Request $request, string $delivery): RedirectResponse
    {
        $supplier = $this->supplier($request);
        $data = $request->validate([
            'courier_id' => ['sometimes', 'uuid'],
            'tracking_number' => ['sometimes', 'nullable', 'string', 'max:100'],
            'estimated_arrival' => ['sometimes', 'nullable', 'date'],
        ]);

        $ownedDelivery = $this->supplierDeliveryQuery($supplier)
            ->with('participant.pool')
            ->findOrFail($delivery);

        if (isset($data['courier_id'])) {
            $courier = $ownedDelivery->participant->pool->couriers()
                ->whereKey((string) $data['courier_id'])
                ->where('is_active', true)
                ->firstOrFail();

            $ownedDelivery->courier_id = $courier->id;
        }

        if (array_key_exists('tracking_number', $data)) {
            $ownedDelivery->tracking_number = $data['tracking_number'];
        }

        if (array_key_exists('estimated_arrival', $data)) {
            $ownedDelivery->estimated_arrival = $data['estimated_arrival']
                ? Carbon::parse((string) $data['estimated_arrival'])
                : null;
        }

        $ownedDelivery->save();

        return back()->with('success', 'Detail pengiriman diperbarui.');
    }

    public function addTracking(Request $request, string $delivery): RedirectResponse
    {
        $supplier = $this->supplier($request);
        $data = $request->validate([
            'status_label' => ['nullable', 'string', 'max:120'],
            'location' => ['nullable', 'string', 'max:180'],
            'description' => ['nullable', 'string', 'max:2000'],
        ]);

        $ownedDelivery = $this->supplierDeliveryQuery($supplier)->findOrFail($delivery);

        DeliveryTrackingHistory::query()->create([
            'delivery_id' => $ownedDelivery->id,
            'status' => $ownedDelivery->delivery_status,
            'status_label' => $data['status_label'] ?? null,
            'location' => $data['location'] ?? null,
            'description' => $data['description'] ?? null,
        ]);

        return back()->with('success', 'Update tracking disimpan.');
    }

    public function bulkReady(Request $request, DeliveryAndRefundService $service): RedirectResponse
    {
        $supplier = $this->supplier($request);
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:50'],
            'ids.*' => ['uuid'],
        ]);

        $deliveries = $this->supplierDeliveryQuery($supplier)
            ->whereIn('id', $data['ids'])
            ->get();

        if ($deliveries->count() !== count($data['ids'])) {
            abort(404);
        }

        DB::transaction(function () use ($deliveries, $service): void {
            foreach ($deliveries as $delivery) {
                $service->updateDeliveryStatus($delivery, DeliveryStatus::ReadyToShip);
            }
        });

        return back()->with('success', 'Pesanan terpilih ditandai siap kirim.');
    }

    public function bulkCourier(Request $request): RedirectResponse
    {
        $supplier = $this->supplier($request);
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:50'],
            'ids.*' => ['uuid'],
            'courier_id' => ['required', 'uuid'],
        ]);

        $deliveries = $this->supplierDeliveryQuery($supplier)
            ->with('participant.pool')
            ->whereIn('id', $data['ids'])
            ->get();

        if ($deliveries->count() !== count($data['ids'])) {
            abort(404);
        }

        $courier = ShippingCourier::query()
            ->whereKey($data['courier_id'])
            ->where('is_active', true)
            ->where(function (Builder $query) use ($supplier): void {
                $query->where('courier_type', CourierType::Platform->value)
                    ->orWhere('supplier_id', $supplier->id);
            })
            ->firstOrFail();

        DB::transaction(function () use ($deliveries, $courier): void {
            foreach ($deliveries as $delivery) {
                if (! $delivery->participant->pool->couriers()->whereKey($courier->id)->exists()) {
                    throw ValidationException::withMessages([
                        'courier_id' => 'Kurir tidak tersedia untuk salah satu pool terpilih.',
                    ]);
                }

                $delivery->update(['courier_id' => $courier->id]);
            }
        });

        return back()->with('success', 'Kurir pesanan terpilih diperbarui.');
    }

    private function orderCode(Delivery $delivery): string
    {
        $code = $delivery->participant->transactions()
            ->orderByDesc('created_at')
            ->value('transaction_code');

        if ($code !== null) {
            $code = (string) $code;

            // Seeded QA codes embed a full UUID; only the first 8 chars are useful.
            if (str_starts_with($code, 'TRX-SEA-')) {
                return 'TRX-SEA-'.substr($code, 8, 8);
            }

            return $code;
        }

        return 'ORD-'.strtoupper(substr($delivery->id, 0, 8));
    }

    /** @return Builder<Delivery> */
    private function supplierDeliveryQuery(Supplier $supplier): Builder
    {
        return Delivery::query()->whereHas('participant.pool.product', fn (Builder $query) => $query
            ->where('supplier_id', $supplier->id));
    }

    /** @return Builder<Pool> */
    private function supplierPoolQuery(Supplier $supplier): Builder
    {
        return Pool::query()->whereHas('product', fn (Builder $query) => $query
            ->where('supplier_id', $supplier->id));
    }
}
