import { ArrowRight, Package } from 'lucide-react';
import { show as poolShow } from '@/routes/customer/pools';
import type { OrderProductDetail } from '../types';

interface ProductPoolCardProps {
    product: OrderProductDetail;
}

export function ProductPoolCard({ product }: ProductPoolCardProps) {
    return (
        <section className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm">
            <h2 className="font-headline text-title-md text-warm-brown">
                Produk & Pool
            </h2>

            <div className="flex items-center gap-3.5">
                {product.imageUrl ? (
                    <img
                        src={product.imageUrl}
                        alt={product.title}
                        className="size-16 shrink-0 rounded border border-card-border object-cover"
                    />
                ) : (
                    <div className="flex size-16 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-light-on-surface-variant/60">
                        <Package className="size-6" aria-hidden="true" />
                    </div>
                )}

                <div className="min-w-0 flex-1">
                    <p className="font-body text-label-lg text-warm-brown">
                        {product.title}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        {product.supplierName}
                    </p>
                    {product.poolId ? (
                        <a
                            href={poolShow.url({ pool: product.poolId })}
                            className="mt-1 inline-flex items-center gap-1 font-body text-label-sm text-amber-hover underline-offset-2 hover:underline"
                        >
                            <span>Lihat Pool</span>
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </a>
                    ) : null}
                </div>
            </div>
        </section>
    );
}
