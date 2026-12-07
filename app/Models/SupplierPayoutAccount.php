<?php

namespace App\Models;

use App\Enums\PayoutMethod;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'supplier_id',
    'payment_type',
    'provider_name',
    'account_identifier',
    'account_holder_name',
    'qris_image_path',
    'is_default',
    'verification_status',
])]
class SupplierPayoutAccount extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected function casts(): array
    {
        return [
            'payment_type' => PayoutMethod::class,
            'is_default' => 'boolean',
            'verification_status' => VerificationStatus::class,
        ];
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function payouts(): HasMany
    {
        return $this->hasMany(SupplierPayout::class, 'payout_account_id');
    }
}
