import { CalendarX, CheckCircle2, Lock, PlayCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PoolStatus } from '../types';

interface PoolStatusBadgeProps {
    status: PoolStatus;
    label: string;
}

export function PoolStatusBadge({ status, label }: PoolStatusBadgeProps) {
    const isActive = status === 'OPEN' || status === 'MOQ_REACHED';
    const Icon =
        status === 'MOQ_REACHED'
            ? CheckCircle2
            : status === 'OPEN'
              ? PlayCircle
              : status === 'EXPIRED'
                ? CalendarX
                : Lock;

    return (
        <span
            role="status"
            className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-body text-label-sm',
                isActive
                    ? 'bg-savings-bg text-savings-green'
                    : 'bg-light-primary-container text-light-on-surface-variant',
            )}
        >
            <Icon className="size-3.5" aria-hidden="true" />
            <span>{label}</span>
        </span>
    );
}
