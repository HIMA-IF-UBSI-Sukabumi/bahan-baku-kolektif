<?php

namespace App\Models;

use App\Enums\DeliveryStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $delivery_id
 * @property DeliveryStatus $status
 * @property string|null $status_label
 * @property string|null $description
 * @property string|null $location
 * @property Carbon|null $created_at
 */
#[Fillable(['delivery_id', 'status', 'status_label', 'description', 'location'])]
class DeliveryTrackingHistory extends Model
{
    /** @use HasFactory<Factory<DeliveryTrackingHistory>> */
    use HasFactory, HasUuids;

    protected $table = 'delivery_tracking_history';

    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'status' => DeliveryStatus::class,
            'created_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Delivery, $this> */
    public function delivery(): BelongsTo
    {
        return $this->belongsTo(Delivery::class);
    }
}
