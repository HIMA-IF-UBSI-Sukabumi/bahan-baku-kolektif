import { Link } from '@inertiajs/react';
import { Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { ProductItem } from '../types';
import { formatPrice, productImageUrl } from '../utils';

interface ProductCardProps {
    product: ProductItem;
}

export function ProductCard({ product }: ProductCardProps) {
    const image =
        product.images.find((item) => item.is_primary) ?? product.images[0];

    return (
        <article className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-start gap-3">
                {image ? (
                    <img
                        src={productImageUrl(image.image_path)}
                        alt={product.name}
                        className="size-16 shrink-0 rounded border border-card-border object-cover"
                    />
                ) : (
                    <span className="flex size-16 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-light-on-surface-variant">
                        <Package className="size-6" aria-hidden="true" />
                    </span>
                )}

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-start justify-between gap-2">
                        <h2
                            className={cn(
                                'font-headline text-title-md',
                                product.is_active
                                    ? 'text-warm-brown'
                                    : 'text-light-on-surface-variant',
                            )}
                        >
                            {product.name}
                        </h2>
                        <span
                            className={cn(
                                'shrink-0 rounded-full px-2 py-0.5 font-body text-label-sm',
                                product.is_active
                                    ? 'bg-savings-bg text-savings-green'
                                    : 'border border-card-border bg-pale-cream text-light-on-surface-variant',
                            )}
                        >
                            {product.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        {product.category?.name ?? '-'}
                    </p>
                    <p
                        className={cn(
                            'font-body text-label-lg tabular-nums',
                            product.is_active
                                ? 'text-warm-brown'
                                : 'text-light-on-surface-variant',
                        )}
                    >
                        {formatPrice(product.retail_price)}/{product.unit} •
                        Stok {product.stock_quantity}
                    </p>
                </div>
            </div>

            <div
                className={cn(
                    'grid gap-2 border-t border-card-border pt-2',
                    product.is_active ? 'grid-cols-3' : 'grid-cols-2',
                )}
            >
                <Link
                    href={supplier.products.edit.url(product.id)}
                    className="rounded border border-card-border bg-pale-cream py-2 text-center font-body text-label-sm text-warm-brown"
                >
                    Ubah
                </Link>
                {product.is_active ? (
                    <Link
                        href={supplier.pools.create.url({
                            query: { product_id: product.id },
                        })}
                        className="rounded border border-harvest-amber py-2 text-center font-body text-label-sm text-amber-hover"
                    >
                        Buat Pool
                    </Link>
                ) : null}
                <Link
                    href={supplier.products.toggleActive.url(product.id)}
                    method="patch"
                    as="button"
                    className={cn(
                        'rounded border border-card-border py-2 text-center font-body text-label-sm',
                        product.is_active
                            ? 'text-light-on-surface-variant'
                            : 'bg-pale-cream text-savings-green',
                    )}
                >
                    {product.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                </Link>
            </div>
        </article>
    );
}
