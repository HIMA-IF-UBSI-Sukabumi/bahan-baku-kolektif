import { dashboard, home } from '@/routes';
import supplier from '@/routes/supplier';
import type { UserRole } from '@/types';

/** Resolve the post-authentication destination for the current role. */
export function getDashboardHref(role: UserRole | null | undefined): string {
    switch (role) {
        case 'ADMIN':
            return dashboard.url();
        case 'SUPPLIER':
            return supplier.dashboard.url();
        case 'CUSTOMER':
            return home.url();
        default:
            return home.url();
    }
}
