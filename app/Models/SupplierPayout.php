<?php

namespace App\Models;

use App\Enums\PayoutMethod;
use App\Enums\PayoutStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'pool_id',
    'supplier_id',
    'payout_account_id',
    'payout_method_snapshot',
    'provider_name_snapshot',
    'account_identifier_snapshot',
    'account_holder_snapshot',
    'payout_code',
    'amount',
    'payout_status',
    'payout_reference',
    'requested_at',
    'processed_at',
])]
class SupplierPayout extends Model
{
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

    public function pool(): BelongsTo
    {
        return $this->belongsTo(Pool::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function payoutAccount(): BelongsTo
    {
        return $this->belongsTo(SupplierPayoutAccount::class, 'payout_account_id');
    }
}
