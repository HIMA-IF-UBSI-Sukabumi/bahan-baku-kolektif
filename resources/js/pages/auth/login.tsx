import { Head, Link } from '@inertiajs/react';
import { create as registerCreate } from '@/actions/App/Http/Controllers/Auth/RegisterController';
import { BasketIcon, CheckCircleIcon } from '@/components/icons';

interface LoginProps {
    flash?: {
        success: string | null;
    };
}

export default function Login({ flash }: LoginProps) {
    return (
        <>
            <Head title="Masuk" />

            <main className="grid min-h-screen grid-cols-1 bg-warm-cream font-body text-warm-brown antialiased lg:grid-cols-2">
                <section className="relative hidden flex-col justify-between overflow-hidden bg-warm-brown p-12 text-on-warm-brown lg:flex">
                    <div
                        className="absolute inset-0 bg-gradient-to-br from-harvest-amber/85 to-warm-brown/95"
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
                            Selamat datang kembali
                        </h1>
                        <p className="text-pretty font-body text-body-lg text-pale-cream">
                            Lanjutkan belanja bahan baku kolektifmu.
                        </p>
                    </div>

                    <div className="relative z-10">
                        <p className="font-body text-body-sm text-pale-cream">
                            Harga grosir langsung dari supplier terverifikasi
                            untuk UMKM kuliner Indonesia.
                        </p>
                    </div>
                </section>

                <section className="flex items-center justify-center bg-warm-cream p-4 lg:p-12">
                    <div className="flex w-full max-w-md flex-col gap-6 rounded-lg border border-card-border bg-light-surface-container-lowest p-8 shadow-md">
                        <header className="flex flex-col gap-1.5">
                            <h2 className="font-headline text-headline-md text-warm-brown">
                                Masuk ke Akun
                            </h2>
                            <p className="font-body text-body-md text-light-on-surface-variant">
                                Masuk sebagai Customer atau Supplier
                            </p>
                        </header>

                        {flash?.success && (
                            <div
                                role="status"
                                className="flex items-start gap-2.5 rounded bg-savings-bg p-3.5 text-savings-green"
                            >
                                <CheckCircleIcon className="shrink-0 text-title-md" />
                                <p className="font-body text-label-lg">
                                    {flash.success}
                                </p>
                            </div>
                        )}

                        <div className="rounded border border-card-border bg-light-surface-container-low p-3.5 text-center font-body text-body-sm text-light-on-surface-variant">
                            Halaman login akan tersedia segera.
                        </div>

                        <p className="text-center font-body text-body-sm text-warm-brown">
                            Belum punya akun?{' '}
                            <Link
                                href={registerCreate.url()}
                                className="ml-1 font-body text-label-lg text-amber-hover hover:underline"
                            >
                                Daftar
                            </Link>
                        </p>
                    </div>
                </section>
            </main>
        </>
    );
}
