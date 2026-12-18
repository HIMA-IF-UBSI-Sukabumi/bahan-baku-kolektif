import type { OrderPaymentSummary } from '../types';

interface PaymentSummaryCardProps {
    transactionCode: string | null;
    payment: OrderPaymentSummary;
}

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
});

function formatPaidAt(value: string | null): string | null {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return dateFormatter.format(date);
}

export function PaymentSummaryCard({
    transactionCode,
    payment,
}: PaymentSummaryCardProps) {
    const paidAt = formatPaidAt(payment.paidAt);

    return (
        <section className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm sm:p-6">
            <h2 className="border-b border-card-border pb-3 font-headline text-title-lg text-warm-brown">
                Rincian Pembayaran
            </h2>

            <div className="flex flex-col gap-2 font-body text-body-sm">
                <div className="flex justify-between gap-2">
                    <span className="text-light-on-surface-variant">
                        Kode transaksi
                    </span>
                    <span className="font-mono text-label-sm text-warm-brown tabular-nums">
                        {transactionCode ?? '-'}
                    </span>
                </div>
                <div className="flex justify-between gap-2">
                    <span className="text-light-on-surface-variant">
                        Metode bayar
                    </span>
                    <span className="font-body text-label-sm text-warm-brown">
                        {payment.paymentMethod ?? '-'}
                    </span>
                </div>
                {paidAt ? (
                    <div className="flex justify-between gap-2">
                        <span className="text-light-on-surface-variant">
                            Dibayar pada
                        </span>
                        <span className="font-body text-label-sm text-warm-brown">
                            {paidAt}
                        </span>
                    </div>
                ) : null}

                <div className="my-1 border-t border-card-border" />

                <div className="flex justify-between gap-2">
                    <span className="text-warm-brown">
                        {payment.quantity} {payment.unit} x{' '}
                        {currencyFormatter.format(payment.unitPrice)}
                    </span>
                    <span className="font-body text-label-lg text-warm-brown tabular-nums">
                        {currencyFormatter.format(payment.subtotal)}
                    </span>
                </div>
                <div className="flex justify-between gap-2">
                    <span className="text-warm-brown">Ongkir total</span>
                    <span className="font-body text-label-lg text-warm-brown tabular-nums">
                        {currencyFormatter.format(payment.shippingCost)}
                    </span>
                </div>
                <div className="flex justify-between gap-2 text-savings-green">
                    <span>
                        Subsidi ongkir supplier ({payment.shippingSharePercent}
                        %)
                    </span>
                    <span className="font-body text-label-lg tabular-nums">
                        -{' '}
                        {currencyFormatter.format(
                            payment.supplierShippingShare,
                        )}
                    </span>
                </div>
                <div className="flex justify-between gap-2">
                    <span className="text-light-on-surface-variant">
                        Ongkir ditanggung customer
                    </span>
                    <span className="font-body text-label-lg text-warm-brown tabular-nums">
                        {currencyFormatter.format(
                            payment.customerShippingAmount,
                        )}
                    </span>
                </div>

                <div className="my-1 border-t border-card-border" />

                <div className="flex items-center justify-between gap-2">
                    <span className="font-headline text-title-md text-warm-brown">
                        Total dibayar
                    </span>
                    <span className="font-headline text-title-lg text-warm-brown tabular-nums">
                        {currencyFormatter.format(payment.totalAmount)}
                    </span>
                </div>
            </div>
        </section>
    );
}
