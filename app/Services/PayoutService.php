<?php

namespace App\Services;

use App\Enums\ParticipantStatus;
use App\Enums\PayoutStatus;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\SupplierPayout;
use App\Models\SupplierPayoutAccount;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

class PayoutService
{
    public function createPoolPayout(Pool $pool, SupplierPayoutAccount $account): SupplierPayout
    {
        $pool->loadMissing('product.supplier');
        $supplier = $pool->product->supplier;

        if ($account->supplier_id !== $supplier->id) {
            throw new InvalidArgumentException('Payout account does not belong to pool supplier.');
        }

        return DB::transaction(function () use ($pool, $supplier, $account): SupplierPayout {
            $completedSubtotal = (float) PoolParticipant::query()
                ->where('pool_id', $pool->id)
                ->where('status', ParticipantStatus::Completed)
                ->sum('subtotal');

            if ($completedSubtotal <= 0) {
                throw new InvalidArgumentException('No completed participant orders available for payout.');
            }

            return SupplierPayout::query()->create([
                'pool_id' => $pool->id,
                'supplier_id' => $supplier->id,
                'payout_account_id' => $account->id,
                'payout_method_snapshot' => $account->payment_type,
                'provider_name_snapshot' => $account->provider_name,
                'account_identifier_snapshot' => $account->account_identifier,
                'account_holder_snapshot' => $account->account_holder_name,
                'payout_code' => 'PAY-'.strtoupper(Str::random(12)),
                'amount' => round($completedSubtotal, 2),
                'payout_status' => PayoutStatus::Paid,
                'payout_reference' => 'SIM-PAY-'.strtoupper(Str::random(10)),
                'requested_at' => now(),
                'processed_at' => now(),
            ]);
        });
    }
}
