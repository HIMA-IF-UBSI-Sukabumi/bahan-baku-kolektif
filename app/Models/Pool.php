<?php

namespace App\Models;

use App\Enums\PoolStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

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
            'status' => PoolStatus::class,
            'locked_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function participants(): HasMany
    {
        return $this->hasMany(PoolParticipant::class);
    }

    public function payouts(): HasMany
    {
        return $this->hasMany(SupplierPayout::class);
    }
}
