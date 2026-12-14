export type PoolStatus =
    | 'DRAFT'
    | 'OPEN'
    | 'MOQ_REACHED'
    | 'LOCKED'
    | 'PROCESSING'
    | 'COMPLETED'
    | 'EXPIRED'
    | 'CANCELED';

export interface PoolProduct {
    id: string;
    name: string;
    unit: string;
}

export interface PoolListItem {
    id: string;
    title: string;
    status: PoolStatus;
    current_quantity: number;
    min_quantity: number;
    target_quantity: number;
    deadline: string;
    paid_quantity: number;
    product: PoolProduct | null;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedPools {
    data: PoolListItem[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
}

export interface PoolFilters {
    search: string;
    status: string;
}

export interface PoolsIndexProps {
    title: string;
    businessName: string;
    pools: PaginatedPools;
    filters: PoolFilters;
}

export interface ProductOption {
    id: string;
    name: string;
    retail_price: string;
    stock_quantity: number;
    unit: string;
    image_path: string | null;
}

export interface CourierOption {
    id: string;
    courier_name: string;
    courier_type: string;
}

export interface EditablePool {
    id: string;
    productId: string;
    title: string;
    description: string | null;
    poolPrice: string;
    minQuantity: number;
    targetQuantity: number;
    shippingSharePercent: number;
    courierIds: string[];
    startAt: string;
    deadline: string;
    status: PoolStatus;
    participantsCount: number;
}

export interface PoolFormData {
    product_id: string;
    title: string;
    description: string;
    pool_price: string;
    min_quantity: number;
    target_quantity: number;
    supplier_shipping_share_percent: number;
    courier_ids: string[];
    start_at: string;
    deadline: string;
}

export interface PoolFormErrors {
    [key: string]: string | undefined;
}

export interface PoolFormProps {
    title: string;
    businessName: string;
    mode: 'create' | 'edit-draft' | 'edit-open';
    canCreatePool: boolean;
    verificationStatus: string;
    products: ProductOption[];
    couriers: CourierOption[];
    pool?: EditablePool;
}

export interface Participant {
    id: string;
    customerName: string;
    quantity: number;
    city: string;
    totalAmount: string;
    status: string;
    paymentStatus: string | null;
    joinedAt: string;
}

export interface ShippingSummary {
    estimatedTotal: string;
    supplierAmount: string;
    customerAmount: string;
}

export interface PoolActivity {
    id: string;
    title: string;
    occurredAt: string;
}

export interface PoolShowData {
    id: string;
    title: string;
    description: string | null;
    product: PoolProduct | null;
    imagePath: string | null;
    code: string;
    participantsCount: number;
    reservedQuantity: number;
    totalOrderValue: string;
    retailPriceSnapshot: string;
    poolPrice: string;
    minQuantity: number;
    targetQuantity: number;
    currentQuantity: number;
    paidQuantity: number;
    supplierShippingSharePercent: number;
    startAt: string;
    deadline: string;
    status: PoolStatus;
    canExtendDeadline: boolean;
    extensionWindowEndsAt: string | null;
    canLock: boolean;
    canEdit: boolean;
}

export interface PoolShowProps {
    title: string;
    businessName: string;
    pool: PoolShowData;
    participants: Participant[];
    shippingSummary: ShippingSummary;
    activities: PoolActivity[];
}
