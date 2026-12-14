import type { LucideIcon } from 'lucide-react';
import {
    Bell,
    Boxes,
    LayoutDashboard,
    LogOut,
    MapPin,
    Package,
    RotateCcw,
    Truck,
    WalletCards,
} from 'lucide-react';
import { logout } from '@/routes';
import supplier from '@/routes/supplier';

export interface SupplierNavItem {
    label: string;
    href: string;
    icon: LucideIcon;
    badge?: number;
    method?: 'post';
}

/** Single source of truth for the supplier dashboard navigation. */
export function getSupplierNavigation(
    unreadNotificationsCount: number,
): SupplierNavItem[] {
    return [
        {
            label: 'Dashboard',
            href: supplier.dashboard.url(),
            icon: LayoutDashboard,
        },
        {
            label: 'Produk Saya',
            href: supplier.products.index.url(),
            icon: Package,
        },
        {
            label: 'Kelola Pool',
            href: supplier.pools.index.url(),
            icon: Boxes,
        },
        {
            label: 'Pengiriman',
            href: supplier.deliveries.index.url(),
            icon: Truck,
        },
        {
            label: 'Keputusan Kirim Ulang',
            href: supplier.retryDecisions.index.url(),
            icon: RotateCcw,
        },
        {
            label: 'Kurir Saya',
            href: supplier.couriers.index.url(),
            icon: MapPin,
        },
        {
            label: 'Payout',
            href: supplier.payouts.index.url(),
            icon: WalletCards,
        },
        {
            label: 'Notifikasi',
            href: supplier.notifications.index.url(),
            icon: Bell,
            badge: unreadNotificationsCount,
        },
        {
            label: 'Keluar',
            href: logout.url(),
            icon: LogOut,
            method: 'post',
        },
    ];
}
