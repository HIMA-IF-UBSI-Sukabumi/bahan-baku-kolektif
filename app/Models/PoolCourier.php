<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\Pivot;

class PoolCourier extends Pivot
{
    use HasUuids;

    protected $table = 'pool_couriers';

    public $incrementing = false;

    protected $keyType = 'string';
}
