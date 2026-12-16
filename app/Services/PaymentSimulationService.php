<?php

namespace App\Services;

use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PoolStatus;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

class PaymentSimulationService
{
    public function ensurePendingAttempt(
        PoolParticipant $participant,
        string $paymentMethod = 'QRIS',
    ): PoolParticipantTransaction {
        $pendingAttempt = $participant->transactions()
            ->where('payment_status', PaymentStatus::Pending)
            ->latest('attempt_number')
            ->first();

        if ($pendingAttempt instanceof PoolParticipantTransaction) {
            return $pendingAttempt;
        }

        return $this->createAttempt($participant, $paymentMethod);
    }

    public function createAttempt(PoolParticipant $participant, string $paymentMethod): PoolParticipantTransaction
    {
        if ($participant->status !== ParticipantStatus::PendingPayment) {
            throw new InvalidArgumentException('Participant is not pending payment.');
        }

        if ($participant->reservation_expires_at && $participant->reservation_expires_at->isPast()) {
            throw new InvalidArgumentException('Reservation has expired.');
        }

        return DB::transaction(function () use ($participant, $paymentMethod): PoolParticipantTransaction {
            $nextAttempt = (int) $participant->transactions()->max('attempt_number') + 1;

            return PoolParticipantTransaction::query()->create([
                'pool_participant_id' => $participant->id,
                'transaction_code' => 'TRX-'.strtoupper(Str::random(12)),
                'attempt_number' => $nextAttempt,
                'amount' => $participant->total_amount,
                'payment_method' => $paymentMethod,
                'payment_status' => PaymentStatus::Pending,
            ]);
        });
    }

    public function processAttempt(
        PoolParticipantTransaction $transaction,
        bool $succeed,
        ?string $reference = null,
        ?string $paymentMethod = null,
    ): PoolParticipantTransaction {
        return DB::transaction(function () use ($transaction, $succeed, $reference, $paymentMethod): PoolParticipantTransaction {
            /** @var PoolParticipantTransaction $lockedTx */
            $lockedTx = PoolParticipantTransaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if ($lockedTx->payment_status !== PaymentStatus::Pending) {
                throw new InvalidArgumentException('Transaction is already finalized.');
            }

            if ($paymentMethod !== null) {
                $lockedTx->payment_method = $paymentMethod;
            }

            /** @var PoolParticipant $participant */
            $participant = PoolParticipant::query()->whereKey($lockedTx->pool_participant_id)->lockForUpdate()->firstOrFail();

            if ($participant->reservation_expires_at && $participant->reservation_expires_at->isPast()) {
                $lockedTx->update([
                    'payment_method' => $lockedTx->payment_method,
                    'payment_status' => PaymentStatus::Expired,
                    'expired_at' => now(),
                ]);

                throw new InvalidArgumentException('Reservation has expired.');
            }

            if (! $succeed) {
                $lockedTx->update([
                    'payment_method' => $lockedTx->payment_method,
                    'payment_status' => PaymentStatus::Failed,
                    'failed_at' => now(),
                    'payment_reference' => $reference,
                ]);

                $participant->loadMissing('customer', 'pool.product.supplier');
                Notification::query()->create([
                    'user_id' => $participant->customer->user_id,
                    'pool_id' => $participant->pool_id,
                    'title' => 'Pembayaran Gagal',
                    'message' => 'Pembayaran pesanan Anda gagal. Silakan coba kembali melalui halaman pembayaran.',
                    'notification_type' => 'PAYMENT_FAILED',
                ]);
                Notification::query()->create([
                    'user_id' => $participant->pool->product->supplier->user_id,
                    'pool_id' => $participant->pool_id,
                    'title' => 'Pembayaran Peserta Gagal',
                    'message' => 'Pembayaran peserta pool gagal. Kuota dapat dibatalkan otomatis.',
                    'notification_type' => 'PAYMENT_FAILED',
                ]);

                return $lockedTx->fresh();
            }

            $lockedTx->update([
                'payment_method' => $lockedTx->payment_method,
                'payment_status' => PaymentStatus::Paid,
                'paid_at' => now(),
                'payment_reference' => $reference ?? 'SIM-'.strtoupper(Str::random(10)),
            ]);

            $participant->update([
                'status' => ParticipantStatus::Paid,
            ]);

            $participant->loadMissing('customer', 'pool.product.supplier');
            Notification::query()->create([
                'user_id' => $participant->customer->user_id,
                'pool_id' => $participant->pool_id,
                'title' => 'Pembayaran Berhasil',
                'message' => 'Pembayaran pesanan Anda berhasil diterima. Kami akan memberi kabar saat pesanan diproses.',
                'notification_type' => 'PAYMENT_SUCCESS',
            ]);
            Notification::query()->create([
                'user_id' => $participant->pool->product->supplier->user_id,
                'pool_id' => $participant->pool_id,
                'title' => 'Pembayaran Peserta Berhasil',
                'message' => 'Peserta pool telah membayar. Pesanan siap diproses.',
                'notification_type' => 'PAYMENT_SUCCESS',
            ]);

            /** @var Pool $pool */
            $pool = Pool::query()->whereKey($participant->pool_id)->lockForUpdate()->firstOrFail();
            $pool->loadMissing('product.supplier');

            $paidQuantity = (int) PoolParticipant::query()
                ->where('pool_id', $pool->id)
                ->where('status', ParticipantStatus::Paid)
                ->sum('quantity');

            if ($pool->status === PoolStatus::Open && $paidQuantity >= $pool->min_quantity) {
                $pool->update(['status' => PoolStatus::MoqReached]);

                Notification::query()->create([
                    'user_id' => $pool->product->supplier->user_id,
                    'pool_id' => $pool->id,
                    'title' => 'MOQ Pool Tercapai',
                    'message' => "Pool \"{$pool->title}\" telah mencapai MOQ ({$paidQuantity}/{$pool->min_quantity}). Anda dapat menutup pool secara manual.",
                    'notification_type' => 'POOL_MOQ_REACHED',
                ]);
            }

            return $lockedTx->fresh();
        });
    }
}
