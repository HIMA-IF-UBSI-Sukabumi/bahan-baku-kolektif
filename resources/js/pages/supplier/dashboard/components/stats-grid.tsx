import { Link } from '@inertiajs/react';
import { CheckCircle, Layers, Truck, Wallet } from 'lucide-react';
import type { DashboardMetrics } from '../types';
import { formatCompactRupiah, formatRupiah } from '../utils';

interface StatsGridProps {
    metrics: DashboardMetrics;
    lockHref: string;
}

export function StatsGrid({ metrics, lockHref }: StatsGridProps) {
    return (
        <section
            aria-label="Ringkasan supplier"
            className="grid grid-cols-2 items-stretch gap-3 lg:grid-cols-4 lg:gap-4"
        >
            <article className="flex h-full flex-col justify-between gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest p-3.5 shadow-sm lg:gap-3 lg:p-5">
                <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-label-sm text-light-on-surface-variant">
                        Pool Aktif
                    </span>
                    <span className="hidden size-9 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-warm-brown lg:flex">
                        <Layers className="size-4" aria-hidden="true" />
                    </span>
                </div>
                <p className="font-display text-headline-lg-mobile text-warm-brown tabular-nums lg:text-headline-lg">
                    {metrics.runningPools}
                </p>
            </article>

            <article className="flex h-full flex-col justify-between gap-2 rounded-lg border border-savings-green/40 bg-savings-bg p-3.5 shadow-sm lg:gap-3 lg:p-5">
                <span className="font-body text-label-sm whitespace-nowrap text-savings-green">
                    MOQ Tercapai
                    <span className="hidden lg:inline"> (perlu ditutup)</span>
                </span>
                <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-2">
                        <span className="hidden size-8 shrink-0 items-center justify-center rounded bg-light-surface-container-lowest text-savings-green lg:flex">
                            <CheckCircle
                                className="size-4"
                                aria-hidden="true"
                            />
                        </span>
                        <p className="font-display text-headline-lg-mobile text-savings-green tabular-nums lg:text-headline-lg">
                            {metrics.moqReachedPools}
                        </p>
                    </div>
                    {metrics.moqReachedPools > 0 ? (
                        <Link
                            href={lockHref}
                            className="duration-state-change shrink-0 rounded bg-savings-green px-2.5 py-1 font-body text-label-sm text-light-on-primary transition-colors ease-state-change hover:bg-savings-green/90 lg:px-3.5 lg:py-2"
                        >
                            Tutup
                            <span className="hidden lg:inline"> Pool</span>
                        </Link>
                    ) : null}
                </div>
            </article>

            <article className="flex h-full flex-col justify-between gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest p-3.5 shadow-sm lg:gap-3 lg:p-5">
                <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-label-sm text-light-on-surface-variant">
                        <span className="lg:hidden">Perlu Diproses</span>
                        <span className="hidden lg:inline">
                            Pesanan Perlu Diproses
                        </span>
                    </span>
                    <span className="hidden size-9 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-info-blue lg:flex">
                        <Truck className="size-4" aria-hidden="true" />
                    </span>
                </div>
                <p className="font-display text-headline-lg-mobile text-warm-brown tabular-nums lg:text-headline-lg">
                    {metrics.deliveriesToProcess}
                </p>
            </article>

            <article className="flex h-full flex-col justify-between gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest p-3.5 shadow-sm lg:gap-3 lg:p-5">
                <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-label-sm text-light-on-surface-variant">
                        <span className="lg:hidden">Dana Ditahan</span>
                        <span className="hidden lg:inline">
                            Dana Ditahan Platform
                        </span>
                    </span>
                    <span className="hidden size-9 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-warm-brown lg:flex">
                        <Wallet className="size-4" aria-hidden="true" />
                    </span>
                </div>
                <p className="font-headline text-title-md text-warm-brown tabular-nums lg:text-headline-md">
                    <span className="lg:hidden">
                        {formatCompactRupiah(metrics.readyPayoutAmount)}
                    </span>
                    <span className="hidden lg:inline">
                        {formatRupiah(metrics.readyPayoutAmount)}
                    </span>
                </p>
            </article>
        </section>
    );
}
