import { Head } from '@inertiajs/react';
import { CustomerLayout } from '@/components/customer-layout';

export default function WriteReviewPage({ notificationCount }: { notificationCount: number }) {
    return (
        <>
            <Head title="Tulis Ulasan" />
            <CustomerLayout title="Tulis Ulasan" notificationCount={notificationCount}>
                <div />
            </CustomerLayout>
        </>
    );
}
