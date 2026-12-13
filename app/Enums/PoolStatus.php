<?php

namespace App\Enums;

enum PoolStatus: string
{
    case Draft = 'DRAFT';
    case Open = 'OPEN';
    case MoqReached = 'MOQ_REACHED';
    case Locked = 'LOCKED';
    case Processing = 'PROCESSING';
    case Completed = 'COMPLETED';
    case Expired = 'EXPIRED';
    case Canceled = 'CANCELED';
}
