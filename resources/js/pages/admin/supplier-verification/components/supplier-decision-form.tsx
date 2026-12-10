import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { reject as rejectSupplier } from '@/actions/App/Http/Controllers/Admin/SupplierVerificationController';
import type { Supplier } from '../types';

interface SupplierDecisionFormProps {
    supplier: Supplier;
    onApprove: () => void;
    onDecisionComplete: () => void;
}

export function SupplierDecisionForm({
    supplier,
    onApprove,
    onDecisionComplete,
}: SupplierDecisionFormProps) {
    const form = useForm({
        rejection_reason: supplier.rejectionReason ?? '',
    });

    const reject = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post(rejectSupplier(supplier.id).url, {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onDecisionComplete();
            },
        });
    };

    return (
        <form onSubmit={reject} className="flex flex-col gap-2.5">
            <label
                htmlFor={`rejection-reason-${supplier.id}`}
                className="font-body text-label-sm text-warm-brown"
            >
                Alasan penolakan (wajib jika ditolak)
            </label>
            <textarea
                id={`rejection-reason-${supplier.id}`}
                rows={3}
                value={form.data.rejection_reason}
                onChange={(event) => {
                    form.setData('rejection_reason', event.target.value);
                    form.clearErrors('rejection_reason');
                }}
                aria-invalid={Boolean(form.errors.rejection_reason)}
                aria-describedby={
                    form.errors.rejection_reason
                        ? `rejection-reason-error-${supplier.id}`
                        : undefined
                }
                placeholder="Tulis alasan penolakan jika dokumen atau rekening tidak sesuai..."
                className="w-full resize-y rounded border border-card-border bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-warm-brown placeholder:text-medium-brown/70 focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber/20 focus:outline-none aria-invalid:border-danger-red"
            />
            {form.errors.rejection_reason ? (
                <p
                    id={`rejection-reason-error-${supplier.id}`}
                    role="alert"
                    className="font-body text-body-sm text-danger-red"
                >
                    {form.errors.rejection_reason}
                </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="flex-1 cursor-pointer rounded border border-danger-red bg-light-surface-container-lowest px-4 py-2.5 font-body text-label-lg text-danger-red transition-colors hover:bg-light-error-container disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {form.processing ? 'Memproses...' : 'Tolak'}
                </button>
                <button
                    type="button"
                    onClick={onApprove}
                    disabled={form.processing}
                    className="flex-1 cursor-pointer rounded bg-savings-green px-4 py-2.5 font-body text-label-lg text-light-on-primary transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Setujui
                </button>
            </div>
        </form>
    );
}
