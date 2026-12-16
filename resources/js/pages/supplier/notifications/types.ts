/**
 * Supplier notifications reuse the exact same data contract as customer
 * notifications (type, category, tone, time group, paginator, filters).
 * Re-export here so the supplier page has one stable import path while the
 * shared definition stays in the customer module.
 */
import type { CustomerNotificationsPageProps } from '@/pages/customer/notifications/types';

export type {
    CustomerNotification,
    CustomerNotificationsPageProps,
    NotificationFilterCategory,
    NotificationFilters,
    NotificationPaginator,
} from '@/pages/customer/notifications/types';

export interface SupplierNotificationsPageProps extends CustomerNotificationsPageProps {
    title: string;
    businessName: string;
}
