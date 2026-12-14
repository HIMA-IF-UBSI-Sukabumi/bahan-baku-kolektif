import { useForm } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { RetryDeliveryItem } from '../types';

interface DecisionConfirmDialogProps {
    delivery: RetryDeliveryItem;
    decision: 'approve' | 'reject';
    onClose: () => void;
}

export function DecisionConfirmDialog({
    delivery,
    decision,
    onClose,
}: DecisionConfirmDialogProps) {
    const approve = decision === 'approve';
    const form = useForm({ decision });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post(supplier.deliveries.retryDecision.url(delivery.id), {
            preserveState: true,
            onSuccess: onClose,
        });
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4"
            role="presentation"
            onClick={onClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="decision-confirm-title"
                onClick={(event) => event.stopPropagation()}
                className={cn(
                    'flex w-full max-w-lg flex-col gap-4 rounded-lg border bg-light-surface-container-lowest p-5 shadow-sm lg:p-6',
                    approve ? 'border-card-border' : 'border-danger-red',
                )}
            >
                <div className="flex items-center gap-2.5">
                    {approve ? (
                        <CheckCircle2
                            className="size-5 shrink-0 text-savings-green"
                            aria-hidden="true"
                        />
                    ) : (
                        <AlertTriangle
                            className="size-5 shrink-0 text-danger-red"
                            aria-hidden="true"
                        />
                    )}
                    <h2
                        id="decision-confirm-title"
                        className={cn(
                            'font-headline text-title-md',
                            approve ? 'text-warm-brown' : 'text-danger-red',
                        )}
                    >
                        {approve
                            ? 'Setujui kirim ulang?'
                            : 'Tolak kirim ulang?'}
                    </h2>
                </div>

                <p className="font-body text-body-sm text-warm-brown">
                    {approve
                        ? 'Jika customer juga menyetujui sebelum batas waktu, kamu akan diminta membuat pengiriman ulang untuk pesanan ini.'
                        : 'Refund penuh akan diproses otomatis untuk customer, dan pesanan ini tidak dihitung sebagai penjualanmu.'}
                </p>

                <form onSubmit={submit} className="flex flex-col gap-3">
                    {form.errors.decision ? (
                        <p className="font-body text-label-sm text-danger-red">
                            {form.errors.decision}
                        </p>
                    ) : null}

                    <div className="flex items-center justify-end gap-2.5 border-t border-card-border pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded border border-card-border bg-light-surface-container-lowest px-4 py-2.5 font-body text-label-lg text-warm-brown"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className={cn(
                                'rounded px-5 py-3 font-body text-label-lg disabled:opacity-50',
                                approve
                                    ? 'bg-harvest-amber text-on-harvest-amber hover:bg-amber-hover'
                                    : 'bg-danger-red text-light-on-error',
                            )}
                        >
                            {approve
                                ? 'Ya, Setuju Kirim Ulang'
                                : 'Ya, Tolak & Refund'}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
