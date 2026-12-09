import { Link } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, CheckCircle } from 'lucide-react';
import { home, register } from '@/routes';
import type { LoginFormApi } from '../use-login-form';
import { LoginForm } from './login-form';

interface LoginCardProps {
    flash?: {
        success?: string | null;
    };
    form: LoginFormApi['form'];
    submit: LoginFormApi['submit'];
    credentialError?: string;
}

export function LoginCard({
    flash,
    form,
    submit,
    credentialError,
}: LoginCardProps) {
    const processing = form.processing;

    return (
        <div className="flex w-full max-w-md flex-col gap-5 rounded-lg border border-card-border bg-light-surface-container-lowest p-6 shadow-md lg:gap-6 lg:p-8">
            <Link
                href={home.url()}
                aria-disabled={processing}
                tabIndex={processing ? -1 : undefined}
                className={`inline-flex w-fit items-center gap-2 font-body text-label-lg text-warm-brown transition-colors hover:text-amber-hover ${
                    processing ? 'pointer-events-none opacity-50' : ''
                }`}
            >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Kembali ke beranda
            </Link>

            <header className="flex flex-col gap-1 lg:gap-1.5">
                <h2 className="font-headline text-headline-md text-warm-brown">
                    Masuk ke Akun
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant lg:text-body-md">
                    Masuk sebagai Customer atau Supplier
                </p>
            </header>

            {flash?.success && (
                <div
                    role="status"
                    className="flex items-start gap-2.5 rounded bg-savings-bg p-3 text-savings-green lg:p-3.5"
                >
                    <CheckCircle
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                    />
                    <p className="font-body text-label-lg">{flash.success}</p>
                </div>
            )}

            {credentialError && (
                <div
                    role="alert"
                    className="flex items-center gap-2.5 rounded bg-danger-red p-3 text-light-on-error lg:p-3.5"
                >
                    <AlertCircle
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                    />
                    <p className="font-body text-label-lg">{credentialError}</p>
                </div>
            )}

            <LoginForm
                form={form}
                submit={submit}
                credentialError={credentialError}
            />

            <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-card-border" />
                <span className="font-body text-body-sm text-light-on-surface-variant">
                    atau
                </span>
                <div className="h-px flex-1 bg-card-border" />
            </div>

            <p className="text-center font-body text-body-sm text-warm-brown">
                Belum punya akun?
                <Link
                    href={register.url()}
                    aria-disabled={processing}
                    tabIndex={processing ? -1 : undefined}
                    className={`ml-1 font-body text-label-lg text-amber-hover hover:underline ${
                        processing ? 'pointer-events-none opacity-50' : ''
                    }`}
                >
                    Daftar sekarang
                </Link>
            </p>
        </div>
    );
}
