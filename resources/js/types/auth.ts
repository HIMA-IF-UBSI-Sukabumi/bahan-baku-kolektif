export type UserRole = 'ADMIN' | 'CUSTOMER' | 'SUPPLIER';

export type User = {
    id: string;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User | null;
    unreadNotificationsCount: number;
};

export type NotificationPreview = {
    id: string;
    title: string;
    message: string;
    isRead: boolean;
    url: string | null;
};
