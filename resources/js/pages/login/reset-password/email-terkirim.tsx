import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Clock,
    MailCheck,
    RefreshCw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { login as loginRoute } from '@/routes';
import { email as sendResetLink, reset as resetRoute } from '@/routes/password';
import { LoginLayout } from '../components/login-layout';
import { AuthCard } from './components/auth-card';
import {
    readResetState,
    saveResetState,
    useResetCountdown,
} from './use-reset-state';

interface EmailTerkirimProps {
    email?: string;
    token?: string;
    expiresAt?: string;
}

export default function EmailTerkirim({
    email,
    token,
    expiresAt,
}: EmailTerkirimProps) {
    const { url } = usePage();
    const queryEmail =
        new URL(url, window.location.origin).searchParams.get('email') ?? '';
    const stored = readResetState();
    const [currentEmail, setCurrentEmail] = useState(
        email ?? queryEmail ?? stored?.email ?? '',
    );
    const [currentExpiresAt, setCurrentExpiresAt] = useState(
        expiresAt ?? stored?.expiresAt ?? null,
    );
    const [cooldown, setCooldown] = useState(45);
    const form = useForm({ email: currentEmail });
    const { expired, remaining } = useResetCountdown(currentExpiresAt);

    useEffect(() => {
        if (!token || !email || !expiresAt) {
            return;
        }

        saveResetState({ token, email, expiresAt });
        setCurrentEmail(email);
        setCurrentExpiresAt(expiresAt);
        setCooldown(45);
    }, [token, email, expiresAt]);

    useEffect(() => {
        if (cooldown <= 0) {
            return;
        }

        const timer = window.setTimeout(() => setCooldown(cooldown - 1), 1000);

        return () => window.clearTimeout(timer);
    }, [cooldown]);

    const resend = (): void => {
        form.setData('email', currentEmail);
        form.post(sendResetLink.url(), {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Cek Email Kamu" />

            <LoginLayout>
                <AuthCard className="items-center text-center">
                    <div className="flex size-14 items-center justify-center rounded-full bg-savings-bg text-savings-green">
                        <MailCheck className="size-6" aria-hidden="true" />
                    </div>

                    <header className="flex flex-col gap-1.5">
                        <h1 className="font-headline text-headline-md text-warm-brown">
                            Cek email kamu
                        </h1>
                        <p className="font-body text-body-sm text-pretty text-light-on-surface-variant">
                            Kami mengirim tautan reset ke{' '}
                            <span className="font-medium text-warm-brown">
                                {currentEmail}
                            </span>
                            . Tautan berlaku 30 menit.
                        </p>
                    </header>

                    <div className="flex w-full flex-col gap-2">
                        <button
                            type="button"
                            onClick={resend}
                            disabled={cooldown > 0 || form.processing}
                            className="inline-flex w-full items-center justify-center gap-2 rounded border border-card-border bg-light-surface-container-low px-5 py-3 font-body text-label-lg text-light-on-surface-variant disabled:cursor-not-allowed"
                        >
                            <RefreshCw className="size-4" aria-hidden="true" />
                            Kirim Ulang
                            <span className="font-mono text-body-sm tabular-nums">
                                {cooldown > 0
                                    ? `(Tunggu ${cooldown} detik)`
                                    : ''}
                            </span>
                        </button>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            {expired
                                ? 'Tautan sudah berakhir. Kirim ulang untuk membuat tautan baru.'
                                : 'Belum menerima email? Tunggu 45 detik sebelum mengirim ulang.'}
                        </p>
                        {form.errors.email ? (
                            <p className="font-body text-label-sm text-danger-red">
                                {form.errors.email}
                            </p>
                        ) : null}
                    </div>

                    <div className="flex w-full flex-col gap-3 border-t border-card-border pt-2">
                        <Link
                            href={loginRoute.url()}
                            className="inline-flex items-center justify-center gap-1.5 font-body text-label-lg text-amber-hover hover:underline"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Kembali ke Masuk
                        </Link>

                        {!expired ? (
                            <div className="flex items-center justify-center gap-2">
                                <span className="inline-flex items-center gap-1 font-mono text-mono-md text-warm-brown tabular-nums">
                                    <Clock
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    {remaining}
                                </span>
                                <Link
                                    href={resetRoute.url()}
                                    className="inline-flex items-center gap-1.5 rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber hover:bg-amber-hover"
                                >
                                    Lanjut ke reset
                                    <ArrowRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </div>
                        ) : null}
                    </div>
                </AuthCard>
            </LoginLayout>
        </>
    );
}
