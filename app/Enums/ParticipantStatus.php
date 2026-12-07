<?php

namespace App\Enums;

enum ParticipantStatus: string
{
    case PendingPayment = 'PENDING_PAYMENT';
    case Paid = 'PAID';
    case Fulfilling = 'FULFILLING';
    case DeliveryIssue = 'DELIVERY_ISSUE';
    case Completed = 'COMPLETED';
    case RefundPending = 'REFUND_PENDING';
    case Refunded = 'REFUNDED';
    case Cancelled = 'CANCELLED';
}
