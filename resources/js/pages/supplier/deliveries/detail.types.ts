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
