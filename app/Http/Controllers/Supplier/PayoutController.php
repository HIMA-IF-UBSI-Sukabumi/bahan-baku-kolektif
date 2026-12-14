<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PayoutStatus;
use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Http\Requests\Supplier\StorePayoutRequest;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\Supplier;
use App\Models\SupplierPayout;
use App\Services\PayoutService;
use Brick\Math\BigDecimal;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

class PayoutController extends SupplierController
{
    public function index(Request $request): Response
    {
        $supplier = $this->supplier($request);
        $completedPoolIds = $this->supplierPoolQuery($supplier)
            ->where('status', PoolStatus::Completed)
            ->pluck('id');
        $unpaidPoolIds = $this->supplierPoolQuery($supplier)
            ->where('status', PoolStatus::Completed)
            ->whereDoesntHave('payouts')
            ->pluck('id');

        $eligibleParticipants = PoolParticipant::query()
            ->whereIn('pool_id', $completedPoolIds)
            ->where('status', ParticipantStatus::Completed)
            ->whereDoesntHave('refund')
            ->whereHas('deliveries', fn (Builder $query) => $query
                ->where('delivery_status', 'DELIVERED'));

        $earnedAmount = BigDecimal::of((string) (clone $eligibleParticipants)->sum('subtotal'))
            ->toScale(2);
        $readyAmount = BigDecimal::of((string) (clone $eligibleParticipants)
            ->whereIn('pool_id', $unpaidPoolIds)
            ->sum('subtotal'))
            ->toScale(2);
        $payouts = SupplierPayout::query()->where('supplier_id', $supplier->id);

        $history = (clone $payouts)
            ->with('pool:id,title')
            ->latest('requested_at')
            ->paginate(10)
            ->withQueryString();

        $accounts = $supplier->payoutAccounts()
            ->where('verification_status', VerificationStatus::Verified)
            ->orderByDesc('is_default')
            ->get(['id', 'payment_type', 'provider_name', 'account_identifier', 'account_holder_name', 'is_default']);

        $availablePools = $this->supplierPoolQuery($supplier)
            ->where('status', PoolStatus::Completed)
            ->whereDoesntHave('payouts')
            ->whereHas('participants', fn (Builder $query) => $query
                ->where('status', ParticipantStatus::Completed)
                ->whereHas('deliveries', fn (Builder $deliveryQuery) => $deliveryQuery
                    ->where('delivery_status', DeliveryStatus::Delivered)))
            ->with('product:id,name,unit')
            ->latest('completed_at')
            ->get(['id', 'product_id', 'title', 'completed_at']);

        return Inertia::render('supplier/placeholder', [
            'title' => 'Payout',
            'summary' => [
                'earnedAmount' => $earnedAmount->toString(),
                'readyAmount' => $readyAmount->toString(),
                'paidAmount' => BigDecimal::of((string) (clone $payouts)
                    ->where('payout_status', PayoutStatus::Paid)
                    ->sum('amount'))
                    ->toScale(2)
                    ->toString(),
            ],
            'availablePools' => $availablePools,
            'accounts' => $accounts,
            'payouts' => $history,
        ]);
    }

    public function store(StorePayoutRequest $request, PayoutService $service): RedirectResponse
    {
        $supplier = $this->supplier($request);
        $data = $request->validated();
        $pool = $this->supplierPoolQuery($supplier)->findOrFail((string) $data['pool_id']);
        $account = $supplier->payoutAccounts()
            ->where('verification_status', VerificationStatus::Verified)
            ->whereKey($data['payout_account_id'])
            ->firstOrFail();

        try {
            $payout = $service->createPoolPayout($pool, $account, $data['idempotency_key'] ?? null);
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['payout' => $exception->getMessage()]);
        }

        return to_route('supplier.payouts.index')
            ->with('success', 'Payout berhasil diproses dengan kode '.$payout->payout_code.'.');
    }

    /** @return Builder<Pool> */
    private function supplierPoolQuery(Supplier $supplier): Builder
    {
        return Pool::query()->whereHas('product', fn (Builder $query) => $query
            ->where('supplier_id', $supplier->id));
    }
}
