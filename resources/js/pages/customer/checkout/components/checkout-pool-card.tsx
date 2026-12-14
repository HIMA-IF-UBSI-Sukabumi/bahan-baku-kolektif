import { BadgeCheck, Package } from 'lucide-react';
import type { CheckoutPool } from '../types';

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

interface CheckoutPoolCardProps {
    pool: CheckoutPool;
}

export function CheckoutPoolCard({ pool }: CheckoutPoolCardProps) {
    return (
        <section className="rounded-lg border border-card-border bg-light-surface-container-lowest p-4 sm:p-6">
            <h2 className="font-headline text-title-md text-warm-brown">
                Pool yang diikuti
            </h2>

            <div className="mt-4 flex gap-4">
                {pool.imageUrl ? (
                    <img
                        src={pool.imageUrl}
                        alt={pool.title}
                        loading="lazy"
                        className="size-20 shrink-0 rounded-md border border-card-border object-cover sm:size-24"
                    />
                ) : (
                    <span className="flex size-20 shrink-0 items-center justify-center rounded-md border border-card-border bg-pale-cream text-light-on-surface-variant sm:size-24">
                        <Package className="size-8" aria-hidden="true" />
                    </span>
                )}

                <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="font-headline text-title-md text-warm-brown">
                        {pool.title}
                    </h3>
                    <p className="flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant">
                        {pool.supplierName}
                        {pool.supplierVerified ? (
                            <BadgeCheck
                                className="size-4 shrink-0 text-savings-green"
                                aria-label="Supplier terverifikasi"
                            />
                        ) : null}
                    </p>
                    <p className="font-body text-body-md text-warm-brown tabular-nums">
                        <span className="font-headline text-title-md text-pool-red">
                            {currencyFormatter.format(pool.poolPrice)}
                        </span>{' '}
                        / {pool.unit}
                    </p>
                </div>
            </div>
        </section>
    );
}
