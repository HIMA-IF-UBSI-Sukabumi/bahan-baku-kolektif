import { Head, router } from '@inertiajs/react';
import { Bell, CheckCheck } from 'lucide-react';
import {
    index as notificationsIndex,
    read as readNotification,
    readAll as readAllNotifications,
} from '@/routes/supplier/notifications';
import {
    // No customer-role guard exists in these presentational components, so
    // they are shared with the customer notifications page on purpose.
    NotificationFilters,
} from '@/pages/customer/notifications/components/notification-filters';
import { NotificationItem } from '@/pages/customer/notifications/components/notification-item';
import { SupplierLayout } from '../components/supplier-layout';
import type {
    CustomerNotification,
    NotificationFilterCategory,
    NotificationPaginator,
    SupplierNotificationsPageProps,
} from './types';

export default function SupplierNotificationsIndex({
    title,
    businessName,
    notifications,
    unreadCount,
    notificationCount,
    hasAny,
    filters,
}: SupplierNotificationsPageProps) {
    const grouped = notifications.data.reduce<
        Record<string, CustomerNotification[]>
    >((groups, notification) => {
        (groups[notification.timeGroup] ??= []).push(notification);

        return groups;
    }, {});

    const changeFilters = (
        category: NotificationFilterCategory,
        unreadOnly: boolean,
    ): void => {
        router.get(
            notificationsIndex.url(),
            {
                ...(category !== 'all' ? { category } : {}),
                ...(unreadOnly ? { unread_only: 1 } : {}),
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                reset: ['notifications'],
            },
        );
    };

    const markAndVisit = (
        notification: CustomerNotification,
        target = notification.url,
    ): void => {
        if (!target) {
            if (!notification.isRead) {
                router.patch(readNotification.url(notification.id), undefined, {
                    preserveScroll: true,
                });
            }

            return;
        }

        if (notification.isRead) {
            router.visit(target);

            return;
        }

        router.patch(readNotification.url(notification.id), undefined, {
            preserveScroll: true,
            onSuccess: () => router.visit(target),
        });
    };

    const markAllRead = (): void => {
        router
            .optimistic((props) => {
                const currentPage = props as unknown as {
                    notifications: NotificationPaginator;
                    auth: {
                        unreadNotificationsCount: number;
                        [key: string]: unknown;
                    };
                };
                const currentNotifications = currentPage.notifications;

                return {
                    notifications: {
                        ...currentNotifications,
                        data: currentNotifications.data.map((notification) => ({
                            ...notification,
                            isRead: true,
                        })),
                    },
                    unreadCount: 0,
                    notificationCount: 0,
                    unreadNotificationsCount: 0,
                    auth: {
                        ...currentPage.auth,
                        unreadNotificationsCount: 0,
                    },
                };
            })
            .patch(readAllNotifications.url(), undefined, {
                preserveScroll: true,
            });
    };

    const loadMore = (): void => {
        router.get(
            notificationsIndex.url(),
            {
                ...(filters.category !== 'all'
                    ? { category: filters.category }
                    : {}),
                ...(filters.unreadOnly ? { unread_only: 1 } : {}),
                page: notifications.current_page + 1,
            },
            {
                only: ['notifications'],
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const hasActiveFilter = filters.category !== 'all' || filters.unreadOnly;

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                businessName={businessName}
                unreadNotificationsCount={notificationCount}
            >
                <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 py-4 sm:gap-6 sm:py-8">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h1 className="font-headline text-headline-md text-warm-brown sm:text-headline-lg">
                                Notifikasi
                            </h1>
                            <p className="mt-1 font-body text-body-sm text-light-on-surface-variant sm:text-body-md">
                                Pembaruan terbaru tentang pool, pengiriman, dan
                                refund usahamu.
                            </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-pool-red px-2.5 py-1 font-body text-label-sm text-light-on-tertiary tabular-nums">
                            {unreadCount} belum dibaca
                        </span>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <NotificationFilters
                            category={filters.category}
                            unreadOnly={filters.unreadOnly}
                            onChange={changeFilters}
                        />
                        {unreadCount > 0 ? (
                            <button
                                type="button"
                                onClick={markAllRead}
                                className="inline-flex shrink-0 items-center gap-2 self-start font-body text-label-lg text-amber-hover hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber sm:self-auto"
                            >
                                <CheckCheck
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Tandai semua dibaca
                            </button>
                        ) : null}
                    </div>

                    {notifications.data.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest px-5 py-12 text-center shadow-sm">
                            <span className="flex size-12 items-center justify-center rounded-full bg-pale-cream text-warm-brown">
                                <Bell className="size-5" aria-hidden="true" />
                            </span>
                            <div>
                                <h2 className="font-headline text-title-md text-warm-brown">
                                    {hasAny
                                        ? 'Tidak ada notifikasi yang cocok'
                                        : 'Belum ada notifikasi'}
                                </h2>
                                <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
                                    {hasAny
                                        ? 'Coba ubah atau reset filter untuk melihat notifikasi lainnya.'
                                        : 'Pembaruan pesanan dan aktivitas pool akan muncul di sini.'}
                                </p>
                            </div>
                            {hasAny && hasActiveFilter ? (
                                <button
                                    type="button"
                                    onClick={() => changeFilters('all', false)}
                                    className="rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                                >
                                    Reset filter
                                </button>
                            ) : null}
                        </div>
                    ) : (
                        <div className="flex flex-col gap-6">
                            {Object.entries(grouped).map(([label, items]) => (
                                <section
                                    key={label}
                                    className="flex flex-col gap-2.5"
                                >
                                    <h2 className="font-headline text-title-md text-light-on-surface-variant">
                                        {label}
                                    </h2>
                                    <div className="flex flex-col gap-3">
                                        {items.map((notification) => (
                                            <NotificationItem
                                                key={notification.id}
                                                notification={notification}
                                                onOpen={markAndVisit}
                                            />
                                        ))}
                                    </div>
                                </section>
                            ))}
                        </div>
                    )}

                    {notifications.current_page < notifications.last_page ? (
                        <button
                            type="button"
                            onClick={loadMore}
                            className="self-center rounded border border-card-border bg-light-surface-container-lowest px-5 py-2.5 font-body text-label-lg text-warm-brown transition-colors hover:bg-pale-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                        >
                            Muat lebih banyak
                        </button>
                    ) : null}
                </div>
            </SupplierLayout>
        </>
    );
}
