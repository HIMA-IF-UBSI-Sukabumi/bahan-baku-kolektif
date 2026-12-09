import type { LucideIcon } from 'lucide-react';
import {
    Activity,
    LayoutDashboard,
    ShieldCheck,
    Tags,
    Users,
} from 'lucide-react';
import { dashboard } from '@/routes';
import { index as categoriesIndex } from '@/routes/admin/categories';
import { index as operationalMonitoringIndex } from '@/routes/admin/operational-monitoring';
import { index as supplierVerificationIndex } from '@/routes/admin/supplier-verification';
import { index as usersIndex } from '@/routes/admin/users';

export interface AdminNavItem {
    label: string;
    href: string;
    icon: LucideIcon;
    badge?: number;
}

/**
 * Single source of truth for the admin sidebar.
 *
 * To add an admin page: register its route, then add one entry here.
 * Hash links are placeholders until the matching admin route exists.
 */
export const adminNavigation: AdminNavItem[] = [
    {
        label: 'Dashboard',
        href: dashboard.url(),
        icon: LayoutDashboard,
    },
    {
        label: 'Monitoring Operasional',
        href: operationalMonitoringIndex.url(),
        icon: Activity,
    },
    {
        label: 'Verifikasi Supplier',
        href: supplierVerificationIndex.url(),
        icon: ShieldCheck,
    },
    {
        label: 'Kategori',
        href: categoriesIndex.url(),
        icon: Tags,
    },
    {
        label: 'Pengguna',
        href: usersIndex.url(),
        icon: Users,
    },
];
