import { Bell, Menu, Search } from 'lucide-react';

interface TopbarProps {
    title: string;
    userName: string;
    notificationCount?: number;
    searchPlaceholder?: string;
    showSearch?: boolean;
    onOpenSidebar: () => void;
}

interface GlobalSearchProps {
    placeholder: string;
    className?: string;
}

function GlobalSearch({ placeholder, className }: GlobalSearchProps) {
    return (
        <div className={className}>
            <div className="relative">
                <Search
                    size={18}
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-medium-brown"
                    aria-hidden="true"
                />
                <input
                    type="search"
                    aria-label="Pencarian global"
                    placeholder={placeholder}
                    className="w-full rounded-full border border-card-border bg-light-surface-container-lowest py-2 pr-4 pl-10 font-body text-body-sm text-warm-brown placeholder:text-medium-brown focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none"
                />
            </div>
        </div>
    );
}

function getInitials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

export function Topbar({
    title,
    userName,
    notificationCount = 0,
    searchPlaceholder = 'Cari pool, transaksi, atau pengguna...',
    showSearch = true,
    onOpenSidebar,
}: TopbarProps) {
    return (
        <header className="sticky top-0 z-30 border-b border-card-border bg-pale-cream">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
                <div className="flex min-w-0 items-center gap-2">
                    <button
                        type="button"
                        onClick={onOpenSidebar}
                        aria-label="Buka menu admin"
                        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded border border-card-border bg-light-surface-container-lowest text-warm-brown lg:hidden"
                    >
                        <Menu size={20} aria-hidden="true" />
                    </button>

                    <h1 className="truncate font-headline text-title-md text-warm-brown sm:text-headline-md">
                        {title}
                    </h1>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                    {showSearch ? (
                        <GlobalSearch
                            placeholder={searchPlaceholder}
                            className="hidden w-64 lg:block"
                        />
                    ) : null}

                    <button
                        type="button"
                        aria-label={`Notifikasi (${notificationCount} belum dibaca)`}
                        className="relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-card-border bg-light-surface-container-lowest text-warm-brown"
                    >
                        <Bell size={20} aria-hidden="true" />

                        {notificationCount > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-pool-red px-1 font-body text-label-sm text-light-on-tertiary tabular-nums">
                                {notificationCount}
                            </span>
                        )}
                    </button>

                    <div className="flex items-center gap-2 rounded-full border border-card-border bg-light-surface-container-lowest py-1 pr-3 pl-1.5">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-card-border bg-light-primary-container font-body text-label-sm text-warm-brown">
                            {getInitials(userName)}
                        </span>
                        <span className="hidden font-body text-label-lg whitespace-nowrap text-warm-brown sm:inline">
                            {userName}
                        </span>
                    </div>
                </div>
            </div>

            {showSearch ? (
                <GlobalSearch
                    placeholder={searchPlaceholder}
                    className="px-4 pb-3 lg:hidden"
                />
            ) : null}
        </header>
    );
}
