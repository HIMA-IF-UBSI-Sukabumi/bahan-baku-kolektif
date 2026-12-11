import { Link } from '@inertiajs/react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import supplier from '@/routes/supplier';
import type { PoolReadyToLock } from '../types';
import { formatDate, formatQuantity } from '../utils';
import { StatusBadge } from './status-badge';

interface PoolsReadyToLockProps {
    pools: PoolReadyToLock[];
}

export function PoolsReadyToLock({ pools }: PoolsReadyToLockProps) {
    if (pools.length === 0) {
        return null;
    }

    return (
        <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h2 className="font-headline text-title-lg text-warm-brown">
                        Siap Ditutup
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        Pool yang sudah mencapai MOQ menunggu penutupan Anda.
                    </p>
                </div>
                <Link
                    href={supplier.pools.index.url()}
                    className="inline-flex items-center gap-1 font-body text-label-lg text-harvest-amber hover:text-amber-hover"
                >
                    Lihat semua
                    <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            </div>

            <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {pools.map((pool) => {
                    const progress = Math.min(
                        100,
                        Math.round(
                            (pool.currentQuantity / pool.targetQuantity) * 100,
                        ),
                    );

                    return (
                        <li
                            key={pool.id}
                            className="flex flex-col gap-3 rounded-xl border border-card-border bg-light-surface-container-lowest p-4"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="font-body text-title-md text-warm-brown">
                                        {pool.title}
                                    </p>
                                    <p className="font-body text-body-sm text-light-on-surface-variant">
                                        {pool.productName}
                                    </p>
                                </div>
                                <StatusBadge status={pool.status} />
                            </div>

                            <div className="h-2 w-full overflow-hidden rounded-full bg-light-surface-container">
                                <div
                                    className="duration-state-change h-full rounded-full bg-harvest-amber transition-[width] ease-state-change"
                                    style={{ width: `${progress}%` }}
                                    role="progressbar"
                                    aria-valuenow={pool.currentQuantity}
                                    aria-valuemin={0}
                                    aria-valuemax={pool.targetQuantity}
                                    aria-label={`Progres ${pool.title}`}
                                />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="font-mono text-mono-md text-warm-brown tabular-nums">
                                    {formatQuantity(
                                        pool.currentQuantity,
                                        pool.unit,
                                    )}{' '}
                                    /{' '}
                                    {formatQuantity(
                                        pool.targetQuantity,
                                        pool.unit,
                                    )}{' '}
                                    · MOQ{' '}
                                    {formatQuantity(
                                        pool.minQuantity,
                                        pool.unit,
                                    )}
                                </p>
                                <p className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                                    Batas {formatDate(pool.deadline)}
                                </p>
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row">
                                <Link
                                    href={supplier.pools.show.url(pool.id)}
                                    className="duration-state-change inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-card-border px-4 py-2 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-warm-cream"
                                >
                                    Kelola
                                    <ArrowRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </Link>
                                <Link
                                    href={supplier.pools.lock.url(pool.id)}
                                    method="post"
                                    as="button"
                                    type="button"
                                    onBefore={() =>
                                        confirm('Tutup pool ini sekarang?')
                                    }
                                    className="duration-state-change inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-harvest-amber px-4 py-2 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover"
                                >
                                    <LockKeyhole
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Tutup Pool
                                </Link>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
