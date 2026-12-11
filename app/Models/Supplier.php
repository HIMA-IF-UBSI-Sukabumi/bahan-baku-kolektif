<?php

namespace App\Models;

use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $user_id
 * @property string $business_name
 * @property string $contact_name
 * @property string|null $business_email
 * @property string|null $phone
 * @property string|null $address
 * @property string|null $profile_img
 * @property string|null $banner_img
 * @property VerificationStatus $verification_status
 * @property string|null $rejection_reason
 * @property Carbon|null $verified_at
 * @property string|null $verified_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User $user
 * @property-read User|null $verifiedBy
 * @property-read Collection<int, Product> $products
 * @property-read Collection<int, SupplierPayoutAccount> $payoutAccounts
 */
#[Fillable([
    'user_id',
    'business_name',
    'contact_name',
    'business_email',
    'phone',
    'address',
    'profile_img',
    'banner_img',
    'verification_status',
    'rejection_reason',
    'verified_at',
    'verified_by',
])]
class Supplier extends Model
{
    /** @use HasFactory<Factory<Supplier>> */
    use HasFactory, HasUuids;

    protected function casts(): array
    {
        return [
            'verification_status' => VerificationStatus::class,
            'verified_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return HasMany<Product, $this> */
    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    /** @return HasMany<SupplierPayoutAccount, $this> */
    public function payoutAccounts(): HasMany
    {
        return $this->hasMany(SupplierPayoutAccount::class);
    }

    /** @return HasMany<ShippingCourier, $this> */
    public function shippingCouriers(): HasMany
    {
        return $this->hasMany(ShippingCourier::class);
    }

    /** @return BelongsTo<User, $this> */
    public function verifiedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
