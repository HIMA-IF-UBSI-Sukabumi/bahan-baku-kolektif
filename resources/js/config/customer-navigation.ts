import type { LucideIcon } from 'lucide-react';
import { Compass, MapPin, Receipt, User } from 'lucide-react';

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
        href: '#jelajah-pool',
        icon: Compass,
    },
    {
        label: 'Pesanan Saya',
        href: '#pesanan-saya',
        icon: Receipt,
    },
];

export const customerAccountNavigation: CustomerNavItem[] = [
    {
        label: 'Profil',
        href: '#profil',
        icon: User,
    },
    {
        label: 'Alamat Saya',
        href: '#alamat-saya',
        icon: MapPin,
    },
];
