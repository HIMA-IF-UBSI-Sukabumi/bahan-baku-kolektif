import { Head, Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { CustomerLayout } from '@/components/customer-layout';
import { index as poolsIndex } from '@/routes/customer/pools';
import { PoolGallery } from './components/pool-gallery';
import { PoolPurchaseCard } from './components/pool-purchase-card';
import { PoolStatusBadge } from './components/pool-status-badge';
import { PoolStickyBar } from './components/pool-sticky-bar';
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
                <div className="flex flex-col gap-4 pb-28 sm:gap-6 lg:pb-0">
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
                                <h1 className="font-headline text-headline-lg-mobile text-balance text-warm-brown sm:text-headline-lg">
                                    {pool.title}
                                </h1>
                                <PoolStatusBadge
                                    status={pool.status}
                                    label={pool.statusLabel}
                                />
                            </section>

                            {/* Mobile purchase card; CTA lives in the sticky bar. */}
                            <div className="lg:hidden">
                                <PoolPurchaseCard
                                    poolId={pool.id}
                                    price={price}
                                    progress={progress}
                                    pool={pool}
                                    purchase={purchase}
                                    quantity={quantity}
                                    showJoinButton={false}
                                />
                            </div>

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

                        <aside className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block">
                            <PoolPurchaseCard
                                poolId={pool.id}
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
                </div>

                <PoolStickyBar
                    poolId={pool.id}
                    unit={pool.unit}
                    purchase={purchase}
                    quantity={quantity.quantity}
                    subtotal={quantity.subtotal}
                />
            </CustomerLayout>
        </>
    );
}
