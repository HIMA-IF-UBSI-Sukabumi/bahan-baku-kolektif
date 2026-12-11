import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
    label: string;
    value: string;
    hint?: string;
    Icon: LucideIcon;
    tone?: 'default' | 'warning' | 'positive';
}

const toneClasses = {
    default: 'text-warm-brown',
    warning: 'text-pool-red',
    positive: 'text-savings-green',
} as const;

export function MetricCard({
    label,
    value,
    hint,
    Icon,
    tone = 'default',
}: MetricCardProps) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-card-border bg-light-surface-container-lowest p-4 shadow-sm sm:gap-4 sm:p-5">
            <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-lg border border-card-border bg-pale-cream sm:size-11 ${toneClasses[tone]}`}
            >
                <Icon className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    {label}
                </p>
                <p
                    className={`font-body text-title-md tabular-nums sm:text-title-lg ${toneClasses[tone]}`}
                >
                    {value}
                </p>
                {hint ? (
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                        {hint}
                    </p>
                ) : null}
            </div>
        </div>
    );
}
