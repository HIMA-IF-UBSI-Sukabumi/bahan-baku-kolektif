<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Enums\DeliveryStatus;
use App\Http\Controllers\Controller;
use App\Models\Delivery;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RetryDecisionController extends Controller
{
    public function index(Request $request): Response
    {
        $supplier = $this->supplier($request);
        $filters = $request->validate([
            'tab' => ['nullable', Rule::in(['pending', 'history'])],
            'delivery' => ['nullable', 'uuid'],
        ]);

        $base = Delivery::query()
            ->whereHas('participant.pool.product', fn (Builder $query) => $query
                ->where('supplier_id', $supplier->id));

        $pendingQuery = (clone $base)
            ->where('delivery_status', DeliveryStatus::Failed)
            ->where('retry_decision_deadline', '>=', now())
            ->whereNull('supplier_retry_approved_at')
            ->whereNull('supplier_retry_rejected_at')
            ->whereDoesntHave('refund');

        $pendingCount = (clone $pendingQuery)->count();
        $historyCount = (int) (clone $base)
            ->where('delivery_status', DeliveryStatus::Failed)
            ->count() - $pendingCount;

        $tab = $filters['tab'] ?? 'pending';

        $query = $tab === 'history'
            ? (clone $base)->where('delivery_status', DeliveryStatus::Failed)
                ->where(static function (Builder $query): void {
                    $query->where('retry_decision_deadline', '<', now())
                        ->orWhereNotNull('supplier_retry_approved_at')
                        ->orWhereNotNull('supplier_retry_rejected_at')
                        ->orWhereHas('refund');
                })
            : $pendingQuery;

        $query->when(
            $filters['delivery'] ?? null,
            fn (Builder $builder, string $deliveryId) => $builder->whereKey($deliveryId),
        );

        $deliveries = $query
            ->with([
                'participant.customer:id,full_name',
                'participant.pool:id,title,product_id',
                'participant.pool.product:id,name,unit',
                'courier:id,courier_name,courier_type',
                'trackingHistory' => fn ($query) => $query->orderBy('created_at'),
                'refund:id,refund_code,refund_amount,refund_status',
            ])
            ->latest('failed_at')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Delivery $delivery): array => $this->mapDelivery($delivery));

        return Inertia::render('supplier/retry-decisions/index', [
            'title' => 'Keputusan Kirim Ulang',
            'businessName' => $supplier->business_name,
            'deliveries' => $deliveries,
            'pendingCount' => $pendingCount,
            'historyCount' => $historyCount,
            'filters' => [
                'tab' => $tab,
                'delivery' => $filters['delivery'] ?? null,
            ],
        ]);
    }

    /** @return array<string, mixed> */
    private function mapDelivery(Delivery $delivery): array
    {
        $participant = $delivery->participant;
        $failedHistory = $delivery->trackingHistory
            ->where('status', DeliveryStatus::Failed)
            ->last();

        // Gunakan helper model: status keputusan supplier berasal dari
        // supplier_retry_approved_at / supplier_retry_rejected_at.
        $supplierDecision = $delivery->supplierRetryDecision();
        $customerDecision = $delivery->customer_retry_approved_at !== null
            ? 'APPROVED'
            : ($delivery->customer_retry_rejected_at !== null ? 'REJECTED' : 'PENDING');

        $variant = match (true) {
            $supplierDecision === 'REJECTED' || $customerDecision === 'REJECTED' || $delivery->refund !== null => 'REJECTED_OR_EXPIRED',
            $supplierDecision === 'APPROVED' && $customerDecision === 'APPROVED' => 'BOTH_APPROVED',
            $supplierDecision === 'APPROVED' => 'WAITING_CUSTOMER',
            default => 'PENDING',
        };

        $retry = Delivery::query()
            ->where('previous_delivery_id', $delivery->id)
            ->first();

        $transactionCode = $participant->transactions()
            ->orderByDesc('created_at')
            ->value('transaction_code');
        $orderCode = $transactionCode !== null && str_starts_with((string) $transactionCode, 'TRX-SEA-')
            ? 'TRX-SEA-'.substr((string) $transactionCode, 8, 8)
            : 'ORD-'.strtoupper(substr($delivery->id, 0, 8));

        return [
            'id' => $delivery->id,
            'orderCode' => $orderCode,
            'failedAt' => $delivery->failed_at?->toIso8601String() ?? '',
            'retryDecisionDeadline' => $delivery->retry_decision_deadline?->toIso8601String() ?? null,
            'customerName' => $participant->customer->full_name,
            'poolTitle' => $participant->pool->title,
            'productName' => $participant->pool->product->name,
            'unit' => $participant->pool->product->unit,
            'quantity' => $participant->quantity,
            'reason' => $failedHistory->description ?? 'Pengiriman gagal.',
            'supplierDecision' => $supplierDecision,
            'customerDecision' => $customerDecision,
            'variant' => $variant,
            'canApprove' => $supplierDecision === 'PENDING'
                && $delivery->retry_decision_deadline !== null
                && $delivery->retry_decision_deadline->isFuture(),
            'canReject' => $supplierDecision === 'PENDING'
                && $delivery->retry_decision_deadline !== null
                && $delivery->retry_decision_deadline->isFuture(),
            'courierName' => $delivery->courier->courier_name,
            'trackingNumber' => $delivery->tracking_number,
            'attemptNumber' => $delivery->attempt_number,
            'trackingHistory' => $delivery->trackingHistory
                ->map(fn ($history): array => [
                    'id' => $history->id,
                    'label' => $history->status_label ?? $history->status->value,
                    'description' => $history->description,
                    'location' => $history->location,
                    'occurredAt' => $history->created_at?->toIso8601String() ?? '',
                ])
                ->all(),
            'retryDelivery' => $retry === null ? null : [
                'id' => $retry->id,
                'attemptNumber' => $retry->attempt_number,
                'trackingNumber' => $retry->tracking_number,
            ],
            'refund' => $delivery->refund === null ? null : [
                'code' => $delivery->refund->refund_code,
                'amount' => (string) $delivery->refund->refund_amount,
                'status' => $delivery->refund->getRawOriginal('refund_status'),
            ],
        ];
    }

    private function supplier(Request $request): Supplier
    {
        $user = $request->user();

        abort_unless($user instanceof User, 401);

        return Supplier::query()->where('user_id', $user->getKey())->firstOrFail();
    }
}
