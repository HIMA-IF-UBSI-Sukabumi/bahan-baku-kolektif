import { AlertTriangle } from 'lucide-react';
import type { DeliveryAttempt } from '../types';

interface DeliveryAttemptsProps {
    attempts: DeliveryAttempt[];
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
});

function formatDate(value: string | null): string {
    if (!value) {
        return '-';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '-';
    }

    return dateFormatter.format(date);
}

export function DeliveryAttempts({ attempts }: DeliveryAttemptsProps) {
    return (
        <div
            id="percobaan-sebelumnya"
            className="flex scroll-mt-24 flex-col gap-3 border-t border-card-border pt-4"
        >
            <h3 className="font-headline text-title-md text-warm-brown">
                Riwayat Percobaan Pengiriman
            </h3>

            <div className="flex flex-col gap-3">
                {attempts.map((attempt) => {
                    const previousAttempt = attempts.find(
                        (item) => item.id === attempt.previousDeliveryId,
                    );

                    return (
                        <article
                            key={attempt.id}
                            className="rounded-md border border-card-border bg-pale-cream p-4"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="font-body text-label-lg text-warm-brown">
                                    Pengiriman ke-{attempt.attemptNumber}
                                </p>
                                {attempt.isFailed ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-light-tertiary-container px-2.5 py-1 font-body text-label-sm text-danger-red">
                                        <AlertTriangle
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                        Gagal
                                    </span>
                                ) : (
                                    <span className="rounded-full bg-light-secondary-container px-2.5 py-1 font-body text-label-sm text-warm-brown">
                                        {attempt.statusLabel}
                                    </span>
                                )}
                            </div>

                            <dl className="mt-2 flex flex-col gap-1 font-body text-body-sm text-light-on-surface-variant">
                                <div className="flex justify-between gap-3">
                                    <dt>Kurir</dt>
                                    <dd className="text-warm-brown">
                                        {attempt.courierName ?? '-'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <dt>Resi</dt>
                                    <dd className="font-mono text-label-sm text-warm-brown tabular-nums">
                                        {attempt.trackingNumber ?? '-'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-3">
                                    <dt>Dibuat</dt>
                                    <dd className="text-warm-brown">
                                        {formatDate(attempt.createdAt)}
                                    </dd>
                                </div>
                                {attempt.failedAt ? (
                                    <div className="flex justify-between gap-3">
                                        <dt>Gagal pada</dt>
                                        <dd className="text-danger-red">
                                            {formatDate(attempt.failedAt)}
                                        </dd>
                                    </div>
                                ) : null}
                            </dl>

                            {previousAttempt ? (
                                <p className="mt-2 font-body text-label-sm text-light-on-surface-variant">
                                    Lanjutan dari percobaan ke-
                                    {previousAttempt.attemptNumber}
                                </p>
                            ) : null}
                        </article>
                    );
                })}
            </div>
        </div>
    );
}
