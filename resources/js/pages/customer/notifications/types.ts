export type NotificationCategory = 'pool' | 'shipping' | 'refund';

export type NotificationFilterCategory = 'all' | NotificationCategory;

export interface CustomerNotification {
    id: string;
    title: string;
    message: string;
    type: string;
    category: NotificationCategory;
    isRead: boolean;
    createdAt: string | null;
    timeGroup: 'Hari ini' | 'Kemarin' | 'Minggu ini' | 'Lebih lama';
    icon: string;
    tone: 'amber' | 'red' | 'green' | 'blue';
    url: string | null;
    cta: { label: string; url: string; tone: 'red' | 'amber' } | null;
}

export interface NotificationPaginator {
    data: CustomerNotification[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface NotificationFilters {
    category: NotificationFilterCategory;
    unreadOnly: boolean;
}

export interface CustomerNotificationsPageProps {
    notifications: NotificationPaginator;
    unreadCount: number;
    notificationCount: number;
    hasAny: boolean;
    filters: NotificationFilters;
}
