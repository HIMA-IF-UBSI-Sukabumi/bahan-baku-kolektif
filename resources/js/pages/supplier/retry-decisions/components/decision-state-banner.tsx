import { Link } from '@inertiajs/react';
import { CheckCircle2, XCircle } from 'lucide-react';
import supplier from '@/routes/supplier';
import type { RetryDeliveryItem } from '../types';
import { formatCurrency } from '../utils';

interface DecisionStateBannerProps {
    delivery: RetryDeliveryItem;
}

export function DecisionStateBanner({ delivery }: DecisionStateBannerProps) {
    if (delivery.variant === 'WAITING_CUSTOMER') {
        return (
            <div className="flex flex-col gap-1.5 rounded-lg border border-card-border bg-light-primary-container p-3">
                <span className="inline-flex items-center gap-1.5 font-body text-label-sm text-amber-hover">
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    Kamu sudah menyetujui
                </span>
                <p className="font-body text-body-sm text-warm-brown">
                    Menunggu konfirmasi dari customer sebelum batas waktu
                    berakhir.
                </p>
            </div>
        );
    }

    if (delivery.variant === 'BOTH_APPROVED') {
        return (
            <div className="flex flex-col gap-3 rounded-lg border border-savings-green bg-savings-bg p-3.5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-col gap-1.5">
                    <span className="inline-flex items-center gap-1.5 font-body text-label-sm text-savings-green">
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                        Kirim ulang disetujui
                    </span>
                    <p className="font-body text-body-sm text-warm-brown">
                        Customer dan supplier sepakat kirim ulang. Pengiriman
                        ke-2 sudah dibuat untuk pesanan ini.
                    </p>
                </div>
                {delivery.retryDelivery ? (
                    <Link
                        href={supplier.deliveries.show.url(
                            delivery.retryDelivery.id,
                        )}
                        className="inline-flex shrink-0 items-center justify-center rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber hover:bg-amber-hover"
                    >
                        Lihat Pengiriman ke-
                        {delivery.retryDelivery.attemptNumber}
                    </Link>
                ) : null}
            </div>
        );
    }

    if (delivery.variant === 'REJECTED_OR_EXPIRED') {
        return (
            <div className="flex flex-col gap-1.5 rounded-lg border border-card-border bg-pale-cream p-3">
                <span className="inline-flex items-center gap-1.5 font-body text-label-sm text-light-on-surface-variant">
                    <XCircle className="size-3.5" aria-hidden="true" />
                    Refund otomatis dibuat
                </span>
                {delivery.refund ? (
                    <p className="font-body text-body-sm text-warm-brown">
                        {delivery.refund.code} •{' '}
                        {formatCurrency(delivery.refund.amount)} •{' '}
                        {delivery.refund.status}
                    </p>
                ) : (
                    <p className="font-body text-body-sm text-warm-brown">
                        Pesanan refund tidak dihitung sebagai penjualanmu.
                    </p>
                )}
            </div>
        );
    }

    return null;
}
