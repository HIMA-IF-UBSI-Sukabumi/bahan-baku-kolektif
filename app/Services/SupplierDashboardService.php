<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PayoutStatus;
use App\Enums\PoolStatus;
use App\Models\Delivery;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\SupplierPayout;
use Brick\Math\BigDecimal;
use Illuminate\Support\Collection;

class SupplierDashboardService
{
    /** @return array<string, mixed> */
    public function build(Supplier $supplier): array
    {
        $supplierPools = Pool::query()->whereHas(
            'product',
            fn ($query) => $query->where('supplier_id', $supplier->id),
        );

        $awaitingDeliveryCount = PoolParticipant::query()
            ->where('status', ParticipantStatus::Paid)
            ->whereDoesntHave('deliveries')
            ->whereHas('pool', fn ($query) => $query
                ->whereIn('status', [PoolStatus::Locked, PoolStatus::Processing])
                ->whereHas('product', fn ($productQuery) => $productQuery->where('supplier_id', $supplier->id)))
            ->count();

        $deliveriesToProcessCount = Delivery::query()
            ->whereIn('delivery_status', [DeliveryStatus::Pending, DeliveryStatus::ReadyToShip])
            ->whereHas('participant.pool.product', fn ($query) => $query->where('supplier_id', $supplier->id))
            ->count();

        $activeDeliveryCount = Delivery::query()
            ->whereIn('delivery_status', [
                DeliveryStatus::Pending,
                DeliveryStatus::ReadyToShip,
                DeliveryStatus::Shipped,
                DeliveryStatus::InTransit,
            ])
            ->whereHas('participant.pool.product', fn ($query) => $query->where('supplier_id', $supplier->id))
            ->count();

        $failedDeliveryCount = Delivery::query()
            ->where('delivery_status', DeliveryStatus::Failed)
            ->whereHas('participant.pool.product', fn ($query) => $query->where('supplier_id', $supplier->id))
            ->count();

        $pendingRetryDecisionsCount = Delivery::query()
            ->where('delivery_status', DeliveryStatus::Failed)
            ->where('retry_decision_deadline', '>=', now())
            ->whereNull('supplier_retry_approved_at')
            ->whereNull('supplier_retry_rejected_at')
            ->whereHas('participant.pool.product', fn ($query) => $query->where('supplier_id', $supplier->id))
            ->count();

        return [
            'supplier' => [
                'businessName' => $supplier->business_name,
                'verificationStatus' => $supplier->verification_status->value,
                'rejectionReason' => $supplier->rejection_reason,
            ],
            'metrics' => [
                'activeProducts' => $supplier->products()->where('is_active', true)->count(),
                'runningPools' => (clone $supplierPools)
                    ->whereIn('status', [PoolStatus::Open, PoolStatus::MoqReached])
                    ->count(),
                'moqReachedPools' => (clone $supplierPools)
                    ->where('status', PoolStatus::MoqReached)
                    ->count(),
                'deliveriesToProcess' => $awaitingDeliveryCount + $deliveriesToProcessCount,
                'activeDeliveries' => $activeDeliveryCount,
                'failedDeliveries' => $failedDeliveryCount,
                'pendingRetryDecisions' => $pendingRetryDecisionsCount,
                'readyPayoutAmount' => $this->readyPayoutAmount($supplier),
            ],
            'poolsReadyToLock' => (clone $supplierPools)
                ->with('product:id,name,unit')
                ->where('status', PoolStatus::MoqReached)
                ->latest('updated_at')
                ->limit(5)
                ->get(['id', 'product_id', 'title', 'current_quantity', 'min_quantity', 'target_quantity', 'status', 'deadline'])
                ->map(fn (Pool $pool): array => [
                    'id' => $pool->id,
                    'title' => $pool->title,
                    'productName' => $pool->product->name,
                    'unit' => $pool->product->unit,
                    'currentQuantity' => $pool->current_quantity,
                    'minQuantity' => $pool->min_quantity,
                    'targetQuantity' => $pool->target_quantity,
                    'status' => $pool->status->value,
                    'deadline' => $pool->deadline->toIso8601String(),
                ])
                ->all(),
            'recentPools' => (clone $supplierPools)
                ->with('product:id,name,unit')
                ->latest('updated_at')
                ->limit(3)
                ->get(['id', 'product_id', 'title', 'current_quantity', 'min_quantity', 'target_quantity', 'status', 'deadline'])
                ->map(fn (Pool $pool): array => [
                    'id' => $pool->id,
                    'title' => $pool->title,
                    'productName' => $pool->product->name,
                    'unit' => $pool->product->unit,
                    'currentQuantity' => $pool->current_quantity,
                    'minQuantity' => $pool->min_quantity,
                    'targetQuantity' => $pool->target_quantity,
                    'status' => $pool->status->value,
                    'deadline' => $pool->deadline->toIso8601String(),
                ])
                ->all(),
            'latestPayouts' => SupplierPayout::query()
                ->where('supplier_id', $supplier->id)
                ->with('pool:id,title')
                ->latest('requested_at')
                ->limit(3)
                ->get()
                ->map(fn (SupplierPayout $payout): array => [
                    'id' => $payout->id,
                    'poolTitle' => $payout->pool->title,
                    'amount' => $payout->amount,
                    'status' => $payout->payout_status->value,
                    'requestedAt' => $payout->requested_at->toIso8601String(),
                ])
                ->all(),
            'recentActivities' => $this->recentActivities($supplier),
        ];
    }

    private function readyPayoutAmount(Supplier $supplier): string
    {
        $eligibleSubtotal = BigDecimal::of((string) PoolParticipant::query()
            ->whereIn('status', [ParticipantStatus::Fulfilling, ParticipantStatus::Completed])
            ->whereHas('pool.product', fn ($query) => $query->where('supplier_id', $supplier->id))
            ->whereHas('deliveries', fn ($query) => $query->where('delivery_status', DeliveryStatus::Delivered))
            ->sum('subtotal'));

        $requestedOrPaidOut = BigDecimal::of((string) SupplierPayout::query()
            ->where('supplier_id', $supplier->id)
            ->whereIn('payout_status', [PayoutStatus::Pending, PayoutStatus::Processing, PayoutStatus::Paid])
            ->sum('amount'));

        $readyAmount = $eligibleSubtotal->minus($requestedOrPaidOut);

        return ($readyAmount->isPositive() ? $readyAmount : BigDecimal::zero())
            ->toScale(2)
            ->toString();
    }

    /** @return list<array{id: string, type: string, title: string, occurredAt: string}> */
    private function recentActivities(Supplier $supplier): array
    {
        $activities = collect();

        Product::query()
            ->where('supplier_id', $supplier->id)
            ->latest('updated_at')
            ->limit(5)
            ->get(['id', 'name', 'updated_at'])
            ->each(fn (Product $product) => $activities->push([
                'id' => 'product-'.$product->id,
                'type' => 'product',
                'title' => 'Produk diperbarui: '.$product->name,
                'occurredAt' => $product->updated_at?->toIso8601String() ?? '',
                '_sort' => $product->updated_at?->getTimestamp() ?? 0,
            ]));

        Pool::query()
            ->whereHas('product', fn ($query) => $query->where('supplier_id', $supplier->id))
            ->latest('updated_at')
            ->limit(5)
            ->get(['id', 'title', 'updated_at'])
            ->each(fn (Pool $pool) => $activities->push([
                'id' => 'pool-'.$pool->id,
                'type' => 'pool',
                'title' => 'Pool diperbarui: '.$pool->title,
                'occurredAt' => $pool->updated_at?->toIso8601String() ?? '',
                '_sort' => $pool->updated_at?->getTimestamp() ?? 0,
            ]));

        Delivery::query()
            ->whereHas('participant.pool.product', fn ($query) => $query->where('supplier_id', $supplier->id))
            ->latest('updated_at')
            ->limit(5)
            ->get(['id', 'delivery_status', 'tracking_number', 'updated_at'])
            ->each(fn (Delivery $delivery) => $activities->push([
                'id' => 'delivery-'.$delivery->id,
                'type' => 'delivery',
                'title' => 'Status pengiriman diperbarui: '.($delivery->tracking_number ?? (string) $delivery->getRawOriginal('delivery_status')),
                'occurredAt' => $delivery->updated_at?->toIso8601String() ?? '',
                '_sort' => $delivery->updated_at?->getTimestamp() ?? 0,
            ]));

        /** @var Collection<int, array{id: string, type: string, title: string, occurredAt: string, _sort: int}> $activities */
        return array_values($activities
            ->sortByDesc('_sort')
            ->take(5)
            ->map(fn (array $activity): array => [
                'id' => $activity['id'],
                'type' => $activity['type'],
                'title' => $activity['title'],
                'occurredAt' => $activity['occurredAt'],
            ])
            ->values()
            ->all());
    }
}
