import type { PageProps as InertiaPageProps } from '@inertiajs/core';
import type { ComponentType, ReactNode } from 'react';

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type VerificationStatusFilter = 'pending' | 'verified' | 'rejected';

export interface SupplierPayoutAccount {
    id: string;
    paymentType: 'BANK' | 'E_WALLET' | 'QRIS';
    providerName: string;
    accountIdentifier: string;
    accountHolderName: string | null;
    qrisImage: string | null;
    verificationStatus: VerificationStatus;
}

export interface Supplier {
    id: string;
    businessName: string;
    contactName: string;
    businessEmail: string | null;
    phone: string | null;
    address: string | null;
    profileImage: string | null;
    bannerImage: string | null;
    username: string;
    loginEmail: string;
    status: VerificationStatus;
    rejectionReason: string | null;
    registeredAt: string | null;
    verifiedAt: string | null;
    verifiedBy: string | null;
    payoutAccounts: SupplierPayoutAccount[];
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedData<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
}

export interface SupplierVerificationFilters {
    status: VerificationStatusFilter;
    search: string;
    dateFrom: string;
    dateTo: string;
}

export interface SupplierVerificationPageProps extends InertiaPageProps {
    suppliers: PaginatedData<Supplier>;
    filters: SupplierVerificationFilters;
    counts: Record<VerificationStatusFilter, number>;
    notificationCount: number;
    pendingSupplierCount: number;
}

export interface AdminLayoutPageProps {
    title: string;
    notificationCount?: number;
    pendingSupplierCount?: number;
    showSearch?: boolean;
    children: ReactNode;
}

type AdminLayoutEntry =
    | ComponentType<AdminLayoutPageProps>
    | [
          ComponentType<AdminLayoutPageProps>,
          Omit<AdminLayoutPageProps, 'children'>,
      ];

export type SupplierVerificationPageComponent = ((
    props: SupplierVerificationPageProps,
) => ReactNode) & {
    layout?: AdminLayoutEntry[];
};
