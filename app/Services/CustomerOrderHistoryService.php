<?php

namespace App\Services;

use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Models\Customer;
use App\Models\Pool;
use App\Models\PoolParticipant;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

class CustomerOrderHistoryService
{
    private const int PER_PAGE = 10;

    /**
     * @var array<string, list<ParticipantStatus>>
     */
    private const array STATUS_TABS = [
        'pending_payment' => [ParticipantStatus::PendingPayment],
        'paid' => [ParticipantStatus::Paid],
        'shipping' => [ParticipantStatus::Fulfilling, ParticipantStatus::DeliveryIssue],
        'completed' => [ParticipantStatus::Completed],
        'refund' => [ParticipantStatus::RefundPending, ParticipantStatus::Refunded],
    ];

    /**
     * @var array<string, int>
     */
    private const array DATE_RANGES = [
        '7d' => 7,
        '30d' => 30,
        '90d' => 90,
    ];

    /**
     * @param  array{status?: string|null, search?: string|null, date?: string|null}  $filters
     * @return array{
     *     orders: array<int, array<string, mixed>>,
     *     pagination: array{total: int, currentPage: int, lastPage: int, perPage: int},
     *     counts: array{all: int, pending_payment: int, paid: int, shipping: int, completed: int, refund: int},
     *     filters: array{status: string, search: string, date: string},
     *     hasAnyOrders: bool
     * }
     */
    public function getOrders(Customer $customer, array $filters): array
    {
        $status = (string) ($filters['status'] ?? 'all');
        $search = trim((string) ($filters['search'] ?? ''));
        $date = (string) ($filters['date'] ?? 'all');

        $counts = $this->countStatuses($customer);

        $query = PoolParticipant::query()
            ->where('customer_id', $customer->id)
            ->with([
                'pool.product.images' => fn ($imageQuery) => $imageQuery->orderByDesc('is_primary'),
                'pool.product.supplier:id,business_name',
                'latestTransaction',
                'latestDelivery.courier:id,courier_name',
                'latestRefund',
            ]);

        $this->applyStatusFilter($query, $status);
        $this->applySearchFilter($query, $search);
        $this->applyDateFilter($query, $date);

        $query->orderByDesc('joined_at')->orderByDesc('id');

        $paginator = $query->paginate(self::PER_PAGE)->withQueryString();

        return [
            'orders' => $this->formatOrders($paginator),
            'pagination' => [
                'total' => $paginator->total(),
                'currentPage' => $paginator->currentPage(),
                'lastPage' => $paginator->lastPage(),
                'perPage' => $paginator->perPage(),
            ],
            'counts' => $counts,
            'filters' => [
                'status' => $status,
                'search' => $search,
                'date' => $date,
            ],
            'hasAnyOrders' => $counts['all'] > 0,
        ];
    }

    /**
     * @param  Builder<PoolParticipant>  $query
     */
    private function applyStatusFilter(Builder $query, string $status): void
    {
        if ($status === 'all' || ! isset(self::STATUS_TABS[$status])) {
            return;
        }

        $query->whereIn('status', self::STATUS_TABS[$status]);
    }

    /**
     * @param  Builder<PoolParticipant>  $query
     */
    private function applySearchFilter(Builder $query, string $search): void
    {
        if ($search === '') {
            return;
        }

        $pattern = '%'.addcslashes($search, '%_\\').'%';

        $query->where(function (Builder $searchQuery) use ($pattern): void {
            $searchQuery
                ->whereHas('pool', function (Builder $poolQuery) use ($pattern): void {
                    $poolQuery->whereRaw('title like ? escape ?', [$pattern, '\\']);
                })
                ->orWhereHas('pool.product', function (Builder $productQuery) use ($pattern): void {
                    $productQuery->whereRaw('name like ? escape ?', [$pattern, '\\']);
                })
                ->orWhereHas('transactions', function (Builder $transactionQuery) use ($pattern): void {
                    $transactionQuery->whereRaw('transaction_code like ? escape ?', [$pattern, '\\']);
                });
        });
    }

    /**
     * @param  Builder<PoolParticipant>  $query
     */
    private function applyDateFilter(Builder $query, string $date): void
    {
        if (! isset(self::DATE_RANGES[$date])) {
            return;
        }

        $query->where('joined_at', '>=', now()->subDays(self::DATE_RANGES[$date]));
    }

    /**
     * @return array{all: int, pending_payment: int, paid: int, shipping: int, completed: int, refund: int}
     */
    private function countStatuses(Customer $customer): array
    {
        $counts = [
            'all' => 0,
            'pending_payment' => 0,
            'paid' => 0,
            'shipping' => 0,
            'completed' => 0,
            'refund' => 0,
        ];

        $rawCounts = PoolParticipant::query()
            ->where('customer_id', $customer->id)
            ->selectRaw('status, count(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        foreach ($rawCounts as $statusValue => $aggregate) {
            $status = ParticipantStatus::from((string) $statusValue);
            $count = (int) $aggregate;
            $counts['all'] += $count;

            $bucket = match ($status) {
                ParticipantStatus::PendingPayment => 'pending_payment',
                ParticipantStatus::Paid => 'paid',
                ParticipantStatus::Fulfilling,
                ParticipantStatus::DeliveryIssue => 'shipping',
                ParticipantStatus::Completed => 'completed',
                ParticipantStatus::RefundPending,
                ParticipantStatus::Refunded => 'refund',
                ParticipantStatus::Cancelled => null,
            };

            if ($bucket !== null) {
                $counts[$bucket] += $count;
            }
        }

        return $counts;
    }

    /**
     * @param  LengthAwarePaginator<int, PoolParticipant>  $paginator
     * @return array<int, array<string, mixed>>
     */
    private function formatOrders(LengthAwarePaginator $paginator): array
    {
        $poolIds = collect($paginator->items())
            ->pluck('pool_id')
            ->filter()
            ->unique()
            ->values();
        $paidQuantities = PoolParticipant::query()
            ->whereIn('pool_id', $poolIds)
            ->where('status', ParticipantStatus::Paid)
            ->selectRaw('pool_id, SUM(quantity) as paid_quantity')
            ->groupBy('pool_id')
            ->pluck('paid_quantity', 'pool_id');

        return collect($paginator->items())
            ->map(fn (PoolParticipant $participant): array => $this->formatOrder(
                $participant,
                (int) ($paidQuantities[$participant->pool_id] ?? 0),
            ))
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function formatOrder(PoolParticipant $participant, int $paidQuantity): array
    {
        $pool = $participant->pool;
        $product = $pool?->product;
        $primaryImage = $product?->images->first();
        $delivery = $participant->latestDelivery;
        $refund = $participant->latestRefund;
        $targetQuantity = max(1, (int) ($pool?->target_quantity ?? 1));
        $minQuantity = (int) ($pool?->min_quantity ?? 0);
        $canPay = $participant->status === ParticipantStatus::PendingPayment
            && ! $this->poolExpired($pool)
            && ($participant->reservation_expires_at === null
                || now()->lessThan(
                    Carbon::parse((string) $participant->reservation_expires_at),
                ));

        return [
            'id' => $participant->id,
            'transactionCode' => $participant->latestTransaction?->transaction_code,
            'joinedAt' => $participant->joined_at?->toIso8601String(),
            'state' => $this->resolveState($participant->status),
            'statusLabel' => $this->resolveStatusLabel($participant->status),
            'canPay' => $canPay,
            'product' => [
                'imageUrl' => $primaryImage?->image_path
                    ? Storage::url($primaryImage->image_path)
                    : null,
                'title' => $pool?->title ?? $product?->name ?? 'Pesanan',
                'supplierName' => $product?->supplier?->business_name ?? 'Supplier',
                'quantityLabel' => $participant->quantity.' '.($product?->unit ?? 'unit'),
            ],
            'quantity' => (int) $participant->quantity,
            'unit' => $product?->unit ?? 'unit',
            'totalAmount' => (float) $participant->total_amount,
            'reservationExpiresAt' => $participant->reservation_expires_at?->toIso8601String(),
            'moq' => [
                'current' => $paidQuantity,
                'min' => $minQuantity,
                'target' => $targetQuantity,
                'progressPercent' => (int) min(100, round(($paidQuantity / $targetQuantity) * 100)),
                'markerPercent' => (int) min(100, round(($minQuantity / $targetQuantity) * 100)),
            ],
            'delivery' => $delivery === null ? null : [
                'courierName' => $delivery->courier?->courier_name,
                'trackingNumber' => $delivery->tracking_number,
            ],
            'retryDeadline' => $delivery?->retry_decision_deadline?->toIso8601String(),
            'refund' => $refund === null ? null : [
                'amount' => (float) $refund->refund_amount,
                'status' => $refund->refund_status?->value,
            ],
            'cancellationReason' => $participant->cancellation_reason,
        ];
    }

    private function poolExpired(?Pool $pool): bool
    {
        if ($pool === null) {
            return false;
        }

        if ($pool->status === PoolStatus::Expired || $pool->status === PoolStatus::Canceled) {
            return true;
        }

        return $pool->deadline !== null
            && $pool->deadline->isPast()
            && in_array($pool->status, [PoolStatus::Open, PoolStatus::MoqReached], true);
    }

    private function resolveState(ParticipantStatus $status): string
    {
        return match ($status) {
            ParticipantStatus::PendingPayment => 'pending_payment',
            ParticipantStatus::Paid => 'paid',
            ParticipantStatus::Fulfilling => 'shipping',
            ParticipantStatus::DeliveryIssue => 'delivery_issue',
            ParticipantStatus::Completed => 'completed',
            ParticipantStatus::RefundPending,
            ParticipantStatus::Refunded => 'refund',
            ParticipantStatus::Cancelled => 'cancelled',
        };
    }

    private function resolveStatusLabel(ParticipantStatus $status): string
    {
        return match ($status) {
            ParticipantStatus::PendingPayment => 'Menunggu Bayar',
            ParticipantStatus::Paid => 'Dibayar',
            ParticipantStatus::Fulfilling => 'Sedang Dikirim',
            ParticipantStatus::DeliveryIssue => 'Kendala Pengiriman',
            ParticipantStatus::Completed => 'Selesai',
            ParticipantStatus::RefundPending => 'Refund Diproses',
            ParticipantStatus::Refunded => 'Refund Selesai',
            ParticipantStatus::Cancelled => 'Dibatalkan',
        };
    }
}
