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
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Throwable;

class DeliveryAndRefundService
{
    private const REFUND_SIMULATION_DELAY_MINUTES = 2;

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

            $couriers = $lockedPool->couriers()
                ->where('shipping_couriers.is_active', true)
                ->get()
                ->keyBy('id');

            $participants = $lockedPool->participants()
                ->where('status', ParticipantStatus::Paid)
                ->whereDoesntHave('deliveries')
                ->get();

            foreach ($participants as $participant) {
                $courierId = $participant->preferred_courier_id;
                $courier = $courierId !== null
                    ? $couriers->get($courierId)
                    : null;

                if ($courier === null) {
                    $courier = $couriers->first();
                }

                if ($courier === null) {
                    throw new InvalidArgumentException(
                        'Pool belum memiliki kurir aktif untuk membuat pengiriman otomatis.',
                    );
                }

                $supplierShipping = BigDecimal::of((string) $participant->supplier_shipping_amount);
                $shippingCost = $supplierShipping->isPositive()
                    ? $supplierShipping->toScale(2, RoundingMode::HalfUp)->toString()
                    : (string) $participant->shipping_cost_snapshot;

                $this->createDelivery($participant, $courier, $shippingCost);
            }

            return $lockedPool->fresh();
        });
    }

    public function createDelivery(
        PoolParticipant $participant,
        ShippingCourier $courier,
        string $shippingCost,
        ?Delivery $previousDelivery = null,
        ?string $trackingNumber = null,
        ?string $estimatedArrival = null,
    ): Delivery {
        return DB::transaction(function () use (
            $participant,
            $courier,
            $shippingCost,
            $previousDelivery,
            $trackingNumber,
            $estimatedArrival,
        ): Delivery {
            /** @var PoolParticipant $lockedParticipant */
            $lockedParticipant = PoolParticipant::query()
                ->whereKey($participant->id)
                ->lockForUpdate()
                ->firstOrFail();
            /** @var Pool $pool */
            $pool = Pool::query()
                ->whereKey($lockedParticipant->pool_id)
                ->lockForUpdate()
                ->firstOrFail();
            $pool->loadMissing('product');

            if (! in_array($pool->status, [PoolStatus::Locked, PoolStatus::Processing], true)) {
                throw new InvalidArgumentException('Delivery hanya dapat dibuat untuk pool yang sudah dikunci.');
            }

            if (! $courier->is_active || ! $courier->pools()->whereKey($pool->id)->exists()) {
                throw new InvalidArgumentException('Kurir harus aktif dan terdaftar pada pool ini.');
            }

            if ($previousDelivery === null) {
                if ($lockedParticipant->status !== ParticipantStatus::Paid
                    || $lockedParticipant->deliveries()->exists()) {
                    throw new InvalidArgumentException('Delivery awal hanya dapat dibuat sekali untuk participant yang sudah dibayar.');
                }
            } else {
                /** @var Delivery $lockedPreviousDelivery */
                $lockedPreviousDelivery = Delivery::query()
                    ->whereKey($previousDelivery->id)
                    ->where('pool_participant_id', $lockedParticipant->id)
                    ->lockForUpdate()
                    ->firstOrFail();

                if ($lockedParticipant->status !== ParticipantStatus::DeliveryIssue
                    || $lockedPreviousDelivery->delivery_status !== DeliveryStatus::Failed
                    || ! $lockedPreviousDelivery->customer_retry_approved_at
                    || ! $lockedPreviousDelivery->supplier_retry_approved_at) {
                    throw new InvalidArgumentException('Delivery ulang memerlukan persetujuan kedua pihak.');
                }

                if (Delivery::query()->where('previous_delivery_id', $lockedPreviousDelivery->id)->exists()) {
                    return Delivery::query()->where('previous_delivery_id', $lockedPreviousDelivery->id)->firstOrFail();
                }

                $previousDelivery = $lockedPreviousDelivery;
            }

            $attemptNumber = (int) $lockedParticipant->deliveries()->max('attempt_number') + 1;

            $delivery = Delivery::query()->create([
                'pool_participant_id' => $lockedParticipant->id,
                'courier_id' => $courier->id,
                'previous_delivery_id' => $previousDelivery?->id,
                'tracking_number' => $trackingNumber ?? 'TRK-'.strtoupper(Str::random(10)),
                'attempt_number' => $attemptNumber,
                'shipping_cost' => BigDecimal::of($shippingCost)
                    ->toScale(2, RoundingMode::HalfUp)
                    ->toString(),
                'delivery_status' => DeliveryStatus::Pending,
                'estimated_arrival' => $estimatedArrival === null
                    ? null
                    : CarbonImmutable::parse($estimatedArrival),
            ]);

            DeliveryTrackingHistory::query()->create([
                'delivery_id' => $delivery->id,
                'status' => DeliveryStatus::Pending,
                'description' => 'Delivery created.',
            ]);

            if ($previousDelivery !== null) {
                $lockedParticipant->loadMissing('customer');
                Notification::query()->create([
                    'user_id' => $lockedParticipant->customer->user_id,
                    'pool_id' => $lockedParticipant->pool_id,
                    'title' => 'Pengiriman Ulang Disetujui',
                    'message' => 'Pengiriman ulang pesanan Anda telah disetujui dan sedang dipersiapkan.',
                    'notification_type' => 'RETRY_APPROVED',
                ]);
            }

            $lockedParticipant->update(['status' => ParticipantStatus::Fulfilling]);

            if ($pool->status === PoolStatus::Locked) {
                $pool->update(['status' => PoolStatus::Processing]);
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

            if ($lockedDelivery->delivery_status === $status) {
                return $lockedDelivery;
            }

            if (in_array($lockedDelivery->delivery_status, [DeliveryStatus::Delivered, DeliveryStatus::Failed], true)) {
                throw new InvalidArgumentException('Status pengiriman terminal tidak dapat diubah.');
            }

            $currentProgress = $this->deliveryProgressRank($lockedDelivery->delivery_status);
            $nextProgress = $this->deliveryProgressRank($status);

            if ($currentProgress !== null && $nextProgress !== null && $nextProgress < $currentProgress) {
                throw new InvalidArgumentException('Status pengiriman tidak dapat mundur ke tahap sebelumnya.');
            }

            $updates = ['delivery_status' => $status];

            if (
                in_array($status, [DeliveryStatus::Shipped, DeliveryStatus::InTransit], true)
                && $currentProgress !== null
                && $currentProgress < 2
            ) {
                Notification::query()->create([
                    'user_id' => $lockedDelivery->participant->customer->user_id,
                    'pool_id' => $lockedDelivery->participant->pool_id,
                    'title' => 'Pesanan Telah Dikirim',
                    'message' => 'Pesanan Anda telah diserahkan kepada kurir dan sedang dalam perjalanan.',
                    'notification_type' => 'DELIVERY_SHIPPED',
                ]);
                Notification::query()->create([
                    'user_id' => $lockedDelivery->participant->pool->product->supplier->user_id,
                    'pool_id' => $lockedDelivery->participant->pool_id,
                    'title' => 'Pengiriman Dimulai',
                    'message' => 'Pesanan pool telah diserahkan kepada kurir.',
                    'notification_type' => 'DELIVERY_SHIPPED',
                ]);
            }

            if ($status === DeliveryStatus::Shipped && ! $lockedDelivery->shipped_at) {
                $updates['shipped_at'] = now();
            }

            if ($status === DeliveryStatus::Delivered) {
                $updates['delivered_at'] = now();
                $lockedDelivery->participant->update(['status' => ParticipantStatus::Completed]);

                $pool = $lockedDelivery->participant->pool;
                Notification::query()->create([
                    'user_id' => $lockedDelivery->participant->customer->user_id,
                    'pool_id' => $pool->id,
                    'title' => 'Pesanan Diterima',
                    'message' => 'Pesanan Anda telah diterima. Bagikan pengalaman Anda dengan menulis ulasan.',
                    'notification_type' => 'DELIVERY_DELIVERED',
                ]);
                Notification::query()->create([
                    'user_id' => $lockedDelivery->participant->pool->product->supplier->user_id,
                    'pool_id' => $pool->id,
                    'title' => 'Pengiriman Selesai',
                    'message' => 'Pesanan peserta telah diterima.',
                    'notification_type' => 'DELIVERY_DELIVERED',
                ]);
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

    public function markDeliveryFailed(Delivery $delivery, string $reason, ?string $location = null): Delivery
    {
        if (trim($reason) === '') {
            throw new InvalidArgumentException('Alasan pengiriman gagal wajib diisi.');
        }

        return $this->updateDeliveryStatus($delivery, DeliveryStatus::Failed, $reason, $location);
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

            if ($isCustomer) {
                $lockedDelivery->loadMissing('participant.pool.product.supplier');
                $supplierUserId = $lockedDelivery->participant->pool->product->supplier->user_id;

                Notification::query()->firstOrCreate([
                    'user_id' => $supplierUserId,
                    'pool_id' => $lockedDelivery->participant->pool_id,
                    'notification_type' => 'RETRY_APPROVED',
                    'title' => 'Customer Menyetujui Kirim Ulang',
                ], [
                    'message' => 'Customer telah menyetujui pengiriman ulang. Segera siapkan pengiriman berikutnya.',
                ]);
            }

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

    public function decideRetryAsSupplier(Delivery $delivery, bool $approve): Delivery
    {
        return DB::transaction(function () use ($delivery, $approve): Delivery {
            /** @var Delivery $lockedDelivery */
            $lockedDelivery = Delivery::query()->whereKey($delivery->id)->lockForUpdate()->firstOrFail();

            if ($lockedDelivery->delivery_status !== DeliveryStatus::Failed) {
                throw new InvalidArgumentException('Keputusan retry hanya tersedia untuk pengiriman gagal.');
            }

            if (! $approve && $lockedDelivery->supplier_retry_rejected_at !== null) {
                return $lockedDelivery;
            }

            if ($approve && $lockedDelivery->supplier_retry_approved_at !== null) {
                return $lockedDelivery;
            }

            if ($lockedDelivery->retry_decision_deadline === null
                || now()->greaterThan($lockedDelivery->retry_decision_deadline)) {
                throw new InvalidArgumentException('Batas waktu keputusan retry telah lewat.');
            }

            if ($lockedDelivery->supplier_retry_rejected_at !== null
                || $lockedDelivery->supplier_retry_approved_at !== null) {
                throw new InvalidArgumentException('Keputusan supplier untuk pengiriman ini sudah diberikan.');
            }

            if ($approve) {
                $lockedDelivery->update(['supplier_retry_approved_at' => $lockedDelivery->supplier_retry_approved_at ?? now()]);
                $lockedDelivery->refresh();

                if ($lockedDelivery->customer_retry_approved_at !== null) {
                    $retryExists = Delivery::query()
                        ->where('previous_delivery_id', $lockedDelivery->id)
                        ->exists();

                    if (! $retryExists) {
                        $this->createDelivery(
                            $lockedDelivery->participant,
                            $lockedDelivery->courier,
                            (string) $lockedDelivery->shipping_cost,
                            $lockedDelivery,
                        );
                    }
                }

                return $lockedDelivery;
            }

            $lockedDelivery->update(['supplier_retry_rejected_at' => now()]);
            $this->createRefundForFailedDelivery($lockedDelivery);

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

                $deadlineExpired = $lockedDelivery->retry_decision_deadline !== null
                    && $lockedDelivery->retry_decision_deadline->isPast();
                $explicitlyRejected = $lockedDelivery->customer_retry_rejected_at !== null
                    || $lockedDelivery->supplier_retry_rejected_at !== null;

                if ($deadlineExpired && ! $explicitlyRejected) {
                    $lockedDelivery->loadMissing('participant.pool.product.supplier');
                    $identifier = $lockedDelivery->tracking_number ?: $lockedDelivery->id;

                    Notification::query()->firstOrCreate([
                        'user_id' => $lockedDelivery->participant->pool->product->supplier->user_id,
                        'pool_id' => $lockedDelivery->participant->pool_id,
                        'notification_type' => 'RETRY_DEADLINE_EXPIRED',
                        'title' => 'Batas Waktu Kirim Ulang Habis — '.$identifier,
                    ], [
                        'message' => 'Keputusan kirim ulang untuk pengiriman '.$identifier
                            .' telah melewati batas 24 jam. Refund otomatis diproses.',
                    ]);
                }

                if ($this->createRefundForFailedDelivery($lockedDelivery)) {
                    $processed++;
                }
            });
        }

        return $processed;
    }

    public function completeProcessingRefunds(): int
    {
        $refunds = Refund::query()
            ->where('refund_status', RefundStatus::Processing)
            ->where('processed_at', '<=', now()->subMinutes(self::REFUND_SIMULATION_DELAY_MINUTES))
            ->get();

        $completed = 0;

        foreach ($refunds as $refund) {
            try {
                $wasCompleted = DB::transaction(function () use ($refund): bool {
                    /** @var Refund $lockedRefund */
                    $lockedRefund = Refund::query()->whereKey($refund->id)->lockForUpdate()->firstOrFail();

                    if ($lockedRefund->refund_status !== RefundStatus::Processing) {
                        return false;
                    }

                    $lockedRefund->update([
                        'refund_status' => RefundStatus::Completed,
                        'completed_at' => now(),
                        'refund_reference' => 'SIM-RFD-'.strtoupper(Str::random(10)),
                    ]);

                    /** @var PoolParticipant $participant */
                    $participant = PoolParticipant::query()
                        ->whereKey($lockedRefund->pool_participant_id)
                        ->lockForUpdate()
                        ->firstOrFail();

                    $participant->update(['status' => ParticipantStatus::Refunded]);
                    $this->refreshPoolCompletion($participant->pool);
                    $this->notifyRefundCompleted($lockedRefund->fresh(), $participant);

                    return true;
                });
            } catch (Throwable $exception) {
                report($exception);

                continue;
            }

            if ($wasCompleted) {
                $completed++;
            }
        }

        return $completed;
    }

    private function notifyRefundCompleted(Refund $refund, PoolParticipant $participant): void
    {
        $participant->loadMissing('customer', 'pool', 'pool.product.supplier');

        Notification::query()->create([
            'user_id' => $participant->customer->user_id,
            'pool_id' => $participant->pool_id,
            'title' => 'Refund Selesai',
            'message' => 'Refund '.$refund->refund_code.' telah selesai diproses. Dana dikembalikan ke metode pembayaran awal kamu.',
            'notification_type' => 'REFUND_COMPLETED',
        ]);
        Notification::query()->create([
            'user_id' => $participant->pool->product->supplier->user_id,
            'pool_id' => $participant->pool_id,
            'title' => 'Refund Selesai',
            'message' => 'Refund '.$refund->refund_code.' untuk peserta pool telah selesai diproses.',
            'notification_type' => 'REFUND_COMPLETED',
        ]);
    }

    private function createRefundForFailedDelivery(Delivery $delivery): bool
    {
        $participant = $delivery->participant;
        $paidTx = $participant->transactions()
            ->where('payment_status', PaymentStatus::Paid)
            ->latest('paid_at')
            ->first();

        if (! $paidTx) {
            throw new InvalidArgumentException('Tidak ditemukan transaksi pembayaran berhasil untuk refund.');
        }

        $refundSubtotal = BigDecimal::of((string) $participant->subtotal)->toScale(2, RoundingMode::HalfUp);
        $refundShipping = BigDecimal::of((string) $participant->customer_shipping_amount)->toScale(2, RoundingMode::HalfUp);
        $refundAmount = $refundSubtotal->plus($refundShipping)->toScale(2, RoundingMode::HalfUp);

        $refund = Refund::query()->firstOrCreate(
            ['failed_delivery_id' => $delivery->id],
            [
                'pool_participant_id' => $participant->id,
                'transaction_id' => $paidTx->id,
                'refund_code' => 'RFD-'.strtoupper(Str::random(12)),
                'refund_subtotal' => $refundSubtotal->toString(),
                'refund_shipping_amount' => $refundShipping->toString(),
                'refund_amount' => $refundAmount->toString(),
                'refund_reason' => 'Delivery failed and retry was rejected or deadline expired.',
                'refund_status' => RefundStatus::Processing,
                'requested_at' => now(),
                'processed_at' => now(),
                'completed_at' => null,
                'refund_reference' => null,
            ],
        );

        if (! $refund->wasRecentlyCreated) {
            return false;
        }

        $participant->update(['status' => ParticipantStatus::RefundPending]);
        $participant->loadMissing('customer', 'pool.product.supplier');
        Notification::query()->create([
            'user_id' => $participant->customer->user_id,
            'pool_id' => $participant->pool_id,
            'title' => 'Refund Sedang Diproses',
            'message' => 'Permintaan refund untuk pesanan Anda telah dibuat dan sedang diproses.',
            'notification_type' => 'REFUND_CREATED',
        ]);
        Notification::query()->create([
            'user_id' => $participant->pool->product->supplier->user_id,
            'pool_id' => $participant->pool_id,
            'title' => 'Refund Peserta Diproses',
            'message' => 'Pesanan peserta pool direfund. Dana tidak dihitung sebagai penjualan.',
            'notification_type' => 'REFUND_CREATED',
        ]);

        return true;
    }

    private function deliveryProgressRank(DeliveryStatus $status): ?int
    {
        return match ($status) {
            DeliveryStatus::Pending => 0,
            DeliveryStatus::ReadyToShip => 1,
            DeliveryStatus::Shipped => 2,
            DeliveryStatus::InTransit => 3,
            DeliveryStatus::Delivered => 4,
            DeliveryStatus::Failed => null,
        };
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
