<?php

namespace App\Enums;

enum DeliveryStatus: string
{
    case Pending = 'PENDING';
    case ReadyToShip = 'READY_TO_SHIP';
    case Shipped = 'SHIPPED';
    case InTransit = 'IN_TRANSIT';
    case Delivered = 'DELIVERED';
    case Failed = 'FAILED';
}
