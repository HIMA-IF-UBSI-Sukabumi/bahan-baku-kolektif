<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PayoutStatus;
use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Exceptions\PayoutRejectedException;
use App\Http\Requests\Supplier\StorePayoutAccountRequest;
use App\Http\Requests\Supplier\StorePayoutRequest;
use App\Http\Requests\Supplier\UpdatePayoutAccountRequest;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Refund;
use App\Models\Supplier;
use App\Models\SupplierPayout;
use App\Models\SupplierPayoutAccount;
use App\Models\User;
use App\Services\PayoutService;
use Brick\Math\BigDecimal;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PayoutController extends SupplierController
{
    public function index(Request $request): Response
    {
        $supplier = $this->supplier($request);
        $filters = $request->validate([
            'sort' => ['nullable', Rule::in(['asc', 'desc'])],
        ]);
        $sort = $filters['sort'] ?? 'desc';

        $completedPoolIds = $this->supplierPoolQuery($supplier)
            ->where('status', PoolStatus::Completed)
            ->pluck('id');
        $unpaidPoolIds = $this->supplierPoolQuery($supplier)
            ->where('status', PoolStatus::Completed)
            ->whereDoesntHave('payouts')
            ->pluck('id');
        $inProgressPoolIds = $this->supplierPoolQuery($supplier)
            ->whereNotIn('status', [
                PoolStatus::Completed,
                PoolStatus::Expired,
                PoolStatus::Canceled,
            ])
            ->pluck('id');

        $eligible = PoolParticipant::query()
            ->whereIn('pool_id', $completedPoolIds)
            ->where('status', ParticipantStatus::Completed)
            ->whereDoesntHave('refund')
            ->whereHas('deliveries', fn (Builder $query) => $query
                ->where('delivery_status', DeliveryStatus::Delivered));

        $held = PoolParticipant::query()
            ->whereIn('pool_id', $inProgressPoolIds)
            ->whereDoesntHave('refund');

        $ready = (clone $eligible)->whereIn('pool_id', $unpaidPoolIds);

        $refunds = Refund::query()->whereHas(
            'participant.pool.product',
            fn (Builder $query) => $query->where('supplier_id', $supplier->id),
        );

        $payouts = SupplierPayout::query()->where('supplier_id', $supplier->id);

        $summary = [
            'heldAmount' => $this->amount($held),
            'readyAmount' => $this->amount($ready),
            'paidAmount' => $this->amount((clone $payouts)
                ->where('payout_status', PayoutStatus::Paid), 'amount'),
            'refundedAmount' => $this->amount($refunds, 'refund_amount'),
            'heldOrders' => (clone $held)->count(),
            'readyOrders' => (clone $ready)->count(),
            'paidCount' => (clone $payouts)
                ->where('payout_status', PayoutStatus::Paid)
                ->count(),
            'refundedOrders' => (clone $refunds)->count(),
        ];

        $history = (clone $payouts)
            ->with('pool:id,title')
            ->orderBy('payout_code', $sort)
            ->paginate(10)
            ->withQueryString()
            ->through(fn (SupplierPayout $payout): array => $this->mapPayout($payout));

        $accounts = $supplier->payoutAccounts()
            ->orderByDesc('is_default')
            ->orderBy('created_at')
            ->get()
            ->map(fn (SupplierPayoutAccount $account): array => [
                'id' => $account->id,
                'paymentType' => $account->payment_type->value,
                'providerName' => $account->provider_name,
                'accountIdentifier' => $account->account_identifier,
                'accountHolderName' => $account->account_holder_name,
                'isDefault' => $account->is_default,
                'verificationStatus' => $account->verification_status->value,
            ]);

        $availablePools = $this->supplierPoolQuery($supplier)
            ->whereIn('id', $unpaidPoolIds)
            ->whereHas('participants', fn (Builder $query) => $query
                ->where('status', ParticipantStatus::Completed)
                ->whereHas('deliveries', fn (Builder $deliveryQuery) => $deliveryQuery
                    ->where('delivery_status', DeliveryStatus::Delivered)))
            ->with('product:id,name,unit')
            ->latest('completed_at')
            ->get(['id', 'product_id', 'title', 'completed_at'])
            ->map(fn (Pool $pool): array => [
                'id' => $pool->id,
                'title' => $pool->title,
                'productName' => $pool->product->name,
                'eligibleAmount' => $this->amount(
                    PoolParticipant::query()
                        ->where('pool_id', $pool->id)
                        ->where('status', ParticipantStatus::Completed)
                        ->whereDoesntHave('refund')
                        ->whereHas('deliveries', fn (Builder $query) => $query
                            ->where('delivery_status', DeliveryStatus::Delivered)),
                ),
            ]);

        return Inertia::render('supplier/payouts/index', [
            'title' => 'Payout',
            'businessName' => $supplier->business_name,
            'summary' => $summary,
            'availablePools' => $availablePools,
            'accounts' => $accounts,
            'payouts' => $history,
            'filters' => ['sort' => $sort],
        ]);
    }

    public function store(
        StorePayoutRequest $request,
        PayoutService $service,
    ): RedirectResponse {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $supplier = $this->supplier($request);
        $data = $request->validated();
        $pool = $this->supplierPoolQuery($supplier)->findOrFail((string) $data['pool_id']);

        try {
            $account = $supplier->payoutAccounts()
                ->where('verification_status', VerificationStatus::Verified)
                ->whereKey($data['payout_account_id'])
                ->first();

            if ($account === null) {
                throw new PayoutRejectedException(
                    'account_invalid',
                    'Rekening payout tujuan tidak ditemukan atau belum terverifikasi.',
                );
            }

            $payout = $service->createPoolPayout(
                $pool,
                $account,
                $data['idempotency_key'] ?? null,
            );
        } catch (PayoutRejectedException $exception) {
            Notification::query()->create([
                'user_id' => $user->getKey(),
                'pool_id' => $pool->id,
                'title' => 'Payout Ditolak',
                'message' => $this->rejectionReason($exception->reason),
                'notification_type' => 'PAYOUT_FAILED',
            ]);

            throw ValidationException::withMessages([
                'payout' => $exception->getMessage(),
            ]);
        }

        if ($payout->wasRecentlyCreated) {
            Notification::query()->create([
                'user_id' => $user->getKey(),
                'pool_id' => $pool->id,
                'title' => 'Payout Berhasil',
                'message' => sprintf(
                    'Payout %s untuk pool "%s" sebesar %s telah dikirim ke %s %s.',
                    $payout->payout_code,
                    $pool->title,
                    $this->currency($payout->amount),
                    $account->provider_name,
                    $this->maskIdentifier($account->account_identifier),
                ),
                'notification_type' => 'PAYOUT_PAID',
            ]);
        }

        return to_route('supplier.payouts.index')
            ->with('success', 'Payout berhasil diproses dengan kode '.$payout->payout_code.'.');
    }

    private function rejectionReason(string $reason): string
    {
        return match ($reason) {
            'pool_not_completed' => 'Payout ditolak: pool belum selesai (status bukan COMPLETED).',
            'delivery_failed' => 'Payout ditolak: masih ada delivery yang gagal pada pool ini.',
            'account_invalid' => 'Payout ditolak: rekening tujuan tidak valid, tidak ada, tidak terdeteksi, atau belum terverifikasi.',
            'amount_exceeds_limit' => 'Payout ditolak: jumlah payout melebihi limit transfer akun tujuan.',
            'no_eligible_orders' => 'Payout ditolak: tidak ada pesanan yang dapat dicairkan.',
            'conflict' => 'Payout ditolak: pengajuan konflik dengan payout yang sudah ada.',
            default => 'Payout ditolak: pengajuan tidak dapat diproses.',
        };
    }

    private function currency(string $amount): string
    {
        return 'Rp '.number_format((float) $amount, 0, ',', '.');
    }

    private function maskIdentifier(string $identifier): string
    {
        $digits = preg_replace('/\D+/', '', $identifier) ?? '';

        if (strlen($digits) <= 4) {
            return $digits;
        }

        return '•••• •••• '.substr($digits, -4);
    }

    public function storeAccount(StorePayoutAccountRequest $request): RedirectResponse
    {
        $supplier = $this->supplier($request);
        $data = $request->validated();

        DB::transaction(function () use ($supplier, $data): void {
            if (($data['is_default'] ?? false) === true) {
                $supplier->payoutAccounts()->update(['is_default' => false]);
            }

            $supplier->payoutAccounts()->create([
                'payment_type' => $data['payment_type'],
                'provider_name' => $data['provider_name'],
                'account_identifier' => $data['account_identifier'],
                'is_default' => $data['is_default'] ?? false,
                'verification_status' => VerificationStatus::Pending,
            ]);
        });

        return back()->with('success', 'Rekening payout ditambahkan dan menunggu verifikasi.');
    }

    public function updateAccount(
        UpdatePayoutAccountRequest $request,
        string $payoutAccount,
    ): RedirectResponse {
        $supplier = $this->supplier($request);
        $account = $supplier->payoutAccounts()->whereKey($payoutAccount)->firstOrFail();
        $data = $request->validated();
        $identifierChanged = isset($data['account_identifier'])
            && $data['account_identifier'] !== $account->account_identifier;

        DB::transaction(function () use (
            $supplier,
            $account,
            $data,
            $identifierChanged,
        ): void {
            if (($data['is_default'] ?? false) === true) {
                $supplier->payoutAccounts()->update(['is_default' => false]);
            }

            $account->update([
                ...$data,
                ...($identifierChanged
                    ? ['verification_status' => VerificationStatus::Pending]
                    : []),
            ]);
        });

        return back()->with('success', 'Rekening payout berhasil diperbarui.');
    }

    public function destroyAccount(Request $request, string $payoutAccount): RedirectResponse
    {
        $supplier = $this->supplier($request);
        $account = $supplier->payoutAccounts()->whereKey($payoutAccount)->firstOrFail();
        $wasDefault = $account->is_default;
        $path = $account->qris_image_path;

        DB::transaction(function () use ($supplier, $account, $wasDefault): void {
            $account->delete();

            if ($wasDefault) {
                $supplier->payoutAccounts()
                    ->whereKeyNot($account->id)
                    ->orderBy('created_at')
                    ->limit(1)
                    ->update(['is_default' => true]);
            }
        });

        if ($path !== null) {
            Storage::disk('public')->delete($path);
        }

        return back()->with('success', 'Rekening payout berhasil dihapus.');
    }

    public function setDefaultAccount(Request $request, string $payoutAccount): RedirectResponse
    {
        $supplier = $this->supplier($request);
        $account = $supplier->payoutAccounts()->whereKey($payoutAccount)->firstOrFail();

        DB::transaction(function () use ($supplier, $account): void {
            $supplier->payoutAccounts()->update(['is_default' => false]);
            $account->update(['is_default' => true]);
        });

        return back()->with('success', 'Rekening utama berhasil diperbarui.');
    }

    /**
     * @template TModel of \Illuminate\Database\Eloquent\Model
     *
     * @param  Builder<TModel>  $query
     */
    private function amount(Builder $query, string $column = 'subtotal'): string
    {
        return BigDecimal::of((string) (clone $query)->sum($column))
            ->toScale(2)
            ->toString();
    }

    /** @return array<string, mixed> */
    private function mapPayout(SupplierPayout $payout): array
    {
        $poolPayoutIds = SupplierPayout::query()
            ->where('pool_id', $payout->pool_id)
            ->orderBy('requested_at')
            ->pluck('id');
        $position = (int) $poolPayoutIds->search($payout->id) + 1;

        $orders = PoolParticipant::query()
            ->where('pool_id', $payout->pool_id)
            ->where('status', ParticipantStatus::Completed)
            ->whereDoesntHave('refund')
            ->whereHas('deliveries', fn (Builder $query) => $query
                ->where('delivery_status', DeliveryStatus::Delivered))
            ->with('latestTransaction:id,pool_participant_id,transaction_code')
            ->get()
            ->map(fn (PoolParticipant $participant): array => [
                'code' => $this->orderCodeForParticipant($participant->id),
                'amount' => BigDecimal::of((string) $participant->subtotal)->toScale(2)->toString(),
            ]);

        $refundQuery = Refund::query()
            ->whereHas('participant', fn (Builder $query) => $query
                ->where('pool_id', $payout->pool_id));
        $refundedOrders = (clone $refundQuery)
            ->get()
            ->map(fn (Refund $refund): array => [
                'code' => $this->orderCodeForParticipant($refund->pool_participant_id),
                'amount' => BigDecimal::of((string) $refund->refund_amount)
                    ->toScale(2)
                    ->toString(),
            ]);

        return [
            'id' => $payout->id,
            'code' => $payout->payout_code,
            'poolTitle' => $payout->pool->title,
            'amount' => (string) $payout->amount,
            'status' => $payout->payout_status->value,
            'requestedAt' => $payout->requested_at->toIso8601String(),
            'processedAt' => $payout->processed_at?->toIso8601String() ?? null,
            'reference' => $payout->payout_reference,
            'sequenceLabel' => "Payout {$position} dari {$poolPayoutIds->count()}",
            'destination' => [
                'method' => $payout->payout_method_snapshot->value,
                'provider' => $payout->provider_name_snapshot,
                'accountIdentifier' => $payout->account_identifier_snapshot,
                'accountHolder' => $payout->account_holder_snapshot,
            ],
            'breakdown' => [
                'deliveredTotal' => BigDecimal::of((string) PoolParticipant::query()
                    ->where('pool_id', $payout->pool_id)
                    ->where('status', ParticipantStatus::Completed)
                    ->whereDoesntHave('refund')
                    ->whereHas('deliveries', fn (Builder $query) => $query
                        ->where('delivery_status', DeliveryStatus::Delivered))
                    ->sum('subtotal'))
                    ->toScale(2)
                    ->toString(),
                'refundedTotal' => BigDecimal::of((string) (clone $refundQuery)->sum('refund_amount'))
                    ->toScale(2)
                    ->toString(),
                'platformFee' => 'Belum diterapkan',
            ],
            'includedOrders' => $orders->all(),
            'refundedOrders' => $refundedOrders->all(),
        ];
    }

    private function orderCodeForParticipant(string $participantId): string
    {
        $transactionCode = PoolParticipantTransaction::query()
            ->where('pool_participant_id', $participantId)
            ->orderByDesc('attempt_number')
            ->orderByDesc('created_at')
            ->value('transaction_code');

        return $transactionCode !== null
            && str_starts_with((string) $transactionCode, 'TRX-SEA-')
            ? 'TRX-SEA-'.substr((string) $transactionCode, 8, 8)
            : 'ORD-'.strtoupper(substr($participantId, 0, 8));
    }

    /** @return Builder<Pool> */
    private function supplierPoolQuery(Supplier $supplier): Builder
    {
        return Pool::query()->whereHas('product', fn (Builder $query) => $query
            ->where('supplier_id', $supplier->id));
    }
}
