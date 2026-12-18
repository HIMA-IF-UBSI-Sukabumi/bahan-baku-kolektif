export type OrderStatusTab =
    | 'all'
    | 'pending_payment'
    | 'paid'
    | 'shipping'
    | 'completed'
    | 'refund';

export type OrderDateFilter = 'all' | '7d' | '30d' | '90d';

export type OrderState =
    | 'pending_payment'
    | 'paid'
    | 'shipping'
    | 'delivery_issue'
    | 'completed'
    | 'refund'
    | 'cancelled';

export interface OrderProduct {
    imageUrl: string | null;
    title: string;
    supplierName: string;
    quantityLabel: string;
}

export interface OrderMoqProgress {
    current: number;
    min: number;
    target: number;
    progressPercent: number;
    markerPercent: number;
}

export interface OrderDelivery {
    courierName: string | null;
    trackingNumber: string | null;
}

export interface OrderRefund {
    amount: number;
    status: string | null;
}

export interface OrderCardItem {
    id: string;
    transactionCode: string | null;
    joinedAt: string | null;
    state: OrderState;
    statusLabel: string;
    canPay: boolean;
    product: OrderProduct;
    quantity: number;
    unit: string;
    totalAmount: number;
    reservationExpiresAt: string | null;
    moq: OrderMoqProgress;
    delivery: OrderDelivery | null;
    retryDeadline: string | null;
    refund: OrderRefund | null;
    cancellationReason: string | null;
}

export interface OrderCounts {
    all: number;
    pending_payment: number;
    paid: number;
    shipping: number;
    completed: number;
    refund: number;
}

export interface OrderPaginationMeta {
    total: number;
    currentPage: number;
    lastPage: number;
    perPage: number;
}

export interface OrderFilters {
    status: OrderStatusTab;
    search: string;
    date: OrderDateFilter;
}

export interface OrdersPageProps {
    orders: OrderCardItem[];
    pagination: OrderPaginationMeta;
    counts: OrderCounts;
    filters: OrderFilters;
    hasAnyOrders: boolean;
}
