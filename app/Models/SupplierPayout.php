<?php

namespace App\Models;

use App\Enums\PayoutMethod;
use App\Enums\PayoutStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $pool_id
 * @property string $supplier_id
 * @property string $payout_account_id
 * @property PayoutMethod $payout_method_snapshot
 * @property string $provider_name_snapshot
 * @property string $account_identifier_snapshot
 * @property string|null $account_holder_snapshot
 * @property string $payout_code
 * @property string $idempotency_key
 * @property string $amount
 * @property PayoutStatus $payout_status
 * @property string|null $payout_reference
 * @property Carbon $requested_at
 * @property Carbon|null $processed_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Pool $pool
 * @property-read Supplier $supplier
 * @property-read SupplierPayoutAccount $payoutAccount
 */
#[Fillable([
    'pool_id',
    'supplier_id',
    'payout_account_id',
    'payout_method_snapshot',
    'provider_name_snapshot',
    'account_identifier_snapshot',
    'account_holder_snapshot',
    'payout_code',
    'idempotency_key',
    'amount',
    'payout_status',
    'payout_reference',
    'requested_at',
    'processed_at',
])]
class SupplierPayout extends Model
{
    /** @use HasFactory<Factory<SupplierPayout>> */
    use HasFactory, HasUuids;

    protected function casts(): array
    {
        return [
            'payout_method_snapshot' => PayoutMethod::class,
            'amount' => 'decimal:2',
            'payout_status' => PayoutStatus::class,
            'requested_at' => 'datetime',
            'processed_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Pool, $this> */
    public function pool(): BelongsTo
    {
        return $this->belongsTo(Pool::class);
    }

    /** @return BelongsTo<Supplier, $this> */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    /** @return BelongsTo<SupplierPayoutAccount, $this> */
    public function payoutAccount(): BelongsTo
    {
        return $this->belongsTo(SupplierPayoutAccount::class, 'payout_account_id');
    }
}
