import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StatIconTone = 'primary' | 'positive' | 'negative';

export interface StatTrend {
    value: string;
    direction: 'up' | 'down';
    tone: 'positive' | 'negative' | 'neutral';
}

export interface StatCardProps {
    title: string;
    value: string;
    icon: LucideIcon;
    iconTone?: StatIconTone;
    trend?: StatTrend | null;
}

const iconToneClasses: Record<StatIconTone, string> = {
    primary:
        'border border-card-border bg-light-primary-container text-warm-brown',
    positive: 'bg-savings-bg text-savings-green',
    negative: 'bg-light-error-container text-danger-red',
};

const trendToneClasses: Record<StatTrend['tone'], string> = {
    positive: 'bg-savings-bg text-savings-green',
    negative: 'bg-light-error-container text-danger-red',
    neutral:
        'border border-card-border bg-light-primary-container text-warm-brown',
};

export function StatCard({
    title,
    value,
    icon: Icon,
    iconTone = 'primary',
    trend,
}: StatCardProps) {
    const TrendIcon = trend
        ? trend.direction === 'up'
            ? ArrowUpRight
            : ArrowDownRight
        : null;

    return (
        <article className="flex flex-col gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
                <span className="font-body text-label-sm text-medium-brown">
                    {title}
                </span>
                <span
                    className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded',
                        iconToneClasses[iconTone],
                    )}
                >
                    <Icon size={18} aria-hidden="true" />
                </span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-headline-md text-warm-brown tabular-nums">
                    {value}
                </span>
                {trend && TrendIcon ? (
                    <span
                        className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-body text-label-sm whitespace-nowrap tabular-nums',
                            trendToneClasses[trend.tone],
                        )}
                    >
                        <TrendIcon size={14} aria-hidden="true" />
                        <span>{trend.value}</span>
                    </span>
                ) : null}
            </div>
        </article>
    );
}
