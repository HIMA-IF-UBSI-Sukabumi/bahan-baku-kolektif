import { useForm } from '@inertiajs/react';
import { AlertCircle, ImageUp } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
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
    qris_image: File | null;
    is_default: boolean;
    [key: string]: string | boolean | File | null;
}

const inputClass =
    'w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-warm-brown placeholder:text-medium-brown/70 focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber/20 focus:outline-none aria-invalid:border-2 aria-invalid:border-danger-red';
const labelClass = 'font-body text-label-lg text-warm-brown';
const methods: Array<{ value: PaymentMethodValue; label: string }> = [
    { value: 'BANK', label: 'Bank' },
    { value: 'E_WALLET', label: 'E-Wallet' },
    { value: 'QRIS', label: 'QRIS' },
];
const allowedImageTypes = ['image/jpeg', 'image/png'];
const maxImageBytes = 2 * 1024 * 1024;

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
        payment_type: account?.paymentType ?? 'BANK',
        provider_name: account?.providerName ?? '',
        account_identifier: account?.accountIdentifier ?? '',
        qris_image: null,
        is_default: account?.isDefault ?? false,
    });
    const [preview, setPreview] = useState<string | null>(null);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const isQris = form.data.payment_type === 'QRIS';

    useEffect(() => {
        const file = form.data.qris_image;

        if (!file) {
            setPreview(null);
            return;
        }

        const url = URL.createObjectURL(file);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [form.data.qris_image]);

    const selectMethod = (method: PaymentMethodValue): void => {
        form.setData('payment_type', method);
        form.setData('provider_name', method === 'QRIS' ? 'QRIS' : '');
        form.setData('account_identifier', '');
        form.setData('qris_image', null);
        setUploadError(null);
    };

    const selectImage = (file: File | null): void => {
        if (file === null) {
            setUploadError(null);
            form.setData('qris_image', null);
            return;
        }

        if (!allowedImageTypes.includes(file.type)) {
            setUploadError('Format gambar QRIS harus JPG atau PNG.');
            return;
        }

        if (file.size > maxImageBytes) {
            setUploadError('Ukuran gambar QRIS maksimal 2 MB.');
            return;
        }

        setUploadError(null);
        form.setData('qris_image', file);
    };

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        if (!isQris && !/^\d+$/.test(form.data.account_identifier)) {
            setUploadError('Nomor rekening/akun wajib berupa angka.');
            return;
        }

        if (
            isQris &&
            !preview &&
            !account?.qrisImageUrl &&
            !form.data.qris_image
        ) {
            setUploadError('Gambar QRIS wajib diunggah.');
            return;
        }

        const options = {
            forceFormData: true,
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

    const currentQris = preview ?? account?.qrisImageUrl ?? null;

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
                <div className="grid grid-cols-3 gap-2 rounded-lg border border-card-border bg-pale-cream p-1">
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
                            readOnly={isQris}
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
                            inputMode={isQris ? 'text' : 'numeric'}
                            value={form.data.account_identifier}
                            onChange={(event) => {
                                const value = event.target.value;
                                if (isQris || /^\d*$/.test(value)) {
                                    form.setData('account_identifier', value);
                                }
                            }}
                            aria-invalid={Boolean(
                                form.errors.account_identifier,
                            )}
                            className={inputClass}
                            placeholder={
                                isQris
                                    ? 'Contoh: ID10200394851'
                                    : 'Contoh: 13200099182'
                            }
                        />
                        <FieldError message={form.errors.account_identifier} />
                    </div>
                </div>

                {isQris ? (
                    <div className="flex flex-col gap-1.5">
                        <span className={labelClass}>Gambar QRIS Merchant</span>
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-harvest-amber bg-pale-cream p-3.5">
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-card-border bg-light-surface-container-lowest text-harvest-amber">
                                    {currentQris ? (
                                        <img
                                            src={currentQris}
                                            alt="Pratinjau QRIS"
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        <ImageUp
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    )}
                                </span>
                                <span className="font-body text-body-sm text-warm-brown">
                                    Unggah JPG/PNG, maks. 2 MB
                                </span>
                            </div>
                            <label className="inline-flex cursor-pointer items-center rounded border border-card-border bg-light-surface-container-lowest px-3.5 py-2 font-body text-label-sm text-warm-brown">
                                Pilih Gambar QR
                                <input
                                    type="file"
                                    accept={allowedImageTypes.join(',')}
                                    className="sr-only"
                                    onChange={(event) =>
                                        selectImage(
                                            event.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                            </label>
                        </div>
                        <FieldError
                            message={
                                uploadError ??
                                form.errors.qris_image ??
                                undefined
                            }
                        />
                    </div>
                ) : null}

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
