import { Head, Link, usePage } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import { SupplierLayout } from '../components/supplier-layout';
import { ProductCard } from './components/product-card';
import { ProductEmptyState } from './components/product-empty-state';
import { ProductFiltersBar } from './components/product-filters';
import { ProductTable } from './components/product-table';
import type { ProductsIndexProps } from './types';

export default function ProductsIndex({
    title,
    businessName,
    products,
    categories,
    filters,
}: ProductsIndexProps) {
    const { props } = usePage();
    const unreadNotificationsCount = Number(
        props.auth?.unreadNotificationsCount ?? 0,
    );
    const pageLinks = products.links.filter((link) => /^\d+$/.test(link.label));

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                businessName={businessName}
                unreadNotificationsCount={unreadNotificationsCount}
                headerAction={
                    <Link
                        href={supplier.products.create.url()}
                        className="rounded bg-harvest-amber px-3 py-2 font-body text-label-sm text-on-harvest-amber"
                    >
                        + Tambah
                    </Link>
                }
            >
                <ProductFiltersBar categories={categories} filters={filters} />

                {products.data.length === 0 ? (
                    <ProductEmptyState />
                ) : (
                    <>
                        <div className="flex flex-col gap-3 lg:hidden">
                            {products.data.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />
                            ))}
                        </div>

                        <ProductTable products={products.data} />

                        {pageLinks.length > 1 ? (
                            <nav
                                aria-label="Paginasi produk"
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
