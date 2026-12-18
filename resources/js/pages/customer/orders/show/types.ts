import type { OrderState } from '../types';

export type StepperStatus = 'done' | 'current' | 'upcoming';

export interface StepperStage {
    key: string;
    label: string;
    at: string | null;
    status: StepperStatus;
}

export interface TrackingHistoryItem {
    statusLabel: string;
    description: string | null;
    location: string | null;
    createdAt: string | null;
}

export interface DeliveryAttempt {
    id: string;
    attemptNumber: number;
    courierName: string | null;
    trackingNumber: string | null;
    status: string;
    statusLabel: string;
    isFailed: boolean;
    previousDeliveryId: string | null;
    failedAt: string | null;
    createdAt: string | null;
}

export interface OrderDeliveryDetail {
    attemptNumber: number;
    courierName: string | null;
    trackingNumber: string | null;
    estimatedArrival: string | null;
    latestStatus: string;
    trackingHistory: TrackingHistoryItem[];
    attempts: DeliveryAttempt[];
}

export interface OrderAddress {
    contactName: string;
    phone: string;
    fullAddress: string;
    city: string;
    province: string;
    postalCode: string | null;
}

export interface OrderPaymentSummary {
    quantity: number;
    unit: string;
    unitPrice: number;
    subtotal: number;
    shippingCost: number;
    supplierShippingShare: number;
    customerShippingAmount: number;
    shippingSharePercent: number;
    totalAmount: number;
    paymentMethod: string | null;
    paidAt: string | null;
}

export interface OrderProductDetail {
    poolId: string | null;
    title: string;
    supplierName: string;
    supplierEmail: string | null;
    imageUrl: string | null;
    poolUrl: string | null;
}

export interface OrderDetail {
    id: string;
    transactionCode: string | null;
    joinedAt: string | null;
    state: OrderState;
    statusLabel: string;
    canPay: boolean;
    cancellationReason: string | null;
}

export interface OrderDetailPageProps {
    order: OrderDetail;
    stepper: StepperStage[];
    delivery: OrderDeliveryDetail | null;
    address: OrderAddress | null;
    payment: OrderPaymentSummary;
    product: OrderProductDetail;
    review: { isReviewed: boolean; reviewUrl: string | null };
    refund: {
        refundCode: string;
        amount: number;
        refundUrl: string | null;
    } | null;
    retry: { deadline: string | null; retryUrl: string | null };
    notificationCount: number;
}
