import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Lock, Mail } from 'lucide-react';
import type { FormEvent } from 'react';
import { cn } from '@/lib/utils';
import {
    email as sendResetLink,
    request as forgotPasswordRoute,
} from '@/routes/password';
import { login as loginRoute } from '@/routes';
import { LoginLayout } from './components/login-layout';
import { AuthCard } from './reset-password/components/auth-card';

export default function ForgotPassword() {
    const form = useForm({ email: '' });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.data.email)) {
            form.setError('email', 'Masukkan alamat email yang valid.');
            return;
        }

        form.clearErrors();
        form.post(sendResetLink.url(), { preserveState: false });
    };

    return (
        <>
            <Head title="Lupa Password" />

            <LoginLayout>
                <AuthCard>
                    <header className="flex flex-col gap-1.5">
                        <span className="mb-0.5 flex size-10 items-center justify-center rounded-lg bg-light-primary-container text-warm-brown">
                            <Lock className="size-5" aria-hidden="true" />
                        </span>
                        <h1 className="font-headline text-headline-md text-warm-brown">
                            Lupa Password?
                        </h1>
                        <p className="font-body text-body-sm text-pretty text-light-on-surface-variant">
                            Masukkan email akunmu dan kami kirim tautan untuk
                            mengatur ulang password.
                        </p>
                    </header>

                    <form onSubmit={submit} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="forgot-email"
                                className="font-body text-label-lg text-warm-brown"
                            >
                                Email
                            </label>
                            <div className="relative flex items-center">
                                <Mail
                                    className="pointer-events-none absolute left-3.5 size-4 text-light-on-surface-variant"
                                    aria-hidden="true"
                                />
                                <input
                                    id="forgot-email"
                                    name="email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(event) =>
                                        form.setData(
                                            'email',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="nama@usahaanda.id"
                                    aria-invalid={Boolean(form.errors.email)}
                                    className={cn(
                                        'w-full rounded border bg-light-surface-container-lowest py-2.5 pr-4 pl-10 font-body text-body-md text-warm-brown placeholder:text-light-on-surface-variant focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none',
                                        form.errors.email
                                            ? 'border-danger-red'
                                            : 'border-card-border',
                                    )}
                                />
                            </div>
                            {form.errors.email ? (
                                <p className="font-body text-label-sm text-danger-red">
                                    {form.errors.email}
                                </p>
                            ) : null}
                        </div>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="duration-state-change inline-flex w-full items-center justify-center gap-2 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg whitespace-nowrap text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber disabled:opacity-60"
                        >
                            Kirim Tautan Reset
                        </button>
                    </form>

                    <div className="border-t border-card-border pt-2 text-center">
                        <Link
                            href={loginRoute.url()}
                            className="inline-flex items-center gap-1.5 font-body text-label-lg text-amber-hover hover:underline"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Kembali ke Masuk
                        </Link>
                    </div>
                </AuthCard>
            </LoginLayout>
        </>
    );
}
