export type PaymentState = 'pending' | 'success' | 'failed' | 'expired';

export type PaymentMethod = 'BANK_TRANSFER' | 'EWALLET' | 'QRIS';

export interface PaymentAttempt {
    id: string;
    transactionCode: string;
    attemptNumber: number;
    method: string;
    methodLabel: string;
    status: string;
}

export interface PaymentParticipant {
    id: string;
    quantity: number;
    unit: string;
    reservationExpiresAt: string | null;
}

export interface PaymentPool {
    id: string | null;
    title: string | null;
    imageUrl: string | null;
    currentQuantity: number;
    targetQuantity: number;
}

export interface PaymentSummary {
    subtotal: number;
    shippingCost: number;
    supplierShippingAmount: number;
    customerShippingAmount: number;
    totalAmount: number;
    supplierShippingSharePercent: number;
}

export interface PaymentProps {
    state: PaymentState;
    participant: PaymentParticipant;
    pool: PaymentPool;
    summary: PaymentSummary;
    latestAttempt: PaymentAttempt | null;
    attempts: PaymentAttempt[];
    notificationCount: number;
    [key: string]: unknown;
}
