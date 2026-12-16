export interface CourierOption {
    id: string;
    name: string;
    type: string;
}

export interface RecipientSnapshot {
    name: string;
    phone: string | null;
    address: string;
}

export interface PreviousDelivery {
    trackingNumber: string | null;
    status: string;
    attemptNumber: number;
}

export interface RetryDecisionSnapshot {
    failedAt: string | null;
    deadline: string | null;
    supplierDecision: 'PENDING' | 'APPROVED' | 'REJECTED';
    customerDecision: 'PENDING' | 'APPROVED' | 'REJECTED';
    canDecide: boolean;
    refund: {
        code: string;
        amount: string;
        status: string;
    } | null;
    retryDeliveryId: string | null;
}

export interface DeliveryDetail {
    id: string;
    orderCode: string;
    status: string;
    attemptNumber: number;
    canFail: boolean;
    nextStatuses: string[];
    recipient: RecipientSnapshot;
    courierId: string;
    couriers: CourierOption[];
    courierName: string;
    courierType: string;
    trackingNumber: string | null;
    estimatedArrival: string;
    shippingCost: string;
    shippingSharePercent: number;
    supplierShippingAmount: string;
    customerShippingAmount: string;
    previousDelivery: PreviousDelivery | null;
    retryDecision: RetryDecisionSnapshot;
}

export interface TrackingHistoryItem {
    id: string;
    label: string;
    status: string;
    description: string | null;
    location: string | null;
    occurredAt: string;
}

export interface DeliveryShowProps {
    title: string;
    businessName: string;
    delivery: DeliveryDetail;
    trackingHistory: TrackingHistoryItem[];
}
