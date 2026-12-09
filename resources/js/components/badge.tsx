import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone =
    | 'neutral'
    | 'warning'
    | 'positive'
    | 'negative'
    | 'info';

interface BadgeProps {
    tone?: BadgeTone;
    className?: string;
    children: ReactNode;
}

const toneClasses: Record<BadgeTone, string> = {
    neutral: 'border border-card-border bg-pale-cream text-warm-brown',
    warning:
        'border border-card-border bg-light-primary-container text-warm-brown',
    positive: 'bg-savings-bg text-savings-green',
    negative: 'bg-light-error-container text-danger-red',
    info: 'bg-blue-100 text-info-blue',
};

export function Badge({ tone = 'neutral', className, children }: BadgeProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-body text-label-sm whitespace-nowrap',
                toneClasses[tone],
                className,
            )}
        >
            {children}
        </span>
    );
}
