import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { CustomerLayout } from '@/components/customer-layout';
import {
    retry as paymentRetry,
    store as paymentStore,
} from '@/routes/customer/orders/payment';
import { checkout as checkoutRoute } from '@/routes/customer/pools';
import { PaymentCountdownBanner } from './components/payment-countdown-banner';
import { PaymentExpired } from './components/payment-expired';
import { PaymentFailed } from './components/payment-failed';
import { PaymentMethodSelector } from './components/payment-method-selector';
import { PaymentQrisBox } from './components/payment-qris-box';
import { PaymentSteps } from './components/payment-steps';
import { PaymentSuccess } from './components/payment-success';
import { PaymentSummary } from './components/payment-summary';
import type { PaymentMethod, PaymentProps } from './types';

export default function Payment({
    state,
    participant,
    pool,
    summary,
    latestAttempt,
    attempts,
    notificationCount,
}: PaymentProps) {
    const [processing, setProcessing] = useState(false);
    const [retrying, setRetrying] = useState(false);
    const reloadRequested = useRef(false);

    const form = useForm<{ payment_method: PaymentMethod }>({
        payment_method: 'QRIS',
    });

    const submit = (): void => {
        if (processing || state !== 'pending') {
            return;
        }

        setProcessing(true);

        const simulate = new URLSearchParams(window.location.search).get(
            'simulate',
        );

        form.post(
            paymentStore.url(
                { participant: participant.id },
                simulate ? { query: { simulate } } : undefined,
            ),
            {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
            },
        );
    };

    const retry = (): void => {
        if (retrying) {
            return;
        }

        setRetrying(true);

        router.post(
            paymentRetry.url({ participant: participant.id }),
            {},
            {
                preserveScroll: true,
                onFinish: () => setRetrying(false),
            },
        );
    };

    const handleExpired = (): void => {
        if (reloadRequested.current) {
            return;
        }

        reloadRequested.current = true;
        router.reload();
    };

    const backUrl =
        pool.id === null ? null : checkoutRoute.url({ pool: pool.id });

    const activeState = processing ? 'processing' : state;

    return (
        <>
            <Head title="Pembayaran" />

            <CustomerLayout notificationCount={notificationCount}>
                <div className="flex flex-col gap-4 sm:gap-6">
                    {backUrl !== null ? (
                        <Link
                            href={backUrl}
                            className="inline-flex w-fit items-center gap-2 rounded-sm font-body text-label-lg text-warm-brown underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            <span>Kembali ke Rincian</span>
                        </Link>
                    ) : null}

                    <section className="flex flex-col gap-3">
                        <h1 className="font-headline text-headline-lg-mobile text-balance text-warm-brown sm:text-headline-lg">
                            Pembayaran
                        </h1>
                        <PaymentSteps />
                    </section>

                    {activeState === 'processing' ? (
                        <section className="mx-auto flex w-full max-w-2xl flex-col items-center gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest px-4 py-12 text-center shadow-md">
                            <Loader2
                                className="size-10 animate-spin text-harvest-amber"
                                aria-hidden="true"
                            />
                            <h2 className="font-headline text-title-lg text-warm-brown">
                                Menghubungkan ke Pembayaran Simulasi
                            </h2>
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                                Mohon tunggu sebentar, jangan tutup halaman ini.
                            </p>
                            <p
                                role="status"
                                className="font-body text-label-lg text-warm-brown"
                            >
                                Memproses pembayaran...
                            </p>
                        </section>
                    ) : null}

                    {activeState === 'success' ? (
                        <PaymentSuccess participant={participant} pool={pool} />
                    ) : null}

                    {activeState === 'expired' ? (
                        <PaymentExpired participant={participant} pool={pool} />
                    ) : null}

                    {activeState === 'pending' || activeState === 'failed' ? (
                        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                            <div className="flex flex-col gap-4 sm:gap-6 lg:col-span-7">
                                <PaymentCountdownBanner
                                    reservationExpiresAt={
                                        participant.reservationExpiresAt
                                    }
                                    onExpired={handleExpired}
                                />

                                <div className="lg:hidden">
                                    <PaymentSummary
                                        attempt={latestAttempt}
                                        participant={participant}
                                        pool={pool}
                                        summary={summary}
                                    />
                                </div>

                                {activeState === 'failed' ? (
                                    <PaymentFailed
                                        attempts={attempts}
                                        processing={retrying}
                                        onRetry={retry}
                                    />
                                ) : (
                                    <>
                                        <PaymentMethodSelector
                                            value={form.data.payment_method}
                                            onChange={(method) =>
                                                form.setData(
                                                    'payment_method',
                                                    method,
                                                )
                                            }
                                            disabled={processing}
                                        />

                                        {form.data.payment_method === 'QRIS' ? (
                                            <PaymentQrisBox />
                                        ) : null}

                                        <button
                                            type="button"
                                            onClick={submit}
                                            disabled={processing}
                                            aria-busy={processing}
                                            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-harvest-amber px-5 py-3.5 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {processing ? (
                                                <Loader2
                                                    className="size-4 animate-spin"
                                                    aria-hidden="true"
                                                />
                                            ) : null}
                                            <span>
                                                {processing
                                                    ? 'Memproses...'
                                                    : 'Bayar Sekarang'}
                                            </span>
                                        </button>
                                    </>
                                )}
                            </div>

                            <aside className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block">
                                <PaymentSummary
                                    attempt={latestAttempt}
                                    participant={participant}
                                    pool={pool}
                                    summary={summary}
                                    className="lg:sticky lg:top-24"
                                />
                            </aside>
                        </div>
                    ) : null}
                </div>
            </CustomerLayout>
        </>
    );
}
