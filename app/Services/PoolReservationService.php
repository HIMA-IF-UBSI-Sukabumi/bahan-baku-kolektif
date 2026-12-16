<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PoolStatus;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Notification;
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
            $lockedPool->loadMissing('product.supplier');
            Notification::query()->create([
                'user_id' => $lockedPool->product->supplier->user_id,
                'pool_id' => $lockedPool->id,
                'title' => 'Kuota Peserta Direservasi',
                'message' => 'Peserta baru telah reservasi kuota pool dan menunggu pembayaran.',
                'notification_type' => 'PAYMENT_PENDING',
            ]);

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
            $pool->loadMissing('product.supplier');

            $lockedParticipant->update([
                'status' => ParticipantStatus::Cancelled,
                'cancelled_at' => now(),
                'cancellation_reason' => 'Reservation expired before payment.',
            ]);

            $lockedParticipant->loadMissing('customer');
            Notification::query()->create([
                'user_id' => $lockedParticipant->customer->user_id,
                'pool_id' => $lockedParticipant->pool_id,
                'title' => 'Reservasi Kedaluwarsa',
                'message' => 'Batas waktu pembayaran reservasi Anda telah berakhir. Silakan bergabung kembali jika pool masih tersedia.',
                'notification_type' => 'PAYMENT_EXPIRED',
            ]);
            Notification::query()->create([
                'user_id' => $pool->product->supplier->user_id,
                'pool_id' => $pool->id,
                'title' => 'Kuota Peserta Dibatalkan',
                'message' => 'Reservasi peserta kedaluwarsa dan kuota pool dikembalikan.',
                'notification_type' => 'PAYMENT_CANCELLED',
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

    public function sendReservationReminders(): int
    {
        $now = now();
        $participants = PoolParticipant::query()
            ->where('status', ParticipantStatus::PendingPayment)
            ->where('reservation_expires_at', '>', $now)
            ->where('reservation_expires_at', '<=', $now->copy()->addMinutes(10))
            ->with('customer')
            ->get();
        $sent = 0;

        foreach ($participants as $participant) {
            $alreadySent = Notification::query()
                ->where('user_id', $participant->customer->user_id)
                ->where('pool_id', $participant->pool_id)
                ->where('notification_type', 'RESERVATION_EXPIRING')
                ->where('created_at', '>=', $participant->joined_at)
                ->exists();

            if ($alreadySent) {
                continue;
            }

            Notification::query()->create([
                'user_id' => $participant->customer->user_id,
                'pool_id' => $participant->pool_id,
                'title' => 'Reservasi Segera Berakhir',
                'message' => 'Selesaikan pembayaran dalam 10 menit agar reservasi pool Anda tidak kedaluwarsa.',
                'notification_type' => 'RESERVATION_EXPIRING',
            ]);
            $sent++;
        }

        return $sent;
    }
}
