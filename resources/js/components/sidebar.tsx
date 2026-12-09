import { Link } from '@inertiajs/react';
import { LogOut, ShoppingBasket, X } from 'lucide-react';
import type { AdminNavItem } from '@/config/admin-navigation';
import { cn } from '@/lib/utils';
import { home } from '@/routes';

interface SidebarProps {
    items: AdminNavItem[];
    currentPath: string;
    isOpen: boolean;
    onClose: () => void;
    logoutHref: string;
}

function normalizePath(path: string): string {
    return path.split('?')[0]?.split('#')[0] || '/';
}

/**
 * A menu item counts as active when it points at the current page, or at a
 * parent of it (for example `/admin/pengguna` on `/admin/pengguna/123`).
 */
function isActivePath(href: string, currentPath: string): boolean {
    if (href.startsWith('#')) {
        return false;
    }

    const target = normalizePath(href);

    if (target === currentPath) {
        return true;
    }

    return target !== '/' && currentPath.startsWith(`${target}/`);
}

export function Sidebar({
    items,
    currentPath,
    isOpen,
    onClose,
    logoutHref,
}: SidebarProps) {
    const activePath = normalizePath(currentPath);

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-warm-brown/60 lg:hidden"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            <aside
                aria-label="Navigasi admin"
                className={cn(
                    'duration-surface-enter fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 -translate-x-full flex-col justify-between bg-warm-brown text-on-warm-brown transition-transform ease-surface-enter lg:static lg:z-auto lg:translate-x-0',
                    isOpen && 'translate-x-0',
                )}
            >
                <div className="flex flex-col">
                    <div className="flex items-center justify-between gap-2 border-b border-amber-hover/40 px-5 py-5">
                        <Link
                            href={home.url()}
                            onClick={onClose}
                            aria-label="BahanBakuKolektif, kembali ke beranda"
                            className="flex min-w-0 cursor-pointer items-center gap-2.5 rounded focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-accent"
                        >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded bg-harvest-amber text-on-harvest-amber">
                                <ShoppingBasket size={20} aria-hidden="true" />
                            </span>
                            <div className="flex min-w-0 flex-col">
                                <span className="truncate font-headline text-title-md text-on-warm-brown">
                                    BahanBakuKolektif
                                </span>
                                <span className="font-body text-label-sm text-amber-accent">
                                    Platform Ops
                                </span>
                            </div>
                        </Link>

                        <div className="flex shrink-0 items-center gap-1">
                            <span className="rounded-full bg-amber-accent px-2 py-0.5 font-body text-label-sm text-on-harvest-amber">
                                Admin
                            </span>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Tutup menu admin"
                                className="flex size-8 cursor-pointer items-center justify-center rounded text-on-warm-brown hover:bg-amber-hover/30 lg:hidden"
                            >
                                <X size={18} aria-hidden="true" />
                            </button>
                        </div>
                    </div>

                    <nav
                        aria-label="Menu utama admin"
                        className="flex flex-col gap-1 py-4"
                    >
                        {items.map((item) => {
                            const Icon = item.icon;
                            const isActive = isActivePath(
                                item.href,
                                activePath,
                            );
                            const className = cn(
                                'flex items-center gap-3 border-l-4 px-5 py-3 font-body text-label-lg transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-accent',
                                isActive
                                    ? 'cursor-not-allowed border-amber-accent bg-amber-hover/60 text-amber-accent'
                                    : 'cursor-pointer border-transparent text-on-warm-brown hover:bg-amber-hover/30 hover:text-on-warm-brown',
                            );

                            const content = (
                                <>
                                    <span className="flex min-w-0 items-center gap-3">
                                        <Icon
                                            size={20}
                                            className={cn(
                                                'shrink-0',
                                                isActive && 'text-amber-accent',
                                            )}
                                            aria-hidden="true"
                                        />
                                        <span className="truncate">
                                            {item.label}
                                        </span>
                                    </span>

                                    {item.badge ? (
                                        <span className="shrink-0 rounded-full bg-pool-red px-2 py-0.5 font-body text-label-sm text-light-on-tertiary tabular-nums">
                                            {item.badge}
                                        </span>
                                    ) : null}
                                </>
                            );

                            if (item.href.startsWith('#')) {
                                return (
                                    <a
                                        key={item.label}
                                        href={item.href}
                                        onClick={onClose}
                                        className={className}
                                    >
                                        {content}
                                    </a>
                                );
                            }

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    onClick={(event) => {
                                        if (isActive) {
                                            event.preventDefault();
                                        }

                                        onClose();
                                    }}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={className}
                                >
                                    {content}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="border-t border-amber-hover/40 p-4">
                    <Link
                        href={logoutHref}
                        method="post"
                        as="button"
                        onClick={onClose}
                        className="flex w-full cursor-pointer items-center gap-3 rounded px-3 py-2.5 text-left font-body text-label-lg text-on-warm-brown transition-colors hover:bg-amber-hover/30"
                    >
                        <LogOut size={20} aria-hidden="true" />
                        <span>Keluar</span>
                    </Link>
                </div>
            </aside>
        </>
    );
}
