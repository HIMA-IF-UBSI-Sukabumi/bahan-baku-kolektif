import { Link } from '@inertiajs/react';
import { AlertTriangle, CheckCircle, Clock, Truck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { DashboardMetrics, PoolReadyToLock } from '../types';
import { hoursUntil } from '../utils';

interface ActionRequiredSectionProps {
    metrics: DashboardMetrics;
    poolsReadyToLock: PoolReadyToLock[];
}

type Tone = 'positive' | 'info' | 'negative' | 'warning';

interface ActionItem {
    id: string;
    title: string;
    href: string;
    actionLabel: string;
    tone: Tone;
    Icon: LucideIcon;
    emphasized?: boolean;
}

const toneClasses: Record<Tone, { row: string; icon: string; button: string }> =
    {
        positive: {
            row: 'border-card-border bg-pale-cream',
            icon: 'bg-savings-bg text-savings-green',
            button: 'bg-harvest-amber text-on-harvest-amber hover:bg-amber-hover',
        },
        info: {
            row: 'border-card-border bg-pale-cream',
            icon: 'border border-info-blue/30 bg-light-surface-container-lowest text-info-blue',
            button: 'border border-card-border bg-light-surface-container-lowest text-warm-brown hover:bg-warm-cream',
        },
        negative: {
            row: 'border-danger-red/30 bg-light-error-container',
            icon: 'bg-danger-red text-light-on-error',
            button: 'bg-danger-red text-light-on-error hover:bg-danger-red/90',
        },
        warning: {
            row: 'border-amber-gold bg-pale-cream',
            icon: 'bg-light-secondary-container text-on-amber-gold',
            button: 'border border-card-border bg-light-surface-container-lowest text-warm-brown hover:bg-warm-cream',
        },
    };

export function ActionRequiredSection({
    metrics,
    poolsReadyToLock,
}: ActionRequiredSectionProps) {
    const items: ActionItem[] = [];

    if (metrics.moqReachedPools > 0) {
        const title = poolsReadyToLock[0]?.title ?? 'Pool Anda';

        items.push({
            id: 'moq-reached',
            title: `${title} mencapai MOQ`,
            href: supplier.pools.index.url(),
            actionLabel: 'Kelola',
            tone: 'positive',
            Icon: CheckCircle,
            emphasized: true,
        });
    }

    if (metrics.deliveriesToProcess > 0) {
        items.push({
            id: 'deliveries',
            title: `${metrics.deliveriesToProcess} pesanan siap dikirim`,
            href: supplier.deliveries.index.url(),
            actionLabel: 'Kirim',
            tone: 'info',
            Icon: Truck,
        });
    }

    if (metrics.pendingRetryDecisions > 0) {
        const deadline = metrics.nextRetryDecisionDeadline;
        const suffix = deadline ? ` sisa ${hoursUntil(deadline)} jam` : '';

        items.push({
            id: 'retry-decisions',
            title: `Keputusan kirim ulang:${suffix}`,
            href: supplier.deliveries.index.url({
                query: { status: 'FAILED' },
            }),
            actionLabel: 'Putuskan',
            tone: 'negative',
            Icon: AlertTriangle,
            emphasized: true,
        });
    }

    if (metrics.deadlinePassedPools > 0) {
        items.push({
            id: 'deadline-passed',
            title: `Deadline pool lewat sebelum MOQ (${metrics.deadlinePassedPools} pool)`,
            href: supplier.pools.index.url(),
            actionLabel: 'Perpanjang',
            tone: 'warning',
            Icon: Clock,
        });
    }

    return (
        <section className="flex h-full flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:gap-4 lg:p-6">
            <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                Perlu Tindakan
            </h2>

            <ul className="flex flex-col gap-3">
                {items.length === 0 ? (
                    <li className="rounded border border-card-border bg-pale-cream p-3 font-body text-body-sm text-light-on-surface-variant lg:p-3.5 lg:text-body-md">
                        Tidak ada pool yang perlu ditindaki
                    </li>
                ) : null}

                {items.map((item) => {
                    const tone = toneClasses[item.tone];

                    return (
                        <li
                            key={item.id}
                            className={cn(
                                'flex flex-wrap items-center justify-between gap-2 rounded border p-3 lg:gap-3 lg:p-3.5',
                                tone.row,
                            )}
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <span
                                    className={cn(
                                        'hidden size-8 shrink-0 items-center justify-center rounded-full lg:flex',
                                        tone.icon,
                                    )}
                                >
                                    <item.Icon
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                <span
                                    className={cn(
                                        'font-body text-body-sm text-warm-brown tabular-nums lg:text-body-md',
                                        item.tone === 'negative' &&
                                            'text-danger-red',
                                    )}
                                >
                                    {item.title}
                                </span>
                            </div>
                            <Link
                                href={item.href}
                                className={cn(
                                    'duration-state-change shrink-0 rounded px-3 py-1.5 font-body text-label-sm transition-colors ease-state-change lg:px-4 lg:py-2',
                                    item.emphasized && 'lg:font-medium',
                                    tone.button,
                                )}
                            >
                                {item.actionLabel}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
