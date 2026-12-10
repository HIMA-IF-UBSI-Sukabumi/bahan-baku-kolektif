<?php

namespace App\Models;

use App\Enums\PayoutMethod;
use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $supplier_id
 * @property PayoutMethod $payment_type
 * @property string $provider_name
 * @property string $account_identifier
 * @property string|null $account_holder_name
 * @property string|null $qris_image_path
 * @property bool $is_default
 * @property VerificationStatus $verification_status
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property Carbon|null $deleted_at
 * @property-read Supplier $supplier
 * @property-read Collection<int, SupplierPayout> $payouts
 */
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
    /** @use HasFactory<Factory<SupplierPayoutAccount>> */
    use HasFactory, HasUuids, SoftDeletes;

    protected function casts(): array
    {
        return [
            'payment_type' => PayoutMethod::class,
            'is_default' => 'boolean',
            'verification_status' => VerificationStatus::class,
        ];
    }

    /** @return BelongsTo<Supplier, $this> */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    /** @return HasMany<SupplierPayout, $this> */
    public function payouts(): HasMany
    {
        return $this->hasMany(SupplierPayout::class, 'payout_account_id');
    }
}
