import type { PageProps as InertiaPageProps } from '@inertiajs/core';
import type { ComponentType, ReactNode } from 'react';

export type PoolStatus =
    | 'OPEN'
    | 'MOQ_REACHED'
    | 'LOCKED'
    | 'PROCESSING'
    | 'COMPLETED'
    | 'EXPIRED'
    | 'CANCELED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED';

export type DeliveryStatus =
    | 'PENDING'
    | 'READY_TO_SHIP'
    | 'SHIPPED'
    | 'IN_TRANSIT'
    | 'DELIVERED'
    | 'FAILED';

export type RefundStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export type PayoutStatus = 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED';

export interface PoolRecord {
    id: string;
    title: string;
    productName: string;
    supplierName: string;
    currentQuantity: number;
    targetQuantity: number;
    minQuantity: number;
    unit: string;
    deadline: string;
    status: PoolStatus;
}

export interface TransactionRecord {
    id: string;
    code: string;
    customerName: string;
    poolTitle: string;
    attemptNumber: number;
    paymentMethod: string;
    amount: string;
    amountLabel: string;
    status: PaymentStatus;
    occurredAt: string | null;
}

export interface DeliveryRecord {
    id: string;
    customerName: string;
    poolTitle: string;
    courierName: string;
    trackingNumber: string | null;
    attemptNumber: number;
    status: DeliveryStatus;
    failedAt: string | null;
    retryDecisionDeadline: string | null;
}

export interface RefundRecord {
    id: string;
    code: string;
    customerName: string;
    poolTitle: string;
    refundSubtotal: string;
    refundSubtotalLabel: string;
    refundShippingAmount: string;
    refundShippingAmountLabel: string;
    refundAmount: string;
    refundAmountLabel: string;
    status: RefundStatus;
    requestedAt: string;
}

export interface PayoutRecord {
    id: string;
    code: string;
    supplierName: string;
    poolTitle: string;
    providerName: string;
    accountIdentifier: string;
    amount: string;
    amountLabel: string;
    status: PayoutStatus;
    requestedAt: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    page?: number | null;
    active: boolean;
}

export interface PaginatedData<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    from: number | null;
    last_page: number;
    per_page: number;
    to: number | null;
    total: number;
}

export interface MonitoringFilters {
    search: string;
    dateFrom: string;
    dateTo: string;
    poolStatus: string;
    transactionStatus: string;
    deliveryStatus: string;
    refundStatus: string;
    payoutStatus: string;
}

export interface PoolStats {
    total: number;
    active: number;
    moqReached: number;
    endedOrCanceled: number;
}

export interface OperationalAnomalies {
    failedTransactions: number;
    failedDeliveries: number;
    failedRefunds: number;
    failedPayouts: number;
}

export interface StatusOption {
    value: string;
    label: string;
}

export interface OperationalMonitoringPageProps extends InertiaPageProps {
    pools: PaginatedData<PoolRecord>;
    transactions: PaginatedData<TransactionRecord>;
    deliveries: PaginatedData<DeliveryRecord>;
    refunds: PaginatedData<RefundRecord>;
    payouts: PaginatedData<PayoutRecord>;
    filters: MonitoringFilters;
    poolStats: PoolStats;
    anomalies: OperationalAnomalies;
    notificationCount: number;
    pendingSupplierCount: number;
    errors: Record<string, string>;
}

export interface AdminLayoutProps {
    title: string;
    notificationCount?: number;
    pendingSupplierCount?: number;
    showSearch?: boolean;
    children: ReactNode;
}

type AdminLayoutEntry =
    | ComponentType<AdminLayoutProps>
    | [ComponentType<AdminLayoutProps>, Omit<AdminLayoutProps, 'children'>];

export type OperationalMonitoringPageComponent = ((
    props: OperationalMonitoringPageProps,
) => ReactNode) & {
    layout?: AdminLayoutEntry[];
};
