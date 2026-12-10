import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type ChartCardIconTone = 'primary' | 'danger';

export interface ChartCardProps {
    title: string;
    subtitle?: string;
    icon?: LucideIcon;
    iconTone?: ChartCardIconTone;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
}

const iconToneClasses: Record<ChartCardIconTone, string> = {
    primary:
        'border border-card-border bg-light-primary-container text-warm-brown',
    danger: 'bg-light-error-container text-danger-red',
};

export function ChartCard({
    title,
    subtitle,
    icon: Icon,
    iconTone = 'primary',
    action,
    children,
    className,
}: ChartCardProps) {
    return (
        <article
            className={cn(
                'flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm',
                className,
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                    {Icon ? (
                        <span
                            className={cn(
                                'flex size-8 shrink-0 items-center justify-center rounded',
                                iconToneClasses[iconTone],
                            )}
                        >
                            <Icon size={18} aria-hidden="true" />
                        </span>
                    ) : null}

                    <h2 className="font-headline text-title-md text-warm-brown">
                        {title}
                    </h2>
                </div>

                <div className="flex items-center gap-2">
                    {subtitle ? (
                        <span className="font-body text-label-sm text-medium-brown">
                            {subtitle}
                        </span>
                    ) : null}

                    {action}
                </div>
            </div>

            {children}
        </article>
    );
}
