import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Badge } from '@/components/badge';
import supplier from '@/routes/supplier';
import { SupplierLayout } from '../components/supplier-layout';
import { CourierResiForm } from './components/courier-resi-form';
import { FailDeliveryDialog } from './components/fail-delivery-dialog';
import { RetryDecisionSection } from './components/retry-decision-section';
import { ShippingCostCard } from './components/shipping-cost-card';
import { StatusActions } from './components/status-actions';
import { TrackingHistory } from './components/tracking-history';
import { TrackingUpdateForm } from './components/tracking-update-form';
import type { DeliveryShowProps } from './detail.types';
import { deliveryStatusInfo } from './utils';
import type { DeliveryStatusValue } from './types';

export default function DeliveryShow({
    title,
    businessName,
    delivery,
    trackingHistory,
}: DeliveryShowProps) {
    const { props } = usePage();
    const [failOpen, setFailOpen] = useState(false);
    const unreadNotificationsCount = Number(
        props.auth?.unreadNotificationsCount ?? 0,
    );
    const status = deliveryStatusInfo(delivery.status as DeliveryStatusValue);

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                businessName={businessName}
                unreadNotificationsCount={unreadNotificationsCount}
                headerBack={{
                    href: supplier.deliveries.index.url(),
                    label: 'Pengiriman',
                }}
                headerAction={
                    <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                        {delivery.orderCode}
                    </span>
                }
                compactMobileHeader
                hideMobileTitle
            >
                <div className="grid w-full grid-cols-1 gap-4">
                    <section className="flex w-full flex-col gap-5 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:p-6">
                        <div className="flex items-center justify-between gap-3 border-b border-card-border pb-3">
                            <div className="flex items-center gap-2.5">
                                <h2 className="font-headline text-title-md text-warm-brown lg:text-title-lg">
                                    Detail Pengiriman
                                </h2>
                                {delivery.attemptNumber > 1 ? (
                                    <span className="rounded bg-light-primary-container px-2 py-0.5 font-body text-label-sm text-amber-hover">
                                        Pengiriman ke-{delivery.attemptNumber}
                                    </span>
                                ) : null}
                            </div>
                            <Badge tone={status.tone}>{status.label}</Badge>
                        </div>

                        <div className="flex flex-col gap-1 rounded-lg border border-card-border bg-pale-cream p-3 lg:p-4">
                            <span className="font-body text-label-sm text-light-on-surface-variant">
                                Penerima &amp; Alamat Pengiriman
                            </span>
                            <span className="font-body text-label-lg text-warm-brown">
                                {delivery.recipient.name}
                                {delivery.recipient.phone
                                    ? ` • ${delivery.recipient.phone}`
                                    : ''}
                            </span>
                            <p className="font-body text-body-sm text-warm-brown">
                                {delivery.recipient.address}
                            </p>
                        </div>

                        <CourierResiForm
                            id={delivery.id}
                            courierId={delivery.courierId}
                            couriers={delivery.couriers}
                            trackingNumber={delivery.trackingNumber}
                            estimatedArrival={delivery.estimatedArrival}
                        />

                        <ShippingCostCard delivery={delivery} />

                        <StatusActions
                            delivery={delivery}
                            onFail={() => setFailOpen(true)}
                        />

                        {delivery.status === 'FAILED' ? (
                            <RetryDecisionSection
                                deliveryId={delivery.id}
                                retry={delivery.retryDecision}
                            />
                        ) : null}

                        <TrackingHistory items={trackingHistory} />
                        <TrackingUpdateForm deliveryId={delivery.id} />
                    </section>
                </div>

                <FailDeliveryDialog
                    deliveryId={delivery.id}
                    open={failOpen}
                    onClose={() => setFailOpen(false)}
                />
            </SupplierLayout>
        </>
    );
}
