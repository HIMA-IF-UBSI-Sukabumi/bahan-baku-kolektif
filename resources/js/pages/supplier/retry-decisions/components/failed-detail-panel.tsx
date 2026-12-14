import { Info, X } from 'lucide-react';
import type { RetryDeliveryItem } from '../types';
import { formatTrackingTime } from '../utils';

interface FailedDetailPanelProps {
    delivery: RetryDeliveryItem;
    onClose?: () => void;
}

export function FailedDetailPanel({
    delivery,
    onClose,
}: FailedDetailPanelProps) {
    const history = [...delivery.trackingHistory].reverse();

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 border-b border-card-border pb-3">
                <h2 className="font-headline text-title-md text-warm-brown">
                    Detail Pengiriman Gagal
                </h2>
                {onClose ? (
                    <button
                        type="button"
                        aria-label="Tutup detail pengiriman gagal"
                        onClick={onClose}
                        className="flex size-8 shrink-0 items-center justify-center rounded border border-card-border bg-light-surface-container-lowest text-warm-brown"
                    >
                        <X className="size-4" aria-hidden="true" />
                    </button>
                ) : (
                    <span className="shrink-0 font-mono text-mono-md text-warm-brown tabular-nums">
                        {delivery.orderCode}
                    </span>
                )}
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-card-border bg-pale-cream p-3.5">
                <span className="font-body text-label-lg text-warm-brown">
                    Rantai Pengiriman
                </span>
                <span className="rounded-full bg-light-error-container px-2.5 py-0.5 font-body text-label-sm whitespace-nowrap text-danger-red">
                    Pengiriman ke-{delivery.attemptNumber} Gagal
                </span>
            </div>

            <dl className="divide-y divide-card-border text-body-sm">
                <div className="flex justify-between gap-2 py-2">
                    <dt className="text-light-on-surface-variant">Kurir</dt>
                    <dd className="text-right font-body text-label-lg text-warm-brown">
                        {delivery.courierName}
                    </dd>
                </div>
                <div className="flex justify-between gap-2 py-2">
                    <dt className="text-light-on-surface-variant">
                        Nomor Resi
                    </dt>
                    <dd className="font-mono text-mono-md text-warm-brown tabular-nums">
                        {delivery.trackingNumber ?? '-'}
                    </dd>
                </div>
            </dl>

            <div className="flex flex-col gap-2">
                <span className="font-body text-label-lg text-warm-brown">
                    Riwayat Tracking
                </span>
                <ol className="ml-1 flex flex-col gap-2.5 border-l-2 border-card-border pl-3.5">
                    {history.length === 0 ? (
                        <li className="font-body text-body-sm text-light-on-surface-variant">
                            Riwayat tracking belum tersedia.
                        </li>
                    ) : (
                        history.map((item) => (
                            <li key={item.id} className="flex flex-col">
                                <span className="font-body text-label-sm text-warm-brown">
                                    {item.label}
                                    {item.location ? ` — ${item.location}` : ''}
                                </span>
                                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                    {formatTrackingTime(item.occurredAt)}
                                    {item.description
                                        ? ` • ${item.description}`
                                        : ''}
                                </span>
                            </li>
                        ))
                    )}
                </ol>
            </div>

            <div
                role="note"
                className="flex items-start gap-2.5 rounded-lg border border-info-blue bg-pale-cream p-3.5"
            >
                <Info
                    className="mt-0.5 size-4 shrink-0 text-info-blue"
                    aria-hidden="true"
                />
                <p className="font-body text-body-sm text-warm-brown">
                    Jika ditolak atau waktu habis tanpa persetujuan lengkap,
                    refund customer dibuat otomatis. Pesanan refund tidak
                    dihitung sebagai penjualanmu.
                </p>
            </div>
        </div>
    );
}
