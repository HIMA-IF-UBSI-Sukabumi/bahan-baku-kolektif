import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent, useMemo, useState } from 'react';
import { store as registerStore } from '@/actions/App/Http/Controllers/Auth/RegisterController';
import { login } from '@/routes';
import {
    BasketIcon,
    CheckCircleIcon,
    ErrorCircleIcon,
    EyeIcon,
    EyeOffIcon,
    InfoIcon,
} from '@/components/icons';

type Role = 'customer' | 'supplier';

interface RegisterForm {
    role: Role;
    username: string;
    email: string;
    password: string;
    password_confirmation: string;
    terms: boolean;
    full_name: string;
    phone: string;
    business_name: string;
    contact_name: string;
    business_email: string;
    business_phone: string;
}

const backgroundImage =
    'https://lh3.googleusercontent.com/aida/ALJJyrBSwmGcO-F7Bx28cBpdHBoPGmD7xcoJA3XW41SFUr4YYVlIKPlRRylhDkdi-mZJrQ71fa-bIOgn6mLIfk8Ax3q-lD9Ikr7XscPKzxCIpZykHKUhKh5qc0Rs9KNYVXPZZwFCsa_hxuzLvnjrCKSJGyhE_HyoZn_uiYKI2wBvCQqO2zAxzXLzle3C6_8FkocJio01j9G_lVayfOfcSTH-bNiEVS-JI48oVFJT7bPJX-4l_KVIc4WWAicUar88d8zdMicq';

const inputBase =
    'w-full rounded-md border bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-warm-brown placeholder:text-light-on-surface-variant focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none';

function FieldError({ id, message }: { id: string; message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <div
            id={id}
            role="alert"
            className="flex items-start gap-1 text-danger-red"
        >
            <ErrorCircleIcon className="mt-0.5 shrink-0 text-body-sm" />
            <span className="font-body text-label-sm">{message}</span>
        </div>
    );
}

function BrandPanel({ isSupplier }: { isSupplier: boolean }) {
    return (
        <section className="relative hidden flex-col justify-between overflow-hidden bg-warm-brown p-12 text-on-warm-brown lg:flex">
            <img
                src={backgroundImage}
                alt="Bahan baku kuliner segar di dapur UMKM"
                className="absolute inset-0 h-full w-full object-cover"
            />
            <div
                className="absolute inset-0 bg-gradient-to-br from-amber-hover/90 to-warm-brown/95"
                aria-hidden="true"
            />

            <div className="relative z-10 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-harvest-amber">
                    <BasketIcon className="text-title-lg" />
                </span>
                <span className="font-headline text-title-lg text-light-on-primary">
                    BahanBakuKolektif
                </span>
            </div>

            <div className="relative z-10 my-auto flex max-w-md flex-col gap-4">
                <h1 className="text-balance font-display text-display-lg text-light-on-primary">
                    Gabung dan hemat bersama
                </h1>
                <p className="text-pretty font-body text-body-lg text-pale-cream">
                    Mulai belanja bahan baku kolektif bersama ribuan UMKM
                    kuliner atau buka pool grosir sebagai supplier
                    terverifikasi.
                </p>
            </div>

            <div className="relative z-10">
                <p className="font-body text-body-sm text-pale-cream">
                    {isSupplier
                        ? 'Jangkau puluhan pembeli grosir sekaligus dalam satu jadwal pengiriman terpadu.'
                        : 'Harga grosir transparan, ongkir patungan, dan refund otomatis jika MOQ tidak tercapai.'}
                </p>
            </div>
        </section>
    );
}

function RoleCard({
    label,
    description,
    active,
    onSelect,
}: {
    label: string;
    description: string;
    active: boolean;
    onSelect: () => void;
}) {
    return (
        <button
            type="button"
            role="radio"
            aria-checked={active}
            onClick={onSelect}
            className={`flex items-start justify-between gap-2 rounded-md p-3.5 text-left transition-colors duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber ${
                active
                    ? 'border-2 border-harvest-amber bg-pale-cream'
                    : 'border border-card-border bg-light-surface-container-lowest hover:bg-pale-cream'
            }`}
        >
            <div className="flex flex-col gap-1">
                <span className="font-body text-label-lg text-warm-brown">
                    {label}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                    {description}
                </span>
            </div>
            {active && (
                <CheckCircleIcon className="shrink-0 text-title-md text-harvest-amber" />
            )}
        </button>
    );
}

function PasswordStrength({ password }: { password: string }) {
    const score = useMemo(() => {
        let value = 0;

        if (password.length >= 8) {
            value += 1;
        }
        if (/[A-Z]/.test(password)) {
            value += 1;
        }
        if (/[0-9]/.test(password)) {
            value += 1;
        }
        if (/[^A-Za-z0-9]/.test(password)) {
            value += 1;
        }

        return value;
    }, [password]);

    const label = ['Lemah', 'Lemah', 'Sedang', 'Kuat', 'Sangat Kuat'][score];
    const barColor =
        score <= 1
            ? 'bg-danger-red'
            : score === 2
              ? 'bg-warning-amber'
              : 'bg-savings-green';

    return (
        <div className="flex flex-col gap-1 pt-0.5">
            <div className="grid grid-cols-4 gap-1">
                {[0, 1, 2, 3].map((index) => (
                    <div
                        key={index}
                        className={`h-1.5 rounded-full ${
                            index < score
                                ? barColor
                                : 'bg-light-surface-container'
                        }`}
                    />
                ))}
            </div>
            <span className="font-body text-label-sm text-light-on-surface-variant">
                Kekuatan: {label}
            </span>
        </div>
    );
}

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
        clearErrors,
        setError,
    } = useForm<RegisterForm>({
        role: 'customer',
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
        terms: false,
        full_name: '',
        phone: '',
        business_name: '',
        contact_name: '',
        business_email: '',
        business_phone: '',
    });

    const isSupplier = data.role === 'supplier';

    const submit = (event: FormEvent): void => {
        event.preventDefault();

        if (data.password !== data.password_confirmation) {
            setError('password', 'Konfirmasi password tidak cocok.');

            return;
        }

        post(registerStore.url(), {
            onSuccess: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Buat Akun Baru" />

            <main className="grid min-h-screen grid-cols-1 bg-warm-cream font-body text-warm-brown antialiased lg:grid-cols-2">
                <BrandPanel isSupplier={isSupplier} />

                <section className="flex flex-col items-center justify-center gap-6 bg-warm-cream p-4 lg:p-10">
                    <a
                        href="/"
                        className="flex items-center gap-2.5 text-warm-brown lg:hidden"
                    >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-harvest-amber">
                            <BasketIcon className="text-title-lg" />
                        </span>
                        <span className="font-headline text-title-lg text-warm-brown">
                            BahanBakuKolektif
                        </span>
                    </a>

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
                                    Pilih peran akun Anda untuk mulai
                                    menggunakan BahanBakuKolektif
                                </span>
                            </p>
                        </header>

                        <div
                            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                            role="radiogroup"
                            aria-label="Pilih peran akun"
                        >
                            <RoleCard
                                label="Customer"
                                description="Saya ingin membeli bahan baku"
                                active={!isSupplier}
                                onSelect={() => setData('role', 'customer')}
                            />
                            <RoleCard
                                label="Supplier"
                                description="Saya ingin menjual lewat pool"
                                active={isSupplier}
                                onSelect={() => setData('role', 'supplier')}
                            />
                        </div>
                        <FieldError id="reg-role-error" message={errors.role} />

                        <form
                            className="flex flex-col gap-4"
                            onSubmit={submit}
                            noValidate
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="reg-username"
                                        className="font-body text-label-lg text-warm-brown"
                                    >
                                        Username
                                    </label>
                                    <input
                                        id="reg-username"
                                        name="username"
                                        type="text"
                                        autoComplete="username"
                                        value={data.username}
                                        onChange={(event) =>
                                            setData(
                                                'username',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={!!errors.username}
                                        aria-describedby={
                                            errors.username
                                                ? 'reg-username-error'
                                                : undefined
                                        }
                                        className={`${inputBase} ${
                                            errors.username
                                                ? 'border-danger-red'
                                                : 'border-card-border'
                                        }`}
                                    />
                                    <FieldError
                                        id="reg-username-error"
                                        message={errors.username}
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="reg-email"
                                        className="font-body text-label-lg text-warm-brown"
                                    >
                                        Email
                                    </label>
                                    <input
                                        id="reg-email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        value={data.email}
                                        onChange={(event) =>
                                            setData(
                                                'email',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={!!errors.email}
                                        aria-describedby={
                                            errors.email
                                                ? 'reg-email-error'
                                                : undefined
                                        }
                                        className={`${inputBase} ${
                                            errors.email
                                                ? 'border-danger-red'
                                                : 'border-card-border'
                                        }`}
                                    />
                                    <FieldError
                                        id="reg-email-error"
                                        message={errors.email}
                                    />
                                </div>
                            </div>

                            {isSupplier ? (
                                <div className="flex flex-col gap-4">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="reg-biz-name"
                                                className="font-body text-label-lg text-warm-brown"
                                            >
                                                Nama Usaha
                                            </label>
                                            <input
                                                id="reg-biz-name"
                                                name="business_name"
                                                type="text"
                                                autoComplete="organization"
                                                value={data.business_name}
                                                onChange={(event) =>
                                                    setData(
                                                        'business_name',
                                                        event.target.value,
                                                    )
                                                }
                                                aria-invalid={
                                                    !!errors.business_name
                                                }
                                                aria-describedby={
                                                    errors.business_name
                                                        ? 'reg-biz-name-error'
                                                        : undefined
                                                }
                                                className={`${inputBase} ${
                                                    errors.business_name
                                                        ? 'border-danger-red'
                                                        : 'border-card-border'
                                                }`}
                                            />
                                            <FieldError
                                                id="reg-biz-name-error"
                                                message={errors.business_name}
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="reg-contact-name"
                                                className="font-body text-label-lg text-warm-brown"
                                            >
                                                Nama Kontak
                                            </label>
                                            <input
                                                id="reg-contact-name"
                                                name="contact_name"
                                                type="text"
                                                autoComplete="name"
                                                value={data.contact_name}
                                                onChange={(event) =>
                                                    setData(
                                                        'contact_name',
                                                        event.target.value,
                                                    )
                                                }
                                                aria-invalid={
                                                    !!errors.contact_name
                                                }
                                                aria-describedby={
                                                    errors.contact_name
                                                        ? 'reg-contact-name-error'
                                                        : undefined
                                                }
                                                className={`${inputBase} ${
                                                    errors.contact_name
                                                        ? 'border-danger-red'
                                                        : 'border-card-border'
                                                }`}
                                            />
                                            <FieldError
                                                id="reg-contact-name-error"
                                                message={errors.contact_name}
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="reg-biz-email"
                                                className="font-body text-label-lg text-warm-brown"
                                            >
                                                Email Usaha
                                            </label>
                                            <input
                                                id="reg-biz-email"
                                                name="business_email"
                                                type="email"
                                                autoComplete="email"
                                                value={data.business_email}
                                                onChange={(event) =>
                                                    setData(
                                                        'business_email',
                                                        event.target.value,
                                                    )
                                                }
                                                aria-invalid={
                                                    !!errors.business_email
                                                }
                                                aria-describedby={
                                                    errors.business_email
                                                        ? 'reg-biz-email-error'
                                                        : undefined
                                                }
                                                className={`${inputBase} ${
                                                    errors.business_email
                                                        ? 'border-danger-red'
                                                        : 'border-card-border'
                                                }`}
                                            />
                                            <FieldError
                                                id="reg-biz-email-error"
                                                message={errors.business_email}
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="reg-biz-phone"
                                                className="font-body text-label-lg text-warm-brown"
                                            >
                                                Nomor Telepon Usaha
                                            </label>
                                            <input
                                                id="reg-biz-phone"
                                                name="business_phone"
                                                type="tel"
                                                autoComplete="tel"
                                                value={data.business_phone}
                                                onChange={(event) =>
                                                    setData(
                                                        'business_phone',
                                                        event.target.value,
                                                    )
                                                }
                                                aria-invalid={
                                                    !!errors.business_phone
                                                }
                                                aria-describedby={
                                                    errors.business_phone
                                                        ? 'reg-biz-phone-error'
                                                        : undefined
                                                }
                                                className={`${inputBase} ${
                                                    errors.business_phone
                                                        ? 'border-danger-red'
                                                        : 'border-card-border'
                                                }`}
                                            />
                                            <FieldError
                                                id="reg-biz-phone-error"
                                                message={errors.business_phone}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2.5 rounded border border-info-blue bg-light-surface-container-lowest p-3.5 text-info-blue">
                                        <InfoIcon className="shrink-0 text-title-md" />
                                        <p className="font-body text-body-sm">
                                            Akun supplier akan diverifikasi
                                            terlebih dahulu sebelum bisa
                                            membuka pool.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="reg-fullname"
                                            className="font-body text-label-lg text-warm-brown"
                                        >
                                            Nama Lengkap
                                        </label>
                                        <input
                                            id="reg-fullname"
                                            name="full_name"
                                            type="text"
                                            autoComplete="name"
                                            value={data.full_name}
                                            onChange={(event) =>
                                                setData(
                                                    'full_name',
                                                    event.target.value,
                                                )
                                            }
                                            aria-invalid={!!errors.full_name}
                                            aria-describedby={
                                                errors.full_name
                                                    ? 'reg-fullname-error'
                                                    : undefined
                                            }
                                            className={`${inputBase} ${
                                                errors.full_name
                                                    ? 'border-danger-red'
                                                    : 'border-card-border'
                                            }`}
                                        />
                                        <FieldError
                                            id="reg-fullname-error"
                                            message={errors.full_name}
                                        />
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="reg-phone"
                                            className="font-body text-label-lg text-warm-brown"
                                        >
                                            Nomor Telepon
                                        </label>
                                        <input
                                            id="reg-phone"
                                            name="phone"
                                            type="tel"
                                            autoComplete="tel"
                                            value={data.phone}
                                            onChange={(event) =>
                                                setData(
                                                    'phone',
                                                    event.target.value,
                                                )
                                            }
                                            aria-invalid={!!errors.phone}
                                            aria-describedby={
                                                errors.phone
                                                    ? 'reg-phone-error'
                                                    : undefined
                                            }
                                            className={`${inputBase} ${
                                                errors.phone
                                                    ? 'border-danger-red'
                                                    : 'border-card-border'
                                            }`}
                                        />
                                        <FieldError
                                            id="reg-phone-error"
                                            message={errors.phone}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="reg-password"
                                        className="font-body text-label-lg text-warm-brown"
                                    >
                                        Password
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            id="reg-password"
                                            name="password"
                                            type={
                                                showPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            autoComplete="new-password"
                                            value={data.password}
                                            onChange={(event) =>
                                                setData(
                                                    'password',
                                                    event.target.value,
                                                )
                                            }
                                            onFocus={() =>
                                                clearErrors('password')
                                            }
                                            aria-invalid={!!errors.password}
                                            aria-describedby={
                                                errors.password
                                                    ? 'reg-password-error'
                                                    : undefined
                                            }
                                            className={`${inputBase} pr-10 ${
                                                errors.password
                                                    ? 'border-danger-red'
                                                    : 'border-card-border'
                                            }`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(
                                                    (value) => !value,
                                                )
                                            }
                                            aria-label={
                                                showPassword
                                                    ? 'Sembunyikan password'
                                                    : 'Tampilkan password'
                                            }
                                            className="absolute right-3 rounded text-light-on-surface-variant hover:text-warm-brown focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                                        >
                                            {showPassword ? (
                                                <EyeOffIcon className="text-title-md" />
                                            ) : (
                                                <EyeIcon className="text-title-md" />
                                            )}
                                        </button>
                                    </div>
                                    <PasswordStrength
                                        password={data.password}
                                    />
                                    <FieldError
                                        id="reg-password-error"
                                        message={errors.password}
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="reg-confirm-password"
                                        className="font-body text-label-lg text-warm-brown"
                                    >
                                        Konfirmasi Password
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            id="reg-confirm-password"
                                            name="password_confirmation"
                                            type={
                                                showConfirmation
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            autoComplete="new-password"
                                            value={data.password_confirmation}
                                            onChange={(event) =>
                                                setData(
                                                    'password_confirmation',
                                                    event.target.value,
                                                )
                                            }
                                            onFocus={() =>
                                                clearErrors(
                                                    'password_confirmation',
                                                )
                                            }
                                            aria-invalid={
                                                !!errors.password_confirmation
                                            }
                                            aria-describedby={
                                                errors.password_confirmation
                                                    ? 'reg-confirm-password-error'
                                                    : undefined
                                            }
                                            className={`${inputBase} pr-10 ${
                                                errors.password_confirmation
                                                    ? 'border-danger-red'
                                                    : 'border-card-border'
                                            }`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowConfirmation(
                                                    (value) => !value,
                                                )
                                            }
                                            aria-label={
                                                showConfirmation
                                                    ? 'Sembunyikan konfirmasi password'
                                                    : 'Tampilkan konfirmasi password'
                                            }
                                            className="absolute right-3 rounded text-light-on-surface-variant hover:text-warm-brown focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                                        >
                                            {showConfirmation ? (
                                                <EyeOffIcon className="text-title-md" />
                                            ) : (
                                                <EyeIcon className="text-title-md" />
                                            )}
                                        </button>
                                    </div>
                                    <FieldError
                                        id="reg-confirm-password-error"
                                        message={errors.password_confirmation}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5 pt-1">
                                <label className="inline-flex cursor-pointer items-start gap-2.5">
                                    <input
                                        type="checkbox"
                                        name="terms"
                                        checked={data.terms}
                                        onChange={(event) =>
                                            setData(
                                                'terms',
                                                event.target.checked,
                                            )
                                        }
                                        aria-invalid={!!errors.terms}
                                        aria-describedby={
                                            errors.terms
                                                ? 'reg-terms-error'
                                                : undefined
                                        }
                                        className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-card-border text-harvest-amber focus:ring-harvest-amber"
                                    />
                                    <span className="font-body text-body-sm text-warm-brown">
                                        Saya setuju dengan{' '}
                                        <a
                                            href="#"
                                            className="font-semibold text-amber-hover hover:underline"
                                        >
                                            Syarat &amp; Ketentuan
                                        </a>{' '}
                                        dan{' '}
                                        <a
                                            href="#"
                                            className="font-semibold text-amber-hover hover:underline"
                                        >
                                            Kebijakan Privasi
                                        </a>
                                    </span>
                                </label>
                                <FieldError
                                    id="reg-terms-error"
                                    message={errors.terms}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-harvest-amber px-5 py-3 font-body text-label-lg font-bold text-on-harvest-amber transition-colors duration-state-change ease-state-change hover:bg-amber-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {processing ? 'Memproses...' : 'Daftar'}
                            </button>
                        </form>

                        <p className="text-center font-body text-body-sm text-warm-brown">
                            Sudah punya akun?{' '}
                            <Link
                                href={login.url()}
                                className="ml-1 font-body text-label-lg text-amber-hover hover:underline"
                            >
                                Masuk
                            </Link>
                        </p>
                    </div>
                </section>
            </main>
        </>
    );
}
