import { Copy, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import type { OrderDeliveryDetail } from '../types';
import { DeliveryAttempts } from './delivery-attempts';
import { TrackingTimeline } from './tracking-timeline';

interface TrackingCardProps {
    delivery: OrderDeliveryDetail;
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
});

function formatEstimatedArrival(value: string | null): string {
    if (!value) {
        return 'Belum tersedia';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'Belum tersedia';
    }

    return dateFormatter.format(date);
}

export function TrackingCard({ delivery }: TrackingCardProps) {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) {
            return;
        }

        const timeout = window.setTimeout(() => setCopied(false), 2000);

        return () => window.clearTimeout(timeout);
    }, [copied]);

    const handleCopy = async (): Promise<void> => {
        if (!delivery.trackingNumber) {
            return;
        }

        try {
            await navigator.clipboard.writeText(delivery.trackingNumber);
            setCopied(true);
        } catch {
            setCopied(false);
        }
    };

    return (
        <section
            id="pelacakan"
            className="flex flex-col gap-5 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm sm:p-6"
        >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-card-border pb-4">
                <div className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-warm-brown">
                        <Truck className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                        <h2 className="font-headline text-title-lg text-warm-brown">
                            Pelacakan Pengiriman
                        </h2>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            {delivery.courierName ?? 'Kurir belum ditetapkan'} •
                            Estimasi tiba:{' '}
                            {formatEstimatedArrival(delivery.estimatedArrival)}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-light-secondary-container px-2.5 py-1 font-body text-label-sm text-warm-brown">
                        Pengiriman ke-{delivery.attemptNumber}
                    </span>
                    {delivery.attempts.length > 1 ? (
                        <a
                            href="#percobaan-sebelumnya"
                            className="font-body text-label-sm text-amber-hover underline-offset-2 hover:underline"
                        >
                            Lihat percobaan sebelumnya
                        </a>
                    ) : null}
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-card-border bg-pale-cream px-4 py-3">
                <div>
                    <span className="block font-body text-label-sm text-light-on-surface-variant">
                        Nomor Resi
                    </span>
                    <span className="font-mono text-title-md text-warm-brown tabular-nums">
                        {delivery.trackingNumber ?? 'Belum tersedia'}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!delivery.trackingNumber}
                    className={cn(
                        'duration-state-change inline-flex cursor-pointer items-center gap-1.5 rounded border border-card-border bg-light-surface-container-lowest px-3.5 py-2 font-body text-label-sm text-warm-brown transition-colors ease-state-change hover:bg-warm-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber disabled:cursor-not-allowed disabled:opacity-60',
                    )}
                >
                    <Copy className="size-4" aria-hidden="true" />
                    <span aria-live="polite">
                        {copied ? 'Tersalin!' : 'Salin Resi'}
                    </span>
                </button>
            </div>

            <p className="font-body text-body-sm text-light-on-surface-variant">
                Status terakhir:{' '}
                <span className="text-warm-brown">{delivery.latestStatus}</span>
            </p>

            <TrackingTimeline items={delivery.trackingHistory} />

            {delivery.attempts.length > 1 ? (
                <DeliveryAttempts attempts={delivery.attempts} />
            ) : null}
        </section>
    );
}
