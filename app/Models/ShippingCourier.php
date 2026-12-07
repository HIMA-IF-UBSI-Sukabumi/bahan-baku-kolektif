<?php

namespace App\Models;

use App\Enums\CourierType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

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
    use HasFactory, HasUuids;

    protected function casts(): array
    {
        return [
            'courier_type' => CourierType::class,
            'is_active' => 'boolean',
        ];
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function deliveries(): HasMany
    {
        return $this->hasMany(Delivery::class, 'courier_id');
    }
}
