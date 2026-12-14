import { AlertTriangle, Loader2, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/badge';
import type { PaymentAttempt } from '../types';

interface PaymentFailedProps {
    attempts: PaymentAttempt[];
    processing: boolean;
    onRetry: () => void;
}

export function PaymentFailed({
    attempts,
    processing,
    onRetry,
}: PaymentFailedProps) {
    return (
        <section className="flex flex-col gap-4 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-md sm:p-6">
            <div className="flex items-start gap-3 rounded-md border border-danger-red/25 bg-light-error-container p-4">
                <AlertTriangle
                    className="mt-0.5 size-5 shrink-0 text-danger-red"
                    aria-hidden="true"
                />
                <div className="flex flex-col gap-1">
                    <h2 className="font-headline text-title-md text-danger-red">
                        Pembayaran gagal.
                    </h2>
                    <p className="font-body text-body-sm text-danger-red">
                        Kamu masih bisa mencoba lagi selama waktu reservasi
                        belum habis.
                    </p>
                </div>
            </div>

            {attempts.length > 0 ? (
                <div className="flex flex-col gap-2">
                    <h3 className="font-body text-label-lg text-warm-brown">
                        Percobaan pembayaran
                    </h3>
                    <ul className="flex flex-col divide-y divide-card-border rounded-md border border-card-border">
                        {attempts.map((attempt) => (
                            <li
                                key={attempt.id}
                                className="flex items-center justify-between gap-3 px-3.5 py-3 font-body text-body-sm"
                            >
                                <span className="text-warm-brown tabular-nums">
                                    Percobaan #{attempt.attemptNumber} &bull;{' '}
                                    {attempt.methodLabel}
                                </span>
                                <Badge
                                    tone={
                                        attempt.status === 'FAILED'
                                            ? 'negative'
                                            : 'neutral'
                                    }
                                >
                                    {attempt.status === 'FAILED'
                                        ? 'Gagal'
                                        : attempt.status}
                                </Badge>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}

            <button
                type="button"
                onClick={onRetry}
                disabled={processing}
                aria-busy={processing}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-harvest-amber px-5 py-3.5 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
                {processing ? (
                    <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                    />
                ) : (
                    <RotateCcw className="size-4" aria-hidden="true" />
                )}
                <span>{processing ? 'Memproses...' : 'Coba Lagi'}</span>
            </button>
        </section>
    );
}
