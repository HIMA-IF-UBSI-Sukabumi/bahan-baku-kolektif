import type { KnownUserRole, UserRole, UserRoleFilter } from './types';

export const roleFilterLabels: Record<UserRoleFilter, string> = {
    all: 'Semua',
    customer: 'Customer',
    supplier: 'Supplier',
    admin: 'Admin',
};

export const roleLabels: Record<KnownUserRole, string> = {
    CUSTOMER: 'Customer',
    SUPPLIER: 'Supplier',
    ADMIN: 'Admin',
};

export type RoleBadgeTone = 'neutral' | 'warning' | 'admin';

export const roleBadgeTone: Record<KnownUserRole, RoleBadgeTone> = {
    CUSTOMER: 'neutral',
    SUPPLIER: 'warning',
    ADMIN: 'admin',
};

export const roleFilterOrder: UserRoleFilter[] = [
    'all',
    'customer',
    'supplier',
    'admin',
];

export function roleToFilter(role: UserRole): UserRoleFilter {
    return role.toLowerCase() as UserRoleFilter;
}

export function formatRegisteredAt(value: string | null): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
    }).format(date);
}

export function initialsOf(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}
