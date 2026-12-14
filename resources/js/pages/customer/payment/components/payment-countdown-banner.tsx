import { Clock } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { formatRemainingTime, useCountdown } from '@/hooks/use-countdown';

const RESERVATION_WINDOW_MS = 30 * 60 * 1000;

interface PaymentCountdownBannerProps {
    reservationExpiresAt: string | null;
    onExpired: () => void;
}

export function PaymentCountdownBanner({
    reservationExpiresAt,
    onExpired,
}: PaymentCountdownBannerProps) {
    const remainingMs = useCountdown(reservationExpiresAt);
    const hasFired = useRef(false);

    useEffect(() => {
        if (remainingMs > 0 || hasFired.current) {
            return;
        }

        hasFired.current = true;
        onExpired();
    }, [remainingMs, onExpired]);

    const progress = Math.min(
        100,
        Math.max(0, (remainingMs / RESERVATION_WINDOW_MS) * 100),
    );

    return (
        <section className="rounded-lg border border-harvest-amber/40 bg-pale-cream p-4 sm:p-5">
            <div className="flex items-start gap-3">
                <Clock
                    className="mt-0.5 size-5 shrink-0 text-harvest-amber"
                    aria-hidden="true"
                />
                <div className="flex min-w-0 flex-col gap-1">
                    <p className="font-body text-label-lg text-warm-brown tabular-nums">
                        Selesaikan pembayaran dalam{' '}
                        {formatRemainingTime(remainingMs)}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        Kuota kamu ditahan sampai waktu habis.
                    </p>
                </div>
            </div>

            <div
                role="progressbar"
                aria-label="Sisa waktu reservasi"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-card-border"
            >
                <div
                    className="h-full rounded-full bg-harvest-amber transition-[width] duration-1000 ease-linear"
                    style={{ width: `${progress}%` }}
                />
            </div>
        </section>
    );
}
