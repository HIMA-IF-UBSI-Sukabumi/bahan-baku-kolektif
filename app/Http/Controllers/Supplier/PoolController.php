<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Enums\CourierType;
use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Http\Requests\Supplier\ExtendPoolDeadlineRequest;
use App\Http\Requests\Supplier\StorePoolRequest;
use App\Http\Requests\Supplier\UpdatePoolRequest;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\Product;
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Services\DeliveryAndRefundService;
use App\Services\SupplierPoolService;
use Brick\Math\BigDecimal;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

class PoolController extends SupplierController
{
    public function index(Request $request): Response
    {
        $supplier = $this->supplier($request);
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:180'],
            'status' => [
                'nullable',
                Rule::in(array_map(static fn (PoolStatus $status): string => $status->value, PoolStatus::cases())),
            ],
        ]);

        $pools = $this->supplierPoolQuery($supplier)
            ->with('product:id,name,unit')
            ->withSum([
                'participants as paid_quantity' => fn (Builder $query) => $query
                    ->where('status', ParticipantStatus::Paid),
            ], 'quantity')
            ->when($filters['search'] ?? null, fn (Builder $query, string $search) => $query
                ->where('title', 'like', '%'.$search.'%'))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query
                ->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('supplier/pools/index', [
            'title' => 'Pool Saya',
            'businessName' => $supplier->business_name,
            'pools' => $pools,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'status' => $filters['status'] ?? '',
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $supplier = $this->supplier($request);

        return Inertia::render('supplier/pools/form', [
            'title' => 'Buat Pool',
            'businessName' => $supplier->business_name,
            'mode' => 'create',
            'canCreatePool' => $supplier->verification_status === VerificationStatus::Verified,
            'verificationStatus' => $supplier->verification_status->value,
            'products' => $this->productOptions($supplier),
            'couriers' => $this->availableCouriers($supplier),
        ]);
    }

    public function store(StorePoolRequest $request, SupplierPoolService $service): RedirectResponse
    {
        $supplier = $this->supplier($request);
        $data = $request->validated();
        $isDraft = $data['intent'] === 'draft';

        try {
            $pool = $isDraft
                ? $service->createDraft($supplier, $data)
                : $service->create($supplier, $data);
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['pool' => $exception->getMessage()]);
        }

        return to_route('supplier.pools.show', $pool)->with(
            'success',
            $isDraft ? 'Draft pool berhasil disimpan.' : 'Pool berhasil dibuat.',
        );
    }

    public function edit(Request $request, string $pool): Response
    {
        $supplier = $this->supplier($request);
        $ownedPool = $this->supplierPoolQuery($supplier)
            ->with('couriers:id')
            ->findOrFail($pool);

        return Inertia::render('supplier/pools/form', [
            'title' => 'Ubah Pool',
            'businessName' => $supplier->business_name,
            'mode' => $ownedPool->status === PoolStatus::Draft ? 'edit-draft' : 'edit-open',
            'canCreatePool' => $supplier->verification_status === VerificationStatus::Verified,
            'verificationStatus' => $supplier->verification_status->value,
            'products' => $this->productOptions($supplier),
            'couriers' => $this->availableCouriers($supplier),
            'pool' => [
                'id' => $ownedPool->id,
                'productId' => $ownedPool->product_id,
                'title' => $ownedPool->title,
                'description' => $ownedPool->description,
                'poolPrice' => (string) $ownedPool->pool_price,
                'minQuantity' => $ownedPool->min_quantity,
                'targetQuantity' => $ownedPool->target_quantity,
                'shippingSharePercent' => $ownedPool->supplier_shipping_share_percent,
                'courierIds' => $ownedPool->couriers->pluck('id')->map(static fn ($id): string => (string) $id)->all(),
                'startAt' => $ownedPool->start_at?->toIso8601String() ?? '',
                'deadline' => $ownedPool->deadline->toIso8601String(),
                'status' => $ownedPool->status->value,
                'participantsCount' => $ownedPool->participants()
                    ->where('status', '!=', ParticipantStatus::Cancelled)
                    ->count(),
            ],
        ]);
    }

    public function update(
        UpdatePoolRequest $request,
        string $pool,
        SupplierPoolService $service,
    ): RedirectResponse {
        $supplier = $this->supplier($request);
        $ownedPool = $this->supplierPoolQuery($supplier)->findOrFail($pool);
        $data = $request->validated();

        try {
            $service->update($ownedPool, $data, $data['intent']);
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['pool' => $exception->getMessage()]);
        }

        return to_route('supplier.pools.show', $pool)->with('success', 'Pool berhasil diperbarui.');
    }

    public function show(Request $request, string $pool): Response
    {
        $supplier = $this->supplier($request);
        $ownedPool = $this->supplierPoolQuery($supplier)
            ->with([
                'couriers:id,courier_name,courier_type,is_active',
                'product' => fn ($query) => $query
                    ->select('id', 'name', 'unit', 'retail_price')
                    ->with('images:id,product_id,image_path,is_primary'),
            ])
            ->findOrFail($pool);

        $participants = $ownedPool->participants()
            ->with([
                'customer:id,full_name',
                'address:id,city',
                'preferredCourier:id,courier_name,courier_type',
                'latestTransaction:id,pool_participant_id,transaction_code,payment_status,attempt_number,created_at',
            ])
            ->latest('joined_at')
            ->get()
            ->map(fn (PoolParticipant $participant): array => [
                'id' => $participant->id,
                'customerName' => $participant->customer->full_name,
                'preferredCourier' => $participant->preferredCourier === null
                    ? null
                    : [
                        'id' => $participant->preferredCourier->id,
                        'name' => $participant->preferredCourier->courier_name,
                    ],
                'quantity' => $participant->quantity,
                'city' => $participant->address->city,
                'totalAmount' => (string) $participant->total_amount,
                'status' => $participant->status->value,
                'paymentStatus' => $participant->latestTransaction?->getRawOriginal('payment_status'),
                'transactionCode' => $participant->latestTransaction?->transaction_code,
                'joinedAt' => $participant->joined_at->toIso8601String(),
            ]);

        $participantQuery = $ownedPool->participants();
        $paidQuantity = (int) (clone $participantQuery)
            ->where('status', ParticipantStatus::Paid)
            ->sum('quantity');
        $participantsCount = (clone $participantQuery)->count();
        $reservedQuantity = (int) (clone $participantQuery)
            ->whereIn('status', [ParticipantStatus::PendingPayment, ParticipantStatus::Fulfilling])
            ->sum('quantity');
        $totalOrderValue = BigDecimal::of(
            (string) (clone $participantQuery)
                ->where('status', '!=', ParticipantStatus::Cancelled)
                ->sum('subtotal'),
        )->toScale(2)->toString();

        $primaryImage = $ownedPool->product->images
            ->firstWhere('is_primary', true) ?? $ownedPool->product->images->first();

        $deadline = CarbonImmutable::instance($ownedPool->deadline);
        $canExtendDeadline = $ownedPool->status === PoolStatus::Open
            && $paidQuantity < $ownedPool->min_quantity
            && CarbonImmutable::now()->greaterThanOrEqualTo($deadline)
            && CarbonImmutable::now()->lessThanOrEqualTo($deadline->addHours(24));

        $shippingTotal = BigDecimal::of((string) $ownedPool->participants()->sum('shipping_cost_snapshot'));
        $share = BigDecimal::of((string) $ownedPool->supplier_shipping_share_percent)
            ->dividedBy(100, 2);
        $supplierShipping = $shippingTotal->multipliedBy($share)->toScale(2)->toString();

        // Fixed lifecycle order: draft made -> opened -> locked -> completed.
        $activities = [];
        foreach ([
            ['id' => 'created', 'title' => 'Draft pool dibuat', 'at' => $ownedPool->created_at],
            ['id' => 'opened', 'title' => 'Pool dibuka', 'at' => $ownedPool->start_at],
            ['id' => 'locked', 'title' => 'Pool dikunci', 'at' => $ownedPool->locked_at],
            ['id' => 'completed', 'title' => 'Pool selesai', 'at' => $ownedPool->completed_at],
        ] as $activity) {
            if ($activity['at'] === null) {
                continue;
            }

            $activities[] = [
                'id' => $activity['id'],
                'title' => $activity['title'],
                'occurredAt' => $activity['at']->toIso8601String(),
            ];
        }

        return Inertia::render('supplier/pools/show', [
            'title' => 'Kelola Pool',
            'businessName' => $supplier->business_name,
            'pool' => [
                'id' => $ownedPool->id,
                'title' => $ownedPool->title,
                'description' => $ownedPool->description,
                'product' => $ownedPool->product,
                'couriers' => $ownedPool->couriers
                    ->where('is_active', true)
                    ->map(static fn (ShippingCourier $courier): array => [
                        'id' => $courier->id,
                        'name' => $courier->courier_name,
                        'type' => $courier->courier_type->value,
                    ])
                    ->values(),
                'imagePath' => $primaryImage?->image_path,
                'code' => 'PL-'.strtoupper($ownedPool->id),
                'participantsCount' => $participantsCount,
                'reservedQuantity' => $reservedQuantity,
                'totalOrderValue' => $totalOrderValue,
                'retailPriceSnapshot' => $ownedPool->retail_price_snapshot,
                'poolPrice' => $ownedPool->pool_price,
                'minQuantity' => $ownedPool->min_quantity,
                'targetQuantity' => $ownedPool->target_quantity,
                'currentQuantity' => $ownedPool->current_quantity,
                'paidQuantity' => $paidQuantity,
                'supplierShippingSharePercent' => $ownedPool->supplier_shipping_share_percent,
                'startAt' => $ownedPool->start_at?->toIso8601String() ?? '',
                'deadline' => $deadline->toIso8601String(),
                'status' => $ownedPool->status->value,
                'lockedAt' => $ownedPool->locked_at?->toIso8601String(),
                'canExtendDeadline' => $canExtendDeadline,
                'extensionWindowEndsAt' => $canExtendDeadline
                    ? $deadline->addHours(24)->toIso8601String()
                    : null,
                'canLock' => $ownedPool->status === PoolStatus::MoqReached
                    && $paidQuantity >= $ownedPool->min_quantity,
                'canEdit' => true,
            ],
            'participants' => $participants,
            'shippingSummary' => [
                'estimatedTotal' => $shippingTotal->toScale(2)->toString(),
                'supplierAmount' => $supplierShipping,
                'customerAmount' => $shippingTotal->minus($supplierShipping)->toScale(2)->toString(),
            ],
            'activities' => $activities,
        ]);
    }

    public function lock(
        Request $request,
        string $pool,
        DeliveryAndRefundService $service,
    ): RedirectResponse {
        $ownedPool = $this->supplierPoolQuery($this->supplier($request))->findOrFail($pool);

        try {
            $service->closePoolManually($ownedPool);
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['pool' => $exception->getMessage()]);
        }

        return back()->with('success', 'Pool berhasil ditutup.');
    }

    public function extendDeadline(
        ExtendPoolDeadlineRequest $request,
        string $pool,
        SupplierPoolService $service,
    ): RedirectResponse {
        $ownedPool = $this->supplierPoolQuery($this->supplier($request))->findOrFail($pool);
        $newDeadline = CarbonImmutable::parse((string) $request->validated('deadline'));

        try {
            $service->extendDeadline($ownedPool, $newDeadline);
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['deadline' => $exception->getMessage()]);
        }

        return back()->with('success', 'Deadline pool berhasil diperpanjang.');
    }

    /**
     * @return list<array{id: string, name: string, retail_price: string, stock_quantity: int, unit: string, image_path: string|null}>
     */
    private function productOptions(Supplier $supplier): array
    {
        $products = $supplier->products()
            ->where('is_active', true)
            ->with('images:id,product_id,image_path,is_primary')
            ->orderBy('name')
            ->get(['id', 'name', 'retail_price', 'stock_quantity', 'unit'])
            ->map(static function (Product $product): array {
                $image = $product->images->firstWhere('is_primary', true)
                    ?? $product->images->first();

                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'retail_price' => (string) $product->retail_price,
                    'stock_quantity' => $product->stock_quantity,
                    'unit' => $product->unit,
                    'image_path' => $image?->image_path,
                ];
            })
            ->all();

        return array_values($products);
    }

    /** @return Collection<int, ShippingCourier> */
    private function availableCouriers(Supplier $supplier): Collection
    {
        return ShippingCourier::query()
            ->where('is_active', true)
            ->where(function (Builder $query) use ($supplier): void {
                $query->where(static function (Builder $platformQuery): void {
                    $platformQuery->where('courier_type', CourierType::Platform)
                        ->whereNull('supplier_id');
                })->orWhere(static function (Builder $supplierQuery) use ($supplier): void {
                    $supplierQuery->where('courier_type', CourierType::Supplier)
                        ->where('supplier_id', $supplier->id);
                });
            })
            ->orderBy('courier_name')
            ->get(['id', 'courier_name', 'courier_type']);
    }

    /** @return Builder<Pool> */
    private function supplierPoolQuery(Supplier $supplier): Builder
    {
        return Pool::query()->whereHas(
            'product',
            fn (Builder $query) => $query->where('supplier_id', $supplier->id),
        );
    }
}
