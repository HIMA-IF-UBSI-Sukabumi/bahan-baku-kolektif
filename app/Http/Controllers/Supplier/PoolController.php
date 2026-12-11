<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Http\Requests\Supplier\ExtendPoolDeadlineRequest;
use App\Http\Requests\Supplier\StorePoolRequest;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\Supplier;
use App\Services\DeliveryAndRefundService;
use App\Services\SupplierPoolService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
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
            ->withCount([
                'participants as paid_quantity' => fn (Builder $query) => $query
                    ->where('status', ParticipantStatus::Paid),
            ])
            ->when($filters['search'] ?? null, fn (Builder $query, string $search) => $query
                ->where('title', 'like', '%'.$search.'%'))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query
                ->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('supplier/placeholder', [
            'title' => 'Kelola Pool',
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

        return Inertia::render('supplier/placeholder', [
            'title' => 'Buat Pool',
            'canCreatePool' => $supplier->verification_status === VerificationStatus::Verified,
            'verificationStatus' => $supplier->verification_status->value,
            'products' => $supplier->products()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'retail_price', 'stock_quantity', 'unit']),
        ]);
    }

    public function store(StorePoolRequest $request, SupplierPoolService $service): RedirectResponse
    {
        $supplier = $this->supplier($request);

        if ($supplier->verification_status !== VerificationStatus::Verified) {
            throw ValidationException::withMessages([
                'verification_status' => 'Akun supplier harus terverifikasi sebelum membuat pool.',
            ]);
        }

        try {
            $pool = $service->create($supplier, $request->validated());
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['pool' => $exception->getMessage()]);
        }

        return to_route('supplier.pools.show', $pool)->with('success', 'Pool berhasil dibuat.');
    }

    public function show(Request $request, string $pool): Response
    {
        $supplier = $this->supplier($request);
        $ownedPool = $this->supplierPoolQuery($supplier)
            ->with('product:id,name,unit,retail_price')
            ->findOrFail($pool);

        $participants = $ownedPool->participants()
            ->with([
                'customer:id,full_name',
                'latestTransaction:id,pool_participant_id,transaction_code,payment_status,attempt_number,created_at',
            ])
            ->latest('joined_at')
            ->get()
            ->map(fn (PoolParticipant $participant): array => [
                'id' => $participant->id,
                'customerName' => $participant->customer->full_name,
                'quantity' => $participant->quantity,
                'status' => $participant->status->value,
                'paymentStatus' => $participant->latestTransaction?->getRawOriginal('payment_status'),
                'transactionCode' => $participant->latestTransaction?->transaction_code,
                'joinedAt' => $participant->joined_at->toIso8601String(),
            ]);

        $paidQuantity = (int) $ownedPool->participants()
            ->where('status', ParticipantStatus::Paid)
            ->sum('quantity');
        $deadline = CarbonImmutable::instance($ownedPool->deadline);
        $canExtendDeadline = $ownedPool->status === PoolStatus::Open
            && $paidQuantity < $ownedPool->min_quantity
            && CarbonImmutable::now()->greaterThanOrEqualTo($deadline)
            && CarbonImmutable::now()->lessThanOrEqualTo($deadline->addHours(24));

        return Inertia::render('supplier/placeholder', [
            'title' => 'Kelola Pool',
            'pool' => [
                'id' => $ownedPool->id,
                'title' => $ownedPool->title,
                'description' => $ownedPool->description,
                'product' => $ownedPool->product,
                'retailPriceSnapshot' => $ownedPool->retail_price_snapshot,
                'poolPrice' => $ownedPool->pool_price,
                'minQuantity' => $ownedPool->min_quantity,
                'targetQuantity' => $ownedPool->target_quantity,
                'currentQuantity' => $ownedPool->current_quantity,
                'paidQuantity' => $paidQuantity,
                'supplierShippingSharePercent' => $ownedPool->supplier_shipping_share_percent,
                'startAt' => $ownedPool->start_at->toIso8601String(),
                'deadline' => $deadline->toIso8601String(),
                'status' => $ownedPool->status->value,
                'lockedAt' => $ownedPool->locked_at?->toIso8601String(),
                'canExtendDeadline' => $canExtendDeadline,
                'extensionWindowEndsAt' => $canExtendDeadline ? $deadline->addHours(24)->toIso8601String() : null,
            ],
            'participants' => $participants,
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

    /** @return Builder<Pool> */
    private function supplierPoolQuery(Supplier $supplier): Builder
    {
        return Pool::query()->whereHas(
            'product',
            fn (Builder $query) => $query->where('supplier_id', $supplier->id),
        );
    }
}
