import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import supplier from '@/routes/supplier';
import type { LatestPayout } from '../types';
import { formatDate, formatRupiah } from '../utils';
import { StatusBadge } from './status-badge';

interface LatestPayoutsProps {
    payouts: LatestPayout[];
}

export function LatestPayouts({ payouts }: LatestPayoutsProps) {
    if (payouts.length === 0) {
        return null;
    }

    return (
        <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="font-headline text-title-lg text-warm-brown">
                    Payout Terbaru
                </h2>
                <Link
                    href={supplier.payouts.index.url()}
                    className="inline-flex items-center gap-1 font-body text-label-lg text-harvest-amber hover:text-amber-hover"
                >
                    Lihat semua
                    <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            </div>

            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {payouts.map((payout) => (
                    <li
                        key={payout.id}
                        className="flex flex-col gap-2 rounded-xl border border-card-border bg-light-surface-container-lowest p-4"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <p className="min-w-0 font-body text-body-sm text-warm-brown">
                                {payout.poolTitle}
                            </p>
                            <StatusBadge status={payout.status} />
                        </div>
                        <p className="font-body text-title-md text-warm-brown tabular-nums">
                            {formatRupiah(payout.amount)}
                        </p>
                        <p className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                            {formatDate(payout.requestedAt)}
                        </p>
                    </li>
                ))}
            </ul>
        </section>
    );
}
