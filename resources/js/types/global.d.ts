import type { Auth, NotificationPreview } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            unreadNotificationsCount: number;
            recentNotifications: NotificationPreview[];
            flash: {
                success: string | null;
                info: string | null;
            };
            [key: string]: unknown;
        };
    }
}
