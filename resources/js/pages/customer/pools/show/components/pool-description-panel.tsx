import type { PoolDetailProps } from '../types';

interface PoolDescriptionPanelProps {
    pool: PoolDetailProps['pool'];
    category: PoolDetailProps['category'];
    purchase: PoolDetailProps['purchase'];
}

export function PoolDescriptionPanel({
    pool,
    category,
    purchase,
}: PoolDescriptionPanelProps) {
    return (
        <div className="flex flex-col gap-4">
            <p className="font-body text-body-md text-pretty text-warm-brown">
                {pool.description ?? 'Deskripsi produk belum tersedia.'}
            </p>

            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
                <div className="rounded border border-card-border bg-pale-cream p-3">
                    <span className="block font-body text-label-sm text-light-on-surface-variant">
                        Satuan Pool
                    </span>
                    <span className="font-body text-title-md text-warm-brown">
                        1 {pool.unit}
                    </span>
                </div>
                <div className="rounded border border-card-border bg-pale-cream p-3">
                    <span className="block font-body text-label-sm text-light-on-surface-variant">
                        Kategori
                    </span>
                    <span className="font-body text-title-md text-warm-brown">
                        {category.name}
                    </span>
                </div>
                <div className="rounded border border-card-border bg-pale-cream p-3">
                    <span className="block font-body text-label-sm text-light-on-surface-variant">
                        Sisa Kuota
                    </span>
                    <span className="font-body text-title-md text-warm-brown tabular-nums">
                        {purchase.maxOrderableQuantity} {pool.unit}
                    </span>
                </div>
            </div>
        </div>
    );
}
