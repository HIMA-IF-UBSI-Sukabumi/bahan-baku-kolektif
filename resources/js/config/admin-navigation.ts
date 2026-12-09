import type { LucideIcon } from 'lucide-react';
import {
    LayoutDashboard,
    Layers,
    ReceiptText,
    RefreshCcw,
    ShieldCheck,
    Tags,
    Truck,
    Users,
    Wallet,
} from 'lucide-react';
import { dashboard } from '@/routes';
import { index as supplierVerificationIndex } from '@/routes/admin/supplier-verification';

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
        label: 'Verifikasi Supplier',
        href: supplierVerificationIndex.url(),
        icon: ShieldCheck,
    },
    {
        label: 'Pool',
        href: '#pool',
        icon: Layers,
    },
    {
        label: 'Transaksi',
        href: '#transaksi',
        icon: ReceiptText,
    },
    {
        label: 'Pengiriman',
        href: '#pengiriman',
        icon: Truck,
    },
    {
        label: 'Refund',
        href: '#refund',
        icon: RefreshCcw,
    },
    {
        label: 'Payout',
        href: '#payout',
        icon: Wallet,
    },
    {
        label: 'Kategori',
        href: '#kategori',
        icon: Tags,
    },
    {
        label: 'Pengguna',
        href: '#pengguna',
        icon: Users,
    },
];
