<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PoolStatus;
use App\Enums\RefundStatus;
use App\Models\Delivery;
use App\Models\DeliveryTrackingHistory;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\Refund;
use App\Models\ShippingCourier;
use Brick\Math\BigDecimal;
use Brick\Math\RoundingMode;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

class DeliveryAndRefundService
{
    public function closePoolManually(Pool $pool): Pool
    {
        return DB::transaction(function () use ($pool): Pool {
            /** @var Pool $lockedPool */
            $lockedPool = Pool::query()->whereKey($pool->id)->lockForUpdate()->firstOrFail();

            if ($lockedPool->status === PoolStatus::Locked) {
                return $lockedPool;
            }

            if ($lockedPool->status !== PoolStatus::MoqReached) {
                throw new InvalidArgumentException('Pool can only be closed when status is MOQ_REACHED.');
            }

            $paidQuantity = (int) $lockedPool->participants()
                ->where('status', ParticipantStatus::Paid)
                ->sum('quantity');

            if ($paidQuantity < $lockedPool->min_quantity) {
                throw new InvalidArgumentException('Paid participant quantity does not meet the pool MOQ.');
            }

            $lockedPool->update([
                'status' => PoolStatus::Locked,
                'locked_at' => now(),
            ]);

            return $lockedPool->fresh();
        });
    }

    public function createDelivery(
        PoolParticipant $participant,
        ShippingCourier $courier,
        string $shippingCost,
        ?Delivery $previousDelivery = null,
    ): Delivery {
        return DB::transaction(function () use ($participant, $courier, $shippingCost, $previousDelivery): Delivery {
            $attemptNumber = (int) $participant->deliveries()->max('attempt_number') + 1;

            $delivery = Delivery::query()->create([
                'pool_participant_id' => $participant->id,
                'courier_id' => $courier->id,
                'previous_delivery_id' => $previousDelivery?->id,
                'tracking_number' => 'TRK-'.strtoupper(Str::random(10)),
                'attempt_number' => $attemptNumber,
                'shipping_cost' => BigDecimal::of($shippingCost)
                    ->toScale(2, RoundingMode::HalfUp)
                    ->toString(),
                'delivery_status' => DeliveryStatus::Pending,
            ]);

            DeliveryTrackingHistory::query()->create([
                'delivery_id' => $delivery->id,
                'status' => DeliveryStatus::Pending,
                'description' => 'Delivery created.',
            ]);

            if ($participant->status === ParticipantStatus::Paid) {
                $participant->update(['status' => ParticipantStatus::Fulfilling]);
            }

            return $delivery;
        });
    }

    public function updateDeliveryStatus(
        Delivery $delivery,
        DeliveryStatus $status,
        ?string $description = null,
        ?string $location = null,
    ): Delivery {
        return DB::transaction(function () use ($delivery, $status, $description, $location): Delivery {
            /** @var Delivery $lockedDelivery */
            $lockedDelivery = Delivery::query()->whereKey($delivery->id)->lockForUpdate()->firstOrFail();
            $lockedDelivery->loadMissing('participant.customer', 'participant.pool.product.supplier');

            $updates = ['delivery_status' => $status];

            if ($status === DeliveryStatus::Shipped && ! $lockedDelivery->shipped_at) {
                $updates['shipped_at'] = now();
            }

            if ($status === DeliveryStatus::Delivered) {
                $updates['delivered_at'] = now();
                $lockedDelivery->participant->update(['status' => ParticipantStatus::Completed]);
            }

            if ($status === DeliveryStatus::Failed) {
                $now = now();
                $updates['failed_at'] = $now;
                $updates['retry_decision_deadline'] = $now->copy()->addHours(24);
                $lockedDelivery->participant->update(['status' => ParticipantStatus::DeliveryIssue]);

                $pool = $lockedDelivery->participant->pool;
                Notification::query()->create([
                    'user_id' => $lockedDelivery->participant->customer->user_id,
                    'pool_id' => $pool->id,
                    'title' => 'Pengiriman Gagal',
                    'message' => 'Pengiriman pesanan Anda gagal. Anda memiliki 24 jam untuk menyetujui atau menolak pengiriman ulang.',
                    'notification_type' => 'DELIVERY_FAILED',
                ]);
                Notification::query()->create([
                    'user_id' => $pool->product->supplier->user_id,
                    'pool_id' => $pool->id,
                    'title' => 'Pengiriman Gagal',
                    'message' => 'Pengiriman untuk salah satu peserta pool gagal. Silakan konfirmasi pengiriman ulang dalam 24 jam.',
                    'notification_type' => 'DELIVERY_FAILED',
                ]);
            }

            $lockedDelivery->update($updates);

            DeliveryTrackingHistory::query()->create([
                'delivery_id' => $lockedDelivery->id,
                'status' => $status,
                'description' => $description,
                'location' => $location,
            ]);

            $this->refreshPoolCompletion($lockedDelivery->participant->pool);

            return $lockedDelivery->fresh();
        });
    }

    public function approveRetry(Delivery $delivery, bool $isCustomer): Delivery
    {
        return DB::transaction(function () use ($delivery, $isCustomer): Delivery {
            /** @var Delivery $lockedDelivery */
            $lockedDelivery = Delivery::query()->whereKey($delivery->id)->lockForUpdate()->firstOrFail();

            if ($lockedDelivery->delivery_status !== DeliveryStatus::Failed) {
                throw new InvalidArgumentException('Retry can only be approved for failed deliveries.');
            }

            if ($lockedDelivery->retry_decision_deadline && $lockedDelivery->retry_decision_deadline->isPast()) {
                throw new InvalidArgumentException('Retry decision deadline has passed.');
            }

            $field = $isCustomer ? 'customer_retry_approved_at' : 'supplier_retry_approved_at';
            $lockedDelivery->update([$field => now()]);
            $lockedDelivery->refresh();

            if ($lockedDelivery->customer_retry_approved_at && $lockedDelivery->supplier_retry_approved_at) {
                $this->createDelivery(
                    $lockedDelivery->participant,
                    $lockedDelivery->courier,
                    (string) $lockedDelivery->shipping_cost,
                    $lockedDelivery,
                );
            }

            return $lockedDelivery;
        });
    }

    public function rejectRetry(Delivery $delivery, bool $isCustomer): Delivery
    {
        return DB::transaction(function () use ($delivery, $isCustomer): Delivery {
            /** @var Delivery $lockedDelivery */
            $lockedDelivery = Delivery::query()->whereKey($delivery->id)->lockForUpdate()->firstOrFail();

            if ($lockedDelivery->delivery_status !== DeliveryStatus::Failed) {
                throw new InvalidArgumentException('Retry can only be rejected for failed deliveries.');
            }

            $field = $isCustomer ? 'customer_retry_rejected_at' : 'supplier_retry_rejected_at';
            $lockedDelivery->update([$field => now()]);

            return $lockedDelivery->fresh();
        });
    }

    public function processRetriesAndRefunds(): int
    {
        $failedDeliveries = Delivery::query()
            ->where('delivery_status', DeliveryStatus::Failed)
            ->whereDoesntHave('refund')
            ->where(function ($query): void {
                $query->whereNotNull('customer_retry_rejected_at')
                    ->orWhereNotNull('supplier_retry_rejected_at')
                    ->orWhere('retry_decision_deadline', '<=', now());
            })
            ->get();

        $processed = 0;

        foreach ($failedDeliveries as $delivery) {
            DB::transaction(function () use ($delivery, &$processed): void {
                /** @var Delivery $lockedDelivery */
                $lockedDelivery = Delivery::query()->whereKey($delivery->id)->lockForUpdate()->firstOrFail();

                if ($lockedDelivery->customer_retry_approved_at && $lockedDelivery->supplier_retry_approved_at) {
                    return;
                }

                $participant = $lockedDelivery->participant;
                $paidTx = $participant->transactions()
                    ->where('payment_status', PaymentStatus::Paid)
                    ->latest('paid_at')
                    ->first();

                if (! $paidTx) {
                    return;
                }

                $refundSubtotal = BigDecimal::of((string) $participant->subtotal)->toScale(2, RoundingMode::HalfUp);
                $refundShipping = BigDecimal::of((string) $participant->customer_shipping_amount)->toScale(2, RoundingMode::HalfUp);
                $refundAmount = $refundSubtotal->plus($refundShipping)->toScale(2, RoundingMode::HalfUp);

                $refund = Refund::query()->firstOrCreate(
                    ['failed_delivery_id' => $lockedDelivery->id],
                    [
                        'pool_participant_id' => $participant->id,
                        'transaction_id' => $paidTx->id,
                        'refund_code' => 'RFD-'.strtoupper(Str::random(12)),
                        'refund_subtotal' => $refundSubtotal->toString(),
                        'refund_shipping_amount' => $refundShipping->toString(),
                        'refund_amount' => $refundAmount->toString(),
                        'refund_reason' => 'Delivery failed and retry was rejected or deadline expired.',
                        'refund_status' => RefundStatus::Completed,
                        'requested_at' => now(),
                        'processed_at' => now(),
                        'completed_at' => now(),
                        'refund_reference' => 'SIM-RFD-'.strtoupper(Str::random(10)),
                    ]
                );

                if ($refund->wasRecentlyCreated) {
                    $participant->update(['status' => ParticipantStatus::Refunded]);
                    $this->refreshPoolCompletion($participant->pool);
                    $processed++;
                }
            });
        }

        return $processed;
    }

    private function refreshPoolCompletion(Pool $pool): void
    {
        $hasNonTerminal = $pool->participants()
            ->whereNotIn('status', [
                ParticipantStatus::Completed,
                ParticipantStatus::Refunded,
                ParticipantStatus::Cancelled,
            ])
            ->exists();

        if (! $hasNonTerminal && in_array($pool->status, [PoolStatus::Locked, PoolStatus::Processing], true)) {
            $pool->update([
                'status' => PoolStatus::Completed,
                'completed_at' => now(),
            ]);
        }
    }
}
