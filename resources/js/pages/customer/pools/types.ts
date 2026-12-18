export type PoolSortOption = 'ending' | 'savings' | 'newest' | 'progress';

export interface PoolCardItem {
    id: string;
    title: string;
    productName: string;
    unit: string;
    imageUrl: string | null;
    supplierName: string;
    categoryName: string;
    poolPrice: number;
    retailPrice: number;
    savingsPercent: number;
    currentQuantity: number;
    paidQuantity: number;
    minQuantity: number;
    targetQuantity: number;
    progressPercent: number;
    moqMarkerPercent: number;
    isMoqReached: boolean;
    shippingSharePercent: number;
    remainingLabel: string;
    isUrgent: boolean;
}

export interface CategoryChildItem {
    id: string;
    name: string;
}

export interface CategoryTreeItem {
    id: string;
    name: string;
    children: CategoryChildItem[];
}

export interface PoolFilterState {
    search: string;
    sort: PoolSortOption;
    categories: string[];
    min_price: number | null;
    max_price: number | null;
    shipping_shares: number[];
    moq_reached: boolean;
}

export interface PoolPaginationMeta {
    total: number;
    showing: number;
    perPage: number;
    hasMore: boolean;
}

export interface ExplorePoolsPageProps {
    pools: PoolCardItem[];
    pagination: PoolPaginationMeta;
    categories: CategoryTreeItem[];
    filters: PoolFilterState;
}
