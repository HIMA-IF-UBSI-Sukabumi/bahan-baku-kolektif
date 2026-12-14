import type { LucideIcon } from 'lucide-react';
import { Compass, MapPin, Receipt, User } from 'lucide-react';
import { index as accountIndex } from '@/routes/customer/account';
import { index as ordersIndex } from '@/routes/customer/orders';
import { index as poolsIndex } from '@/routes/customer/pools';

export interface CustomerNavItem {
    label: string;
    href: string;
    icon: LucideIcon;
}

/**
 * Single source of truth for the customer top navigation.
 *
 * Hash links are placeholders until the matching customer route exists.
 */
export const customerNavigation: CustomerNavItem[] = [
    {
        label: 'Jelajah Pool',
        href: poolsIndex.url(),
        icon: Compass,
    },
    {
        label: 'Pesanan Saya',
        href: ordersIndex.url(),
        icon: Receipt,
    },
];

export const customerAccountNavigation: CustomerNavItem[] = [
    {
        label: 'Profil',
        href: accountIndex.url(),
        icon: User,
    },
    {
        label: 'Alamat Saya',
        href: accountIndex.url({ query: { tab: 'alamat' } }),
        icon: MapPin,
    },
];
