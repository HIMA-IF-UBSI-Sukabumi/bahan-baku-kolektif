import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Bell,
    BriefcaseBusiness,
    ChevronDown,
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
    User,
    Wallet,
    X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import supplier from '@/routes/supplier';
import {
    index as notificationsIndex,
    read as readNotification,
} from '@/routes/supplier/notifications';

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
    const { url, props } = usePage();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isAccountOpen, setIsAccountOpen] = useState(false);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const accountRef = useRef<HTMLDivElement>(null);
    const notificationRef = useRef<HTMLDivElement>(null);
    const activePath = normalizePath(url);
    const items = navItems(retryDecisionCount);
    const user = props.auth.user;
    const userName = user?.name ?? 'Supplier';
    const userEmail = user?.email ?? '';
    const userAvatar =
        typeof user?.avatar_url === 'string' ? user.avatar_url : null;
    const recentNotifications = props.recentNotifications ?? [];
    const unreadCount =
        props.auth.unreadNotificationsCount ?? unreadNotificationsCount;
    const isProfileActive =
        activePath === normalizePath(supplier.profile.show.url());

    useEffect(() => {
        setIsMenuOpen(false);
        setIsAccountOpen(false);
        setIsNotificationOpen(false);
    }, [url]);

    useEffect(() => {
        if (!isAccountOpen) {
            return;
        }

        const handlePointerDown = (event: MouseEvent): void => {
            if (
                accountRef.current &&
                !accountRef.current.contains(event.target as Node)
            ) {
                setIsAccountOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                setIsAccountOpen(false);
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isAccountOpen]);

    useEffect(() => {
        if (!isNotificationOpen) {
            return;
        }

        const handlePointerDown = (event: MouseEvent): void => {
            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target as Node)
            ) {
                setIsNotificationOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                setIsNotificationOpen(false);
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isNotificationOpen]);

    const openNotification = (id: string, isRead: boolean): void => {
        setIsNotificationOpen(false);

        if (!isRead) {
            router.patch(readNotification.url(id), undefined, {
                preserveScroll: true,
            });
        }
    };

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
                                <div ref={notificationRef} className="relative">
                                    <Link
                                        href={notificationsIndex.url()}
                                        aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
                                        className="relative flex size-9 items-center justify-center rounded-full border border-card-border bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber md:hidden lg:size-10"
                                    >
                                        <Bell
                                            className="size-4 lg:size-5"
                                            aria-hidden="true"
                                        />
                                        {unreadCount > 0 ? (
                                            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pool-red px-1 font-body text-label-sm text-light-on-tertiary tabular-nums lg:h-5 lg:min-w-5">
                                                {unreadCount}
                                            </span>
                                        ) : null}
                                    </Link>
                                    <button
                                        type="button"
                                        aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
                                        aria-haspopup="dialog"
                                        aria-expanded={isNotificationOpen}
                                        onClick={() =>
                                            setIsNotificationOpen(
                                                (open) => !open,
                                            )
                                        }
                                        className="relative hidden size-9 items-center justify-center rounded-full border border-card-border bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber md:flex lg:size-10"
                                    >
                                        <Bell
                                            className="size-4 lg:size-5"
                                            aria-hidden="true"
                                        />
                                        {unreadCount > 0 ? (
                                            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pool-red px-1 font-body text-label-sm text-light-on-tertiary tabular-nums lg:h-5 lg:min-w-5">
                                                {unreadCount}
                                            </span>
                                        ) : null}
                                    </button>

                                    {isNotificationOpen ? (
                                        <section
                                            role="dialog"
                                            aria-label="Notifikasi terbaru"
                                            className="absolute right-0 z-40 mt-2 hidden w-96 max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border border-card-border bg-light-surface-container-lowest shadow-lg md:block"
                                        >
                                            <div className="flex items-center justify-between border-b border-card-border bg-pale-cream px-4 py-3">
                                                <h2 className="font-headline text-title-md text-warm-brown">
                                                    Notifikasi Terbaru
                                                </h2>
                                                <span className="font-body text-label-sm text-pool-red tabular-nums">
                                                    {unreadCount} belum dibaca
                                                </span>
                                            </div>
                                            {recentNotifications.length > 0 ? (
                                                <ul className="divide-y divide-card-border">
                                                    {recentNotifications.map(
                                                        (notification) => (
                                                            <li
                                                                key={
                                                                    notification.id
                                                                }
                                                            >
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openNotification(
                                                                            notification.id,
                                                                            notification.isRead,
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-pale-cream focus-visible:ring-2 focus-visible:ring-harvest-amber focus-visible:ring-inset',
                                                                        notification.isRead
                                                                            ? 'bg-light-surface-container-lowest'
                                                                            : 'bg-pale-cream',
                                                                    )}
                                                                >
                                                                    {!notification.isRead ? (
                                                                        <span
                                                                            className="mt-1 size-2 shrink-0 rounded-full bg-harvest-amber"
                                                                            aria-hidden="true"
                                                                        />
                                                                    ) : null}
                                                                    <span className="flex min-w-0 flex-col gap-0.5">
                                                                        <span className="font-body text-label-lg text-warm-brown">
                                                                            {
                                                                                notification.title
                                                                            }
                                                                        </span>
                                                                        <span className="line-clamp-2 font-body text-body-sm text-light-on-surface-variant">
                                                                            {
                                                                                notification.message
                                                                            }
                                                                        </span>
                                                                    </span>
                                                                </button>
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            ) : (
                                                <p className="px-4 py-6 text-center font-body text-body-sm text-light-on-surface-variant">
                                                    Belum ada notifikasi.
                                                </p>
                                            )}
                                            <Link
                                                href={notificationsIndex.url()}
                                                onClick={() =>
                                                    setIsNotificationOpen(false)
                                                }
                                                className="block border-t border-card-border bg-pale-cream px-4 py-3 text-center font-body text-label-lg text-amber-hover hover:underline"
                                            >
                                                Lihat semua notifikasi
                                            </Link>
                                        </section>
                                    ) : null}
                                </div>

                                <div ref={accountRef} className="relative">
                                    <button
                                        type="button"
                                        aria-haspopup="menu"
                                        aria-expanded={isAccountOpen}
                                        aria-label={`Menu Akun ${userName}`}
                                        onClick={() =>
                                            setIsAccountOpen((open) => !open)
                                        }
                                        className={cn(
                                            'duration-state-change flex cursor-pointer items-center gap-1 rounded-full border p-1 transition-all ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber sm:gap-2.5 sm:py-1 sm:pr-3 sm:pl-1.5',
                                            isProfileActive
                                                ? 'border-harvest-amber/50 bg-harvest-amber/15 ring-1 ring-harvest-amber/40'
                                                : 'border-card-border bg-light-surface-container-lowest hover:bg-warm-cream',
                                        )}
                                    >
                                        {userAvatar ? (
                                            <img
                                                src={userAvatar}
                                                alt={userName}
                                                className="size-7 shrink-0 rounded-full border border-card-border object-cover"
                                            />
                                        ) : (
                                            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-card-border bg-light-primary-container font-body text-label-sm text-warm-brown">
                                                {initials(userName)}
                                            </span>
                                        )}
                                        <span className="hidden font-body text-label-lg whitespace-nowrap text-warm-brown sm:inline">
                                            {userName}
                                        </span>
                                        <ChevronDown
                                            className={cn(
                                                'duration-state-change size-4 transition-transform ease-state-change',
                                                isProfileActive
                                                    ? 'text-harvest-amber'
                                                    : 'text-warm-brown',
                                                isAccountOpen && 'rotate-180',
                                            )}
                                            aria-hidden="true"
                                        />
                                    </button>

                                    {isAccountOpen ? (
                                        <div
                                            role="menu"
                                            aria-label="Menu Akun Supplier"
                                            className="absolute right-0 z-40 mt-2 flex w-56 flex-col rounded-lg border border-card-border bg-light-surface-container-lowest py-1.5 shadow-md"
                                        >
                                            <div className="border-b border-card-border px-4 py-2">
                                                <p className="truncate font-body text-label-lg text-warm-brown">
                                                    {userName}
                                                </p>
                                                {userEmail ? (
                                                    <p className="truncate font-body text-body-sm text-light-on-surface-variant">
                                                        {userEmail}
                                                    </p>
                                                ) : null}
                                            </div>

                                            <div className="flex flex-col gap-0.5 px-1.5 pt-1">
                                                <Link
                                                    href={supplier.profile.show.url()}
                                                    role="menuitem"
                                                    onClick={() =>
                                                        setIsAccountOpen(false)
                                                    }
                                                    className="flex items-center gap-2.5 rounded px-2.5 py-2 text-left font-body text-body-sm text-warm-brown hover:bg-pale-cream"
                                                >
                                                    <User
                                                        className="size-4 text-warm-brown"
                                                        aria-hidden="true"
                                                    />
                                                    Profil
                                                </Link>
                                                <Link
                                                    href={supplier.profile.show.url(
                                                        {
                                                            query: {
                                                                tab: 'business',
                                                            },
                                                        },
                                                    )}
                                                    role="menuitem"
                                                    onClick={() =>
                                                        setIsAccountOpen(false)
                                                    }
                                                    className="flex items-center gap-2.5 rounded px-2.5 py-2 text-left font-body text-body-sm text-warm-brown hover:bg-pale-cream"
                                                >
                                                    <BriefcaseBusiness
                                                        className="size-4 text-warm-brown"
                                                        aria-hidden="true"
                                                    />
                                                    Profil Business
                                                </Link>
                                            </div>

                                            <div className="my-1 border-t border-card-border" />

                                            <Link
                                                href={logout.url()}
                                                method="post"
                                                as="button"
                                                role="menuitem"
                                                onClick={() =>
                                                    setIsAccountOpen(false)
                                                }
                                                className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2 text-left font-body text-body-sm text-danger-red hover:bg-light-tertiary-container"
                                            >
                                                <LogOut
                                                    className="size-4 text-danger-red"
                                                    aria-hidden="true"
                                                />
                                                Keluar
                                            </Link>
                                        </div>
                                    ) : null}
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
