export type PayoutTab = 'summary' | 'accounts' | 'history';
export type PaymentMethodValue = 'BANK' | 'E_WALLET' | 'QRIS';
export type VerificationValue = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type PayoutStatusValue = 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED';

export interface PayoutSummary {
    heldAmount: string;
    readyAmount: string;
    paidAmount: string;
    refundedAmount: string;
    heldOrders: number;
    readyOrders: number;
    paidCount: number;
    refundedOrders: number;
}

export interface PayoutAccount {
    id: string;
    paymentType: PaymentMethodValue;
    providerName: string;
    accountIdentifier: string;
    accountHolderName: string | null;
    qrisImageUrl: string | null;
    isDefault: boolean;
    verificationStatus: VerificationValue;
}

export interface AvailablePool {
    id: string;
    title: string;
    productName: string;
    eligibleAmount: string;
}

export interface PayoutOrderRef {
    code: string;
    amount: string;
}

export interface PayoutItem {
    id: string;
    code: string;
    poolTitle: string;
    amount: string;
    status: PayoutStatusValue;
    requestedAt: string;
    processedAt: string | null;
    reference: string | null;
    sequenceLabel: string;
    destination: {
        method: PaymentMethodValue;
        provider: string;
        accountIdentifier: string;
        accountHolder: string | null;
    };
    breakdown: {
        deliveredTotal: string;
        refundedTotal: string;
        platformFee: string;
    };
    includedOrders: PayoutOrderRef[];
    refundedOrders: PayoutOrderRef[];
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedPayouts {
    data: PayoutItem[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
}

export interface PayoutIndexProps {
    title: string;
    businessName: string;
    summary: PayoutSummary;
    availablePools: AvailablePool[];
    accounts: PayoutAccount[];
    payouts: PaginatedPayouts;
    filters: { sort: 'asc' | 'desc' };
}
