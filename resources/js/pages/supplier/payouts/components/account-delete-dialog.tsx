import { useForm } from '@inertiajs/react';
import { AlertTriangle } from 'lucide-react';
import type { FormEvent } from 'react';
import { destroyAccount } from '@/actions/App/Http/Controllers/Supplier/PayoutController';
import type { PayoutAccount } from '../types';
import { maskAccountIdentifier } from '../utils';

interface AccountDeleteDialogProps {
    account: PayoutAccount;
    onClose: () => void;
}

export function AccountDeleteDialog({
    account,
    onClose,
}: AccountDeleteDialogProps) {
    const form = useForm();

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        form.delete(destroyAccount.url(account.id), {
            preserveState: true,
            preserveScroll: true,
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
                aria-labelledby="account-delete-title"
                onClick={(event) => event.stopPropagation()}
                className="flex w-full max-w-lg flex-col gap-4 rounded-lg border border-danger-red bg-light-surface-container-lowest p-5 shadow-sm lg:p-6"
            >
                <div className="flex items-center gap-2.5">
                    <AlertTriangle
                        className="size-5 shrink-0 text-danger-red"
                        aria-hidden="true"
                    />
                    <h2
                        id="account-delete-title"
                        className="font-headline text-title-md text-danger-red"
                    >
                        Hapus rekening payout?
                    </h2>
                </div>

                <p className="font-body text-body-sm text-warm-brown">
                    Rekening{' '}
                    <span className="font-headline text-title-md">
                        {account.providerName} •{' '}
                        {maskAccountIdentifier(
                            account.accountIdentifier,
                            account.paymentType,
                        )}
                    </span>{' '}
                    akan dihapus. Payout yang sudah dibuat tidak terpengaruh.
                </p>

                <form onSubmit={submit} className="flex flex-col gap-3">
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
                            Ya, Hapus Rekening
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
