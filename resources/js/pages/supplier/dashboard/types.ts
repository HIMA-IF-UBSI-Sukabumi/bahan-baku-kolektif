export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

export type PoolStatus =
    | "DRAFT"
    | "OPEN"
    | "MOQ_REACHED"
    | "LOCKED"
    | "PROCESSING"
    | "COMPLETED"
    | "EXPIRED"
    | "CANCELED";

export type PayoutStatus = "PENDING" | "PROCESSING" | "PAID" | "FAILED";

export type ActivityType = "product" | "pool" | "delivery";

export interface SupplierSummary {
    businessName: string;
    verificationStatus: VerificationStatus;
    rejectionReason: string | null;
}

export interface DashboardMetrics {
    activeProducts: number;
    runningPools: number;
    moqReachedPools: number;
    deliveriesToProcess: number;
    activeDeliveries: number;
    failedDeliveries: number;
    pendingRetryDecisions: number;
    nextRetryDecisionDeadline: string | null;
    deadlinePassedPools: number;
    /** Decimal string from NUMERIC(14,2) — never parse to float. */
    readyPayoutAmount: string;
}

export interface SalesSummary {
    /** Decimal string from NUMERIC(14,2) — never parse to float. */
    total: string;
    /** Percentage as a decimal string, e.g. "18,4" style value "18.4". */
    growth: string;
    points: Array<{ label: string; value: number }>;
}

export interface PoolReadyToLock {
    id: string;
    title: string;
    productName: string;
    unit: string;
    currentQuantity: number;
    minQuantity: number;
    targetQuantity: number;
    status: PoolStatus;
    deadline: string;
}

export interface RecentPool {
    id: string;
    title: string;
    productName: string;
    unit: string;
    currentQuantity: number;
    minQuantity: number;
    targetQuantity: number;
    status: PoolStatus;
    deadline: string;
}

export interface LatestPayout {
    id: string;
    poolTitle: string;
    /** Decimal string from NUMERIC(14,2) — never parse to float. */
    amount: string;
    status: PayoutStatus;
    requestedAt: string;
}

export interface RecentActivity {
    id: string;
    type: ActivityType;
    title: string;
    occurredAt: string;
}

export interface DashboardProps {
    title?: string;
    supplier: SupplierSummary;
    metrics: DashboardMetrics;
    sales: SalesSummary;
    poolsReadyToLock: PoolReadyToLock[];
    recentPools: RecentPool[];
    latestPayouts: LatestPayout[];
    recentActivities: RecentActivity[];
}
