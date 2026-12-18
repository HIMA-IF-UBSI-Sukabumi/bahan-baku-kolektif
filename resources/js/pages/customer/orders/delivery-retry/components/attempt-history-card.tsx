import { AlertCircle, Package } from 'lucide-react';
import type { RetryAttempt } from '../types';

interface AttemptHistoryCardProps {
    attempts: RetryAttempt[];
    state: string;
}

function formatDate(value: string | null): string {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

function statusLabel(status: string, isFailed: boolean): string {
    if (isFailed) return 'Gagal';
    const map: Record<string, string> = {
        PENDING: 'Menunggu',
        PROCESSING: 'Diproses',
        SHIPPED: 'Dikirim',
        IN_TRANSIT: 'Dalam Perjalanan',
        OUT_FOR_DELIVERY: 'Sedang Diantar',
        DELIVERED: 'Terkirim',
        FAILED: 'Gagal',
    };
    return map[status] ?? status;
}

export function AttemptHistoryCard({
    attempts,
    state,
}: AttemptHistoryCardProps) {
    const showNextPlaceholder =
        state === 'awaiting_customer' || state === 'customer_approved';
    const nextAttempt = (attempts[0]?.attemptNumber ?? 0) + 1;

    return (
        <div className="rounded-xl border border-card-border bg-white p-4 sm:p-5">
            <h2 className="font-heading text-title-sm text-warm-brown">
                Riwayat percobaan kirim
            </h2>
            <div className="mt-4 space-y-3">
                {attempts.map((attempt) => (
                    <div
                        key={`${attempt.attemptNumber}-${attempt.trackingNumber ?? 'na'}`}
                        className={`rounded-lg border p-3 ${attempt.isFailed ? 'border-danger-red/20 bg-light-error-container/40' : 'border-card-border bg-pale-cream'}`}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-2">
                                {attempt.isFailed ? (
                                    <AlertCircle
                                        size={16}
                                        className="mt-0.5 shrink-0 text-danger-red"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <Package
                                        size={16}
                                        className="text-primary-green mt-0.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                )}
                                <div>
                                    <p className="font-body text-body-sm font-semibold text-warm-brown">
                                        Percobaan {attempt.attemptNumber}
                                    </p>
                                    <p className="text-caption text-muted-brown mt-0.5 font-body">
                                        Kurir: {attempt.courierName ?? '-'} •
                                        Resi: {attempt.trackingNumber ?? '-'}
                                    </p>
                                    {attempt.failedAt && (
                                        <p className="text-caption text-muted-brown mt-0.5 font-body">
                                            Gagal:{' '}
                                            {formatDate(attempt.failedAt)}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <span
                                className={`inline-flex shrink-0 rounded-full px-2.5 py-1 font-body text-label-sm ${attempt.isFailed ? 'bg-light-error-container text-danger-red' : 'bg-light-success-container text-dark-green'}`}
                            >
                                {statusLabel(attempt.status, attempt.isFailed)}
                            </span>
                        </div>
                    </div>
                ))}

                {showNextPlaceholder && (
                    <div className="bg-cream/50 rounded-lg border border-dashed border-card-border p-3">
                        <p className="font-body text-body-sm font-semibold text-medium-brown">
                            Pengiriman ke-{nextAttempt}
                        </p>
                        <p className="text-caption text-muted-brown mt-1 font-body">
                            Akan dijadwalkan oleh supplier setelah kedua pihak
                            menyetujui kirim ulang.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
