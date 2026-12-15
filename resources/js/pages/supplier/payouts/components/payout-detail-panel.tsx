import { X } from 'lucide-react';
import type { PayoutItem } from '../types';
import {
    formatCurrency,
    formatFullDate,
    maskAccountIdentifier,
    payoutStatusLabel,
} from '../utils';

interface PayoutDetailPanelProps {
    payout: PayoutItem;
    onClose?: () => void;
}

export function PayoutDetailPanel({ payout, onClose }: PayoutDetailPanelProps) {
    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-card-border pb-3">
                <div className="flex flex-col">
                    <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                        {payout.code}
                    </span>
                    <h3 className="font-headline text-title-md text-warm-brown">
                        Detail Payout
                    </h3>
                </div>
                <div className="flex items-center gap-2">
                    {/* <span className="rounded-full border border-card-border bg-light-primary-container px-2.5 py-1 font-body text-label-sm whitespace-nowrap text-warm-brown tabular-nums">
                        {payout.sequenceLabel}
                    </span> */}
                    {onClose ? (
                        <button
                            type="button"
                            aria-label="Tutup detail payout"
                            onClick={onClose}
                            className="flex size-8 items-center justify-center rounded border border-card-border bg-light-surface-container-lowest text-warm-brown"
                        >
                            <X className="size-4" aria-hidden="true" />
                        </button>
                    ) : null}
                </div>
            </div>

            <div className="flex flex-col gap-2 text-body-sm">
                <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-sm text-medium-brown">
                        Total nilai pesanan terkirim
                    </span>
                    <span className="font-body text-label-lg whitespace-nowrap text-warm-brown tabular-nums">
                        {formatCurrency(payout.breakdown.deliveredTotal)}
                    </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-sm text-danger-red">
                        Dikurangi pesanan refund
                    </span>
                    <span className="font-body text-label-lg whitespace-nowrap text-danger-red tabular-nums">
                        - {formatCurrency(payout.breakdown.refundedTotal)}
                    </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-sm text-medium-brown">
                        Biaya platform
                    </span>
                    <span className="font-body text-body-sm whitespace-nowrap text-medium-brown">
                        {payout.breakdown.platformFee}
                    </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-card-border pt-2">
                    <span className="font-headline text-title-md whitespace-nowrap text-warm-brown">
                        Jumlah Payout
                    </span>
                    <span className="font-headline text-title-md whitespace-nowrap text-savings-green tabular-nums">
                        {formatCurrency(payout.amount)}
                    </span>
                </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-card-border pt-2">
                <span className="font-body text-label-sm text-warm-brown">
                    Rekening Tujuan (snapshot)
                </span>
                <div className="flex flex-col gap-1 rounded-lg border border-card-border bg-pale-cream p-3">
                    <span className="font-body text-body-sm text-warm-brown">
                        {payout.destination.provider} •{' '}
                        {maskAccountIdentifier(
                            payout.destination.accountIdentifier,
                            payout.destination.method,
                        )}
                    </span>
                    {payout.destination.accountHolder ? (
                        <span className="font-body text-body-sm text-medium-brown">
                            a.n. {payout.destination.accountHolder}
                        </span>
                    ) : null}
                    <span className="font-body text-body-sm text-medium-brown">
                        {payoutStatusLabel(payout.status)} •{' '}
                        {formatFullDate(payout.requestedAt)}
                    </span>
                </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-card-border pt-2">
                <span className="font-body text-label-sm text-warm-brown">
                    Pesanan Termasuk ({payout.includedOrders.length})
                </span>
                <div className="flex flex-col gap-1.5">
                    {payout.includedOrders.map((order) => (
                        <div
                            key={order.code}
                            className="flex items-center justify-between rounded border border-card-border bg-pale-cream px-3 py-2"
                        >
                            <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                                {order.code}
                            </span>
                            <span className="font-body text-body-sm text-warm-brown tabular-nums">
                                {formatCurrency(order.amount)}
                            </span>
                        </div>
                    ))}
                    {payout.refundedOrders.map((order) => (
                        <div
                            key={order.code}
                            className="flex items-center justify-between rounded border border-card-border bg-light-error-container px-3 py-2"
                        >
                            <span className="font-mono text-mono-md text-danger-red tabular-nums">
                                {order.code} (Refund)
                            </span>
                            <span className="font-body text-body-sm text-danger-red tabular-nums">
                                {formatCurrency(order.amount)}
                            </span>
                        </div>
                    ))}
                    {payout.includedOrders.length === 0 &&
                    payout.refundedOrders.length === 0 ? (
                        <span className="font-body text-body-sm text-medium-brown">
                            Tidak ada rincian pesanan.
                        </span>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
