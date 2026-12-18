import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { CustomerLayout } from '@/components/customer-layout';
import {
    index as ordersIndex,
    show as orderShow,
} from '@/routes/customer/orders';
import { approve, reject } from '@/routes/customer/orders/delivery-retry';
import { ApprovalStatusCard } from './components/approval-status-card';
import { AttemptHistoryCard } from './components/attempt-history-card';
import { DecisionPanel } from './components/decision-panel';
import { MobileActionBar } from './components/mobile-action-bar';
import { RefundEstimateCard } from './components/refund-estimate-card';
import { RejectRetryDialog } from './components/reject-retry-dialog';
import { RetryAlertBanner } from './components/retry-alert-banner';
import { RetryCountdownCard } from './components/retry-countdown-card';
import { RetryOutcomePanel } from './components/retry-outcome-panel';
import type { DeliveryRetryPageProps } from './types';

function statusBadgeClass(state: DeliveryRetryPageProps['state']): string {
    if (state === 'approved_both') {
        return 'bg-light-success-container text-dark-green';
    }
    if (state === 'rejected_or_expired') {
        return 'bg-cream text-medium-brown';
    }
    return 'bg-light-error-container text-danger-red';
}

function statusLabel(state: DeliveryRetryPageProps['state']): string {
    if (state === 'approved_both') return 'Kirim Ulang Disetujui';
    if (state === 'rejected_or_expired') return 'Refund Diproses';
    return 'Kendala Pengiriman';
}

export default function DeliveryRetryPage({
    order,
    alert,
    deadline,
    approval,
    state,
    refundEstimate,
    attempts,
    refund,
    newDeliveryUrl,
    notificationCount,
}: DeliveryRetryPageProps) {
    const { errors } = usePage<{ errors: { decision?: string } }>().props;
    const [processing, setProcessing] = useState<'approve' | 'reject' | null>(
        null,
    );
    const [rejectOpen, setRejectOpen] = useState(false);

    const canDecide = state === 'awaiting_customer';
    const detailUrl = orderShow.url({ participant: order.id });

    const postAction = (action: 'approve' | 'reject') => {
        const route = action === 'approve' ? approve : reject;
        setProcessing(action);
        router.post(
            route.url({ participant: order.id }),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(null);
                    setRejectOpen(false);
                },
            },
        );
    };

    return (
        <>
            <Head title="Keputusan Kirim Ulang" />

            <CustomerLayout
                title="Keputusan Kirim Ulang"
                notificationCount={notificationCount}
            >
                <div
                    className={`flex flex-col gap-4 sm:gap-6 ${canDecide ? 'pb-44 lg:pb-0' : ''}`}
                >
                    <nav
                        aria-label="Breadcrumb"
                        className="text-muted-brown flex flex-wrap items-center gap-1.5 font-body text-body-sm"
                    >
                        <Link
                            href={ordersIndex.url()}
                            className="hover:text-primary-green transition-colors"
                        >
                            Pesanan Saya
                        </Link>
                        <ChevronRight
                            size={14}
                            className="text-soft-brown shrink-0"
                            aria-hidden="true"
                        />
                        <Link
                            href={detailUrl}
                            className="hover:text-primary-green transition-colors"
                        >
                            Detail Pesanan
                        </Link>
                        <ChevronRight
                            size={14}
                            className="text-soft-brown shrink-0"
                            aria-hidden="true"
                        />
                        <span className="font-medium text-warm-brown">
                            Keputusan Kirim Ulang
                        </span>
                    </nav>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <p className="text-muted-brown font-body text-label-sm tracking-wide uppercase">
                                {order.transactionCode
                                    ? `${order.transactionCode} • `
                                    : ''}
                                {order.poolTitle}
                            </p>
                            <h1 className="font-heading mt-1 text-title-md text-warm-brown sm:text-title-lg">
                                Pengiriman perlu keputusanmu
                            </h1>
                            <p className="mt-1 font-body text-body-sm text-medium-brown">
                                {order.productTitle} • {order.supplierName}
                            </p>
                        </div>
                        <span
                            className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 font-body text-label-sm font-semibold ${statusBadgeClass(state)}`}
                        >
                            {statusLabel(state)}
                        </span>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
                        <div className="flex flex-col gap-4 lg:col-span-7">
                            <RetryAlertBanner
                                reason={alert.reason}
                                attemptNumber={alert.attemptNumber}
                            />
                            <RetryCountdownCard
                                deadline={deadline.retryDecisionDeadline}
                                remainingPercent={deadline.remainingPercent}
                                isExpired={deadline.isExpired}
                            />
                            <ApprovalStatusCard
                                approval={approval}
                                supplierName={order.supplierName}
                            />

                            {errors.decision && canDecide && (
                                <p
                                    role="alert"
                                    className="rounded-lg border border-danger-red/20 bg-light-error-container px-3 py-2 font-body text-body-sm text-danger-red lg:hidden"
                                >
                                    {errors.decision}
                                </p>
                            )}

                            {canDecide ? (
                                <div className="hidden lg:block">
                                    <DecisionPanel
                                        processing={processing}
                                        error={errors.decision}
                                        onApprove={() => postAction('approve')}
                                        onReject={() => setRejectOpen(true)}
                                    />
                                </div>
                            ) : (
                                <RetryOutcomePanel
                                    state={state}
                                    newDeliveryUrl={newDeliveryUrl}
                                    refund={refund}
                                    fallbackDetailUrl={detailUrl}
                                />
                            )}
                        </div>

                        <div className="flex flex-col gap-4 lg:col-span-5">
                            <AttemptHistoryCard
                                attempts={attempts}
                                state={state}
                            />
                            <RefundEstimateCard estimate={refundEstimate} />
                        </div>
                    </div>
                </div>
            </CustomerLayout>

            <RejectRetryDialog
                open={rejectOpen}
                processing={processing === 'reject'}
                onConfirm={() => postAction('reject')}
                onClose={() => {
                    if (processing !== 'reject') {
                        setRejectOpen(false);
                    }
                }}
            />

            {canDecide && (
                <MobileActionBar
                    processing={processing}
                    onApprove={() => postAction('approve')}
                    onReject={() => setRejectOpen(true)}
                />
            )}
        </>
    );
}
