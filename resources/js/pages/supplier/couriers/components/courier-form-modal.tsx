import { useForm } from '@inertiajs/react';
import { AlertCircle, ImageUp, Truck } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import {
    store as storeCourier,
    update as updateCourier,
} from '@/actions/App/Http/Controllers/Supplier/CourierController';
import { Modal } from '@/components/modal';
import type { SupplierCourier } from '../types';

interface CourierFormModalProps {
    open: boolean;
    mode: 'create' | 'edit';
    courier: SupplierCourier | null;
    onClose: () => void;
}

interface CourierFormFields {
    courier_name: string;
    courier_code: string;
    description: string;
    is_active: boolean;
    logo: File | null;
    [key: string]: string | boolean | File | null;
}

const inputClass =
    'w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-warm-brown placeholder:text-medium-brown/70 focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber/20 focus:outline-none aria-invalid:border-2 aria-invalid:border-danger-red';
const labelClass = 'font-body text-label-lg text-warm-brown';
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxLogoBytes = 2 * 1024 * 1024;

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

export function CourierFormModal({
    open,
    mode,
    courier,
    onClose,
}: CourierFormModalProps) {
    const form = useForm<CourierFormFields>({
        courier_name: courier?.courierName ?? '',
        courier_code: courier?.courierCode ?? '',
        description: courier?.description ?? '',
        is_active: courier?.isActive ?? true,
        logo: null,
    });
    const [preview, setPreview] = useState<string | null>(null);
    const [uploadError, setUploadError] = useState<string | null>(null);

    useEffect(() => {
        const file = form.data.logo;

        if (!file) {
            setPreview(null);
            return;
        }

        const url = URL.createObjectURL(file);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [form.data.logo]);

    const selectLogo = (file: File | null): void => {
        if (file === null) {
            setUploadError(null);
            form.setData('logo', null);
            return;
        }

        if (!allowedTypes.includes(file.type)) {
            setUploadError('Format logo harus JPG, PNG, atau WEBP.');
            return;
        }

        if (file.size > maxLogoBytes) {
            setUploadError('Ukuran logo maksimal 2 MB.');
            return;
        }

        setUploadError(null);
        form.setData('logo', file);
    };

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose();
            },
        };

        if (mode === 'edit' && courier) {
            form.put(updateCourier.url({ courier: courier.id }), options);

            return;
        }

        form.post(storeCourier.url(), options);
    };

    const currentLogo = preview ?? courier?.logoUrl ?? null;

    return (
        <Modal
            open={open}
            title={mode === 'edit' ? 'Ubah Kurir' : 'Tambah Kurir'}
            onClose={onClose}
            width="lg"
        >
            <form onSubmit={submit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="courier-name" className={labelClass}>
                            Nama Kurir
                        </label>
                        <input
                            id="courier-name"
                            type="text"
                            value={form.data.courier_name}
                            onChange={(event) =>
                                form.setData('courier_name', event.target.value)
                            }
                            aria-invalid={Boolean(form.errors.courier_name)}
                            className={inputClass}
                            placeholder="Contoh: Armada Internal"
                        />
                        <FieldError message={form.errors.courier_name} />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="courier-code" className={labelClass}>
                            Kode Kurir
                        </label>
                        <input
                            id="courier-code"
                            type="text"
                            value={form.data.courier_code}
                            onChange={(event) =>
                                form.setData('courier_code', event.target.value)
                            }
                            aria-invalid={Boolean(form.errors.courier_code)}
                            className={inputClass}
                            placeholder="Contoh: INT-SBP"
                        />
                        <FieldError message={form.errors.courier_code} />
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <span className={labelClass}>Logo Kurir</span>
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-harvest-amber bg-pale-cream p-4">
                        <div className="flex min-w-0 items-center gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-card-border bg-light-surface-container-lowest text-harvest-amber">
                                {currentLogo ? (
                                    <img
                                        src={currentLogo}
                                        alt="Pratinjau logo kurir"
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <ImageUp
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                )}
                            </span>
                            <div className="flex min-w-0 flex-col">
                                <span className="font-body text-label-lg text-warm-brown">
                                    Unggah Logo (PNG, JPG, maks. 2 MB)
                                </span>
                                <span className="font-body text-body-sm text-medium-brown">
                                    Rekomendasi rasio 1:1, minimal 128x128 px
                                </span>
                            </div>
                        </div>
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-card-border bg-light-surface-container-lowest px-3.5 py-2 font-body text-label-lg text-warm-brown">
                            Pilih File
                            <input
                                type="file"
                                accept={allowedTypes.join(',')}
                                className="sr-only"
                                onChange={(event) =>
                                    selectLogo(event.target.files?.[0] ?? null)
                                }
                            />
                        </label>
                    </div>
                    <FieldError message={uploadError ?? form.errors.logo} />
                    {preview ? (
                        <button
                            type="button"
                            onClick={() => selectLogo(null)}
                            className="self-start font-body text-label-sm text-danger-red"
                        >
                            Hapus logo baru
                        </button>
                    ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="courier-description" className={labelClass}>
                        Deskripsi
                    </label>
                    <textarea
                        id="courier-description"
                        rows={2}
                        value={form.data.description}
                        onChange={(event) =>
                            form.setData('description', event.target.value)
                        }
                        aria-invalid={Boolean(form.errors.description)}
                        className={inputClass}
                        placeholder="Wilayah cakupan dan jenis armada..."
                    />
                    <FieldError message={form.errors.description} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-card-border pt-2">
                    <label className="inline-flex cursor-pointer items-center gap-2.5">
                        <input
                            type="checkbox"
                            checked={form.data.is_active}
                            onChange={(event) =>
                                form.setData('is_active', event.target.checked)
                            }
                            className="size-4 rounded border-card-border accent-harvest-amber"
                        />
                        <span className="font-body text-label-lg text-warm-brown">
                            Aktif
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
                            className="inline-flex items-center gap-1.5 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber hover:bg-amber-hover disabled:opacity-50"
                        >
                            <Truck className="size-4" aria-hidden="true" />
                            Simpan
                        </button>
                    </div>
                </div>
            </form>
        </Modal>
    );
}
