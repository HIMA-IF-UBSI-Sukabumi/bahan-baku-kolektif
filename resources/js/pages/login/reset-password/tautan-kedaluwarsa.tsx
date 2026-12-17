import { Head, Link } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import { login as loginRoute } from '@/routes';
import { request as forgotPasswordRoute } from '@/routes/password';
import { LoginLayout } from '../components/login-layout';
import { AuthCard } from './components/auth-card';

export default function TautanKedaluwarsa() {
    return (
        <>
            <Head title="Tautan Kedaluwarsa" />

            <LoginLayout>
                <AuthCard>
                    <div
                        role="alert"
                        className="flex items-start gap-3 rounded bg-danger-red p-4 text-light-on-error"
                    >
                        <AlertCircle
                            className="mt-0.5 size-5 shrink-0"
                            aria-hidden="true"
                        />
                        <div className="flex flex-col gap-1">
                            <h1 className="font-headline text-title-md text-light-on-error">
                                Tautan tidak valid atau sudah kedaluwarsa
                            </h1>
                            <p className="font-body text-body-sm text-light-on-error/90">
                                Tautan pemulihan password hanya berlaku 30 menit
                                atau sudah pernah digunakan.
                            </p>
                        </div>
                    </div>

                    <Link
                        href={forgotPasswordRoute.url()}
                        className="duration-state-change inline-flex w-full items-center justify-center gap-2 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg whitespace-nowrap text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber"
                    >
                        <RefreshCw className="size-4" aria-hidden="true" />
                        Minta Tautan Baru
                    </Link>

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
