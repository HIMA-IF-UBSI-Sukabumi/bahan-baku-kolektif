export type RetryApprovalStatus = 'waiting' | 'approved' | 'rejected';
export type RetryDecisionState =
    | 'awaiting_customer'
    | 'customer_approved'
    | 'approved_both'
    | 'rejected_or_expired';

export interface RetryAttempt {
    attemptNumber: number;
    status: string;
    courierName: string | null;
    trackingNumber: string | null;
    failedAt: string | null;
    isFailed: boolean;
}

export interface DeliveryRetryPageProps {
    order: {
        id: string;
        transactionCode: string | null;
        poolTitle: string;
        productTitle: string;
        supplierName: string;
        supplierEmail: string | null;
    };
    alert: {
        reason: string;
        failedAt: string | null;
        attemptNumber: number;
    };
    deadline: {
        retryDecisionDeadline: string | null;
        remainingPercent: number;
        isExpired: boolean;
    };
    approval: {
        customer: { status: RetryApprovalStatus; at: string | null };
        supplier: { status: RetryApprovalStatus; at: string | null };
    };
    state: RetryDecisionState;
    refundEstimate: {
        subtotal: number;
        customerShippingAmount: number;
        total: number;
    };
    attempts: RetryAttempt[];
    refund: { refundCode: string; url: string | null } | null;
    newDeliveryUrl: string | null;
    notificationCount: number;
}
