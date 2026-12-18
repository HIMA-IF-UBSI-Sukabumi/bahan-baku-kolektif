import type { RefundMethod } from '../types';

interface RefundMethodCardProps extends RefundMethod {
    reference: string | null;
}

function Row({
    label,
    value,
    mono = false,
}: {
    label: string;
    value: string;
    mono?: boolean;
}) {
    return (
        <div className="flex items-center justify-between gap-4">
            <span className="font-body text-body-sm text-light-on-surface-variant">
                {label}
            </span>
            <span
                className={`${mono ? 'font-mono' : 'font-body'} text-body-sm text-warm-brown tabular-nums`}
            >
                {value}
            </span>
        </div>
    );
}

export function RefundMethodCard({
    paymentMethod,
    transactionCode,
    reference,
}: RefundMethodCardProps) {
    return (
        <section className="flex flex-col gap-3 rounded-xl border border-card-border bg-light-surface-container-lowest p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-card-border pb-3">
                <h2 className="font-headline text-title-md text-warm-brown">
                    Metode Pengembalian
                </h2>
                <span className="inline-flex items-center rounded-full bg-warm-cream px-2.5 py-1 font-body text-label-sm text-medium-brown">
                    Mode simulasi
                </span>
            </div>

            <div className="flex flex-col gap-2">
                <Row
                    label="Metode Pembayaran Awal"
                    value={paymentMethod ?? '-'}
                />
                <Row
                    label="Kode Transaksi Awal"
                    value={transactionCode ?? '-'}
                    mono
                />
                <Row
                    label="Nomor Referensi"
                    value={reference ?? 'Tersedia setelah selesai'}
                    mono
                />
            </div>
        </section>
    );
}
