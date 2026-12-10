import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { PasswordField } from '@/components/form/password-field';
import { update as updatePasswordRoute } from '@/routes/customer/account/password';

interface PasswordFormValues {
    current_password: string;
    password: string;
    password_confirmation: string;
}

const initialValues = (): PasswordFormValues => ({
    current_password: '',
    password: '',
    password_confirmation: '',
});

export function PasswordForm() {
    const form = useForm<PasswordFormValues>(initialValues());

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        form.put(updatePasswordRoute.url(), {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <section className="flex flex-col gap-5 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm sm:p-6">
            <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-lg text-warm-brown">
                    Ubah Password
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Gunakan kombinasi huruf, angka, dan simbol minimal 8
                    karakter.
                </p>
            </div>

            <form
                onSubmit={submit}
                className="grid grid-cols-1 gap-4 md:grid-cols-3"
                noValidate
            >
                <PasswordField
                    id="account-current-password"
                    name="current_password"
                    label="Password Lama"
                    value={form.data.current_password}
                    onChange={(value) =>
                        form.setData('current_password', value)
                    }
                    error={form.errors.current_password}
                    autoComplete="current-password"
                    placeholder="••••••••"
                />

                <PasswordField
                    id="account-new-password"
                    name="password"
                    label="Password Baru"
                    value={form.data.password}
                    onChange={(value) => form.setData('password', value)}
                    error={form.errors.password}
                    autoComplete="new-password"
                    placeholder="Minimal 8 karakter"
                    showStrength
                />

                <PasswordField
                    id="account-confirm-password"
                    name="password_confirmation"
                    label="Konfirmasi Password"
                    value={form.data.password_confirmation}
                    onChange={(value) =>
                        form.setData('password_confirmation', value)
                    }
                    error={form.errors.password_confirmation}
                    autoComplete="new-password"
                    placeholder="Ulangi password baru"
                />

                <div className="flex justify-end border-t border-card-border pt-4 md:col-span-3">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="cursor-pointer rounded border border-card-border bg-light-surface-container-lowest px-5 py-2.5 font-body text-label-lg text-warm-brown transition-colors hover:bg-pale-cream disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {form.processing
                            ? 'Memperbarui...'
                            : 'Perbarui Password'}
                    </button>
                </div>
            </form>
        </section>
    );
}
