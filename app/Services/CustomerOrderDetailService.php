<?php

namespace App\Services;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PoolStatus;
use App\Models\Delivery;
use App\Models\DeliveryTrackingHistory;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\ProductReview;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;

class CustomerOrderDetailService
{
    /**
     * @return array{
     *     order: array<string, mixed>,
     *     stepper: list<array{key: string, label: string, at: string|null, status: string}>,
     *     delivery: array<string, mixed>|null,
     *     address: array<string, mixed>|null,
     *     payment: array<string, mixed>,
     *     product: array<string, mixed>,
     *     review: array{isReviewed: bool, reviewUrl: string|null},
     *     refund: array{refundCode: string, amount: float, refundUrl: string}|null,
     *     retry: array{deadline: string|null, retryUrl: string|null}
     * }
     */
    public function getDetail(PoolParticipant $participant, User $user): array
    {
        $participant->load([
            'pool.product.supplier:id,business_name,business_email',
            'pool.product.images' => fn ($query) => $query
                ->orderByDesc('is_primary')
                ->orderBy('created_at'),
            'address',
            'latestTransaction',
            'transactions' => fn ($query) => $query
                ->where('payment_status', PaymentStatus::Paid)
                ->orderByDesc('paid_at')
                ->orderByDesc('attempt_number'),
            'deliveries' => fn ($query) => $query->orderBy('attempt_number'),
            'deliveries.courier:id,courier_name,courier_code',
            'deliveries.trackingHistory' => fn ($query) => $query->orderByDesc('created_at'),
            'latestRefund',
        ]);

        $pool = $participant->pool;
        $product = $pool?->product;
        $latestDelivery = $participant->deliveries->sortByDesc('attempt_number')->first();
        $paidTransaction = $participant->transactions->first() ?? $this->paidTransactionFallback($participant);
        $state = $this->resolveState($participant->status, $latestDelivery);
        $canPay = $participant->status === ParticipantStatus::PendingPayment
            && ! $this->poolExpired($pool)
            && ($participant->reservation_expires_at === null
                || now()->lessThan(
                    Carbon::parse((string) $participant->reservation_expires_at),
                ));

        $isReviewed = false;

        if ($product !== null && $user->customer !== null) {
            $isReviewed = ProductReview::query()
                ->where('product_id', $product->id)
                ->where('customer_id', $user->customer->id)
                ->exists();
        }

        $primaryImage = $product?->images->first();

        return [
            'order' => [
                'id' => $participant->id,
                'transactionCode' => $participant->latestTransaction?->transaction_code,
                'joinedAt' => $participant->joined_at?->toIso8601String(),
                'state' => $state,
                'statusLabel' => $this->resolveStatusLabel($participant->status, $latestDelivery),
                'canPay' => $canPay,
                'cancellationReason' => $participant->cancellation_reason,
            ],
            'stepper' => $this->buildStepper($participant, $paidTransaction, $latestDelivery, $state),
            'delivery' => $latestDelivery === null ? null : $this->formatDelivery(
                $latestDelivery,
                $participant->deliveries->sortByDesc('attempt_number')->values(),
            ),
            'address' => $participant->address === null ? null : [
                'contactName' => $participant->address->contact_name,
                'phone' => $participant->address->phone,
                'fullAddress' => $participant->address->full_address,
                'city' => $participant->address->city,
                'province' => $participant->address->province,
                'postalCode' => $participant->address->postal_code,
            ],
            'payment' => [
                'quantity' => (int) $participant->quantity,
                'unit' => $product?->unit ?? 'unit',
                'unitPrice' => (float) $participant->unit_price_snapshot,
                'subtotal' => (float) $participant->subtotal,
                'shippingCost' => (float) $participant->shipping_cost_snapshot,
                'supplierShippingShare' => (float) $participant->supplier_shipping_amount,
                'customerShippingAmount' => (float) $participant->customer_shipping_amount,
                'shippingSharePercent' => (int) ($pool?->supplier_shipping_share_percent ?? 0),
                'totalAmount' => (float) $participant->total_amount,
                'paymentMethod' => $paidTransaction?->payment_method ?? $participant->latestTransaction?->payment_method,
                'paidAt' => $paidTransaction?->paid_at?->toIso8601String(),
            ],
            'product' => [
                'poolId' => $pool?->id,
                'title' => $pool?->title ?? $product?->name ?? 'Pesanan',
                'supplierName' => $product?->supplier?->business_name ?? 'Supplier',
                'supplierEmail' => $product?->supplier?->business_email,
                'imageUrl' => $primaryImage?->image_path
                    ? Storage::url($primaryImage->image_path)
                    : null,
                'poolUrl' => $pool === null ? null : route('customer.pools.show', $pool),
            ],
            'review' => [
                'isReviewed' => $isReviewed,
                'reviewUrl' => $isReviewed ? null : route('customer.orders.review', $participant),
            ],
            'refund' => $participant->latestRefund === null ? null : [
                'refundCode' => $participant->latestRefund->refund_code,
                'amount' => (float) $participant->latestRefund->refund_amount,
                'refundUrl' => route('customer.orders.refund', $participant),
            ],
            'retry' => [
                'deadline' => $latestDelivery?->retry_decision_deadline?->toIso8601String(),
                'retryUrl' => route('customer.orders.delivery-retry', $participant),
            ],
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

    private function resolveState(ParticipantStatus $status, ?Delivery $latestDelivery): string
    {
        return match ($status) {
            ParticipantStatus::PendingPayment => 'pending_payment',
            ParticipantStatus::Paid => 'paid',
            ParticipantStatus::Fulfilling => match ($latestDelivery?->delivery_status) {
                DeliveryStatus::Failed => 'delivery_issue',
                DeliveryStatus::Delivered => 'completed',
                default => 'shipping',
            },
            ParticipantStatus::DeliveryIssue => 'delivery_issue',
            ParticipantStatus::Completed => 'completed',
            ParticipantStatus::RefundPending,
            ParticipantStatus::Refunded => 'refund',
            ParticipantStatus::Cancelled => 'cancelled',
        };
    }

    private function resolveStatusLabel(ParticipantStatus $status, ?Delivery $latestDelivery): string
    {
        return match ($status) {
            ParticipantStatus::PendingPayment => 'Menunggu Bayar',
            ParticipantStatus::Paid => 'Dibayar',
            ParticipantStatus::Fulfilling => match ($latestDelivery?->delivery_status) {
                DeliveryStatus::Failed => 'Kendala Pengiriman',
                DeliveryStatus::Delivered => 'Selesai',
                default => 'Sedang Dikirim',
            },
            ParticipantStatus::DeliveryIssue => 'Kendala Pengiriman',
            ParticipantStatus::Completed => 'Selesai',
            ParticipantStatus::RefundPending => 'Refund Diproses',
            ParticipantStatus::Refunded => 'Refund Selesai',
            ParticipantStatus::Cancelled => 'Dibatalkan',
        };
    }

    /**
     * @return list<array{key: string, label: string, at: string|null, status: string}>
     */
    private function buildStepper(
        PoolParticipant $participant,
        $paidTransaction,
        ?Delivery $latestDelivery,
        string $state,
    ): array {
        $firstDelivery = $participant->deliveries->sortBy('attempt_number')->first();
        $pool = $participant->pool;

        $timestamps = [
            'paid' => $paidTransaction?->paid_at?->toIso8601String(),
            'pool_closed' => $pool?->locked_at?->toIso8601String(),
            'supplier_processing' => $firstDelivery?->created_at?->toIso8601String(),
            'shipped' => $this->firstNonNullTimestamp($participant, ['shipped_at']),
            'delivered' => $this->firstNonNullTimestamp($participant, ['delivered_at']),
        ];

        $currentKey = match ($state) {
            'pending_payment' => 'paid',
            'paid' => 'pool_closed',
            'shipping', 'delivery_issue' => 'shipped',
            'completed' => null,
            'refund', 'cancelled' => null,
            default => null,
        };

        $stages = [
            ['key' => 'paid', 'label' => 'Dibayar'],
            ['key' => 'pool_closed', 'label' => 'Pool Ditutup'],
            ['key' => 'supplier_processing', 'label' => 'Diproses Supplier'],
            ['key' => 'shipped', 'label' => 'Dikirim'],
            ['key' => 'delivered', 'label' => 'Diterima'],
        ];

        $currentAssigned = false;

        return array_map(function (array $stage) use ($timestamps, $currentKey, $state, &$currentAssigned): array {
            $at = $timestamps[$stage['key']] ?? null;

            if ($at !== null) {
                $status = $state === 'completed' && $stage['key'] === 'delivered'
                    ? 'done'
                    : 'done';
            } elseif (! $currentAssigned && $currentKey === $stage['key']) {
                $status = 'current';
                $currentAssigned = true;
            } else {
                $status = 'upcoming';
            }

            if ($state === 'completed' && $at === null && $stage['key'] === 'delivered') {
                $status = 'upcoming';
            }

            return [
                'key' => $stage['key'],
                'label' => $stage['label'],
                'at' => $at,
                'status' => $status,
            ];
        }, $stages);
    }

    /**
     * @param  list<string>  $columns
     */
    private function firstNonNullTimestamp(PoolParticipant $participant, array $columns): ?string
    {
        foreach ($participant->deliveries->sortBy('attempt_number') as $delivery) {
            foreach ($columns as $column) {
                $value = $delivery->{$column};

                if ($value !== null) {
                    return $value->toIso8601String();
                }
            }
        }

        return null;
    }

    /**
     * @param  Collection<int, Delivery>  $attempts
     * @return array<string, mixed>
     */
    private function formatDelivery(Delivery $latestDelivery, $attempts): array
    {
        return [
            'attemptNumber' => (int) $latestDelivery->attempt_number,
            'courierName' => $latestDelivery->courier?->courier_name,
            'trackingNumber' => $latestDelivery->tracking_number,
            'estimatedArrival' => $latestDelivery->estimated_arrival?->toIso8601String(),
            'latestStatus' => $this->resolveDeliveryStatusLabel($latestDelivery->delivery_status),
            'trackingHistory' => $latestDelivery->trackingHistory
                ->map(fn (DeliveryTrackingHistory $history): array => [
                    'statusLabel' => $this->resolveTrackingLabel($history),
                    'description' => $history->description,
                    'location' => $history->location,
                    'createdAt' => $history->created_at?->toIso8601String(),
                ])
                ->values()
                ->all(),
            'attempts' => $attempts
                ->map(fn (Delivery $delivery): array => [
                    'id' => $delivery->id,
                    'attemptNumber' => (int) $delivery->attempt_number,
                    'courierName' => $delivery->courier?->courier_name,
                    'trackingNumber' => $delivery->tracking_number,
                    'status' => $delivery->delivery_status->value,
                    'statusLabel' => $this->resolveDeliveryStatusLabel($delivery->delivery_status),
                    'isFailed' => $delivery->delivery_status === DeliveryStatus::Failed,
                    'previousDeliveryId' => $delivery->previous_delivery_id,
                    'failedAt' => $delivery->failed_at?->toIso8601String(),
                    'createdAt' => $delivery->created_at?->toIso8601String(),
                ])
                ->values()
                ->all(),
        ];
    }

    private function resolveTrackingLabel(DeliveryTrackingHistory $history): string
    {
        if (is_string($history->status_label) && trim($history->status_label) !== '') {
            return $history->status_label;
        }

        if (is_string($history->description) && trim($history->description) !== '') {
            return $history->description;
        }

        return $this->resolveDeliveryStatusLabel($history->status);
    }

    private function resolveDeliveryStatusLabel(DeliveryStatus $status): string
    {
        return match ($status) {
            DeliveryStatus::Pending => 'Menunggu Pengiriman',
            DeliveryStatus::ReadyToShip => 'Siap Dikirim',
            DeliveryStatus::Shipped => 'Dikirim',
            DeliveryStatus::InTransit => 'Dalam Perjalanan',
            DeliveryStatus::Delivered => 'Diterima',
            DeliveryStatus::Failed => 'Gagal Dikirim',
        };
    }

    private function paidTransactionFallback(PoolParticipant $participant)
    {
        return $participant->transactions()
            ->where('payment_status', PaymentStatus::Paid)
            ->orderByDesc('paid_at')
            ->orderByDesc('attempt_number')
            ->first();
    }
}
