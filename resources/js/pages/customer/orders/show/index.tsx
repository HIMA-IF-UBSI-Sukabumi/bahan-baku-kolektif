import { Head, Link, usePage } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { CustomerLayout } from '@/components/customer-layout';
import { FlashNotice } from '@/components/flash-notice';
import { index as ordersIndex } from '@/routes/customer/orders';
import { OrderActionsCard } from './components/order-actions-card';
import { OrderDetailHeader } from './components/order-detail-header';
import { OrderStepper } from './components/order-stepper';
import { PaymentSummaryCard } from './components/payment-summary-card';
import { ProductPoolCard } from './components/product-pool-card';
import { ShippingAddressCard } from './components/shipping-address-card';
import { TrackingCard } from './components/tracking-card';
import type { OrderDetailPageProps } from './types';

export default function OrderDetailPage({
    order,
    stepper,
    delivery,
    address,
    payment,
    product,
    review,
    refund,
    retry,
    notificationCount,
}: OrderDetailPageProps) {
    const { flash } = usePage<{
        flash: { success: string | null; info: string | null };
    }>().props;

    return (
        <>
            <Head title="Detail Pesanan" />

            <CustomerLayout
                title="Detail Pesanan"
                notificationCount={notificationCount}
            >
                <div className="flex flex-col gap-4 sm:gap-6">
                    <FlashNotice message={flash.success} tone="success" />
                    <FlashNotice message={flash.info} tone="info" />
                    <nav
                        aria-label="Breadcrumb"
                        className="flex flex-wrap items-center gap-2 font-body text-body-sm text-light-on-surface-variant"
                    >
                        <Link
                            href={ordersIndex.url()}
                            className="underline-offset-2 hover:text-warm-brown hover:underline"
                        >
                            Pesanan Saya
                        </Link>
                        <ChevronRight className="size-4" aria-hidden="true" />
                        <span
                            aria-current="page"
                            className="font-body text-label-lg text-warm-brown"
                        >
                            Detail Pesanan
                        </span>
                    </nav>

                    <OrderDetailHeader order={order} />

                    <OrderStepper stages={stepper} />

                    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                        <div className="flex flex-col gap-6 lg:col-span-7">
                            {delivery ? (
                                <TrackingCard delivery={delivery} />
                            ) : null}

                            <ShippingAddressCard address={address} />
                        </div>

                        <aside className="flex flex-col gap-6 lg:col-span-5">
                            <PaymentSummaryCard
                                transactionCode={order.transactionCode}
                                payment={payment}
                            />

                            <ProductPoolCard product={product} />

                            <OrderActionsCard
                                order={order}
                                delivery={delivery}
                                product={product}
                                review={review}
                                refund={refund}
                                retry={retry}
                            />
                        </aside>
                    </div>
                </div>
            </CustomerLayout>
        </>
    );
}
