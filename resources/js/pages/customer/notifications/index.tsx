import { Head, Link } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { CustomerLayout } from '@/components/customer-layout';
import { index as notificationsIndex } from '@/routes/customer/notifications';

interface CustomerNotification {
    id: string;
    title: string;
    message: string;
    createdAt: string | null;
    isRead: boolean;
    actionUrl: string | null;
    actionLabel: string | null;
}

interface CustomerNotificationsPageProps {
    notifications: CustomerNotification[];
    notificationCount: number;
}

function formatCreatedAt(value: string | null): string {
    if (!value) {
        return 'Waktu tidak tersedia';
    }

    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

export default function CustomerNotificationsPage({
    notifications,
    notificationCount,
}: CustomerNotificationsPageProps) {
    return (
        <>
            <Head title="Notifikasi" />
            <CustomerLayout
                title="Notifikasi"
                description="Pembaruan terbaru tentang pesanan dan aktivitasmu."
                notificationCount={notificationCount}
                activeHref={notificationsIndex.url()}
            >
                <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 sm:gap-6">
                    <h2 className="font-headline text-title-lg text-warm-brown sm:text-headline-md">
                        Notifikasi Terbaru
                    </h2>

                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest px-5 py-10 text-center shadow-sm">
                            <span className="flex size-12 items-center justify-center rounded-full bg-pale-cream text-warm-brown">
                                <Bell className="size-5" aria-hidden="true" />
                            </span>
                            <p className="font-body text-body-md text-light-on-surface-variant">
                                Belum ada notifikasi.
                            </p>
                        </div>
                    ) : (
                        <ul className="flex flex-col gap-3">
                            {notifications.map((notification) => (
                                <li
                                    key={notification.id}
                                    className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
                                >
                                    <div className="flex min-w-0 flex-col gap-1.5">
                                        <div className="flex items-center gap-2">
                                            {!notification.isRead ? (
                                                <span
                                                    className="size-2 shrink-0 rounded-full bg-harvest-amber"
                                                    aria-label="Belum dibaca"
                                                />
                                            ) : null}
                                            <h3 className="font-headline text-title-md text-warm-brown">
                                                {notification.title}
                                            </h3>
                                        </div>
                                        <p className="font-body text-body-sm text-light-on-surface-variant">
                                            {notification.message}
                                        </p>
                                        <time className="font-body text-label-sm text-light-on-surface-variant">
                                            {formatCreatedAt(notification.createdAt)}
                                        </time>
                                    </div>

                                    {notification.actionUrl && notification.actionLabel ? (
                                        <Link
                                            href={notification.actionUrl}
                                            className="inline-flex shrink-0 items-center justify-center rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                                        >
                                            {notification.actionLabel}
                                        </Link>
                                    ) : null}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </CustomerLayout>
        </>
    );
}
