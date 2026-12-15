import { useForm } from '@inertiajs/react';
import { AlertCircle } from 'lucide-react';
import type { FormEvent } from 'react';
import {
    storeAccount,
    updateAccount,
} from '@/actions/App/Http/Controllers/Supplier/PayoutController';
import { Modal } from '@/components/modal';
import { cn } from '@/lib/utils';
import type { PaymentMethodValue, PayoutAccount } from '../types';

interface AccountFormModalProps {
    open: boolean;
    mode: 'create' | 'edit';
    account: PayoutAccount | null;
    onClose: () => void;
}

interface AccountFormFields {
    payment_type: PaymentMethodValue;
    provider_name: string;
    account_identifier: string;
    is_default: boolean;
    [key: string]: string | boolean | File | null;
}

const inputClass =
    'w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-warm-brown placeholder:text-medium-brown/70 focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber/20 focus:outline-none aria-invalid:border-2 aria-invalid:border-danger-red';
const labelClass = 'font-body text-label-lg text-warm-brown';
const methods: Array<{ value: PaymentMethodValue; label: string }> = [
    { value: 'BANK', label: 'Bank' },
    { value: 'E_WALLET', label: 'E-Wallet' },
];

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <p
            role="alert"
            className="inline-flex items-center gap-1 font-body text-label-sm text-danger-red"
        >
            <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
            {message}
        </p>
    );
}

export function AccountFormModal({
    open,
    mode,
    account,
    onClose,
}: AccountFormModalProps) {
    const form = useForm<AccountFormFields>({
        payment_type: account?.paymentType === 'E_WALLET' ? 'E_WALLET' : 'BANK',
        provider_name: account?.providerName ?? '',
        account_identifier: account?.accountIdentifier ?? '',
        is_default: account?.isDefault ?? false,
    });

    const selectMethod = (method: PaymentMethodValue): void => {
        form.setData('payment_type', method);
        form.setData('provider_name', '');
        form.setData('account_identifier', '');
    };

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        if (!/^\d+$/.test(form.data.account_identifier)) {
            form.setError(
                'account_identifier',
                'Nomor rekening/akun wajib berupa angka.',
            );
            return;
        }

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose();
            },
        };

        if (mode === 'edit' && account) {
            form.put(updateAccount.url(account.id), options);

            return;
        }

        form.post(storeAccount.url(), options);
    };

    return (
        <Modal
            open={open}
            title={
                mode === 'edit'
                    ? 'Ubah Rekening Payout'
                    : 'Tambah Rekening Payout'
            }
            onClose={onClose}
            width="lg"
        >
            <form onSubmit={submit} className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-2 rounded-lg border border-card-border bg-pale-cream p-1">
                    {methods.map((method) => (
                        <button
                            key={method.value}
                            type="button"
                            onClick={() => selectMethod(method.value)}
                            className={cn(
                                'rounded py-2 font-body text-label-lg',
                                form.data.payment_type === method.value
                                    ? 'bg-harvest-amber text-on-harvest-amber'
                                    : 'text-warm-brown',
                            )}
                        >
                            {method.label}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="account-provider"
                            className={labelClass}
                        >
                            Nama Bank / Provider
                        </label>
                        <input
                            id="account-provider"
                            type="text"
                            value={form.data.provider_name}
                            onChange={(event) =>
                                form.setData(
                                    'provider_name',
                                    event.target.value,
                                )
                            }
                            aria-invalid={Boolean(form.errors.provider_name)}
                            className={inputClass}
                            placeholder="Contoh: Bank Mandiri"
                        />
                        <FieldError message={form.errors.provider_name} />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label
                            htmlFor="account-identifier"
                            className={labelClass}
                        >
                            Nomor Rekening / Akun
                        </label>
                        <input
                            id="account-identifier"
                            type="text"
                            inputMode="numeric"
                            value={form.data.account_identifier}
                            onChange={(event) => {
                                const value = event.target.value;

                                if (/^\d*$/.test(value)) {
                                    form.setData('account_identifier', value);
                                }
                            }}
                            aria-invalid={Boolean(
                                form.errors.account_identifier,
                            )}
                            className={inputClass}
                            placeholder="Contoh: 13200099182"
                        />
                        <FieldError message={form.errors.account_identifier} />
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-card-border pt-2">
                    <label className="inline-flex cursor-pointer items-center gap-2.5">
                        <input
                            type="checkbox"
                            checked={form.data.is_default}
                            onChange={(event) =>
                                form.setData('is_default', event.target.checked)
                            }
                            className="size-4 rounded border-card-border accent-harvest-amber"
                        />
                        <span className="font-body text-label-lg text-warm-brown">
                            Jadikan rekening utama
                        </span>
                    </label>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded border border-card-border bg-pale-cream px-4 py-2.5 font-body text-label-lg text-warm-brown"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber hover:bg-amber-hover disabled:opacity-50"
                        >
                            Simpan
                        </button>
                    </div>
                </div>
            </form>
        </Modal>
    );
}
