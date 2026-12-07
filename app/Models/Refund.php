<?php

namespace App\Models;

use App\Enums\RefundStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'pool_participant_id',
    'transaction_id',
    'failed_delivery_id',
    'refund_code',
    'refund_subtotal',
    'refund_shipping_amount',
    'refund_amount',
    'refund_reason',
    'refund_status',
    'requested_at',
    'processed_at',
    'completed_at',
    'refund_reference',
])]
class Refund extends Model
{
    use HasFactory, HasUuids;

    protected function casts(): array
    {
        return [
            'refund_subtotal' => 'decimal:2',
            'refund_shipping_amount' => 'decimal:2',
            'refund_amount' => 'decimal:2',
            'refund_status' => RefundStatus::class,
            'requested_at' => 'datetime',
            'processed_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function participant(): BelongsTo
    {
        return $this->belongsTo(PoolParticipant::class, 'pool_participant_id');
    }

    public function transaction(): BelongsTo
    {
        return $this->belongsTo(PoolParticipantTransaction::class, 'transaction_id');
    }

    public function failedDelivery(): BelongsTo
    {
        return $this->belongsTo(Delivery::class, 'failed_delivery_id');
    }
}
