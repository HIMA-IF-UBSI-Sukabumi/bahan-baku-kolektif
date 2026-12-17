import { Head, Link } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { login as loginRoute } from '@/routes';
import { LoginLayout } from '../components/login-layout';
import { AuthCard } from './components/auth-card';

export default function PasswordBerhasilDiubah() {
    return (
        <>
            <Head title="Password Berhasil Diubah" />

            <LoginLayout>
                <AuthCard className="items-center text-center">
                    <div className="flex size-14 items-center justify-center rounded-full bg-savings-bg text-savings-green">
                        <CheckCircle2 className="size-6" aria-hidden="true" />
                    </div>

                    <header className="flex flex-col gap-1.5">
                        <h1 className="font-headline text-headline-md text-warm-brown">
                            Password berhasil diubah
                        </h1>
                        <p className="font-body text-body-sm text-pretty text-light-on-surface-variant">
                            Kamu sudah bisa masuk ke akun BahanBakuKolektif
                            menggunakan password barumu.
                        </p>
                    </header>

                    <Link
                        href={loginRoute.url()}
                        className="duration-state-change inline-flex w-full items-center justify-center gap-2 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg whitespace-nowrap text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber"
                    >
                        Masuk Sekarang
                    </Link>
                </AuthCard>
            </LoginLayout>
        </>
    );
}
