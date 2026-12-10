import type { LucideIcon } from 'lucide-react';
import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    RefreshCw,
    Truck,
    Wallet,
    XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrderState } from '../types';

interface OrderStatusBadgeProps {
    state: OrderState;
    label: string;
}

interface StatusBadgeStyle {
    className: string;
    icon: LucideIcon;
}

const statusStyles: Record<OrderState, StatusBadgeStyle> = {
    pending_payment: {
        className: 'bg-amber-gold text-on-amber-gold',
        icon: Clock,
    },
    paid: {
        className: 'bg-savings-bg text-savings-green',
        icon: Wallet,
    },
    shipping: {
        className: 'border border-info-blue/30 bg-pale-cream text-info-blue',
        icon: Truck,
    },
    delivery_issue: {
        className: 'bg-light-tertiary-container text-danger-red',
        icon: AlertTriangle,
    },
    completed: {
        className: 'bg-savings-bg text-savings-green',
        icon: CheckCircle2,
    },
    refund: {
        className: 'bg-light-secondary-container text-warm-brown',
        icon: RefreshCw,
    },
    cancelled: {
        className: 'bg-light-tertiary-container text-danger-red',
        icon: XCircle,
    },
};

export function OrderStatusBadge({ state, label }: OrderStatusBadgeProps) {
    const style = statusStyles[state];
    const Icon = style.icon;

    return (
        <span
            role="status"
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-body text-label-sm whitespace-nowrap sm:gap-1.5 sm:px-3 sm:py-1',
                style.className,
            )}
        >
            <Icon className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
        </span>
    );
}
