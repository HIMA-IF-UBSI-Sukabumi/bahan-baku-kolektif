import { Head, Link, usePage } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import { SupplierLayout } from '../components/supplier-layout';
import { PoolCard } from './components/pool-card';
import { PoolFiltersBar } from './components/pool-filters';
import { PoolTable } from './components/pool-table';
import type { PoolsIndexProps } from './types';

export default function PoolsIndex({
    title,
    businessName,
    pools,
    filters,
}: PoolsIndexProps) {
    const { props } = usePage();
    const unreadNotificationsCount = Number(
        props.auth?.unreadNotificationsCount ?? 0,
    );
    const pageLinks = pools.links.filter((link) => /^\d+$/.test(link.label));

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                businessName={businessName}
                unreadNotificationsCount={unreadNotificationsCount}
            >
                <PoolFiltersBar filters={filters} />

                {pools.data.length === 0 ? (
                    <section className="flex flex-col items-center gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 text-center shadow-sm">
                        <h2 className="font-headline text-title-md text-warm-brown">
                            Belum ada pool
                        </h2>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            Buat pool kolektif pertama untuk mulai menjual
                            bareng UMKM kuliner.
                        </p>
                        <Link
                            href={supplier.pools.create.url()}
                            className="w-full rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber lg:w-auto"
                        >
                            Buat Pool Pertama
                        </Link>
                    </section>
                ) : (
                    <>
                        <div className="flex flex-col gap-3 lg:hidden">
                            {pools.data.map((pool) => (
                                <PoolCard key={pool.id} pool={pool} />
                            ))}
                        </div>
                        <PoolTable pools={pools.data} />

                        {pageLinks.length > 1 ? (
                            <nav
                                aria-label="Paginasi pool"
                                className="flex items-center justify-center gap-2"
                            >
                                {pageLinks.map((link) => (
                                    <Link
                                        key={`${link.label}-${link.url}`}
                                        href={link.url ?? '#'}
                                        preserveState
                                        className={cn(
                                            'min-w-9 rounded border px-3 py-1.5 text-center font-body text-label-sm tabular-nums',
                                            link.active
                                                ? 'border-harvest-amber bg-harvest-amber text-on-harvest-amber'
                                                : 'border-card-border bg-light-surface-container-lowest text-warm-brown',
                                        )}
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </nav>
                        ) : null}
                    </>
                )}
            </SupplierLayout>
        </>
    );
}
