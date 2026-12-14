import { Link } from '@inertiajs/react';
import { register } from '@/routes';

interface CtaBannerProps {
    isAuthenticated: boolean;
    dashboardHref: string;
    authenticatedHref: string;
}

export function CtaBanner({
    isAuthenticated,
    authenticatedHref,
}: CtaBannerProps) {
    return (
        <section className="flex flex-col items-start bg-harvest-amber px-4 py-10 text-on-harvest-amber md:py-12 lg:block lg:px-6 lg:py-14">
            <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-4 lg:flex-row lg:items-center lg:gap-6">
                <div className="flex flex-col gap-1.5 lg:gap-2">
                    <h2 className="font-headline text-headline-lg-mobile text-on-harvest-amber lg:text-headline-lg">
                        Siap hemat bahan baku usahamu?
                    </h2>
                    <p className="font-body text-body-sm text-on-harvest-amber lg:text-body-md">
                        Daftar gratis dan gabung pool pembelian kolektif minggu
                        ini.
                    </p>
                </div>
                <Link
                    href={isAuthenticated ? dashboardHref : register.url()}
                    href={isAuthenticated ? authenticatedHref : register.url()}
                    className="duration-state-change inline-flex w-full shrink-0 items-center justify-center gap-2 rounded bg-pale-cream px-5 py-3 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-light-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pale-cream lg:w-auto lg:self-auto lg:px-6 lg:py-3.5"
                >
                    <span>Mulai Gabung Pool</span>
                </Link>
            </div>
        </section>
    );
}
