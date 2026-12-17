import { Link } from '@inertiajs/react';
import { CheckboxField } from '@/components/form/checkbox-field';
import { FormField } from '@/components/form/form-field';
import { request as forgotPasswordRoute } from '@/routes/password';
import { PasswordField } from '@/components/form/password-field';
import { Lock, User } from 'lucide-react';
import type { LoginFormApi } from '../use-login-form';

interface LoginFormProps {
    form: LoginFormApi['form'];
    submit: LoginFormApi['submit'];
    credentialError?: string;
}

export function LoginForm({ form, submit, credentialError }: LoginFormProps) {
    const { data, setData, processing, errors } = form;
    const hasCredentialError = Boolean(credentialError);

    return (
        <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
            <fieldset
                disabled={processing}
                aria-busy={processing}
                className="flex min-w-0 flex-col gap-4"
            >
                <FormField
                    id="login-username"
                    label="Username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    placeholder="Contoh: dapur_roti_sari"
                    value={data.username}
                    onChange={(value) => setData('username', value)}
                    error={hasCredentialError ? undefined : errors.username}
                    leadingAdornment={
                        <User className="h-4 w-4" aria-hidden="true" />
                    }
                />

                <PasswordField
                    id="login-password"
                    label="Password"
                    name="password"
                    autoComplete="current-password"
                    placeholder="Masukkan password"
                    value={data.password}
                    onChange={(value) => setData('password', value)}
                    error={errors.password}
                    leadingAdornment={
                        <Lock className="h-4 w-4" aria-hidden="true" />
                    }
                    showLabel="Tampilkan password"
                    hideLabel="Sembunyikan password"
                />

                <div className="flex items-center justify-between gap-2 pt-0.5 lg:pt-1">
                    <CheckboxField
                        id="login-remember"
                        name="remember"
                        checked={data.remember}
                        onChange={(checked) => setData('remember', checked)}
                    >
                        Ingat saya
                    </CheckboxField>

                    <Link
                        href={forgotPasswordRoute.url()}
                        aria-disabled={processing}
                        tabIndex={processing ? -1 : undefined}
                        className={`font-body text-label-lg text-amber-hover hover:underline ${
                            processing ? 'pointer-events-none opacity-50' : ''
                        }`}
                    >
                        Lupa password?
                    </Link>
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="duration-state-change mt-0.5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber disabled:cursor-not-allowed disabled:opacity-70 lg:mt-1"
                >
                    {processing ? 'Memproses...' : 'Masuk'}
                </button>
            </fieldset>
        </form>
    );
}
