import { Link } from '@inertiajs/react';
import { Menu, ShoppingBasket, X } from 'lucide-react';
import { useState } from 'react';
import { dashboard, home, login, register } from '@/routes';

interface LandingNavbarProps {
    appName: string;
    isAuthenticated: boolean;
}

export function LandingNavbar({
    appName,
    isAuthenticated,
}: LandingNavbarProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-40 border-b border-card-border bg-warm-cream">
            <div className="px-gutter-md lg:px-gutter-lg mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 lg:gap-4">
                <Link
                    href={home.url()}
                    className="flex min-w-0 shrink-0 items-center gap-2 text-warm-brown lg:gap-2.5"
                >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-harvest-amber lg:h-9 lg:w-9">
                        <ShoppingBasket
                            className="h-4 w-4 lg:h-5 lg:w-5"
                            aria-hidden="true"
                        />
                    </span>
                    <span className="truncate font-headline text-title-md text-warm-brown lg:text-title-lg">
                        {appName || 'BahanBakuKolektif'}
                    </span>
                </Link>

                <nav
                    className="hidden items-center gap-8 md:flex"
                    aria-label="Navigasi utama"
                >
                    <a
                        href="#cara-kerja"
                        className="duration-state-change font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:text-amber-hover"
                    >
                        Cara Kerja
                    </a>
                    <a
                        href="#pool-aktif"
                        className="duration-state-change font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:text-amber-hover"
                    >
                        Pool Aktif
                    </a>
                    <a
                        href="#untuk-supplier"
                        className="duration-state-change font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:text-amber-hover"
                    >
                        Untuk Supplier
                    </a>
                </nav>

                <div className="flex shrink-0 items-center gap-2 lg:gap-3">
                    {isAuthenticated ? (
                        <Link
                            href={dashboard.url()}
                            className="duration-state-change inline-flex items-center justify-center gap-2 rounded bg-harvest-amber px-3 py-1.5 font-body text-label-sm text-on-harvest-amber transition-colors ease-state-change hover:bg-warm-brown hover:text-on-warm-brown focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber lg:px-5 lg:py-2.5 lg:text-label-lg"
                        >
                            Dashboard
                        </Link>
                    ) : (
                        <>
                            <Link
                                href={login.url()}
                                className="duration-state-change hidden items-center justify-center gap-2 rounded border border-warm-brown bg-transparent px-5 py-2.5 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-pale-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-brown sm:inline-flex"
                            >
                                Masuk
                            </Link>
                            <Link
                                href={register.url()}
                                className="duration-state-change inline-flex items-center justify-center gap-2 rounded bg-harvest-amber px-3 py-1.5 font-body text-label-sm text-on-harvest-amber transition-colors ease-state-change hover:bg-warm-brown hover:text-on-warm-brown focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber lg:px-5 lg:py-2.5 lg:text-label-lg"
                            >
                                Daftar
                            </Link>
                        </>
                    )}

                    <button
                        type="button"
                        aria-label="Buka menu navigasi"
                        aria-expanded={mobileMenuOpen}
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        className="duration-state-change inline-flex h-9 w-9 items-center justify-center rounded border border-card-border bg-light-surface-container-lowest text-warm-brown transition-colors ease-state-change hover:bg-pale-cream md:hidden"
                    >
                        {mobileMenuOpen ? (
                            <X className="h-4 w-4" aria-hidden="true" />
                        ) : (
                            <Menu className="h-4 w-4" aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>

            {mobileMenuOpen && (
                <nav
                    className="px-gutter-md flex flex-col gap-3 border-t border-card-border bg-pale-cream pt-2 pb-4 md:hidden"
                    aria-label="Navigasi mobile"
                >
                    <a
                        href="#cara-kerja"
                        onClick={() => setMobileMenuOpen(false)}
                        className="py-1.5 font-body text-label-lg text-warm-brown"
                    >
                        Cara Kerja
                    </a>
                    <a
                        href="#pool-aktif"
                        onClick={() => setMobileMenuOpen(false)}
                        className="py-1.5 font-body text-label-lg text-warm-brown"
                    >
                        Pool Aktif
                    </a>
                    <a
                        href="#untuk-supplier"
                        onClick={() => setMobileMenuOpen(false)}
                        className="py-1.5 font-body text-label-lg text-warm-brown"
                    >
                        Untuk Supplier
                    </a>
                    {!isAuthenticated && (
                        <Link
                            href={login.url()}
                            className="duration-state-change inline-flex w-full items-center justify-center rounded border border-warm-brown bg-transparent px-4 py-2 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-warm-cream"
                        >
                            Masuk
                        </Link>
                    )}
                </nav>
            )}
        </header>
    );
}
