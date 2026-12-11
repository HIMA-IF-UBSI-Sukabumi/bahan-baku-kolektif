import { useForm } from '@inertiajs/react';
import { CheckCircle2, Lock } from 'lucide-react';
import type { FormEvent } from 'react';
import { FormField } from '@/components/form/form-field';
import { update as updateProfileRoute } from '@/routes/customer/account/profile';
import type { AccountProfile } from '../types';

interface ProfileFormProps {
    profile: AccountProfile;
}

interface ProfileFormValues {
    full_name: string;
    phone: string;
}

const readOnlyInputClass =
    'w-full rounded border border-card-border bg-pale-cream px-3 py-2.5 font-body text-body-md text-light-on-surface-variant';

export function ProfileForm({ profile }: ProfileFormProps) {
    const form = useForm<ProfileFormValues>({
        full_name: profile.fullName,
        phone: profile.phone ?? '',
    });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        form.put(updateProfileRoute.url(), {
            preserveScroll: true,
        });
    };

    const nameIsValid =
        !form.errors.full_name && form.data.full_name.trim().length > 0;

    return (
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                    id="account-full-name"
                    name="full_name"
                    label="Nama Lengkap"
                    value={form.data.full_name}
                    onChange={(value) => form.setData('full_name', value)}
                    error={form.errors.full_name}
                    autoComplete="name"
                    placeholder="Nama lengkap"
                    adornment={
                        nameIsValid ? (
                            <CheckCircle2
                                className="absolute right-3 size-4 text-savings-green"
                                aria-hidden="true"
                            />
                        ) : null
                    }
                />

                <FormField
                    id="account-phone"
                    name="phone"
                    type="tel"
                    label="Nomor Telepon"
                    value={form.data.phone}
                    onChange={(value) => form.setData('phone', value)}
                    error={form.errors.phone}
                    autoComplete="tel"
                    placeholder="0812xxxxxxxx"
                />

                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor="account-email"
                        className="font-body text-label-lg text-warm-brown"
                    >
                        Email
                    </label>
                    <div className="relative flex items-center">
                        <input
                            id="account-email"
                            type="email"
                            value={profile.email}
                            readOnly
                            className={`${readOnlyInputClass} pr-10`}
                        />
                        <Lock
                            className="absolute right-3 size-4 text-light-on-surface-variant"
                            aria-hidden="true"
                        />
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        Email akun tidak dapat diubah di sini
                    </p>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor="account-username"
                        className="font-body text-label-lg text-warm-brown"
                    >
                        Username
                    </label>
                    <div className="relative flex items-center">
                        <input
                            id="account-username"
                            type="text"
                            value={profile.username}
                            readOnly
                            className={`${readOnlyInputClass} pr-10`}
                        />
                        <Lock
                            className="absolute right-3 size-4 text-light-on-surface-variant"
                            aria-hidden="true"
                        />
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        Username akun tidak dapat diubah di sini
                    </p>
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
