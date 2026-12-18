import { Info } from 'lucide-react';
import type { RefundAmounts } from '../types';

interface RefundDetailCardProps {
    amounts: RefundAmounts;
}

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

function Row({
    label,
    value,
    bold = false,
}: {
    label: string;
    value: number;
    bold?: boolean;
}) {
    return (
        <div className="flex items-center justify-between gap-4">
            <span
                className={`font-body text-body-sm ${bold ? 'font-semibold text-warm-brown' : 'text-light-on-surface-variant'}`}
            >
                {label}
            </span>
            <span
                className={`font-mono text-body-sm tabular-nums ${bold ? 'font-semibold text-warm-brown' : 'text-warm-brown'}`}
            >
                {currencyFormatter.format(value)}
            </span>
        </div>
    );
}

export function RefundDetailCard({ amounts }: RefundDetailCardProps) {
    return (
        <section className="flex flex-col gap-3 rounded-xl border border-card-border bg-light-surface-container-lowest p-5 shadow-sm sm:p-6">
            <h2 className="border-b border-card-border pb-3 font-headline text-title-md text-warm-brown">
                Rincian Refund
            </h2>

            <div className="flex flex-col gap-2">
                <Row
                    label="Subtotal produk dikembalikan"
                    value={amounts.subtotal}
                />
                <Row
                    label="Ongkir yang kamu bayar dikembalikan"
                    value={amounts.shipping}
                />
            </div>

            <div className="border-t border-card-border pt-3">
                <Row label="Total refund" value={amounts.total} bold />
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-pale-cream p-3">
                <Info
                    className="mt-0.5 size-4 shrink-0 text-light-on-surface-variant"
                    aria-hidden="true"
                />
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Ongkir yang ditanggung supplier tidak dikembalikan kepadamu.
                </p>
            </div>
        </section>
    );
}
