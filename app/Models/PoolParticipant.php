<?php

namespace App\Models;

use App\Enums\ParticipantStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'pool_id',
    'customer_id',
    'customer_address_id',
    'quantity',
    'unit_price_snapshot',
    'subtotal',
    'shipping_cost_snapshot',
    'supplier_shipping_amount',
    'customer_shipping_amount',
    'total_amount',
    'status',
    'reservation_expires_at',
    'cancelled_at',
    'cancellation_reason',
    'joined_at',
])]
class PoolParticipant extends Model
{
    use HasFactory, HasUuids;

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_price_snapshot' => 'decimal:2',
            'subtotal' => 'decimal:2',
            'shipping_cost_snapshot' => 'decimal:2',
            'supplier_shipping_amount' => 'decimal:2',
            'customer_shipping_amount' => 'decimal:2',
            'total_amount' => 'decimal:2',
            'status' => ParticipantStatus::class,
            'reservation_expires_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'joined_at' => 'datetime',
        ];
    }

    public function pool(): BelongsTo
    {
        return $this->belongsTo(Pool::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function address(): BelongsTo
    {
        return $this->belongsTo(CustomerAddress::class, 'customer_address_id');
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(PoolParticipantTransaction::class);
    }

    public function latestTransaction(): HasOne
    {
        return $this->hasOne(PoolParticipantTransaction::class)->latestOfMany('attempt_number');
    }

    public function deliveries(): HasMany
    {
        return $this->hasMany(Delivery::class);
    }

    public function latestDelivery(): HasOne
    {
        return $this->hasOne(Delivery::class)->latestOfMany('attempt_number');
    }

    public function refund(): HasOne
    {
        return $this->hasOne(Refund::class);
    }

    public function latestRefund(): HasOne
    {
        return $this->hasOne(Refund::class)->latestOfMany('requested_at');
    }
}
