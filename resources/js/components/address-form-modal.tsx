import { useForm } from '@inertiajs/react';
import { MapPin } from 'lucide-react';
import type { FormEvent } from 'react';
import { FormField } from '@/components/form/form-field';
import { Modal } from '@/components/modal';
import {
    store as storeAddress,
    update as updateAddress,
} from '@/routes/customer/account/addresses';
import type { AddressFormValues, CustomerAddress } from '@/types/customer';

const PROVINCES = [
    'DKI Jakarta',
    'Jawa Barat',
    'Banten',
    'Jawa Tengah',
    'Jawa Timur',
];

const CITIES = [
    'Jakarta Barat',
    'Jakarta Selatan',
    'Jakarta Pusat',
    'Jakarta Timur',
    'Jakarta Utara',
    'Bandung',
    'Tangerang',
];

const DISTRICTS = [
    'Kebon Jeruk',
    'Palmerah',
    'Grogol Petamburan',
    'Coblong',
    'Ciledug',
];

export type AddressFormMode = 'create' | 'edit';

interface AddressFormModalProps {
    open: boolean;
    mode: AddressFormMode;
    address: CustomerAddress | null;
    onClose: () => void;
    storeUrl?: string;
}

function initialValues(address: CustomerAddress | null): AddressFormValues {
    return {
        label: address?.label ?? '',
        contact_name: address?.contactName ?? '',
        phone: address?.phone ?? '',
        province: address?.province ?? '',
        city: address?.city ?? '',
        district: address?.district ?? '',
        postal_code: address?.postalCode ?? '',
        full_address: address?.fullAddress ?? '',
        note: address?.note ?? '',
        is_default: address?.isDefault ?? false,
    };
}

export function AddressFormModal({
    open,
    mode,
    address,
    onClose,
    storeUrl,
}: AddressFormModalProps) {
    const form = useForm<AddressFormValues>(initialValues(address));
    const isEditingDefault = mode === 'edit' && address?.isDefault === true;

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose();
            },
        };

        if (mode === 'edit' && address) {
            form.put(updateAddress.url({ address: address.id }), options);

            return;
        }

        form.post(storeUrl ?? storeAddress.url(), options);
    };

    const suggestionList = (id: string, options: string[]) => (
        <datalist id={id}>
            {options.map((option) => (
                <option key={option} value={option} />
            ))}
        </datalist>
    );

    return (
        <Modal
            open={open}
            title={mode === 'edit' ? 'Ubah Alamat' : 'Tambah Alamat Pengiriman'}
            onClose={onClose}
            width="lg"
        >
            <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField
                        id="address-label"
                        name="label"
                        label="Label Alamat"
                        value={form.data.label}
                        onChange={(value) => form.setData('label', value)}
                        error={form.errors.label}
                        placeholder="Rumah / Kantor / Gudang"
                    />

                    <FormField
                        id="address-contact"
                        name="contact_name"
                        label="Nama Penerima"
                        value={form.data.contact_name}
                        onChange={(value) =>
                            form.setData('contact_name', value)
                        }
                        error={form.errors.contact_name}
                        placeholder="Nama lengkap penerima"
                    />

                    <FormField
                        id="address-phone"
                        name="phone"
                        type="tel"
                        label="Nomor Telepon"
                        value={form.data.phone}
                        onChange={(value) => form.setData('phone', value)}
                        error={form.errors.phone}
                        placeholder="0812xxxxxxxx"
                    />

                    <FormField
                        id="address-postal"
                        name="postal_code"
                        label="Kode Pos"
                        value={form.data.postal_code}
                        onChange={(value) => form.setData('postal_code', value)}
                        error={form.errors.postal_code}
                        placeholder="11530"
                    />

                    <FormField
                        id="address-province"
                        name="province"
                        label="Provinsi"
                        value={form.data.province}
                        onChange={(value) => form.setData('province', value)}
                        error={form.errors.province}
                        placeholder="DKI Jakarta"
                        list="province-options"
                    />

                    <FormField
                        id="address-city"
                        name="city"
                        label="Kota/Kabupaten"
                        value={form.data.city}
                        onChange={(value) => form.setData('city', value)}
                        error={form.errors.city}
                        placeholder="Jakarta Barat"
                        list="city-options"
                    />

                    <FormField
                        id="address-district"
                        name="district"
                        label="Kecamatan"
                        value={form.data.district}
                        onChange={(value) => form.setData('district', value)}
                        error={form.errors.district}
                        placeholder="Kebon Jeruk"
                        list="district-options"
                    />

                    <div className="flex flex-col gap-1.5">
                        <span className="font-body text-label-lg text-warm-brown">
                            Pin Lokasi (Opsional)
                        </span>
                        <button
                            type="button"
                            disabled
                            title="Integrasi peta belum tersedia"
                            className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded border border-card-border bg-pale-cream px-3 py-2.5 font-body text-label-lg text-warm-brown opacity-60"
                        >
                            <MapPin
                                className="size-4 text-pool-red"
                                aria-hidden="true"
                            />
                            <span>Pilih Titik Peta</span>
                        </button>
                    </div>

                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <label
                            htmlFor="address-full"
                            className="font-body text-label-lg text-warm-brown"
                        >
                            Alamat Lengkap
                        </label>
                        <textarea
                            id="address-full"
                            rows={2}
                            value={form.data.full_address}
                            onChange={(event) =>
                                form.setData('full_address', event.target.value)
                            }
                            aria-invalid={Boolean(form.errors.full_address)}
                            className="w-full rounded border border-card-border bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-warm-brown placeholder:text-medium-brown/50 focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none aria-invalid:border-danger-red"
                            placeholder="Nama jalan, nomor rumah, RT/RW"
                        />
                        {form.errors.full_address ? (
                            <p className="font-body text-label-sm text-danger-red">
                                {form.errors.full_address}
                            </p>
                        ) : null}
                    </div>

                    <FormField
                        id="address-note"
                        name="note"
                        label="Catatan untuk kurir (Opsional)"
                        value={form.data.note}
                        onChange={(value) => form.setData('note', value)}
                        error={form.errors.note}
                        placeholder="Patokan atau warna gerbang"
                    />
                </div>

                {isEditingDefault ? (
                    <p className="rounded border border-card-border bg-pale-cream px-3 py-2 font-body text-body-sm text-light-on-surface-variant">
                        Alamat ini adalah alamat utama saat ini.
                    </p>
                ) : (
                    <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                            type="checkbox"
                            checked={form.data.is_default}
                            onChange={(event) =>
                                form.setData('is_default', event.target.checked)
                            }
                            className="size-4 rounded-sm border-card-border text-harvest-amber focus:ring-harvest-amber"
                        />
                        <span className="font-body text-body-md text-warm-brown">
                            Jadikan alamat utama
                        </span>
                    </label>
                )}

                {suggestionList('province-options', PROVINCES)}
                {suggestionList('city-options', CITIES)}
                {suggestionList('district-options', DISTRICTS)}

                <div className="flex items-center justify-end gap-3 border-t border-card-border pt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={form.processing}
                        className="cursor-pointer rounded border border-card-border bg-pale-cream px-4 py-2.5 font-body text-label-lg text-warm-brown transition-colors hover:bg-warm-cream disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="cursor-pointer rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {form.processing ? 'Menyimpan...' : 'Simpan Alamat'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
