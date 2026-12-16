export type DecisionValue = 'PENDING' | 'APPROVED' | 'REJECTED';

export type RetryVariant =
    | 'PENDING'
    | 'WAITING_CUSTOMER'
    | 'BOTH_APPROVED'
    | 'REJECTED_OR_EXPIRED';

export interface TrackingHistoryItem {
    id: string;
    label: string;
    description: string | null;
    location: string | null;
    occurredAt: string;
}

export interface RetryDeliveryItem {
    id: string;
    orderCode: string;
    failedAt: string;
    retryDecisionDeadline: string | null;
    customerName: string;
    poolTitle: string;
    productName: string;
    unit: string;
    quantity: number;
    reason: string;
    supplierDecision: DecisionValue;
    customerDecision: DecisionValue;
    variant: RetryVariant;
    canApprove: boolean;
    canReject: boolean;
    courierName: string;
    trackingNumber: string | null;
    attemptNumber: number;
    trackingHistory: TrackingHistoryItem[];
    retryDelivery: {
        id: string;
        attemptNumber: number;
        trackingNumber: string | null;
    } | null;
    refund: {
        code: string;
        amount: string;
        status: string;
    } | null;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedRetryDecisions {
    data: RetryDeliveryItem[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
}

export interface RetryDecisionFilters {
    tab: 'pending' | 'history';
    delivery: string | null;
}

export interface RetryDecisionsIndexProps {
    title: string;
    businessName: string;
    deliveries: PaginatedRetryDecisions;
    pendingCount: number;
    historyCount: number;
    filters: RetryDecisionFilters;
}
