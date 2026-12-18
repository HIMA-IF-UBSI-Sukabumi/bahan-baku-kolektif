<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PayoutStatus;
use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Exceptions\PayoutRejectedException;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\SupplierPayout;
use App\Models\SupplierPayoutAccount;
use Brick\Math\BigDecimal;
use Brick\Math\RoundingMode;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PayoutService
{
    /** Simulasi batas transfer per akun tujuan. */
    private const MAX_TRANSFER_AMOUNT = '50000000.00';

    public function createPoolPayout(
        Pool $pool,
        SupplierPayoutAccount $account,
        ?string $idempotencyKey = null,
    ): SupplierPayout {
        $payout = DB::transaction(function () use ($pool, $account, $idempotencyKey): SupplierPayout {
            /** @var Pool $lockedPool */
            $lockedPool = Pool::query()->whereKey($pool->id)->lockForUpdate()->firstOrFail();
            $lockedPool->loadMissing('product.supplier');
            $supplier = $lockedPool->product->supplier;

            if ($lockedPool->status !== PoolStatus::Completed) {
                $this->reject(
                    'pool_not_completed',
                    'Payout hanya tersedia setelah pool selesai (COMPLETED).',
                );
            }

            $failedDelivery = PoolParticipant::query()
                ->where('pool_id', $lockedPool->id)
                ->whereDoesntHave('refund')
                ->whereHas('deliveries', fn ($query) => $query
                    ->where('delivery_status', DeliveryStatus::Failed))
                ->exists();

            if ($failedDelivery) {
                $this->reject(
                    'delivery_failed',
                    'Masih ada pengiriman gagal pada pool ini.',
                );
            }

            /** @var SupplierPayoutAccount $lockedAccount */
            $lockedAccount = SupplierPayoutAccount::query()
                ->whereKey($account->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedAccount->supplier_id !== $supplier->id
                || $lockedAccount->verification_status !== VerificationStatus::Verified) {
                $this->reject(
                    'account_invalid',
                    'Rekening payout tidak valid, tidak terdeteksi, atau belum terverifikasi.',
                );
            }

            if ($idempotencyKey !== null) {
                $sameKeyPayout = SupplierPayout::query()
                    ->where('idempotency_key', $idempotencyKey)
                    ->first();

                if ($sameKeyPayout !== null) {
                    if ($sameKeyPayout->pool_id !== $lockedPool->id
                        || $sameKeyPayout->payout_account_id !== $lockedAccount->id) {
                        $this->reject(
                            'conflict',
                            'Idempotency key sudah digunakan untuk pengajuan payout lain.',
                        );
                    }

                    return $sameKeyPayout;
                }
            }

            $existingPayout = SupplierPayout::query()
                ->where('pool_id', $lockedPool->id)
                ->first();

            if ($existingPayout !== null) {
                if ($existingPayout->payout_account_id !== $lockedAccount->id) {
                    $this->reject(
                        'conflict',
                        'Payout untuk pool ini sudah pernah diajukan dengan rekening lain.',
                    );
                }

                return $existingPayout;
            }

            $completedSubtotal = BigDecimal::of((string) PoolParticipant::query()
                ->where('pool_id', $lockedPool->id)
                ->where('status', ParticipantStatus::Completed)
                ->whereDoesntHave('refund')
                ->whereHas('deliveries', fn ($query) => $query
                    ->where('delivery_status', DeliveryStatus::Delivered))
                ->sum('subtotal'))
                ->toScale(2, RoundingMode::HalfUp);

            if (! $completedSubtotal->isPositive()) {
                $this->reject(
                    'no_eligible_orders',
                    'Tidak ada pesanan terkirim yang dapat dicairkan.',
                );
            }

            $limit = BigDecimal::of(self::MAX_TRANSFER_AMOUNT);

            if ($completedSubtotal->isGreaterThan($limit)) {
                $this->reject(
                    'amount_exceeds_limit',
                    'Jumlah payout melebihi batas transfer rekening tujuan.',
                );
            }

            return SupplierPayout::query()->create([
                'pool_id' => $lockedPool->id,
                'supplier_id' => $supplier->id,
                'payout_account_id' => $lockedAccount->id,
                'payout_method_snapshot' => $lockedAccount->payment_type,
                'provider_name_snapshot' => $lockedAccount->provider_name,
                'account_identifier_snapshot' => $lockedAccount->account_identifier,
                'account_holder_snapshot' => $lockedAccount->account_holder_name,
                'payout_code' => $this->nextPayoutCode(),
                'idempotency_key' => $idempotencyKey ?? 'supplier-payout:pool:'.$lockedPool->id,
                'amount' => $completedSubtotal->toString(),
                'payout_status' => PayoutStatus::Pending,
                'payout_reference' => 'SIM-PAY-'.strtoupper(Str::random(10)),
                'requested_at' => now(),
            ]);
        });

        // Simulasi: jeda antar transisi agar status PENDING -> PROCESSING
        // -> PAID benar-benar tercatat di database, bukan hanya state akhir.
        $payout->update(['payout_status' => PayoutStatus::Processing]);
        sleep(1);
        $payout->update([
            'payout_status' => PayoutStatus::Paid,
            'processed_at' => now(),
        ]);

        return $payout;
    }

    /** Kode payout unik per hari: PAY-YYYYMMDD-NNN. */
    private function nextPayoutCode(): string
    {
        $prefix = 'PAY-'.now()->format('Ymd').'-';
        $lastCode = SupplierPayout::query()
            ->where('payout_code', 'like', $prefix.'%')
            ->orderByDesc('payout_code')
            ->lockForUpdate()
            ->value('payout_code');

        $next = $lastCode === null
            ? 1
            : ((int) substr((string) $lastCode, -3)) + 1;

        return $prefix.str_pad((string) $next, 3, '0', STR_PAD_LEFT);
    }

    private function reject(string $reason, string $message): never
    {
        throw new PayoutRejectedException($reason, $message);
    }
}
