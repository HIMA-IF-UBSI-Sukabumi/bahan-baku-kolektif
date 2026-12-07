<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'customer_id',
    'label',
    'contact_name',
    'phone',
    'province',
    'city',
    'district',
    'postal_code',
    'full_address',
    'note',
    'latitude',
    'longitude',
    'is_default',
])]
class CustomerAddress extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'customer_address';

    protected function casts(): array
    {
        return [
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
            'is_default' => 'boolean',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }
}
