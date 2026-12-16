import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { FormField } from '@/components/form/form-field';
import { update as updateBusinessRoute } from '@/routes/supplier/profile/business';
import type { SupplierBusinessProfile } from '../types';

interface BusinessFormProps {
    business: SupplierBusinessProfile;
}

interface BusinessFormValues {
    business_name: string;
    contact_name: string;
    business_email: string;
    phone: string;
    address: string;
}

export function BusinessForm({ business }: BusinessFormProps) {
    const form = useForm<BusinessFormValues>({
        business_name: business.businessName,
        contact_name: business.contactName,
        business_email: business.businessEmail ?? '',
        phone: business.phone ?? '',
        address: business.address ?? '',
    });

    const validate = (): boolean => {
        const errors: Partial<Record<keyof BusinessFormValues, string>> = {};
        const data = form.data;

        if (!data.business_name.trim()) {
            errors.business_name = 'Nama bisnis wajib diisi.';
        }
        if (!data.contact_name.trim()) {
            errors.contact_name = 'Nama kontak wajib diisi.';
        }
        if (
            data.business_email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.business_email)
        ) {
            errors.business_email = 'Format email bisnis tidak valid.';
        }
        if (data.phone && !/^\d{10,15}$/.test(data.phone)) {
            errors.phone = 'Nomor telepon harus 10–15 digit angka.';
        }

        form.clearErrors();
        const fields = Object.keys(errors) as Array<keyof BusinessFormValues>;

        if (fields.length > 0) {
            fields.forEach((field) => {
                const message = errors[field];

                if (message) {
                    form.setError(field, message);
                }
            });
            return false;
        }

        return true;
    };

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        if (!validate()) {
            return;
        }

        form.put(updateBusinessRoute.url(), { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                    id="business-name"
                    name="business_name"
                    label="Nama Bisnis"
                    value={form.data.business_name}
                    onChange={(value) => form.setData('business_name', value)}
                    error={form.errors.business_name}
                    placeholder="PT/CV/Fa./UD nama usaha"
                    hint="PT/CV/Fa./UD, sesuaikan dengan dokumen legal usaha Anda"
                />
                <FormField
                    id="contact-name"
                    name="contact_name"
                    label="Nama Kontak"
                    value={form.data.contact_name}
                    onChange={(value) => form.setData('contact_name', value)}
                    error={form.errors.contact_name}
                    placeholder="Nama contact person"
                />
                <FormField
                    id="business-email"
                    name="business_email"
                    type="email"
                    label="Email Bisnis"
                    value={form.data.business_email}
                    onChange={(value) => form.setData('business_email', value)}
                    error={form.errors.business_email}
                    placeholder="bisnis@example.com"
                />
                <FormField
                    id="business-phone"
                    name="phone"
                    type="tel"
                    label="Telepon Bisnis"
                    value={form.data.phone}
                    onChange={(value) => {
                        if (/^\d*$/.test(value)) {
                            form.setData('phone', value);
                        }
                    }}
                    error={form.errors.phone}
                    placeholder="6281234567890"
                />
                <div className="md:col-span-2">
                    <FormField
                        id="business-address"
                        name="address"
                        label="Alamat Bisnis"
                        value={form.data.address}
                        onChange={(value) => form.setData('address', value)}
                        error={form.errors.address}
                        placeholder="Alamat lengkap usaha"
                    />
                </div>
            </div>

            <div className="flex justify-end border-t border-card-border pt-4">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {form.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
            </div>
        </form>
    );
}
