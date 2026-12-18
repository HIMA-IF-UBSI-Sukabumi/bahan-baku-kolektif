export type PoolStatus =
    | 'OPEN'
    | 'MOQ_REACHED'
    | 'LOCKED'
    | 'PROCESSING'
    | 'COMPLETED'
    | 'EXPIRED'
    | 'CANCELED';

export type PoolDisabledReason =
    | 'FULL'
    | 'EXPIRED'
    | 'JOINED'
    | 'CLOSED'
    | 'FINISHED'
    | 'CANCELED';

export interface PoolDetailImage {
    id: string;
    url: string;
    alt: string;
}

export interface PoolReviewItem {
    id: string;
    customerName: string;
    customerAvatarUrl: string | null;
    rate: number;
    description: string | null;
    createdAtLabel: string;
    imageUrls: string[];
}

export interface PoolDetailProps {
    pool: {
        id: string;
        title: string;
        description: string | null;
        unit: string;
        status: PoolStatus;
        statusLabel: string;
        deadline: string | null;
        remainingLabel: string;
        isExpired: boolean;
    };
    price: {
        poolPrice: number;
        retailPrice: number;
        savingsPercent: number;
        shippingSharePercent: number;
    };
    progress: {
        currentQuantity: number;
        paidQuantity: number;
        minQuantity: number;
        targetQuantity: number;
        progressPercent: number;
        moqMarkerPercent: number;
        isMoqReached: boolean;
    };
    images: PoolDetailImage[];
    category: { id: string; name: string };
    supplier: {
        id: string;
        businessName: string;
        avatarUrl: string | null;
        isVerified: boolean;
        completedPoolCount: number;
    };
    reviews: {
        average: number;
        total: number;
        distribution: Record<number, number>;
        items: PoolReviewItem[];
    };
    purchase: {
        maxOrderableQuantity: number;
        isJoinable: boolean;
        disabledReason: PoolDisabledReason | null;
        hasJoined: boolean;
        activeParticipantId: string | null;
        activeParticipantStatus: string | null;
    };
    notificationCount: number;
}
