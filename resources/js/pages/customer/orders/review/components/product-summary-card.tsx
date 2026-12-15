import { CheckCircle2, Package } from 'lucide-react';
import type { ReviewProductSummary } from '../types';

interface ProductSummaryCardProps {
    product: ReviewProductSummary;
    receivedAt: string | null;
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
});

function formatReceivedAt(value: string | null): string | null {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return dateFormatter.format(date);
}

export function ProductSummaryCard({
    product,
    receivedAt,
}: ProductSummaryCardProps) {
    const receivedLabel = formatReceivedAt(receivedAt);

    return (
        <section className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                {product.imageUrl ? (
                    <img
                        src={product.imageUrl}
                        alt={product.title}
                        className="size-14 shrink-0 rounded border border-card-border object-cover sm:size-16"
                    />
                ) : (
                    <div className="flex size-14 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-light-on-surface-variant/60 sm:size-16">
                        <Package className="size-6" aria-hidden="true" />
                    </div>
                )}

                <div className="flex min-w-0 flex-col gap-0.5 sm:gap-1">
                    <h2 className="font-headline text-title-md text-warm-brown">
                        {product.title}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        {product.supplierName} • {product.quantityLabel}
                    </p>
                </div>
            </div>

            {receivedLabel ? (
                <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-savings-bg px-2.5 py-1 font-body text-label-sm text-savings-green sm:px-3 sm:py-1.5">
                    <CheckCircle2
                        className="size-3.5"
                        aria-hidden="true"
                    />
                    <span className="tabular-nums">
                        Diterima pada {receivedLabel}
                    </span>
                </span>
            ) : null}
        </section>
    );
}
