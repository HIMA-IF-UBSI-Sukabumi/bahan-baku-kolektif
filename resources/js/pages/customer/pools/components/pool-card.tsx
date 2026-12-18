import { Link } from '@inertiajs/react';
import { BadgeCheck, CheckCircle2, Clock, Package, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { show as poolShow } from '@/routes/customer/pools';
import type { PoolCardItem } from '../types';

interface PoolCardProps {
    pool: PoolCardItem;
}

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export function PoolCard({ pool }: PoolCardProps) {
    return (
        <article className="flex h-full flex-col justify-between overflow-hidden rounded-lg border border-card-border bg-light-surface-container-lowest shadow-sm">
            <Link
                href={poolShow.url(pool.id)}
                className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
            >
                <div>
                    <div className="relative h-40 overflow-hidden bg-pale-cream">
                        {pool.imageUrl ? (
                            <img
                                src={pool.imageUrl}
                                alt={pool.productName}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-light-on-surface-variant/60">
                                <Package
                                    className="size-10"
                                    aria-hidden="true"
                                />
                            </div>
                        )}

                        {pool.savingsPercent > 0 ? (
                            <span
                                role="status"
                                className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-savings-bg px-2.5 py-1 font-body text-label-sm text-savings-green"
                            >
                                <Tag className="size-3.5" aria-hidden="true" />
                                <span>Hemat {pool.savingsPercent}%</span>
                            </span>
                        ) : null}
                    </div>

                    <div className="flex flex-col gap-2.5 p-4">
                        <header className="flex flex-col gap-1">
                            <h3 className="font-body text-title-md text-warm-brown">
                                {pool.title}
                            </h3>
                            <div className="flex items-center gap-1.5 text-light-on-surface-variant">
                                <BadgeCheck
                                    className="size-4 shrink-0 text-savings-green"
                                    aria-hidden="true"
                                />
                                <p className="truncate font-body text-body-sm">
                                    {pool.supplierName}
                                </p>
                            </div>
                        </header>

                        <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-body text-title-lg text-pool-red tabular-nums">
                                {currencyFormatter.format(pool.poolPrice)}
                            </span>
                            {pool.retailPrice > pool.poolPrice ? (
                                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums line-through">
                                    {currencyFormatter.format(pool.retailPrice)}
                                </span>
                            ) : null}
                        </div>

                        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-light-surface-container">
                            <div
                                className={cn(
                                    'h-full rounded-full transition-all',
                                    pool.isMoqReached
                                        ? 'bg-savings-green'
                                        : 'bg-harvest-amber',
                                )}
                                style={{ width: `${pool.progressPercent}%` }}
                            />
                            <div
                                className="absolute top-0 bottom-0 w-0.5 bg-warm-brown"
                                style={{ left: `${pool.moqMarkerPercent}%` }}
                            />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                                {pool.paidQuantity} / {pool.targetQuantity}{' '}
                                {pool.unit} terbayar, MOQ {pool.minQuantity}
                            </span>

                            {pool.isMoqReached ? (
                                <span className="inline-flex items-center gap-1 font-body text-label-sm text-savings-green">
                                    <CheckCircle2
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    <span>MOQ Tercapai</span>
                                </span>
                            ) : null}
                        </div>

                        <div>
                            {pool.isUrgent ? (
                                <span
                                    role="timer"
                                    className="inline-flex items-center gap-1.5 rounded-full border border-danger-red/25 bg-light-tertiary-container px-2.5 py-0.5 font-body text-label-sm text-danger-red tabular-nums"
                                >
                                    <Clock
                                        className="size-3.5 text-danger-red"
                                        aria-hidden="true"
                                    />
                                    <span>{pool.remainingLabel}</span>
                                </span>
                            ) : (
                                <div className="inline-flex items-center gap-1.5 text-warm-brown">
                                    <Clock
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span className="font-body text-body-sm tabular-nums">
                                        {pool.remainingLabel}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </Link>

            <footer className="px-4 pb-4">
                <Link
                    href={poolShow.url(pool.id)}
                    className="duration-state-change flex w-full items-center justify-center rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                >
                    Gabung Pool
                </Link>
            </footer>
        </article>
    );
}
