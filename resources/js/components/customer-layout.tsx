import { Link, router, usePage } from '@inertiajs/react';
import { Bell, ChevronDown, LogOut, ShoppingBasket } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import {
    type CustomerNavItem,
    customerAccountNavigation,
    customerNavigation,
} from '@/config/customer-navigation';
import { cn } from '@/lib/utils';
import { home, logout } from '@/routes';
import { index as notificationsIndex, read as readNotification } from '@/routes/customer/notifications';

interface CustomerLayoutProps {
    title?: string;
    description?: string;
    notificationCount?: number;
    activeHref?: string;
    onPlaceholderNavigate?: (item: CustomerNavItem) => void;
    children: ReactNode;
}

function normalizePath(path: string): string {
    return path.split('?')[0]?.split('#')[0] || '/';
}

function isActivePath(
    href: string,
    currentPath: string,
    activeHref?: string,
): boolean {
    if (activeHref) {
        return href === activeHref;
    }

    if (href.startsWith('#')) {
        return false;
    }

    const target = normalizePath(href);

    if (target === currentPath) {
        return true;
    }

    return target !== '/' && currentPath.startsWith(`${target}/`);
}

function getInitials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

interface NavLinkItemProps {
    item: CustomerNavItem;
    isActive: boolean;
    className: string;
    onSelect?: () => void;
    onPlaceholderNavigate?: (item: CustomerNavItem) => void;
    role?: 'menuitem';
    children: ReactNode;
}

function NavLinkItem({
    item,
    isActive,
    className,
    onSelect,
    onPlaceholderNavigate,
    role,
    children,
}: NavLinkItemProps) {
    if (item.href.startsWith('#')) {
        return (
            <a
                href={item.href}
                role={role}
                aria-current={isActive ? 'page' : undefined}
                onClick={(event) => {
                    if (onPlaceholderNavigate) {
                        event.preventDefault();
                        onPlaceholderNavigate(item);
                    }

                    onSelect?.();
                }}
                className={className}
            >
                {children}
            </a>
        );
    }

    return (
        <Link
            href={item.href}
            role={role}
            aria-current={isActive ? 'page' : undefined}
            onClick={(event) => {
                if (isActive) {
                    event.preventDefault();
                }

                onSelect?.();
            }}
            className={className}
        >
            {children}
        </Link>
    );
}

function DropdownNavItem({
    item,
    isActive,
    onPlaceholderNavigate,
    onClose,
}: {
    item: CustomerNavItem;
    isActive: boolean;
    onPlaceholderNavigate?: (item: CustomerNavItem) => void;
    onClose: () => void;
}) {
    const Icon = item.icon;

    return (
        <NavLinkItem
            item={item}
            isActive={isActive}
            role="menuitem"
            onPlaceholderNavigate={onPlaceholderNavigate}
            onSelect={onClose}
            className={cn(
                'flex items-center gap-2.5 rounded-md px-3 py-2 font-body text-body-sm transition-colors duration-state-change ease-state-change',
                isActive
                    ? 'bg-harvest-amber/15 font-medium text-warm-brown'
                    : 'text-warm-brown hover:bg-pale-cream',
            )}
        >
            <Icon
                className={cn(
                    'size-4 shrink-0',
                    isActive ? 'text-harvest-amber' : 'text-warm-brown',
                )}
                aria-hidden="true"
            />
            <span>{item.label}</span>
            {isActive ? (
                <span
                    className="ml-auto size-1.5 rounded-full bg-harvest-amber"
                    aria-hidden="true"
                />
            ) : null}
        </NavLinkItem>
    );
}

export function CustomerLayout({
    title,
    description,
    notificationCount = 0,
    activeHref,
    onPlaceholderNavigate,
    children,
}: CustomerLayoutProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const menuContainerRef = useRef<HTMLDivElement>(null);
    const notificationContainerRef = useRef<HTMLDivElement>(null);
    const notificationButtonRef = useRef<HTMLButtonElement>(null);
    const { url, props } = usePage();

    const activePath = normalizePath(url);
    const user = props.auth.user;
    const recentNotifications = props.recentNotifications;
    const unreadNotificationCount = props.unreadNotificationsCount
        ?? notificationCount
        ?? props.auth.unreadNotificationsCount;
    const userName = user?.name ?? 'Customer';
    const userEmail = user?.email ?? '';
    const userAvatar =
        typeof user?.avatar_url === 'string' ? user.avatar_url : null;
    const isAccountMenuActive = customerAccountNavigation.some((item) =>
        isActivePath(item.href, activePath, activeHref),
    );

    useEffect(() => {
        if (!isMenuOpen) {
            return;
        }

        const handlePointerDown = (event: MouseEvent): void => {
            if (
                menuContainerRef.current &&
                !menuContainerRef.current.contains(event.target as Node)
            ) {
                setIsMenuOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isMenuOpen]);

    useEffect(() => {
        if (!isNotificationOpen) {
            return;
        }

        const handlePointerDown = (event: MouseEvent): void => {
            if (
                notificationContainerRef.current &&
                !notificationContainerRef.current.contains(event.target as Node)
            ) {
                setIsNotificationOpen(false);
                notificationButtonRef.current?.focus();
            }
        };
        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                setIsNotificationOpen(false);
                notificationButtonRef.current?.focus();
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isNotificationOpen]);

    const openNotification = (notificationId: string, url: string | null, isRead: boolean): void => {
        setIsNotificationOpen(false);

        if (!url) {
            if (!isRead) {
                router.patch(readNotification.url(notificationId), {}, { preserveScroll: true });
            }

            return;
        }

        if (isRead) {
            router.visit(url);

            return;
        }

        router.patch(readNotification.url(notificationId), {}, {
            preserveScroll: true,
            onSuccess: () => router.visit(url),
        });
    };

    return (
        <div className="flex min-h-screen flex-col bg-warm-cream font-body text-warm-brown antialiased">
            <header className="sticky top-0 z-30 border-b border-card-border bg-pale-cream">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-3.5">
                    <div className="flex min-w-0 items-center gap-8">
                        <Link
                            href={home.url()}
                            className="flex min-w-0 items-center gap-2 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber sm:gap-2.5"
                        >
                            <span className="flex size-8 shrink-0 items-center justify-center rounded bg-harvest-amber text-on-harvest-amber sm:size-9">
                                <ShoppingBasket
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <span className="truncate font-headline text-title-md text-warm-brown">
                                BahanBakuKolektif
                            </span>
                        </Link>

                        <nav
                            aria-label="Navigasi Customer"
                            className="hidden items-center gap-2 md:flex"
                        >
                            {customerNavigation.map((item) => {
                                const Icon = item.icon;
                                const isActive = isActivePath(
                                    item.href,
                                    activePath,
                                    activeHref,
                                );

                                return (
                                    <NavLinkItem
                                        key={item.label}
                                        item={item}
                                        isActive={isActive}
                                        onPlaceholderNavigate={
                                            onPlaceholderNavigate
                                        }
                                        className={cn(
                                            'inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-body text-label-lg transition-all duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber',
                                            isActive
                                                ? 'bg-harvest-amber/15 text-warm-brown ring-1 ring-harvest-amber/40'
                                                : 'text-light-on-surface-variant hover:bg-warm-cream hover:text-warm-brown',
                                        )}
                                    >
                                        <Icon
                                            className={cn(
                                                'size-4 shrink-0',
                                                isActive
                                                    ? 'text-harvest-amber'
                                                    : 'text-light-on-surface-variant',
                                            )}
                                            aria-hidden="true"
                                        />
                                        <span>{item.label}</span>
                                    </NavLinkItem>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <div ref={notificationContainerRef} className="relative">
                            <Link
                                href={notificationsIndex.url()}
                                aria-label={`Notifikasi (${unreadNotificationCount} belum dibaca)`}
                                className="relative flex size-9 shrink-0 items-center justify-center rounded-full border border-card-border bg-light-surface-container-lowest text-warm-brown transition-colors duration-state-change ease-state-change hover:bg-warm-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber md:hidden sm:size-10"
                            >
                                <Bell className="size-4 sm:size-5" aria-hidden="true" />
                                {unreadNotificationCount > 0 ? (
                                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pool-red px-1 font-body text-label-sm text-light-on-tertiary tabular-nums sm:h-5 sm:min-w-5">
                                        {unreadNotificationCount}
                                    </span>
                                ) : null}
                            </Link>
                            <button
                                ref={notificationButtonRef}
                                type="button"
                                aria-label={`Notifikasi (${unreadNotificationCount} belum dibaca)`}
                                aria-haspopup="dialog"
                                aria-expanded={isNotificationOpen}
                                onClick={() => setIsNotificationOpen((open) => !open)}
                                className="relative hidden size-9 shrink-0 items-center justify-center rounded-full border border-card-border bg-light-surface-container-lowest text-warm-brown transition-colors duration-state-change ease-state-change hover:bg-warm-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber md:flex sm:size-10"
                            >
                                <Bell className="size-4 sm:size-5" aria-hidden="true" />
                                {unreadNotificationCount > 0 ? (
                                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-pool-red px-1 font-body text-label-sm text-light-on-tertiary tabular-nums sm:h-5 sm:min-w-5">
                                        {unreadNotificationCount}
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
                                        <h2 className="font-headline text-title-md text-warm-brown">Notifikasi Terbaru</h2>
                                        <span className="font-body text-label-sm tabular-nums text-pool-red">
                                            {unreadNotificationCount} belum dibaca
                                        </span>
                                    </div>
                                    {recentNotifications.length > 0 ? (
                                        <ul className="divide-y divide-card-border">
                                            {recentNotifications.map((notification) => (
                                                <li key={notification.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() => openNotification(notification.id, notification.url, notification.isRead)}
                                                        className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-pale-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-harvest-amber ${notification.isRead ? 'bg-light-surface-container-lowest' : 'bg-pale-cream'}`}
                                                    >
                                                        {!notification.isRead ? (
                                                            <span className="mt-1 size-2 shrink-0 rounded-full bg-harvest-amber" aria-hidden="true" />
                                                        ) : null}
                                                        <span className="flex min-w-0 flex-col gap-0.5">
                                                            <span className="font-body text-label-lg text-warm-brown">{notification.title}</span>
                                                            <span className="line-clamp-2 font-body text-body-sm text-light-on-surface-variant">{notification.message}</span>
                                                        </span>
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="px-4 py-6 text-center font-body text-body-sm text-light-on-surface-variant">
                                            Belum ada notifikasi.
                                        </p>
                                    )}
                                    <Link
                                        href={notificationsIndex.url()}
                                        onClick={() => setIsNotificationOpen(false)}
                                        className="block border-t border-card-border bg-pale-cream px-4 py-3 text-center font-body text-label-lg text-amber-hover hover:underline"
                                    >
                                        Lihat semua notifikasi
                                    </Link>
                                </section>
                            ) : null}
                        </div>

                        <div ref={menuContainerRef} className="relative">
                            <button
                                type="button"
                                aria-haspopup="menu"
                                aria-expanded={isMenuOpen}
                                aria-label={`Menu Akun ${userName}`}
                                onClick={() =>
                                    setIsMenuOpen((previous) => !previous)
                                }
                                className={cn(
                                    'flex cursor-pointer items-center gap-1 rounded-full border p-1 transition-all duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber sm:gap-2.5 sm:py-1 sm:pr-3 sm:pl-1.5',
                                    isAccountMenuActive
                                        ? 'border-harvest-amber/50 bg-harvest-amber/15 ring-1 ring-harvest-amber/40'
                                        : 'border-card-border bg-light-surface-container-lowest hover:bg-warm-cream',
                                )}
                            >
                                {userAvatar ? (
                                    <img
                                        src={userAvatar}
                                        alt={userName}
                                        className={cn(
                                            'size-7 shrink-0 rounded-full border object-cover',
                                            isAccountMenuActive
                                                ? 'border-harvest-amber/60'
                                                : 'border-card-border',
                                        )}
                                    />
                                ) : (
                                    <span
                                        className={cn(
                                            'flex size-7 shrink-0 items-center justify-center rounded-full border font-body text-label-sm text-warm-brown',
                                            isAccountMenuActive
                                                ? 'border-harvest-amber/60 bg-harvest-amber/25'
                                                : 'border-card-border bg-light-primary-container',
                                        )}
                                    >
                                        {getInitials(userName)}
                                    </span>
                                )}
                                <span className="hidden font-body text-label-lg whitespace-nowrap text-warm-brown sm:inline">
                                    {userName}
                                </span>
                                <ChevronDown
                                    className={cn(
                                        'size-4 transition-transform duration-state-change ease-state-change',
                                        isAccountMenuActive
                                            ? 'text-harvest-amber'
                                            : 'text-warm-brown',
                                        isMenuOpen && 'rotate-180',
                                    )}
                                    aria-hidden="true"
                                />
                            </button>

                            {isMenuOpen ? (
                                <div
                                    role="menu"
                                    aria-label="Menu Akun Customer"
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

                                    <div className="flex flex-col gap-0.5 px-1.5 pt-1 md:hidden">
                                        {customerNavigation.map((item) => (
                                            <DropdownNavItem
                                                key={item.label}
                                                item={item}
                                                isActive={isActivePath(
                                                    item.href,
                                                    activePath,
                                                    activeHref,
                                                )}
                                                onPlaceholderNavigate={
                                                    onPlaceholderNavigate
                                                }
                                                onClose={() =>
                                                    setIsMenuOpen(false)
                                                }
                                            />
                                        ))}
                                        <div className="my-1 border-t border-card-border" />
                                    </div>

                                    <div className="flex flex-col gap-0.5 px-1.5 pt-1">
                                        {customerAccountNavigation.map(
                                            (item) => (
                                                <DropdownNavItem
                                                    key={item.label}
                                                    item={item}
                                                    isActive={isActivePath(
                                                        item.href,
                                                        activePath,
                                                        activeHref,
                                                    )}
                                                    onPlaceholderNavigate={
                                                        onPlaceholderNavigate
                                                    }
                                                    onClose={() =>
                                                        setIsMenuOpen(false)
                                                    }
                                                />
                                            ),
                                        )}
                                    </div>

                                    <div className="my-1 border-t border-card-border" />

                                    <Link
                                        href={logout.url()}
                                        method="post"
                                        as="button"
                                        role="menuitem"
                                        onClick={() => setIsMenuOpen(false)}
                                        className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2 text-left font-body text-body-sm text-danger-red hover:bg-light-tertiary-container"
                                    >
                                        <LogOut
                                            className="size-4 text-danger-red"
                                            aria-hidden="true"
                                        />
                                        <span>Keluar</span>
                                    </Link>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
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
