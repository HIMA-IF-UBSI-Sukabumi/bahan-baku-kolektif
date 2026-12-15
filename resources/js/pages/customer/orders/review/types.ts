export interface ReviewProductSummary {
    title: string;
    supplierName: string;
    imageUrl: string | null;
    quantity: number;
    unit: string;
    quantityLabel: string;
}

export interface ExistingReview {
    rate: number;
    description: string | null;
    imageUrls: string[];
    createdAt: string;
}

export interface WriteReviewPageProps {
    participantId: string;
    product: ReviewProductSummary;
    receivedAt: string | null;
    isEligible: boolean;
    existingReview: ExistingReview | null;
    maxImages: number;
    maxDescriptionLength: number;
    orderDetailUrl: string;
    notificationCount: number;
}
