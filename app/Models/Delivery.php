<?php

namespace App\Models;

use App\Enums\DeliveryStatus;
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
 * @property string $pool_participant_id
 * @property DeliveryStatus $delivery_status
 * @property Carbon|null $failed_at
 * @property Carbon|null $retry_decision_deadline
 * @property Carbon|null $shipped_at
 * @property Carbon|null $delivered_at
 * @property Carbon|null $estimated_arrival
 * @property-read PoolParticipant $participant
 */
#[Fillable([
    'pool_participant_id',
    'courier_id',
    'previous_delivery_id',
    'tracking_number',
    'attempt_number',
    'shipping_cost',
    'delivery_status',
    'failed_at',
    'retry_decision_deadline',
    'customer_retry_approved_at',
    'customer_retry_rejected_at',
    'supplier_retry_approved_at',
    'supplier_retry_rejected_at',
    'shipped_at',
    'delivered_at',
    'estimated_arrival',
])]
class Delivery extends Model
{
    /** @use HasFactory<Factory<Delivery>> */
    use HasFactory, HasUuids;

    protected function casts(): array
    {
        return [
            'attempt_number' => 'integer',
            'shipping_cost' => 'decimal:2',
            'delivery_status' => DeliveryStatus::class,
            'failed_at' => 'datetime',
            'retry_decision_deadline' => 'datetime',
            'customer_retry_approved_at' => 'datetime',
            'customer_retry_rejected_at' => 'datetime',
            'supplier_retry_approved_at' => 'datetime',
            'supplier_retry_rejected_at' => 'datetime',
            'shipped_at' => 'datetime',
            'delivered_at' => 'datetime',
            'estimated_arrival' => 'datetime',
        ];
    }

    /** @return BelongsTo<PoolParticipant, $this> */
    public function participant(): BelongsTo
    {
        return $this->belongsTo(PoolParticipant::class, 'pool_participant_id');
    }

    /** @return BelongsTo<ShippingCourier, $this> */
    public function courier(): BelongsTo
    {
        return $this->belongsTo(ShippingCourier::class, 'courier_id');
    }

    /** @return BelongsTo<Delivery, $this> */
    public function previousDelivery(): BelongsTo
    {
        return $this->belongsTo(Delivery::class, 'previous_delivery_id');
    }

    /** @return HasMany<DeliveryTrackingHistory, $this> */
    public function trackingHistory(): HasMany
    {
        return $this->hasMany(DeliveryTrackingHistory::class);
    }

    /** @return HasOne<Refund, $this> */
    public function refund(): HasOne
    {
        return $this->hasOne(Refund::class, 'failed_delivery_id');
    }

    /**
     * Ambil status keputusan kirim ulang milik supplier.
     *
     * Sumber kebenarannya adalah dua kolom pada delivery ini:
     * - supplier_retry_approved_at  -> supplier menyetujui kirim ulang
     * - supplier_retry_rejected_at  -> supplier menolak kirim ulang
     * - keduanya null               -> supplier belum memutuskan
     *
     * Kolom customer_retry_* sengaja hanya dibaca (tidak ada endpoint customer
     * yang dibuat di halaman ini); nilainya dipakai sebagai informasi status
     * bersama dengan keputusan supplier.
     */
    public function supplierRetryDecision(): string
    {
        if ($this->supplier_retry_approved_at !== null) {
            return 'APPROVED';
        }

        if ($this->supplier_retry_rejected_at !== null) {
            return 'REJECTED';
        }

        return 'PENDING';
    }
}
