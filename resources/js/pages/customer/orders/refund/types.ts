export type RefundTimelineStatus = 'done' | 'current' | 'upcoming';

export interface RefundTimelineStage {
    key: string;
    label: string;
    at: string | null;
    status: RefundTimelineStatus;
}

export interface RefundStatusRefund {
    code: string;
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
    requestedAt: string | null;
    processedAt: string | null;
    completedAt: string | null;
    reference: string | null;
    reason: string;
}

export interface RefundAmounts {
    subtotal: number;
    shipping: number;
    total: number;
}

export interface RefundMethod {
    paymentMethod: string | null;
    transactionCode: string | null;
}

export interface RefundOrderSummary {
    participantId: string;
    poolTitle: string;
    productTitle: string;
    supplierName: string;
    quantity: number;
    unit: string;
    subtotalLabel: string;
    imageUrl: string | null;
    detailUrl: string;
}

export interface RefundStatusPageProps {
    refund: RefundStatusRefund;
    amounts: RefundAmounts;
    method: RefundMethod;
    order: RefundOrderSummary;
    timeline: RefundTimelineStage[];
    state: 'processing' | 'completed' | 'failed';
    notificationCount: number;
}
