import { cn } from '@/lib/utils';
import type {
    PaymentAttempt,
    PaymentParticipant,
    PaymentPool,
    PaymentSummary,
} from '../types';

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

interface PaymentSummaryProps {
    attempt: PaymentAttempt | null;
    participant: PaymentParticipant;
    pool: PaymentPool;
    summary: PaymentSummary;
    className?: string;
}

export function PaymentSummary({
    attempt,
    participant,
    pool,
    summary,
    className,
}: PaymentSummaryProps) {
    return (
        <section
            className={cn(
                'flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-md sm:p-6',
                className,
            )}
        >
            <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-md text-warm-brown">
                    Ringkasan Pembayaran
                </h2>
                {attempt ? (
                    <p className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                        {attempt.transactionCode}
                    </p>
                ) : null}
            </div>

            <div className="flex flex-col gap-0.5 border-y border-card-border py-3">
                <p className="font-body text-label-lg text-warm-brown">
                    {pool.title ?? 'Pool'}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    Jumlah: {participant.quantity} {participant.unit}
                </p>
            </div>

            <dl className="flex flex-col gap-2.5 font-body text-body-md">
                <div className="flex items-start justify-between gap-3">
                    <dt className="text-light-on-surface-variant">
                        Subtotal produk
                    </dt>
                    <dd className="shrink-0 text-warm-brown tabular-nums">
                        {currencyFormatter.format(summary.subtotal)}
                    </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                    <dt className="text-light-on-surface-variant">
                        Ongkir customer
                    </dt>
                    <dd className="shrink-0 text-warm-brown tabular-nums">
                        {currencyFormatter.format(summary.shippingCost)}
                    </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                    <dt className="text-light-on-surface-variant">
                        Subsidi ongkir supplier (
                        {summary.supplierShippingSharePercent}%)
                    </dt>
                    <dd className="shrink-0 text-savings-green tabular-nums">
                        -{' '}
                        {currencyFormatter.format(
                            summary.supplierShippingAmount,
                        )}
                    </dd>
                </div>
                <div className="mt-1 flex items-center justify-between gap-3 border-t border-card-border pt-3">
                    <dt className="font-body text-label-lg text-warm-brown">
                        Total bayar
                    </dt>
                    <dd className="font-headline text-title-lg text-pool-red tabular-nums">
                        {currencyFormatter.format(summary.totalAmount)}
                    </dd>
                </div>
            </dl>
        </section>
    );
}
