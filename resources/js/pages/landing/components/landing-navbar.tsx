import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Menu, ShoppingBasket, X } from 'lucide-react';
import { home, login, register } from '@/routes';

interface LandingNavbarProps {
    appName: string;
    isAuthenticated: boolean;
    dashboardHref: string;
    authenticatedHref: string;
    authenticatedLabel: string;
}

const NAV_LINKS = [
    { href: '#cara-kerja', label: 'Cara Kerja' },
    { href: '#pool-aktif', label: 'Pool Aktif' },
    { href: '#untuk-supplier', label: 'Untuk Supplier' },
] as const;

export function LandingNavbar({
    appName,
    isAuthenticated,
    dashboardHref,
    authenticatedHref,
    authenticatedLabel,
}: LandingNavbarProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-40 border-b border-card-border bg-warm-cream">
            <div className="mx-auto flex h-16 items-center justify-between gap-2 px-4 lg:max-w-7xl lg:gap-4 lg:px-6">
                <Link
                    href={home.url()}
                    className="flex min-w-0 items-center gap-2 text-warm-brown lg:gap-2.5"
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
                    {NAV_LINKS.map(({ href, label }) => (
                        <a
                            key={href}
                            href={href}
                            className="duration-state-change font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:text-amber-hover"
                        >
                            {label}
                        </a>
                    ))}
                </nav>

                <div className="flex shrink-0 items-center gap-2 lg:gap-3">
                    {isAuthenticated ? (
                        <Link
                            href={dashboardHref}
                            href={authenticatedHref}
                            className="duration-state-change inline-flex items-center justify-center gap-2 rounded bg-harvest-amber px-3 py-1.5 font-body text-label-sm text-on-harvest-amber transition-colors ease-state-change hover:bg-warm-brown hover:text-on-warm-brown focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-harvest-amber lg:px-5 lg:py-2.5 lg:text-label-lg"
                        >
                            {authenticatedLabel}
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
                    className="flex flex-col gap-3 border-t border-card-border bg-pale-cream px-4 pt-2 pb-4 md:hidden"
                    aria-label="Navigasi mobile"
                >
                    {NAV_LINKS.map(({ href, label }) => (
                        <a
                            key={href}
                            href={href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="py-1.5 font-body text-label-lg text-warm-brown"
                        >
                            {label}
                        </a>
                    ))}
                    {!isAuthenticated && (
                        <Link
                            href={login.url()}
                            onClick={() => setMobileMenuOpen(false)}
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
