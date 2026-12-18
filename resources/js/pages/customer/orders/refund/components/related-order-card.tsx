import { Link } from '@inertiajs/react';
import { Package } from 'lucide-react';
import type { RefundOrderSummary } from '../types';

interface RelatedOrderCardProps {
    order: RefundOrderSummary;
}

export function RelatedOrderCard({ order }: RelatedOrderCardProps) {
    return (
        <section className="flex flex-col gap-3 rounded-xl border border-card-border bg-light-surface-container-lowest p-5 shadow-sm sm:p-6">
            <h2 className="border-b border-card-border pb-3 font-headline text-title-md text-warm-brown">
                Pesanan Terkait
            </h2>

            <div className="flex items-center gap-3.5">
                {order.imageUrl ? (
                    <img
                        src={order.imageUrl}
                        alt={order.productTitle}
                        className="size-16 shrink-0 rounded border border-card-border object-cover"
                    />
                ) : (
                    <div className="flex size-16 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-light-on-surface-variant/60">
                        <Package className="size-6" aria-hidden="true" />
                    </div>
                )}

                <div className="min-w-0 flex-1">
                    <p className="font-body text-label-lg text-warm-brown">
                        {order.poolTitle}
                    </p>
                    <p className="mt-0.5 font-body text-body-sm text-light-on-surface-variant">
                        {order.quantity} {order.unit} • {order.subtotalLabel}
                    </p>
                </div>
            </div>

            <Link
                href={order.detailUrl}
                className="duration-state-change inline-flex w-full items-center justify-center rounded border border-card-border bg-pale-cream px-4 py-2.5 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-warm-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
            >
                Lihat Detail Pesanan
            </Link>
        </section>
    );
}
