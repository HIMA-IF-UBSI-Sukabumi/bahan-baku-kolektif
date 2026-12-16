<?php

namespace App\Models;

use App\Enums\ParticipantStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $pool_id
 * @property string $customer_id
 * @property string|null $preferred_courier_id
 * @property int $quantity
 * @property ParticipantStatus $status
 * @property Carbon $joined_at
 * @property-read Pool $pool
 * @property-read Customer $customer
 * @property-read CustomerAddress $address
 * @property-read ShippingCourier|null $preferredCourier
 * @property-read PoolParticipantTransaction|null $latestTransaction
 */
#[Fillable([
    'pool_id',
    'customer_id',
    'customer_address_id',
    'preferred_courier_id',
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
    /** @use HasFactory<Factory<PoolParticipant>> */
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

    /** @return BelongsTo<Pool, $this> */
    public function pool(): BelongsTo
    {
        return $this->belongsTo(Pool::class);
    }

    /** @return BelongsTo<Customer, $this> */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /** @return BelongsTo<CustomerAddress, $this> */
    public function address(): BelongsTo
    {
        return $this->belongsTo(CustomerAddress::class, 'customer_address_id');
    }

    /** @return BelongsTo<ShippingCourier, $this> */
    public function preferredCourier(): BelongsTo
    {
        return $this->belongsTo(ShippingCourier::class, 'preferred_courier_id');
    }

    /** @return HasMany<PoolParticipantTransaction, $this> */
    public function transactions(): HasMany
    {
        return $this->hasMany(PoolParticipantTransaction::class);
    }

    /** @return HasOne<PoolParticipantTransaction, $this> */
    public function latestTransaction(): HasOne
    {
        // latestOfMany() emits MAX(uuid) in its subquery, which PostgreSQL
        // cannot execute. Use an ordered hasOne instead.
        return $this->hasOne(PoolParticipantTransaction::class)
            ->orderByDesc('attempt_number')
            ->orderByDesc('created_at');
    }

    /** @return HasMany<Delivery, $this> */
    public function deliveries(): HasMany
    {
        return $this->hasMany(Delivery::class);
    }

    /** @return HasOne<Delivery, $this> */
    public function latestDelivery(): HasOne
    {
        // latestOfMany() emits MAX(uuid) in its subquery, which PostgreSQL
        // cannot execute. Use an ordered hasOne instead.
        return $this->hasOne(Delivery::class)
            ->orderByDesc('attempt_number')
            ->orderByDesc('created_at');
    }

    /** @return HasOne<Refund, $this> */
    public function refund(): HasOne
    {
        return $this->hasOne(Refund::class);
    }

    /** @return HasOne<Refund, $this> */
    public function latestRefund(): HasOne
    {
        // latestOfMany() emits MAX(uuid) in its subquery, which PostgreSQL
        // cannot execute. Use an ordered hasOne instead.
        return $this->hasOne(Refund::class)
            ->orderByDesc('requested_at')
            ->orderByDesc('created_at');
    }
}
