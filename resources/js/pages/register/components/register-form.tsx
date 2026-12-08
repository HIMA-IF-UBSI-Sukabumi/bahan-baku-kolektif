import { CheckboxField } from '@/components/form/checkbox-field';
import { FormField } from '@/components/form/form-field';
import { PasswordField } from '@/components/form/password-field';
import { InfoIcon } from '@/components/icons';
import type { RegisterFormApi } from '../use-register-form';

interface RegisterFormProps {
    form: RegisterFormApi['form'];
    submit: RegisterFormApi['submit'];
}

export function RegisterForm({ form, submit }: RegisterFormProps) {
    const { data, setData, processing, errors, clearErrors } = form;
    const isSupplier = data.role === 'supplier';
    const linkClassName = `font-semibold text-amber-hover underline ${
        processing ? 'pointer-events-none opacity-50' : 'cursor-pointer'
    }`;

    return (
        <form
            className="flex flex-col gap-4"
            onSubmit={submit}
            aria-busy={processing}
            noValidate
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                    id="reg-username"
                    label="Username"
                    name="username"
                    autoComplete="username"
                    placeholder="Contoh: dapur_roti_sari"
                    value={data.username}
                    onChange={(value) => setData('username', value)}
                    error={errors.username}
                />

                <FormField
                    id="reg-email"
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="nama@usahaanda.id"
                    value={data.email}
                    onChange={(value) => setData('email', value)}
                    error={errors.email}
                />
            </div>

            {isSupplier ? (
                <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField
                            id="reg-biz-name"
                            label="Nama Usaha"
                            name="business_name"
                            autoComplete="organization"
                            placeholder="PT / CV / UD Anda"
                            value={data.business_name}
                            onChange={(value) =>
                                setData('business_name', value)
                            }
                            error={errors.business_name}
                        />

                        <FormField
                            id="reg-contact-name"
                            label="Nama Kontak"
                            name="contact_name"
                            autoComplete="name"
                            placeholder="Nama penanggung jawab"
                            value={data.contact_name}
                            onChange={(value) => setData('contact_name', value)}
                            error={errors.contact_name}
                        />

                        <FormField
                            id="reg-biz-email"
                            label="Email Usaha"
                            name="business_email"
                            type="email"
                            autoComplete="email"
                            placeholder="admin@usahasupplier.id"
                            value={data.business_email}
                            onChange={(value) =>
                                setData('business_email', value)
                            }
                            error={errors.business_email}
                        />

                        <FormField
                            id="reg-biz-phone"
                            label="Nomor Telepon Usaha"
                            name="business_phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="021-5550-1234"
                            value={data.business_phone}
                            onChange={(value) =>
                                setData('business_phone', value)
                            }
                            error={errors.business_phone}
                        />
                    </div>

                    <div className="flex items-start gap-2.5 rounded border border-info-blue bg-light-surface-container-lowest p-3.5 text-info-blue">
                        <InfoIcon className="shrink-0 text-title-md" />
                        <p className="font-body text-body-sm">
                            Akun supplier akan diverifikasi terlebih dahulu
                            sebelum bisa membuka pool.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField
                        id="reg-fullname"
                        label="Nama Lengkap"
                        name="full_name"
                        autoComplete="name"
                        placeholder="Contoh: Sari Wulandari"
                        value={data.full_name}
                        onChange={(value) => setData('full_name', value)}
                        error={errors.full_name}
                    />

                    <FormField
                        id="reg-phone"
                        label="Nomor Telepon"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="0812-3456-7890"
                        value={data.phone}
                        onChange={(value) => setData('phone', value)}
                        error={errors.phone}
                    />
                </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <PasswordField
                    id="reg-password"
                    label="Password"
                    name="password"
                    autoComplete="new-password"
                    placeholder="Minimal 8 karakter"
                    value={data.password}
                    onChange={(value) => setData('password', value)}
                    onFocus={() => clearErrors('password')}
                    error={errors.password}
                    showStrength
                    showLabel="Tampilkan password"
                    hideLabel="Sembunyikan password"
                />

                <PasswordField
                    id="reg-confirm-password"
                    label="Konfirmasi Password"
                    name="password_confirmation"
                    autoComplete="new-password"
                    placeholder="Ulangi password"
                    value={data.password_confirmation}
                    onChange={(value) =>
                        setData('password_confirmation', value)
                    }
                    onFocus={() => clearErrors('password_confirmation')}
                    error={errors.password_confirmation}
                    showLabel="Tampilkan konfirmasi password"
                    hideLabel="Sembunyikan konfirmasi password"
                />
            </div>

            <CheckboxField
                id="reg-terms"
                name="terms"
                checked={data.terms}
                onChange={(checked) => setData('terms', checked)}
                error={errors.terms}
                className="pt-1"
            >
                Saya setuju dengan{' '}
                <a
                    href="#"
                    aria-disabled={processing}
                    tabIndex={processing ? -1 : undefined}
                    className={linkClassName}
                >
                    Syarat &amp; Ketentuan
                </a>{' '}
                dan{' '}
                <a
                    href="#"
                    aria-disabled={processing}
                    tabIndex={processing ? -1 : undefined}
                    className={linkClassName}
                >
                    Kebijakan Privasi
                </a>
            </CheckboxField>

            <button
                type="submit"
                disabled={processing}
                className="duration-state-change inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-harvest-amber px-5 py-3 font-body text-label-lg font-bold text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber disabled:cursor-not-allowed disabled:opacity-70"
            >
                {processing ? 'Memproses...' : 'Daftar'}
            </button>
        </form>
    );
}
