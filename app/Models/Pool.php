<?php

namespace App\Models;

use App\Enums\PoolStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $product_id
 * @property string $title
 * @property string|null $description
 * @property string $retail_price_snapshot
 * @property string $pool_price
 * @property int $min_quantity
 * @property int $target_quantity
 * @property int $current_quantity
 * @property int $supplier_shipping_share_percent
 * @property Carbon|null $start_at
 * @property Carbon $deadline
 * @property PoolStatus $status
 * @property Carbon|null $locked_at
 * @property Carbon|null $completed_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Product $product
 */
#[Fillable([
    'product_id',
    'title',
    'description',
    'retail_price_snapshot',
    'pool_price',
    'min_quantity',
    'target_quantity',
    'current_quantity',
    'supplier_shipping_share_percent',
    'start_at',
    'deadline',
    'status',
    'locked_at',
    'completed_at',
])]
class Pool extends Model
{
    /** @use HasFactory<Factory<Pool>> */
    use HasFactory, HasUuids;

    protected function casts(): array
    {
        return [
            'retail_price_snapshot' => 'decimal:2',
            'pool_price' => 'decimal:2',
            'min_quantity' => 'integer',
            'target_quantity' => 'integer',
            'current_quantity' => 'integer',
            'supplier_shipping_share_percent' => 'integer',
            'start_at' => 'datetime',
            'deadline' => 'datetime',
            'status' => PoolStatus::class, // OPEN, MOQ_REACHED, LOCKED, PROCESSING, COMPLETED, EXPIRED, CANCELED.
            'locked_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Product, $this> */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /** @return HasMany<PoolParticipant, $this> */
    public function participants(): HasMany
    {
        return $this->hasMany(PoolParticipant::class);
    }

    /** @return HasMany<SupplierPayout, $this> */
    public function payouts(): HasMany
    {
        return $this->hasMany(SupplierPayout::class);
    }

    /** @return BelongsToMany<ShippingCourier, $this, PoolCourier> */
    public function couriers(): BelongsToMany
    {
        return $this->belongsToMany(ShippingCourier::class, 'pool_couriers', 'pool_id', 'courier_id')
            ->using(PoolCourier::class)
            ->withTimestamps();
    }
}
