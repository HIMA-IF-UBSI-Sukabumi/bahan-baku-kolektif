import { useForm } from '@inertiajs/react';
import { AlertCircle, Clock } from 'lucide-react';
import type { FormEvent } from 'react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';

interface FailDeliveryDialogProps {
    deliveryId: string;
    open: boolean;
    onClose: () => void;
}

export function FailDeliveryDialog({
    deliveryId,
    open,
    onClose,
}: FailDeliveryDialogProps) {
    const form = useForm({ description: '' });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post(supplier.deliveries.fail.url(deliveryId), {
            preserveState: true,
        });
    };

    if (!open) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/60 p-4"
            role="presentation"
            onClick={onClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="fail-modal-title"
                onClick={(event) => event.stopPropagation()}
                className="flex max-h-[90vh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6"
            >
                <div className="flex items-center gap-2.5">
                    <AlertCircle
                        className="size-5 shrink-0 text-danger-red"
                        aria-hidden="true"
                    />
                    <h2
                        id="fail-modal-title"
                        className="font-headline text-title-md text-warm-brown lg:text-title-lg"
                    >
                        Tandai Pengiriman Gagal
                    </h2>
                </div>

                <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-warning-amber bg-light-primary-container p-3.5"
                >
                    <Clock
                        className="mt-0.5 size-4 shrink-0 text-amber-hover"
                        aria-hidden="true"
                    />
                    <p className="font-body text-body-sm text-warm-brown">
                        Customer dan supplier punya 24 jam untuk memutuskan
                        kirim ulang. Jika tidak disepakati, dana customer
                        direfund otomatis.
                    </p>
                </div>

                <form onSubmit={submit} className="flex flex-col gap-3">
                    <label className="font-body text-label-lg text-warm-brown">
                        Alasan Pengiriman Gagal (Wajib)
                    </label>
                    <textarea
                        rows={3}
                        value={form.data.description}
                        onChange={(event) =>
                            form.setData('description', event.target.value)
                        }
                        placeholder="Contoh: Penerima tidak berada di lokasi saat kurir tiba."
                        className={cn(
                            'w-full rounded border bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md',
                            form.errors.description
                                ? 'border-danger-red'
                                : 'border-card-border',
                        )}
                    />
                    {form.errors.description ? (
                        <p className="font-body text-label-sm text-danger-red">
                            {form.errors.description}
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
                            className="rounded bg-danger-red px-5 py-3 font-body text-label-lg text-light-on-error disabled:opacity-50"
                        >
                            Konfirmasi Gagal
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
