<?php

namespace App\Models;

use App\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property string $id
 * @property string $pool_participant_id
 * @property string $transaction_code
 * @property PaymentStatus $payment_status
 * @property int $attempt_number
 * @property-read PoolParticipant $participant
 */
#[Fillable([
    'pool_participant_id',
    'transaction_code',
    'attempt_number',
    'amount',
    'payment_method',
    'payment_status',
    'payment_reference',
    'paid_at',
    'failed_at',
    'expired_at',
])]
class PoolParticipantTransaction extends Model
{
    /** @use HasFactory<Factory<PoolParticipantTransaction>> */
    use HasFactory, HasUuids;

    protected function casts(): array
    {
        return [
            'attempt_number' => 'integer',
            'amount' => 'decimal:2',
            'payment_status' => PaymentStatus::class,
            'paid_at' => 'datetime',
            'failed_at' => 'datetime',
            'expired_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<PoolParticipant, $this> */
    public function participant(): BelongsTo
    {
        return $this->belongsTo(PoolParticipant::class, 'pool_participant_id');
    }
}
