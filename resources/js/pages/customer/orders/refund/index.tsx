import { Head, Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { CustomerLayout } from '@/components/customer-layout';
import { index as ordersIndex } from '@/routes/customer/orders';
import { RefundDetailCard } from './components/refund-detail-card';
import { RefundFailedAlert } from './components/refund-failed-alert';
import { RefundHeroCard } from './components/refund-hero-card';
import { RefundMethodCard } from './components/refund-method-card';
import { RefundReasonCard } from './components/refund-reason-card';
import { RefundStepper } from './components/refund-stepper';
import { RefundTimelineCard } from './components/refund-timeline-card';
import { RelatedOrderCard } from './components/related-order-card';
import type { RefundStatusPageProps } from './types';

export default function RefundStatusPage({
    refund,
    amounts,
    method,
    order,
    timeline,
    state,
    notificationCount,
}: RefundStatusPageProps) {
    return (
        <>
            <Head title="Status Refund" />

            <CustomerLayout
                title="Status Refund"
                notificationCount={notificationCount}
            >
                <div className="flex flex-col gap-4 sm:gap-6">
                    <nav
                        aria-label="Breadcrumb"
                        className="flex flex-wrap items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant"
                    >
                        <Link
                            href={ordersIndex.url()}
                            className="transition-colors hover:text-amber-hover"
                        >
                            Pesanan Saya
                        </Link>
                        <ChevronRight
                            size={14}
                            className="shrink-0"
                            aria-hidden="true"
                        />
                        <Link
                            href={order.detailUrl}
                            className="transition-colors hover:text-amber-hover"
                        >
                            Detail Pesanan
                        </Link>
                        <ChevronRight
                            size={14}
                            className="shrink-0"
                            aria-hidden="true"
                        />
                        <span
                            className="font-label text-warm-brown"
                            aria-current="page"
                        >
                            Status Refund
                        </span>
                    </nav>

                    <RefundHeroCard
                        state={state}
                        code={refund.code}
                        requestedAt={refund.requestedAt}
                        completedAt={refund.completedAt}
                        reference={refund.reference}
                        total={amounts.total}
                    />

                    {state === 'failed' ? <RefundFailedAlert /> : null}

                    <RefundStepper stages={timeline} />

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
                        <div className="flex flex-col gap-4 lg:col-span-7">
                            <RefundDetailCard amounts={amounts} />
                            <RefundReasonCard reason={refund.reason} />
                            <RefundMethodCard
                                paymentMethod={method.paymentMethod}
                                transactionCode={method.transactionCode}
                                reference={refund.reference}
                            />
                        </div>

                        <div className="flex flex-col gap-4 lg:col-span-5">
                            <RelatedOrderCard order={order} />
                            <RefundTimelineCard timeline={timeline} />
                        </div>
                    </div>
                </div>
            </CustomerLayout>
        </>
    );
}
