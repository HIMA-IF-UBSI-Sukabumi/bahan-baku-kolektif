import { Link } from '@inertiajs/react';
import { Badge } from '@/components/badge';
import supplier from '@/routes/supplier';
import type { PoolListItem } from '../types';
import { formatDate, poolStatusInfo } from '../utils';

interface PoolCardProps {
    pool: PoolListItem;
}

export function PoolCard({ pool }: PoolCardProps) {
    const status = poolStatusInfo(pool.status);

    return (
        <article className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <h2 className="font-headline text-title-md text-warm-brown">
                        {pool.title}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        {pool.product?.name ?? '-'}
                    </p>
                </div>
                <Badge tone={status.tone}>{status.label}</Badge>
            </div>

            <p className="font-mono text-mono-md text-warm-brown tabular-nums">
                {pool.paid_quantity} / {pool.target_quantity}{' '}
                {pool.product?.unit ?? ''} · MOQ {pool.min_quantity}
            </p>
            <p className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                Kuota dipesan {pool.current_quantity} • Batas{' '}
                {formatDate(pool.deadline)}
            </p>

            <div className="grid grid-cols-2 gap-2 border-t border-card-border pt-2">
                <Link
                    href={supplier.pools.show.url(pool.id)}
                    className="rounded border border-card-border bg-pale-cream py-2 text-center font-body text-label-sm text-warm-brown"
                >
                    Ubah
                </Link>
                {pool.status === 'MOQ_REACHED' ? (
                    <Link
                        href={supplier.pools.show.url(pool.id)}
                        className="rounded border border-savings-green bg-savings-bg py-2 text-center font-body text-label-sm text-savings-green"
                    >
                        Tutup Pool
                    </Link>
                ) : (
                    <Link
                        href={supplier.pools.edit.url(pool.id)}
                        className="rounded border border-card-border py-2 text-center font-body text-label-sm text-amber-hover"
                    >
                        Edit
                    </Link>
                )}
            </div>
        </article>
    );
}
