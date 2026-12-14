import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { LatestPayout, PayoutStatus } from '../types';
import { formatDate, formatRupiah } from '../utils';

interface LatestPayoutsProps {
    payouts: LatestPayout[];
}

const statusClasses: Record<PayoutStatus, string> = {
    PENDING: 'bg-light-secondary-container text-on-amber-gold',
    PROCESSING: 'bg-light-secondary-container text-on-amber-gold',
    PAID: 'bg-savings-bg text-savings-green',
    FAILED: 'bg-light-error-container text-danger-red',
};

const statusLabels: Record<PayoutStatus, string> = {
    PENDING: 'Menunggu',
    PROCESSING: 'Diproses',
    PAID: 'Dibayar',
    FAILED: 'Gagal',
};

export function LatestPayouts({ payouts }: LatestPayoutsProps) {
    return (
        <section className="flex flex-col gap-2.5 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:gap-4 lg:p-6">
            <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                    Payout Terbaru
                </h2>
                <Link
                    href={supplier.payouts.index.url()}
                    className="font-body text-label-sm text-amber-hover hover:underline lg:text-label-lg"
                >
                    Lihat semua
                </Link>
            </div>

            <ul className="flex flex-col">
                {payouts.length === 0 ? (
                    <li className="py-1.5 font-body text-body-sm text-light-on-surface-variant">
                        Tidak ada payout terbaru
                    </li>
                ) : null}

                {payouts.map((payout, index) => (
                    <li
                        key={payout.id}
                        className={cn(
                            'flex items-center justify-between gap-2 py-1.5',
                            index < payouts.length - 1 &&
                                'border-b border-card-border',
                        )}
                    >
                        <div className="min-w-0">
                            <p className="font-headline text-title-md text-warm-brown tabular-nums">
                                {formatRupiah(payout.amount)}
                            </p>
                            <p className="hidden font-body text-body-sm text-light-on-surface-variant tabular-nums lg:block">
                                {payout.poolTitle} •{' '}
                                {formatDate(payout.requestedAt)}
                            </p>
                        </div>
                        <span
                            className={cn(
                                'shrink-0 rounded-full px-2 py-0.5 font-body text-label-sm',
                                statusClasses[payout.status],
                            )}
                        >
                            {statusLabels[payout.status]}
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
