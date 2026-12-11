import { Link, usePage } from '@inertiajs/react';
import { Bell, Menu, ShoppingBasket, Store, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import {
    type SupplierNavItem,
    getSupplierNavigation,
} from '@/config/supplier-navigation';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';

interface SupplierLayoutProps {
    businessName: string;
    unreadNotificationsCount: number;
    title?: string;
    description?: string;
    children: ReactNode;
}

function normalizePath(path: string): string {
    return path.split('?')[0]?.split('#')[0] || '/';
}

function isActivePath(href: string, currentPath: string): boolean {
    const target = normalizePath(href);

    if (target === currentPath) {
        return true;
    }

    return target !== '/' && currentPath.startsWith(`${target}/`);
}

interface NavItemLinkProps {
    item: SupplierNavItem;
    isActive: boolean;
    className: string;
    onNavigate?: () => void;
}

function NavItemLink({
    item,
    isActive,
    className,
    onNavigate,
}: NavItemLinkProps) {
    const Icon = item.icon;
    const content = (
        <>
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
            {item.badge && item.badge > 0 ? (
                <span className="ml-auto rounded-full bg-pool-red px-1.5 font-body text-label-sm text-white tabular-nums">
                    {item.badge}
                </span>
            ) : null}
        </>
    );

    if (item.method === 'post') {
        return (
            <Link
                href={item.href}
                method="post"
                as="button"
                type="button"
                onClick={onNavigate}
                aria-current={isActive ? 'page' : undefined}
                className={className}
            >
                {content}
            </Link>
        );
    }

    return (
        <Link
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? 'page' : undefined}
            className={className}
        >
            {content}
        </Link>
    );
}

export function SupplierLayout({
    businessName,
    unreadNotificationsCount,
    title,
    description,
    children,
}: SupplierLayoutProps) {
    const { url } = usePage();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const activePath = normalizePath(url);
    const navigation = getSupplierNavigation(unreadNotificationsCount);

    useEffect(() => {
        setIsMenuOpen(false);
    }, [url]);

    return (
        <div className="flex min-h-screen flex-col bg-warm-cream font-body text-warm-brown antialiased">
            <header className="sticky top-0 z-30 border-b border-card-border bg-pale-cream">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                        <Link
                            href={supplier.dashboard.url()}
                            className="flex size-9 shrink-0 items-center justify-center rounded bg-harvest-amber text-on-harvest-amber focus:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown"
                            aria-label="Dashboard Supplier"
                        >
                            <ShoppingBasket
                                className="size-5"
                                aria-hidden="true"
                            />
                        </Link>
                        <div className="min-w-0">
                            <p className="truncate font-headline text-title-md">
                                {businessName}
                            </p>
                            <p className="hidden font-body text-label-sm text-light-on-surface-variant sm:block">
                                Portal Supplier
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <Link
                            href={supplier.notifications.index.url()}
                            aria-label={`Notifikasi (${unreadNotificationsCount} belum dibaca)`}
                            className="relative flex size-9 items-center justify-center rounded-full border border-card-border bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                        >
                            <Bell
                                className="size-4 sm:size-5"
                                aria-hidden="true"
                            />
                            {unreadNotificationsCount > 0 ? (
                                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pool-red px-1 font-body text-label-sm text-white tabular-nums">
                                    {unreadNotificationsCount}
                                </span>
                            ) : null}
                        </Link>

                        <Link
                            href={supplier.profile.show.url()}
                            className="duration-state-change hidden items-center gap-2 rounded-md border border-card-border bg-light-surface-container-lowest px-3 py-2 font-body text-label-lg transition-colors ease-state-change hover:bg-warm-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber md:inline-flex"
                        >
                            <Store className="size-4" aria-hidden="true" />
                            <span>Profil Usaha</span>
                        </Link>

                        <button
                            type="button"
                            aria-label={isMenuOpen ? 'Tutup menu' : 'Buka menu'}
                            aria-expanded={isMenuOpen}
                            onClick={() => setIsMenuOpen((open) => !open)}
                            className="flex size-9 items-center justify-center rounded-md border border-card-border bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber md:hidden"
                        >
                            {isMenuOpen ? (
                                <X className="size-5" aria-hidden="true" />
                            ) : (
                                <Menu className="size-5" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>

                <nav
                    aria-label="Navigasi Supplier"
                    className="hidden border-t border-card-border/70 md:block"
                >
                    <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-1 px-6 py-2">
                        {navigation.map((item) => (
                            <NavItemLink
                                key={item.label}
                                item={item}
                                isActive={isActivePath(item.href, activePath)}
                                className={cn(
                                    'duration-state-change inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-body text-label-lg transition-colors ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber',
                                    isActivePath(item.href, activePath)
                                        ? 'bg-harvest-amber/15 text-warm-brown'
                                        : 'text-light-on-surface-variant hover:bg-warm-cream hover:text-warm-brown',
                                )}
                            />
                        ))}
                    </div>
                </nav>

                {isMenuOpen ? (
                    <nav
                        aria-label="Navigasi Supplier Mobile"
                        className="border-t border-card-border/70 md:hidden"
                    >
                        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-1 px-4 py-3 sm:grid-cols-3 sm:px-6">
                            {navigation.map((item) => (
                                <NavItemLink
                                    key={item.label}
                                    item={item}
                                    isActive={isActivePath(
                                        item.href,
                                        activePath,
                                    )}
                                    onNavigate={() => setIsMenuOpen(false)}
                                    className={cn(
                                        'duration-state-change flex items-center gap-2 rounded-md px-3 py-2 font-body text-body-sm transition-colors ease-state-change',
                                        isActivePath(item.href, activePath)
                                            ? 'bg-harvest-amber/15 text-warm-brown'
                                            : 'text-light-on-surface-variant hover:bg-warm-cream hover:text-warm-brown',
                                    )}
                                />
                            ))}
                            <Link
                                href={supplier.profile.show.url()}
                                onClick={() => setIsMenuOpen(false)}
                                className="flex items-center gap-2 rounded-md px-3 py-2 font-body text-body-sm text-light-on-surface-variant hover:bg-warm-cream hover:text-warm-brown md:hidden"
                            >
                                <Store className="size-4" aria-hidden="true" />
                                <span>Profil Usaha</span>
                            </Link>
                        </div>
                    </nav>
                ) : null}
            </header>

            <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-5 sm:gap-6 sm:px-6 sm:py-8">
                {title ? (
                    <section className="flex flex-col gap-1">
                        <h1 className="font-headline text-headline-lg-mobile text-warm-brown sm:text-headline-lg">
                            {title}
                        </h1>
                        {description ? (
                            <p className="font-body text-body-sm text-light-on-surface-variant sm:text-body-lg">
                                {description}
                            </p>
                        ) : null}
                    </section>
                ) : null}

                {children}
            </main>
        </div>
    );
}
