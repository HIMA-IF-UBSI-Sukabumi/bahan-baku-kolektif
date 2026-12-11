import { Link } from '@inertiajs/react';
import { ArrowRight, CircleAlert } from 'lucide-react';
import supplier from '@/routes/supplier';
import type { DashboardMetrics, PoolReadyToLock } from '../types';

interface ActionRequiredSectionProps {
    metrics: DashboardMetrics;
    poolsReadyToLock: PoolReadyToLock[];
}

interface ActionItem {
    id: string;
    title: string;
    href: string;
    actionLabel: string;
}

export function ActionRequiredSection({
    metrics,
    poolsReadyToLock,
}: ActionRequiredSectionProps) {
    const items: ActionItem[] = [];

    if (metrics.moqReachedPools > 0) {
        const poolTitle = poolsReadyToLock[0]?.title ?? 'Pool Anda';

        items.push({
            id: 'moq-reached',
            title: `${poolTitle} mencapai MOQ`,
            href: supplier.pools.index.url(),
            actionLabel: 'Kelola',
        });
    }

    if (metrics.deliveriesToProcess > 0) {
        items.push({
            id: 'deliveries',
            title: `${metrics.deliveriesToProcess} pesanan siap dikirim`,
            href: supplier.deliveries.index.url(),
            actionLabel: 'Kirim',
        });
    }

    if (metrics.pendingRetryDecisions > 0) {
        items.push({
            id: 'retry-decisions',
            title: `Keputusan kirim ulang: ${metrics.pendingRetryDecisions} menunggu`,
            href: supplier.deliveries.index.url(),
            actionLabel: 'Putuskan',
        });
    }

    if (metrics.failedDeliveries > 0) {
        items.push({
            id: 'failed-deliveries',
            title: `${metrics.failedDeliveries} pengiriman mengalami kendala`,
            href: supplier.deliveries.index.url(),
            actionLabel: 'Lihat',
        });
    }

    if (items.length === 0) {
        return null;
    }

    return (
        <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
                <CircleAlert
                    className="size-5 text-harvest-amber"
                    aria-hidden="true"
                />
                <h2 className="font-headline text-title-lg text-warm-brown">
                    Perlu Tindakan
                </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {items.map((item) => (
                    <div
                        key={item.id}
                        className="flex flex-col gap-3 rounded-xl border border-card-border bg-light-surface-container-lowest p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <p className="font-body text-body-sm text-warm-brown">
                            {item.title}
                        </p>
                        <Link
                            href={item.href}
                            className="duration-state-change inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-md bg-harvest-amber px-4 py-2 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber sm:w-auto"
                        >
                            {item.actionLabel}
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                    </div>
                ))}
            </div>
        </section>
    );
}
