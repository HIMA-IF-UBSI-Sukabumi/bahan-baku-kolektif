import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { useState } from 'react';

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

interface CheckoutMobileBarProps {
    quantity: number;
    unitPrice: number;
    unit: string;
    shippingCost: number;
    supplierSharePercent: number;
    canSubmit: boolean;
    processing: boolean;
    onSubmit: () => void;
}

export function CheckoutMobileBar({
    quantity,
    unitPrice,
    unit,
    shippingCost,
    supplierSharePercent,
    canSubmit,
    processing,
    onSubmit,
}: CheckoutMobileBarProps) {
    const [detailOpen, setDetailOpen] = useState(false);
    const subtotal = quantity * unitPrice;
    const supplierShare = Math.round(
        (shippingCost * supplierSharePercent) / 100,
    );
    const total = subtotal + shippingCost - supplierShare;

    return (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-card-border bg-light-surface-container-lowest shadow-[0_-4px_16px_rgba(120,53,15,0.08)] lg:hidden">
            {detailOpen ? (
                <dl className="flex flex-col gap-2 border-b border-card-border px-4 py-3 font-body text-body-sm">
                    <div className="flex items-center justify-between gap-3">
                        <dt className="text-light-on-surface-variant">
                            Subtotal produk ({quantity} {unit} x{' '}
                            {currencyFormatter.format(unitPrice)})
                        </dt>
                        <dd className="text-warm-brown tabular-nums">
                            {currencyFormatter.format(subtotal)}
                        </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <dt className="text-light-on-surface-variant">
                            Ongkos kirim
                        </dt>
                        <dd className="text-warm-brown tabular-nums">
                            {currencyFormatter.format(shippingCost)}
                        </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <dt className="text-light-on-surface-variant">
                            Ongkir ditanggung supplier ({supplierSharePercent}%)
                        </dt>
                        <dd className="text-savings-green tabular-nums">
                            - {currencyFormatter.format(supplierShare)}
                        </dd>
                    </div>
                </dl>
            ) : null}

            <div className="flex items-center justify-between gap-3 px-4 py-3">
                <button
                    type="button"
                    onClick={() => setDetailOpen((open) => !open)}
                    aria-expanded={detailOpen}
                    className="flex cursor-pointer flex-col items-start gap-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                >
                    <span className="flex items-center gap-1 font-body text-label-sm text-light-on-surface-variant">
                        Total bayar
                        {detailOpen ? (
                            <ChevronDown
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        ) : (
                            <ChevronUp
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        )}
                    </span>
                    <span className="font-headline text-title-md text-pool-red tabular-nums">
                        {currencyFormatter.format(total)}
                    </span>
                </button>

                <button
                    type="button"
                    onClick={onSubmit}
                    disabled={!canSubmit || processing}
                    aria-busy={processing}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded bg-harvest-amber px-4 py-3 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover disabled:cursor-not-allowed disabled:opacity-60"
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
            </div>
        </div>
    );
}
