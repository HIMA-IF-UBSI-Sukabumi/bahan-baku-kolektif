import { Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Bell,
    Layers,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    RotateCcw,
    Route,
    ShoppingBasket,
    Store,
    Truck,
    Wallet,
    X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import supplier from '@/routes/supplier';

interface SupplierLayoutProps {
    title: string;
    businessName: string;
    unreadNotificationsCount: number;
    retryDecisionCount?: number;
    avatarUrl?: string | null;
    headerAction?: ReactNode;
    headerActionClassName?: string;
    headerBack?: { href: string; label: string };
    compactMobileHeader?: boolean;
    hideMobileTitle?: boolean;
    children: ReactNode;
}

interface NavItem {
    label: string;
    href: string;
    icon: typeof LayoutDashboard;
    badge?: number;
    method?: 'post';
    neverActive?: boolean;
}

function navItems(retryDecisionCount: number): NavItem[] {
    return [
        {
            label: 'Dashboard',
            href: supplier.dashboard.url(),
            icon: LayoutDashboard,
        },
        {
            label: 'Produk Saya',
            href: supplier.products.index.url(),
            icon: Package,
        },
        {
            label: 'Pool Saya',
            href: supplier.pools.index.url(),
            icon: Layers,
        },
        {
            label: 'Pengiriman',
            href: supplier.deliveries.index.url(),
            icon: Truck,
        },
        {
            label: 'Keputusan Kirim Ulang',
            href: supplier.retryDecisions.index.url(),
            icon: RotateCcw,
            badge: retryDecisionCount,
        },
        {
            label: 'Kurir Saya',
            href: supplier.couriers.index.url(),
            icon: Route,
        },
        {
            label: 'Payout',
            href: supplier.payouts.index.url(),
            icon: Wallet,
        },
        {
            label: 'Profil Usaha',
            href: supplier.profile.show.url(),
            icon: Store,
        },
    ];
}

function normalizePath(path: string): string {
    return path.split('?')[0]?.split('#')[0] || '/';
}

function isActive(href: string, currentPath: string): boolean {
    const target = normalizePath(href);

    if (target === currentPath) {
        return true;
    }

    return target !== '/' && currentPath.startsWith(`${target}/`);
}

function initials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

function avatarSource(name: string, avatarUrl?: string | null): string {
    if (avatarUrl) {
        return avatarUrl;
    }

    const label = initials(name) || 'S';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="#FEF3C7"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Inter,sans-serif" font-size="24" font-weight="700" fill="#78350F">${label}</text></svg>`;

    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

interface NavLinkProps {
    item: NavItem;
    active: boolean;
    className: string;
    onNavigate?: () => void;
}

function NavLink({ item, active, className, onNavigate }: NavLinkProps) {
    const Icon = item.icon;

    const content = (
        <>
            <Icon
                className={cn(
                    'size-4 shrink-0',
                    active ? 'text-amber-accent' : 'text-on-warm-brown/80',
                )}
                aria-hidden="true"
            />
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.badge && item.badge > 0 ? (
                <span className="shrink-0 rounded-full bg-pool-red px-2 py-0.5 font-body text-label-sm text-light-on-tertiary tabular-nums">
                    {item.badge}
                </span>
            ) : null}
        </>
    );

    return (
        <Link
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={className}
        >
            {content}
        </Link>
    );
}

function Sidebar({
    items,
    activePath,
    onNavigate,
}: {
    items: NavItem[];
    activePath: string;
    onNavigate?: () => void;
}) {
    const itemActive = (item: NavItem): boolean =>
        item.neverActive !== true && isActive(item.href, activePath);

    return (
        <div className="flex h-full w-72 flex-col justify-between bg-warm-brown text-on-warm-brown">
            <div className="flex flex-col">
                <div className="flex items-center gap-2.5 border-b border-amber-hover/40 px-5 py-5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded bg-harvest-amber text-on-harvest-amber">
                        <ShoppingBasket className="size-4" aria-hidden="true" />
                    </span>
                    <div className="flex min-w-0 flex-col">
                        <span className="truncate font-headline text-title-md">
                            BahanBakuKolektif
                        </span>
                        <span className="font-body text-label-sm text-amber-accent">
                            Portal Supplier
                        </span>
                    </div>
                </div>

                <nav
                    aria-label="Navigasi Supplier"
                    className="flex flex-col gap-1 py-4"
                >
                    {items.map((item) => (
                        <NavLink
                            key={item.label}
                            item={item}
                            active={itemActive(item)}
                            onNavigate={onNavigate}
                            className={cn(
                                'duration-state-change flex items-center gap-3 border-l-4 px-5 py-3 font-body text-label-lg transition-colors ease-state-change',
                                itemActive(item)
                                    ? 'border-amber-accent bg-amber-hover/40 text-on-warm-brown'
                                    : 'border-transparent text-on-warm-brown hover:bg-amber-hover/30',
                            )}
                        />
                    ))}
                </nav>
            </div>

            <div className="border-t border-amber-hover/40 p-4">
                <Link
                    href={logout.url()}
                    method="post"
                    as="button"
                    onClick={onNavigate}
                    className="duration-state-change flex w-full items-center gap-3 rounded px-3 py-2.5 text-left font-body text-label-lg text-on-warm-brown transition-colors ease-state-change hover:bg-amber-hover/30"
                >
                    <LogOut className="size-4" aria-hidden="true" />
                    <span>Keluar</span>
                </Link>
            </div>
        </div>
    );
}

export function SupplierLayout({
    title,
    businessName,
    unreadNotificationsCount,
    retryDecisionCount = 0,
    avatarUrl,
    headerAction,
    headerActionClassName,
    headerBack,
    compactMobileHeader = false,
    hideMobileTitle = false,
    children,
}: SupplierLayoutProps) {
    const { url } = usePage();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const activePath = normalizePath(url);
    const items = navItems(retryDecisionCount);
    const avatar = avatarSource(businessName, avatarUrl);

    useEffect(() => {
        setIsMenuOpen(false);
    }, [url]);

    return (
        <div className="flex min-h-screen flex-col bg-warm-cream font-body text-warm-brown antialiased lg:flex-row">
            <aside className="hidden w-72 shrink-0 lg:flex">
                <Sidebar items={items} activePath={activePath} />
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 border-b border-card-border bg-pale-cream">
                    <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-6 lg:py-3.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <button
                                type="button"
                                aria-label="Buka menu supplier"
                                aria-expanded={isMenuOpen}
                                onClick={() => setIsMenuOpen(true)}
                                className="flex size-9 shrink-0 items-center justify-center rounded border border-card-border bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber lg:hidden"
                            >
                                <Menu className="size-5" aria-hidden="true" />
                            </button>
                            {headerBack ? (
                                <Link
                                    href={headerBack.href}
                                    className="inline-flex items-center gap-1 font-body text-label-lg text-light-on-surface-variant hover:text-warm-brown"
                                >
                                    <ArrowLeft
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span>{headerBack.label}</span>
                                </Link>
                            ) : null}
                            <h1
                                className={cn(
                                    'min-w-0 font-headline text-title-lg leading-6 wrap-break-word text-warm-brown lg:text-headline-md lg:leading-10',
                                    hideMobileTitle && 'hidden lg:block',
                                )}
                            >
                                {title}
                            </h1>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5">
                            {headerAction ? (
                                <span
                                    className={cn(
                                        headerActionClassName ?? 'lg:hidden',
                                    )}
                                >
                                    {headerAction}
                                </span>
                            ) : null}
                            <div
                                className={cn(
                                    'flex items-center gap-2.5',
                                    compactMobileHeader && 'hidden lg:flex',
                                )}
                            >
                                <Link
                                    href={supplier.notifications.index.url()}
                                    aria-label={`Notifikasi (${unreadNotificationsCount} belum dibaca)`}
                                    className="relative flex size-9 items-center justify-center rounded-full border border-card-border bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber lg:size-10"
                                >
                                    <Bell
                                        className="size-4 lg:size-5"
                                        aria-hidden="true"
                                    />
                                    {unreadNotificationsCount > 0 ? (
                                        <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pool-red px-1 font-body text-label-sm text-light-on-tertiary tabular-nums lg:h-5 lg:min-w-5">
                                            {unreadNotificationsCount}
                                        </span>
                                    ) : null}
                                </Link>

                                <div className="flex items-center gap-2.5 rounded-full border border-card-border bg-light-surface-container-lowest py-1 pr-3 pl-1.5">
                                    <img
                                        src={avatar}
                                        alt={businessName}
                                        className="size-7 shrink-0 rounded-full border border-card-border object-cover lg:size-7"
                                    />
                                    <span className="hidden truncate font-body text-label-lg text-warm-brown lg:block">
                                        {businessName}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="flex flex-1 flex-col gap-4 px-4 py-4 lg:gap-6 lg:p-6">
                    {children}
                </main>
            </div>

            {isMenuOpen ? (
                <div
                    className="fixed inset-0 z-50 flex bg-light-scrim/60 lg:hidden"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menu Supplier"
                    onClick={() => setIsMenuOpen(false)}
                >
                    <aside
                        className="h-full w-72"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="relative h-full">
                            <button
                                type="button"
                                aria-label="Tutup menu"
                                onClick={() => setIsMenuOpen(false)}
                                className="absolute top-5 right-4 z-10 text-on-warm-brown"
                            >
                                <X className="size-5" aria-hidden="true" />
                            </button>
                            <Sidebar
                                items={items}
                                activePath={activePath}
                                onNavigate={() => setIsMenuOpen(false)}
                            />
                        </div>
                    </aside>
                </div>
            ) : null}
        </div>
    );
}
