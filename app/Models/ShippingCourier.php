<?php

namespace App\Models;

use App\Enums\CourierType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property string $id
 * @property string|null $supplier_id
 * @property CourierType $courier_type
 * @property bool $is_active
 * @property-read Collection<int, Pool> $pools
 */
#[Fillable([
    'supplier_id',
    'courier_name',
    'courier_code',
    'logo_path',
    'courier_type',
    'description',
    'is_active',
])]
class ShippingCourier extends Model
{
    /** @use HasFactory<Factory<ShippingCourier>> */
    use HasFactory, HasUuids;

    protected function casts(): array
    {
        return [
            'courier_type' => CourierType::class,
            'is_active' => 'boolean',
        ];
    }

    /** @return BelongsTo<Supplier, $this> */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    /** @return HasMany<Delivery, $this> */
    public function deliveries(): HasMany
    {
        return $this->hasMany(Delivery::class, 'courier_id');
    }

    /** @return BelongsToMany<Pool, $this, PoolCourier> */
    public function pools(): BelongsToMany
    {
        return $this->belongsToMany(Pool::class, 'pool_couriers', 'courier_id', 'pool_id')
            ->using(PoolCourier::class)
            ->withTimestamps();
    }
}
