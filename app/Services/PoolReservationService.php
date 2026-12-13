<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PoolStatus;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Pool;
use App\Models\PoolParticipant;
use Brick\Math\BigDecimal;
use Brick\Math\RoundingMode;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class PoolReservationService
{
    public function joinPool(
        Customer $customer,
        Pool $pool,
        CustomerAddress $address,
        int $quantity,
        string $shippingCost = '0.00',
        int $reservationMinutes = 30,
        ?string $preferredCourierId = null,
    ): PoolParticipant {
        if ($quantity <= 0) {
            throw new InvalidArgumentException('Quantity must be greater than zero.');
        }

        if ($address->customer_id !== $customer->id) {
            throw new InvalidArgumentException('Address does not belong to customer.');
        }

        return DB::transaction(function () use (
            $customer,
            $pool,
            $address,
            $quantity,
            $shippingCost,
            $reservationMinutes,
            $preferredCourierId,
        ): PoolParticipant {
            /** @var Pool $lockedPool */
            $lockedPool = Pool::query()->whereKey($pool->id)->lockForUpdate()->firstOrFail();

            if (! in_array($lockedPool->status, [PoolStatus::Open, PoolStatus::MoqReached], true)) {
                throw new InvalidArgumentException('Pool is not open for joining.');
            }

            if ($lockedPool->deadline->isPast()) {
                throw new InvalidArgumentException('Pool deadline has passed.');
            }

            if ($lockedPool->current_quantity + $quantity > $lockedPool->target_quantity) {
                throw new InvalidArgumentException('Requested quantity exceeds remaining pool quota.');
            }

            $existingActive = PoolParticipant::query()
                ->where('pool_id', $lockedPool->id)
                ->where('customer_id', $customer->id)
                ->where('status', '!=', ParticipantStatus::Cancelled)
                ->exists();

            if ($existingActive) {
                throw new InvalidArgumentException('Customer already has an active participation in this pool.');
            }

            $hasPoolCouriers = $lockedPool->couriers()
                ->where('shipping_couriers.is_active', true)
                ->exists();

            if ($hasPoolCouriers && $preferredCourierId === null) {
                throw new InvalidArgumentException('Pilih kurir yang tersedia pada pool ini.');
            }

            if ($preferredCourierId !== null && ! $lockedPool->couriers()
                ->where('shipping_couriers.id', $preferredCourierId)
                ->where('shipping_couriers.is_active', true)
                ->exists()) {
                throw new InvalidArgumentException('Kurir pilihan tidak tersedia untuk pool ini.');
            }

            $unitPrice = BigDecimal::of((string) $lockedPool->pool_price)->toScale(2, RoundingMode::HalfUp);
            $subtotal = $unitPrice->multipliedBy($quantity)->toScale(2, RoundingMode::HalfUp);
            $shippingSnapshot = BigDecimal::of($shippingCost)->toScale(2, RoundingMode::HalfUp);
            $supplierShipping = $shippingSnapshot
                ->multipliedBy($lockedPool->supplier_shipping_share_percent)
                ->dividedBy(100, 2, RoundingMode::HalfUp);
            $customerShipping = $shippingSnapshot->minus($supplierShipping)->toScale(2, RoundingMode::HalfUp);
            $totalAmount = $subtotal->plus($customerShipping)->toScale(2, RoundingMode::HalfUp);

            $participant = PoolParticipant::query()->create([
                'pool_id' => $lockedPool->id,
                'customer_id' => $customer->id,
                'customer_address_id' => $address->id,
                'preferred_courier_id' => $preferredCourierId,
                'quantity' => $quantity,
                'unit_price_snapshot' => $unitPrice->toString(),
                'subtotal' => $subtotal->toString(),
                'shipping_cost_snapshot' => $shippingSnapshot->toString(),
                'supplier_shipping_amount' => $supplierShipping->toString(),
                'customer_shipping_amount' => $customerShipping->toString(),
                'total_amount' => $totalAmount->toString(),
                'status' => ParticipantStatus::PendingPayment,
                'reservation_expires_at' => now()->addMinutes($reservationMinutes),
                'joined_at' => now(),
            ]);

            $lockedPool->increment('current_quantity', $quantity);

            return $participant;
        });
    }

    public function expireReservations(): int
    {
        $expiredIds = PoolParticipant::query()
            ->where('status', ParticipantStatus::PendingPayment)
            ->where('reservation_expires_at', '<=', now())
            ->pluck('id');

        $count = 0;

        foreach ($expiredIds as $participantId) {
            DB::transaction(function () use ($participantId, &$count): void {
                /** @var PoolParticipant|null $participant */
                $participant = PoolParticipant::query()->whereKey($participantId)->lockForUpdate()->first();

                if (! $participant || $participant->status !== ParticipantStatus::PendingPayment) {
                    return;
                }

                /** @var Pool $pool */
                $pool = Pool::query()->whereKey($participant->pool_id)->lockForUpdate()->firstOrFail();

                $participant->update([
                    'status' => ParticipantStatus::Cancelled,
                    'cancelled_at' => now(),
                    'cancellation_reason' => 'Reservation expired before payment.',
                ]);

                $pool->decrement('current_quantity', min($pool->current_quantity, $participant->quantity));

                $participant->transactions()
                    ->where('payment_status', PaymentStatus::Pending)
                    ->update([
                        'payment_status' => PaymentStatus::Expired,
                        'expired_at' => now(),
                    ]);

                $count++;
            });
        }

        return $count;
    }
}
