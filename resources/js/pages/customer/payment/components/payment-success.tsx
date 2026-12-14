import { Link } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { index as ordersIndex } from '@/routes/customer/orders';
import { index as poolsIndex } from '@/routes/customer/pools';
import type { PaymentParticipant, PaymentPool } from '../types';

interface PaymentSuccessProps {
    participant: PaymentParticipant;
    pool: PaymentPool;
}

export function PaymentSuccess({ participant, pool }: PaymentSuccessProps) {
    return (
        <section className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest px-4 py-10 text-center shadow-md sm:px-8">
            <span className="flex size-16 items-center justify-center rounded-full bg-savings-bg">
                <CheckCircle2
                    className="size-9 text-savings-green"
                    aria-hidden="true"
                />
            </span>

            <div className="flex flex-col gap-1.5">
                <h2 className="font-headline text-headline-md text-warm-brown">
                    Pembayaran Berhasil
                </h2>
                <p className="font-body text-body-md text-warm-brown tabular-nums">
                    Kuota terkumpul: {pool.currentQuantity} /{' '}
                    {pool.targetQuantity} {participant.unit}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Kuotamu sudah terhitung di pool.
                </p>
            </div>

            <div className="mt-2 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
                <Link
                    href={ordersIndex.url()}
                    className="inline-flex items-center justify-center rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                >
                    Lihat Pesanan
                </Link>
                <Link
                    href={poolsIndex.url()}
                    className="inline-flex items-center justify-center rounded border border-card-border bg-pale-cream px-5 py-3 font-body text-label-lg text-warm-brown transition-colors hover:bg-warm-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                >
                    Jelajah Pool Lain
                </Link>
            </div>
        </section>
    );
}
