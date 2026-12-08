import { Link } from '@inertiajs/react';
import { login } from '@/routes';
import { RegisterForm } from './register-form';
import { RoleSelector } from './role-selector';
import type { RegisterFormApi } from '../use-register-form';

interface RegisterCardProps {
    form: RegisterFormApi['form'];
    submit: RegisterFormApi['submit'];
}

export function RegisterCard({ form, submit }: RegisterCardProps) {
    const processing = form.processing;

    return (
        <div className="flex w-full max-w-lg flex-col gap-5 rounded-lg border border-card-border bg-light-surface-container-lowest p-6 shadow-md lg:p-8">
            <header className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-md text-warm-brown">
                    Buat Akun Baru
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    <span className="lg:hidden">
                        Gabung dan hemat bersama UMKM kuliner lain
                    </span>
                    <span className="hidden lg:inline">
                        Pilih peran akun Anda untuk mulai menggunakan
                        BahanBakuKolektif
                    </span>
                </p>
            </header>

            <fieldset
                disabled={processing}
                aria-busy={processing}
                className="flex min-w-0 flex-col gap-5"
            >
                <RoleSelector
                    value={form.data.role}
                    error={form.errors.role}
                    onChange={(role) => form.setData('role', role)}
                />

                <RegisterForm form={form} submit={submit} />

                <p className="text-center font-body text-body-sm text-warm-brown">
                    Sudah punya akun?{' '}
                    <Link
                        href={login.url()}
                        aria-disabled={processing}
                        tabIndex={processing ? -1 : undefined}
                        className={`ml-1 font-body text-label-lg text-amber-hover underline ${
                            processing
                                ? 'pointer-events-none opacity-50'
                                : 'cursor-pointer'
                        }`}
                    >
                        Masuk
                    </Link>
                </p>
            </fieldset>
        </div>
    );
}
