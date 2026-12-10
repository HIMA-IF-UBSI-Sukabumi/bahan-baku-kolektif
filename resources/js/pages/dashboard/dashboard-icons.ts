import {
    CircleCheck,
    CircleDollarSign,
    Layers,
    PackagePlus,
    RefreshCcw,
    ShieldCheck,
    Truck,
    Users,
    Wallet,
    type LucideIcon,
} from 'lucide-react';
import type { ActivityIconKey, StatIconKey } from './dashboard.types';

export const statIcons: Record<StatIconKey, LucideIcon> = {
    users: Users,
    supplier: ShieldCheck,
    pool: Layers,
    transaction: CircleDollarSign,
    refund: RefreshCcw,
    payout: Wallet,
};

export const activityIcons: Record<ActivityIconKey, LucideIcon> = {
    pool: PackagePlus,
    payment: CircleCheck,
    shipment: Truck,
    refund: RefreshCcw,
};
