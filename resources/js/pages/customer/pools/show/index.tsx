import { Head, Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { CustomerLayout } from '@/components/customer-layout';
import { index as poolsIndex } from '@/routes/customer/pools';
import { PoolGallery } from './components/pool-gallery';
import { PoolPurchaseCard } from './components/pool-purchase-card';
import { PoolStatusBadge } from './components/pool-status-badge';
import { PoolSupplierCard } from './components/pool-supplier-card';
import { PoolTabs } from './components/pool-tabs';
import type { PoolDetailProps } from './types';
import { usePoolQuantity } from './use-pool-quantity';

export default function PoolDetail({
    pool,
    price,
    progress,
    purchase,
    images,
    category,
    supplier,
    reviews,
    notificationCount,
}: PoolDetailProps) {
    const quantity = usePoolQuantity(
        purchase.maxOrderableQuantity,
        price.poolPrice,
    );

    return (
        <>
            <Head title={pool.title} />

            <CustomerLayout notificationCount={notificationCount}>
                <nav
                    aria-label="Breadcrumb"
                    className="flex flex-wrap items-center gap-2 font-body text-body-sm text-light-on-surface-variant"
                >
                    <Link
                        href={poolsIndex.url()}
                        className="underline-offset-2 hover:text-warm-brown hover:underline"
                    >
                        Jelajah Pool
                    </Link>
                    <ChevronRight className="size-4" aria-hidden="true" />
                    <Link
                        href={poolsIndex.url({
                            query: { categories: [category.id] },
                        })}
                        className="underline-offset-2 hover:text-warm-brown hover:underline"
                    >
                        {category.name}
                    </Link>
                    <ChevronRight className="size-4" aria-hidden="true" />
                    <span
                        aria-current="page"
                        className="font-body text-label-lg text-warm-brown"
                    >
                        {pool.title}
                    </span>
                </nav>

                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                    <div className="flex flex-col gap-6 lg:col-span-7">
                        <PoolGallery images={images} title={pool.title} />

                        <section className="flex flex-wrap items-center justify-between gap-3">
                            <h1 className="font-headline text-headline-lg-mobile text-warm-brown text-balance sm:text-headline-lg">
                                {pool.title}
                            </h1>
                            <PoolStatusBadge
                                status={pool.status}
                                label={pool.statusLabel}
                            />
                        </section>

                        {/* TODO: purchase card for mobile (Task 8). */}

                        <PoolTabs
                            detail={{
                                pool,
                                price,
                                progress,
                                purchase,
                                images,
                                category,
                                supplier,
                                reviews,
                                notificationCount,
                            }}
                        />

                        <PoolSupplierCard supplier={supplier} />
                    </div>

                    <aside className="hidden lg:col-span-5 lg:sticky lg:top-24 lg:block">
                        <PoolPurchaseCard
                            price={price}
                            progress={progress}
                            pool={pool}
                            purchase={purchase}
                            quantity={quantity}
                            showJoinButton
                            className="lg:sticky lg:top-24"
                        />
                    </aside>
                </div>
            </CustomerLayout>
        </>
    );
}
