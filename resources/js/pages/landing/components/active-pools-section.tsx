import { Link } from '@inertiajs/react';
import { ArrowRight, BadgeCheck, Package, ShoppingBasket } from 'lucide-react';
import type { PoolCardItem } from '@/pages/customer/pools/types';
import { register } from '@/routes';

interface ActivePoolsSectionProps {
    isAuthenticated: boolean;
    authenticatedHref: string;
    activePools: PoolCardItem[];
}

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export function ActivePoolsSection({
    isAuthenticated,
    authenticatedHref,
    activePools,
}: ActivePoolsSectionProps) {
    const targetUrl = isAuthenticated ? authenticatedHref : register.url();

    return (
        <section
            id="pool-aktif"
            className="flex flex-col gap-6 border-y border-card-border bg-pale-cream px-4 py-10 md:py-12 lg:block lg:px-6 lg:py-16"
        >
            <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:gap-8">
                <div className="flex flex-col gap-1.5 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4 lg:gap-2">
                    <div className="flex flex-col gap-1.5 lg:gap-2">
                        <h2 className="font-headline text-headline-lg-mobile text-warm-brown lg:text-headline-lg">
                            Pool Aktif
                        </h2>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                            Gabung sebelum kuota penuh atau batas waktu
                            berakhir.
                        </p>
                    </div>
                    <Link
                        href={targetUrl}
                        className="inline-flex items-center gap-1 font-body text-label-lg text-warm-brown hover:underline"
                    >
                        <span>Lihat semua pool</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                </div>

                {activePools.length === 0 ? (
                    <div className="flex flex-col items-center gap-4 rounded-md border border-card-border bg-light-surface-container-lowest p-8 text-center">
                        <span className="flex size-16 items-center justify-center rounded-full border border-card-border bg-pale-cream text-harvest-amber">
                            <ShoppingBasket
                                className="size-8"
                                aria-hidden="true"
                            />
                        </span>
                        <div className="flex flex-col gap-1">
                            <h3 className="font-headline text-title-lg text-warm-brown">
                                Belum ada pool aktif
                            </h3>
                            <p className="font-body text-body-md text-light-on-surface-variant">
                                Pool baru akan tampil di sini begitu tersedia.
                                Silakan cek kembali nanti.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                        {activePools.map((pool) => (
                            <article
                                key={pool.id}
                                className="flex h-full flex-col justify-between overflow-hidden rounded-md border border-card-border bg-light-surface-container-lowest"
                            >
                                <div>
                                    <div className="relative h-40 overflow-hidden bg-pale-cream lg:h-44">
                                        {pool.imageUrl ? (
                                            <img
                                                src={pool.imageUrl}
                                                alt={pool.title}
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
                                                className="absolute top-3 left-3 inline-flex items-center rounded-full bg-savings-bg px-2.5 py-0.5 font-body text-label-sm text-savings-green tabular-nums"
                                            >
                                                Hemat {pool.savingsPercent}%
                                            </span>
                                        ) : null}
                                    </div>
                                    <div className="flex flex-col gap-3 p-4 pb-0 lg:p-5">
                                        <header className="flex flex-col gap-1">
                                            <h3 className="font-body text-title-md text-warm-brown lg:text-label-lg">
                                                {pool.title}
                                            </h3>
                                            <div className="flex items-center gap-1.5 text-light-on-surface-variant">
                                                <BadgeCheck
                                                    className="h-4 w-4 shrink-0 text-savings-green"
                                                    aria-hidden="true"
                                                />
                                                <p className="font-body text-body-sm">
                                                    {pool.supplierName}
                                                </p>
                                            </div>
                                        </header>
                                        <div className="flex items-baseline gap-2">
                                            <span className="font-body text-title-lg text-pool-red tabular-nums">
                                                {currencyFormatter.format(
                                                    pool.poolPrice,
                                                )}
                                            </span>
                                            {pool.retailPrice >
                                            pool.poolPrice ? (
                                                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums line-through">
                                                    {currencyFormatter.format(
                                                        pool.retailPrice,
                                                    )}
                                                </span>
                                            ) : null}
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <div className="h-2 w-full overflow-hidden rounded-full bg-light-surface-container">
                                                <div
                                                    className="h-full rounded-full bg-harvest-amber"
                                                    style={{
                                                        width: `${pool.progressPercent}%`,
                                                    }}
                                                />
                                            </div>
                                            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 lg:flex-col lg:items-start">
                                                <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                                                    {pool.currentQuantity} /{' '}
                                                    {pool.targetQuantity}{' '}
                                                    {pool.unit}, MOQ{' '}
                                                    {pool.minQuantity}
                                                </span>
                                                <span className="font-body text-label-sm text-warm-brown">
                                                    {pool.remainingLabel}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <footer className="px-4 pt-3 pb-4 lg:px-5 lg:pt-0 lg:pb-5">
                                    <Link
                                        href={targetUrl}
                                        className="duration-state-change inline-flex w-full items-center justify-center gap-2 rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-warm-brown hover:text-on-warm-brown focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber"
                                    >
                                        Gabung Pool
                                    </Link>
                                </footer>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
