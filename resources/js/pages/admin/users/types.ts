import type { PageProps as InertiaPageProps } from '@inertiajs/core';
import type { ComponentType, ReactNode } from 'react';

export type UserRoleFilter = 'all' | 'customer' | 'supplier' | 'admin';

export type KnownUserRole = 'CUSTOMER' | 'SUPPLIER' | 'ADMIN';
export type UserRole = KnownUserRole | (string & {});

export type RoleCounts = Record<UserRoleFilter, number>;

export type UserDetailValue = string | number | null;

export interface UserRow {
    id: string;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    registeredAt: string | null;
    avatarUrl: string | null;
    detail: Record<string, UserDetailValue>;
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

export interface UserDirectoryFilters {
    role: UserRoleFilter;
    search: string;
}

export interface UserDirectoryPageProps extends InertiaPageProps {
    users: PaginatedData<UserRow>;
    filters: UserDirectoryFilters;
    counts: RoleCounts;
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

export type UserDirectoryPageComponent = ((
    props: UserDirectoryPageProps,
) => ReactNode) & {
    layout?: AdminLayoutEntry[];
};
