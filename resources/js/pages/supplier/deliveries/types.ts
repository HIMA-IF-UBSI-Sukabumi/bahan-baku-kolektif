export type DeliveryStatusValue =
    | 'PENDING'
    | 'READY_TO_SHIP'
    | 'SHIPPED'
    | 'IN_TRANSIT'
    | 'DELIVERED'
    | 'FAILED';

export interface DeliveryItem {
    id: string;
    orderCode: string;
    status: DeliveryStatusValue;
    attemptNumber: number;
    customerName: string;
    city: string;
    poolTitle: string;
    courierName: string;
    trackingNumber: string | null;
    shippingCost: string;
    estimatedArrival: string | null;
    createdAt: string;
    canReady: boolean;
    canShip: boolean;
    canDeliver: boolean;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedDeliveries {
    data: DeliveryItem[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
}

export interface DeliveryFilters {
    search: string;
    status: string;
    pool_id: string;
    courier_id: string;
}

export interface PoolOption {
    id: string;
    title: string;
}

export interface CourierOption {
    id: string;
    name: string;
    type: string;
}

export interface DeliveriesIndexProps {
    title: string;
    businessName: string;
    deliveries: PaginatedDeliveries;
    statusCounts: Record<DeliveryStatusValue, number>;
    pools: PoolOption[];
    couriers: CourierOption[];
    filters: DeliveryFilters;
}
