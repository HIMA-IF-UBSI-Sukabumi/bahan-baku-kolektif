import { Link } from '@inertiajs/react';
import { CheckCircle, Package, PauseCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { ProductItem } from '../types';
import { formatPrice, productImageUrl } from '../utils';

interface ProductTableProps {
    products: ProductItem[];
}

export function ProductTable({ products }: ProductTableProps) {
    return (
        <section className="hidden rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm lg:block">
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="border-b border-card-border font-body text-label-sm text-light-on-surface-variant">
                            <th className="py-2.5 pr-2.5 whitespace-nowrap">
                                Produk
                            </th>
                            <th className="py-2.5 pr-2.5 whitespace-nowrap">
                                Kategori
                            </th>
                            <th className="py-2.5 pr-2.5 whitespace-nowrap">
                                Harga Retail
                            </th>
                            <th className="py-2.5 pr-2.5 whitespace-nowrap">
                                Stok
                            </th>
                            <th className="py-2.5 pr-2.5 whitespace-nowrap">
                                Status
                            </th>
                            <th className="py-2.5 text-right whitespace-nowrap">
                                Aksi
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-card-border font-body text-body-sm">
                        {products.map((product) => {
                            const image =
                                product.images.find(
                                    (item) => item.is_primary,
                                ) ?? product.images[0];

                            return (
                                <tr key={product.id}>
                                    <td className="py-3.5 pr-2.5">
                                        <div className="flex items-center gap-2">
                                            {image ? (
                                                <img
                                                    src={productImageUrl(
                                                        image.image_path,
                                                    )}
                                                    alt={product.name}
                                                    className="size-10 shrink-0 rounded border border-card-border object-cover"
                                                />
                                            ) : (
                                                <span className="flex size-10 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-light-on-surface-variant">
                                                    <Package
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                            )}
                                            <span
                                                className={cn(
                                                    'font-body text-label-lg whitespace-nowrap',
                                                    product.is_active
                                                        ? 'text-warm-brown'
                                                        : 'text-light-on-surface-variant',
                                                )}
                                            >
                                                {product.name}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-3.5 pr-2.5 whitespace-nowrap text-light-on-surface-variant">
                                        {product.category?.name ?? '-'}
                                    </td>
                                    <td
                                        className={cn(
                                            'py-3.5 pr-2.5 whitespace-nowrap tabular-nums',
                                            product.is_active
                                                ? 'text-warm-brown'
                                                : 'text-light-on-surface-variant',
                                        )}
                                    >
                                        {formatPrice(product.retail_price)} /{' '}
                                        {product.unit}
                                    </td>
                                    <td
                                        className={cn(
                                            'py-3.5 pr-2.5 whitespace-nowrap tabular-nums',
                                            product.is_active
                                                ? 'text-warm-brown'
                                                : 'text-light-on-surface-variant',
                                        )}
                                    >
                                        {product.stock_quantity} {product.unit}
                                    </td>
                                    <td className="py-3.5 pr-2.5 whitespace-nowrap">
                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-body text-label-sm',
                                                product.is_active
                                                    ? 'bg-savings-bg text-savings-green'
                                                    : 'border border-card-border bg-pale-cream text-light-on-surface-variant',
                                            )}
                                        >
                                            {product.is_active ? (
                                                <CheckCircle
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <PauseCircle
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            {product.is_active
                                                ? 'Aktif'
                                                : 'Nonaktif'}
                                        </span>
                                    </td>
                                    <td className="py-3.5 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-1">
                                            <Link
                                                href={supplier.products.edit.url(
                                                    product.id,
                                                )}
                                                className="rounded border border-card-border bg-pale-cream px-2 py-1.5 font-body text-label-sm text-warm-brown"
                                            >
                                                Ubah
                                            </Link>
                                            {product.is_active ? (
                                                <Link
                                                    href={supplier.pools.create.url(
                                                        {
                                                            query: {
                                                                product_id:
                                                                    product.id,
                                                            },
                                                        },
                                                    )}
                                                    className="rounded border border-harvest-amber bg-light-surface-container-lowest px-2 py-1.5 font-body text-label-sm text-amber-hover"
                                                >
                                                    Buat Pool
                                                </Link>
                                            ) : null}
                                            <Link
                                                href={supplier.products.toggleActive.url(
                                                    product.id,
                                                )}
                                                method="patch"
                                                as="button"
                                                className={cn(
                                                    'rounded border border-card-border px-2 py-1.5 font-body text-label-sm',
                                                    product.is_active
                                                        ? 'text-light-on-surface-variant'
                                                        : 'bg-pale-cream text-savings-green',
                                                )}
                                            >
                                                {product.is_active
                                                    ? 'Nonaktifkan'
                                                    : 'Aktifkan'}
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <p className="pt-1 font-body text-body-sm text-light-on-surface-variant">
                Catatan: Produk yang pernah dipakai di pool dinonaktifkan dan
                tidak dihapus permanen agar riwayat transaksi tetap terjaga.
            </p>
        </section>
    );
}
