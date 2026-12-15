import { Head } from '@inertiajs/react';
import { CustomerLayout } from '@/components/customer-layout';
import type { RefundStatusPageProps } from './types';

export default function RefundStatusPage({
    refund,
    amounts,
    order,
    state,
    notificationCount,
}: RefundStatusPageProps) {
    return (
        <>
            <Head title="Status Refund" />

            <CustomerLayout title="Status Refund" notificationCount={notificationCount}>
                <div className="flex flex-col gap-4 sm:gap-6">
                    <h1 className="font-heading text-title-md text-warm-brown sm:text-title-lg">
                        Status Refund {refund.code}
                    </h1>
                    <p className="font-body text-body-sm text-medium-brown">
                        {order.poolTitle} • {state} • {amounts.total}
                    </p>
                </div>
            </CustomerLayout>
        </>
    );
}
