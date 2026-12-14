<?php

namespace App\Services;

use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PoolStatus;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Pool;
use App\Models\PoolParticipant;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class PoolReservationService
{
    public function joinPool(
        Customer $customer,
        Pool $pool,
        CustomerAddress $address,
        int $quantity,
        float $shippingCost = 0.0,
        int $reservationMinutes = 30,
    ): PoolParticipant {
        if ($quantity <= 0) {
            throw new InvalidArgumentException('Quantity must be greater than zero.');
        }

        if ($address->customer_id !== $customer->id) {
            throw new InvalidArgumentException('Address does not belong to customer.');
        }

        return DB::transaction(function () use ($customer, $pool, $address, $quantity, $shippingCost, $reservationMinutes): PoolParticipant {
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

            $unitPrice = (float) $lockedPool->pool_price;
            $subtotal = round($quantity * $unitPrice, 2);
            $shippingSnapshot = round($shippingCost, 2);
            $supplierShipping = round($shippingSnapshot * ($lockedPool->supplier_shipping_share_percent / 100), 2);
            $customerShipping = round($shippingSnapshot - $supplierShipping, 2);
            $totalAmount = round($subtotal + $customerShipping, 2);

            $participant = PoolParticipant::query()->create([
                'pool_id' => $lockedPool->id,
                'customer_id' => $customer->id,
                'customer_address_id' => $address->id,
                'quantity' => $quantity,
                'unit_price_snapshot' => $unitPrice,
                'subtotal' => $subtotal,
                'shipping_cost_snapshot' => $shippingSnapshot,
                'supplier_shipping_amount' => $supplierShipping,
                'customer_shipping_amount' => $customerShipping,
                'total_amount' => $totalAmount,
                'status' => ParticipantStatus::PendingPayment,
                'reservation_expires_at' => now()->addMinutes($reservationMinutes),
                'joined_at' => now(),
            ]);

            $lockedPool->increment('current_quantity', $quantity);

            return $participant;
        });
    }

    public function expireParticipant(PoolParticipant $participant): bool
    {
        return DB::transaction(function () use ($participant): bool {
            /** @var PoolParticipant|null $lockedParticipant */
            $lockedParticipant = PoolParticipant::query()->whereKey($participant->id)->lockForUpdate()->first();

            if (
                ! $lockedParticipant
                || $lockedParticipant->status !== ParticipantStatus::PendingPayment
                || $lockedParticipant->reservation_expires_at === null
                || $lockedParticipant->reservation_expires_at->isFuture()
            ) {
                return false;
            }

            /** @var Pool $pool */
            $pool = Pool::query()->whereKey($lockedParticipant->pool_id)->lockForUpdate()->firstOrFail();

            $lockedParticipant->update([
                'status' => ParticipantStatus::Cancelled,
                'cancelled_at' => now(),
                'cancellation_reason' => 'Reservation expired before payment.',
            ]);

            $pool->decrement('current_quantity', min($pool->current_quantity, $lockedParticipant->quantity));

            $lockedParticipant->transactions()
                ->where('payment_status', PaymentStatus::Pending)
                ->update([
                    'payment_status' => PaymentStatus::Expired,
                    'expired_at' => now(),
                ]);

            return true;
        });
    }

    public function expireReservations(): int
    {
        $expiredParticipants = PoolParticipant::query()
            ->where('status', ParticipantStatus::PendingPayment)
            ->where('reservation_expires_at', '<=', now())
            ->get();

        $count = 0;

        foreach ($expiredParticipants as $participant) {
            if ($this->expireParticipant($participant)) {
                $count++;
            }
        }

        return $count;
    }
}
