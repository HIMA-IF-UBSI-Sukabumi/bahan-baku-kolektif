import { Clock, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

interface CheckoutSummaryProps {
    quantity: number;
    unitPrice: number;
    unit: string;
    shippingCost: number;
    supplierSharePercent: number;
    canSubmit: boolean;
    processing: boolean;
    onSubmit: () => void;
    className?: string;
}

export function CheckoutSummary({
    quantity,
    unitPrice,
    unit,
    shippingCost,
    supplierSharePercent,
    canSubmit,
    processing,
    onSubmit,
    className,
}: CheckoutSummaryProps) {
    const subtotal = quantity * unitPrice;
    const supplierShare = Math.round(
        (shippingCost * supplierSharePercent) / 100,
    );
    const total = subtotal + shippingCost - supplierShare;

    return (
        <section
            className={cn(
                'flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-md sm:p-6',
                className,
            )}
        >
            <h2 className="font-headline text-title-md text-warm-brown">
                Ringkasan Pesanan
            </h2>

            <dl className="flex flex-col gap-2.5 font-body text-body-md">
                <div className="flex items-start justify-between gap-3">
                    <dt className="text-light-on-surface-variant">
                        Subtotal produk ({quantity} {unit} x{' '}
                        {currencyFormatter.format(unitPrice)})
                    </dt>
                    <dd className="shrink-0 text-warm-brown tabular-nums">
                        {currencyFormatter.format(subtotal)}
                    </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                    <dt className="text-light-on-surface-variant">
                        Ongkos kirim
                    </dt>
                    <dd className="shrink-0 text-warm-brown tabular-nums">
                        {currencyFormatter.format(shippingCost)}
                    </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                    <dt className="text-light-on-surface-variant">
                        Ongkir ditanggung supplier ({supplierSharePercent}%)
                    </dt>
                    <dd className="shrink-0 text-savings-green tabular-nums">
                        - {currencyFormatter.format(supplierShare)}
                    </dd>
                </div>
                <div className="mt-1 flex items-center justify-between gap-3 border-t border-card-border pt-3">
                    <dt className="font-body text-label-lg text-warm-brown">
                        Total bayar
                    </dt>
                    <dd className="font-headline text-title-lg text-pool-red tabular-nums">
                        {currencyFormatter.format(total)}
                    </dd>
                </div>
            </dl>

            <p className="flex items-start gap-2 rounded-md border border-card-border bg-pale-cream px-3.5 py-3 font-body text-label-sm text-light-on-surface-variant">
                <Clock
                    className="mt-0.5 size-4 shrink-0 text-warm-brown"
                    aria-hidden="true"
                />
                <span>
                    Kuota akan direservasi untukmu selama 30 menit setelah kamu
                    menekan tombol ini. Selesaikan pembayaran sebelum waktu
                    habis.
                </span>
            </p>

            <button
                type="button"
                onClick={onSubmit}
                disabled={!canSubmit || processing}
                aria-busy={processing}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-harvest-amber px-5 py-3.5 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
                {processing ? (
                    <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                    />
                ) : null}
                <span>
                    {processing ? 'Memproses...' : 'Lanjut ke Pembayaran'}
                </span>
            </button>

            <p className="text-center font-body text-label-sm text-light-on-surface-variant">
                Total dihitung oleh sistem dan dapat berubah jika alamat
                diganti.
            </p>
        </section>
    );
}
