import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle2, Circle, Eye, EyeOff, Lock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import {
    linkExpired as linkExpiredRoute,
    update as updatePasswordRoute,
} from '@/routes/password';
import { LoginLayout } from '../components/login-layout';
import { AuthCard } from './components/auth-card';
import { clearResetState, isExpired, readResetState } from './use-reset-state';

function RuleItem({ ok, children }: { ok: boolean; children: ReactNode }) {
    const Icon = ok ? CheckCircle2 : Circle;

    return (
        <li
            className={cn(
                'flex items-center gap-2 font-body text-body-sm',
                ok ? 'text-savings-green' : 'text-light-on-surface-variant',
            )}
        >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span>{children}</span>
        </li>
    );
}

export default function ResetPassword() {
    const state = useMemo(() => readResetState(), []);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const form = useForm({
        token: state?.token ?? '',
        password: '',
        password_confirmation: '',
    });

    useEffect(() => {
        if (!state || isExpired(state.expiresAt)) {
            clearResetState();
            router.visit(linkExpiredRoute.url(), { replace: true });
        }
    }, [state]);

    if (!state || isExpired(state.expiresAt)) {
        return null;
    }

    const password = form.data.password;
    const rules = {
        length: password.length >= 8,
        mixed: /[a-z]/.test(password) && /[A-Z]/.test(password),
        number: /[0-9]/.test(password),
    };
    const score =
        Number(rules.length) + Number(rules.mixed) + Number(rules.number);
    const strengthLabels = ['Lemah', 'Lemah', 'Sedang', 'Kuat'];
    const strengthClass = [
        'text-danger-red',
        'text-danger-red',
        'text-amber-hover',
        'text-savings-green',
    ][score];
    const barClass = [
        'bg-danger-red',
        'bg-danger-red',
        'bg-harvest-amber',
        'bg-savings-green',
    ][score];

    const toggleInputType = (visible: boolean): 'text' | 'password' =>
        visible ? 'text' : 'password';

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        if (!rules.length || !rules.mixed || !rules.number) {
            form.setError(
                'password',
                'Password minimal 8 karakter, memiliki huruf kecil/besar, dan angka.',
            );
            return;
        }

        if (password !== form.data.password_confirmation) {
            form.setError(
                'password_confirmation',
                'Konfirmasi password tidak cocok.',
            );
            return;
        }

        form.clearErrors();
        form.post(updatePasswordRoute.url(), {
            preserveState: true,
            onSuccess: () => clearResetState(),
        });
    };

    return (
        <>
            <Head title="Buat Password Baru" />

            <LoginLayout>
                <AuthCard>
                    <header className="flex flex-col gap-1">
                        <h1 className="font-headline text-headline-md text-warm-brown">
                            Buat Password Baru
                        </h1>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            Gunakan kombinasi password yang mudah diingat namun
                            sulit ditebak.
                        </p>
                    </header>

                    <form onSubmit={submit} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="new-password"
                                className="font-body text-label-lg text-warm-brown"
                            >
                                Password Baru
                            </label>
                            <div className="relative flex items-center">
                                <Lock
                                    className="pointer-events-none absolute left-3.5 size-4 text-light-on-surface-variant"
                                    aria-hidden="true"
                                />
                                <input
                                    id="new-password"
                                    name="password"
                                    type={toggleInputType(showPassword)}
                                    value={form.data.password}
                                    onChange={(event) =>
                                        form.setData(
                                            'password',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Masukkan password baru"
                                    className="w-full rounded border border-card-border bg-light-surface-container-lowest py-2.5 pr-11 pl-10 font-body text-body-md text-warm-brown placeholder:text-light-on-surface-variant focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((value) => !value)
                                    }
                                    aria-label="Tampilkan atau sembunyikan password baru"
                                    className="absolute right-3 text-light-on-surface-variant hover:text-warm-brown"
                                >
                                    {showPassword ? (
                                        <EyeOff
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Eye
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                            </div>
                            {form.errors.password ? (
                                <p className="font-body text-label-sm text-danger-red">
                                    {form.errors.password}
                                </p>
                            ) : null}

                            <div className="flex flex-col gap-1.5 pt-1">
                                <div className="flex items-center justify-between">
                                    <span className="font-body text-body-sm text-light-on-surface-variant">
                                        Kekuatan password
                                    </span>
                                    <span
                                        className={cn(
                                            'font-body text-label-sm',
                                            strengthClass,
                                        )}
                                    >
                                        {strengthLabels[score]}
                                    </span>
                                </div>
                                <div className="grid grid-cols-3 gap-1.5">
                                    {[0, 1, 2].map((index) => (
                                        <span
                                            key={index}
                                            className={cn(
                                                'h-1.5 rounded-full',
                                                index < score
                                                    ? barClass
                                                    : 'bg-card-border',
                                            )}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="confirm-password"
                                className="font-body text-label-lg text-warm-brown"
                            >
                                Konfirmasi Password
                            </label>
                            <div className="relative flex items-center">
                                <Lock
                                    className="pointer-events-none absolute left-3.5 size-4 text-light-on-surface-variant"
                                    aria-hidden="true"
                                />
                                <input
                                    id="confirm-password"
                                    name="password_confirmation"
                                    type={toggleInputType(showConfirmation)}
                                    value={form.data.password_confirmation}
                                    onChange={(event) =>
                                        form.setData(
                                            'password_confirmation',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Ulangi password baru"
                                    className="w-full rounded border border-card-border bg-light-surface-container-lowest py-2.5 pr-11 pl-10 font-body text-body-md text-warm-brown placeholder:text-light-on-surface-variant focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmation((value) => !value)
                                    }
                                    aria-label="Tampilkan atau sembunyikan konfirmasi password"
                                    className="absolute right-3 text-light-on-surface-variant hover:text-warm-brown"
                                >
                                    {showConfirmation ? (
                                        <EyeOff
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Eye
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                            </div>
                            {form.errors.password_confirmation ? (
                                <p className="font-body text-label-sm text-danger-red">
                                    {form.errors.password_confirmation}
                                </p>
                            ) : null}
                        </div>

                        <div className="flex flex-col gap-2 rounded border border-card-border bg-pale-cream p-3">
                            <p className="font-body text-label-sm text-warm-brown">
                                Syarat password:
                            </p>
                            <ul className="flex flex-col gap-1.5">
                                <RuleItem ok={rules.length}>
                                    Minimal 8 karakter
                                </RuleItem>
                                <RuleItem ok={rules.mixed}>
                                    Huruf kecil dan huruf besar
                                </RuleItem>
                                <RuleItem ok={rules.number}>
                                    Angka (0–9)
                                </RuleItem>
                            </ul>
                        </div>

                        {form.errors.token ? (
                            <p
                                role="alert"
                                className="font-body text-label-sm text-danger-red"
                            >
                                {form.errors.token}
                            </p>
                        ) : null}

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="duration-state-change inline-flex w-full items-center justify-center gap-2 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg whitespace-nowrap text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber disabled:opacity-60"
                        >
                            Simpan Password
                        </button>
                    </form>
                </AuthCard>
            </LoginLayout>
        </>
    );
}
