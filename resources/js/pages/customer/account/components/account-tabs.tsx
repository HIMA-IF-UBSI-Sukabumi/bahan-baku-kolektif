import { Link } from '@inertiajs/react';
import { Bell, LogOut, MapPin, User, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import type { AccountTab } from '../types';

interface TabItem {
    tab: AccountTab;
    label: string;
    icon: LucideIcon;
}

const tabItems: TabItem[] = [
    { tab: 'profil', label: 'Profil', icon: User },
    { tab: 'alamat', label: 'Alamat Saya', icon: MapPin },
];

interface AccountTabsProps {
    activeTab: AccountTab;
    notificationCount: number;
    onTabChange: (tab: AccountTab) => void;
}

export function AccountTabs({
    activeTab,
    notificationCount,
    onTabChange,
}: AccountTabsProps) {
    return (
        <>
            <aside
                aria-label="Navigasi Akun Saya"
                className="hidden flex-col gap-1 self-start rounded-lg border border-card-border bg-light-surface-container-lowest p-3 shadow-sm lg:flex"
            >
                {tabItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.tab === activeTab;

                    return (
                        <button
                            key={item.tab}
                            type="button"
                            aria-current={isActive ? 'page' : undefined}
                            onClick={() => onTabChange(item.tab)}
                            className={cn(
                                'flex w-full cursor-pointer items-center gap-3 rounded px-4 py-3 text-left font-body text-label-lg transition-colors',
                                isActive
                                    ? 'border border-card-border bg-pale-cream text-warm-brown'
                                    : 'text-light-on-surface-variant hover:bg-pale-cream hover:text-warm-brown',
                            )}
                        >
                            <Icon
                                className={cn(
                                    'size-4 shrink-0',
                                    isActive
                                        ? 'text-amber-hover'
                                        : 'text-light-on-surface-variant',
                                )}
                                aria-hidden="true"
                            />
                            <span>{item.label}</span>
                        </button>
                    );
                })}

                <a
                    href="#notifikasi"
                    className="flex w-full items-center justify-between gap-3 rounded px-4 py-3 font-body text-label-lg text-light-on-surface-variant hover:bg-pale-cream hover:text-warm-brown"
                >
                    <span className="flex items-center gap-3">
                        <Bell className="size-4" aria-hidden="true" />
                        <span>Notifikasi</span>
                    </span>
                    {notificationCount > 0 ? (
                        <span className="rounded-full bg-pool-red px-2 py-0.5 font-body text-label-sm text-light-on-tertiary tabular-nums">
                            {notificationCount}
                        </span>
                    ) : null}
                </a>

                <div className="my-1 border-t border-card-border" />

                <Link
                    href={logout.url()}
                    method="post"
                    as="button"
                    className="flex w-full cursor-pointer items-center gap-3 rounded px-4 py-3 text-left font-body text-label-lg text-danger-red hover:bg-light-error-container"
                >
                    <LogOut className="size-4" aria-hidden="true" />
                    <span>Keluar</span>
                </Link>
            </aside>

            <nav
                aria-label="Tab Akun Saya"
                className="sticky top-[57px] z-20 -mx-4 flex items-center gap-1 border-b border-card-border bg-pale-cream px-4 sm:top-[65px] sm:-mx-6 sm:px-6 lg:hidden"
            >
                {tabItems.map((item) => {
                    const isActive = item.tab === activeTab;

                    return (
                        <button
                            key={item.tab}
                            type="button"
                            aria-current={isActive ? 'page' : undefined}
                            onClick={() => onTabChange(item.tab)}
                            className={cn(
                                'cursor-pointer border-b-2 px-3 py-3 font-body text-label-lg transition-colors',
                                isActive
                                    ? 'border-harvest-amber text-warm-brown'
                                    : 'border-transparent text-light-on-surface-variant hover:text-warm-brown',
                            )}
                        >
                            {item.label}
                        </button>
                    );
                })}

                <Link
                    href={logout.url()}
                    method="post"
                    as="button"
                    className="ml-auto inline-flex cursor-pointer items-center gap-1 py-3 font-body text-label-sm text-danger-red"
                >
                    <LogOut className="size-4" aria-hidden="true" />
                    <span>Keluar</span>
                </Link>
            </nav>
        </>
    );
}
