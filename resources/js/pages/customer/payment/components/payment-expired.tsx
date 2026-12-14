import { Link } from '@inertiajs/react';
import { CalendarX2 } from 'lucide-react';
import {
    checkout as checkoutRoute,
    show as poolShow,
} from '@/routes/customer/pools';
import type { PaymentParticipant, PaymentPool } from '../types';

interface PaymentExpiredProps {
    participant: PaymentParticipant;
    pool: PaymentPool;
}

export function PaymentExpired({ participant, pool }: PaymentExpiredProps) {
    const rejoinUrl =
        pool.id === null
            ? null
            : checkoutRoute.url(
                  { pool: pool.id },
                  { query: { quantity: participant.quantity } },
              );
    const poolUrl = pool.id === null ? null : poolShow.url({ pool: pool.id });

    return (
        <section className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest px-4 py-10 text-center shadow-md sm:px-8">
            <span className="flex size-16 items-center justify-center rounded-full bg-light-error-container">
                <CalendarX2
                    className="size-9 text-danger-red"
                    aria-hidden="true"
                />
            </span>

            <div className="flex flex-col gap-1.5">
                <h2 className="font-headline text-headline-md text-warm-brown">
                    Waktu reservasi habis
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Kuota telah dilepas kembali ke pool.
                </p>
            </div>

            {rejoinUrl !== null && poolUrl !== null ? (
                <div className="mt-2 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
                    <Link
                        href={rejoinUrl}
                        className="inline-flex items-center justify-center rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                    >
                        Gabung Lagi
                    </Link>
                    <Link
                        href={poolUrl}
                        className="inline-flex items-center justify-center rounded border border-card-border bg-pale-cream px-5 py-3 font-body text-label-lg text-warm-brown transition-colors hover:bg-warm-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                    >
                        Kembali ke Pool
                    </Link>
                </div>
            ) : null}
        </section>
    );
}
