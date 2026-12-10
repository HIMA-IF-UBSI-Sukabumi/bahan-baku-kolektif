import { usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { adminNavigation } from '@/config/admin-navigation';
import { logout } from '@/routes';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';

interface AdminLayoutProps {
    title: string;
    notificationCount?: number;
    pendingSupplierCount?: number;
    showSearch?: boolean;
    children: ReactNode;
}

export function AdminLayout({
    title,
    notificationCount = 0,
    pendingSupplierCount,
    showSearch = true,
    children,
}: AdminLayoutProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { url, props } = usePage();
    const navigationItems = adminNavigation.map((item) =>
        item.label === 'Verifikasi Supplier'
            ? { ...item, badge: pendingSupplierCount }
            : item,
    );

    return (
        <div className="flex min-h-screen bg-warm-cream font-body text-warm-brown antialiased">
            <Sidebar
                items={navigationItems}
                currentPath={url}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                logoutHref={logout.url()}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <Topbar
                    title={title}
                    userName={props.auth.user?.name ?? 'Admin'}
                    notificationCount={notificationCount}
                    showSearch={showSearch}
                    onOpenSidebar={() => setIsSidebarOpen(true)}
                />

                <main className="flex flex-1 flex-col gap-4 p-4 sm:gap-6 sm:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
