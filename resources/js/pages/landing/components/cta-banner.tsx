import { Link } from '@inertiajs/react';
import { dashboard, register } from '@/routes';

interface CtaBannerProps {
    isAuthenticated: boolean;
}

export function CtaBanner({ isAuthenticated }: CtaBannerProps) {
    return (
        <section className="px-gutter-md bg-harvest-amber py-10 text-on-harvest-amber lg:px-0 lg:py-14">
            <div className="lg:px-gutter-lg mx-auto flex max-w-7xl flex-col justify-between gap-5 lg:flex-row lg:items-center lg:gap-6">
                <div className="flex flex-col gap-1.5 lg:gap-2">
                    <h2 className="font-headline text-headline-lg-mobile text-on-harvest-amber lg:text-headline-lg">
                        Siap hemat bahan baku usahamu?
                    </h2>
                    <p className="font-body text-body-md text-on-harvest-amber">
                        Daftar gratis dan gabung pool pembelian kolektif minggu
                        ini.
                    </p>
                </div>
                <Link
                    href={isAuthenticated ? dashboard.url() : register.url()}
                    className="duration-state-change inline-flex w-full shrink-0 items-center justify-center gap-2 self-start rounded bg-pale-cream px-6 py-3.5 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-light-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pale-cream sm:w-auto lg:self-auto"
                >
                    <span>Mulai Gabung Pool</span>
                </Link>
            </div>
        </section>
    );
}
