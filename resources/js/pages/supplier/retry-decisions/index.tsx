import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { SupplierLayout } from '../components/supplier-layout';
import { DecisionCard } from './components/decision-card';
import { DecisionConfirmDialog } from './components/decision-confirm-dialog';
import { DecisionEmptyState } from './components/decision-empty-state';
import { DecisionTabs } from './components/decision-tabs';
import { FailedDetailPanel } from './components/failed-detail-panel';
import type { RetryDecisionsIndexProps, RetryDeliveryItem } from './types';

interface ConfirmState {
    delivery: RetryDeliveryItem;
    decision: 'approve' | 'reject';
}

export default function RetryDecisionsIndex({
    title,
    businessName,
    deliveries,
    pendingCount,
    historyCount,
    filters,
}: RetryDecisionsIndexProps) {
    const { url, props } = usePage();
    const unreadNotificationsCount = Number(
        props.auth?.unreadNotificationsCount ?? 0,
    );
    const [now, setNow] = useState(() => Date.now());
    const [detailId, setDetailId] = useState<string | null>(null);
    const [detailOpen, setDetailOpen] = useState(false);
    const [confirm, setConfirm] = useState<ConfirmState | null>(null);

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 60_000);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        setDetailId(deliveries.data[0]?.id ?? null);
        setDetailOpen(false);
        setConfirm(null);
    }, [url]);

    const selected =
        deliveries.data.find((item) => item.id === detailId) ??
        deliveries.data[0] ??
        null;

    const openDetail = (delivery: RetryDeliveryItem): void => {
        setDetailId(delivery.id);
        setDetailOpen(true);
    };

    const pageLinks = deliveries.links.filter((link) =>
        /^\d+$/.test(link.label),
    );

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                businessName={businessName}
                unreadNotificationsCount={unreadNotificationsCount}
                retryDecisionCount={pendingCount}
                compactMobileHeader
                headerAction={
                    <span className="rounded-full bg-pool-red px-2 py-0.5 font-body text-label-sm text-light-on-tertiary tabular-nums">
                        {pendingCount}
                    </span>
                }
            >
                <DecisionTabs
                    filters={filters}
                    pendingCount={pendingCount}
                    historyCount={historyCount}
                />

                <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-6">
                    <div className="flex flex-col gap-3 lg:col-span-7 lg:gap-4">
                        {deliveries.data.length === 0 ? (
                            <DecisionEmptyState tab={filters.tab} />
                        ) : (
                            deliveries.data.map((delivery) => (
                                <DecisionCard
                                    key={delivery.id}
                                    delivery={delivery}
                                    now={now}
                                    onOpenDetail={openDetail}
                                    onApprove={(item) =>
                                        setConfirm({
                                            delivery: item,
                                            decision: 'approve',
                                        })
                                    }
                                    onReject={(item) =>
                                        setConfirm({
                                            delivery: item,
                                            decision: 'reject',
                                        })
                                    }
                                />
                            ))
                        )}

                        {pageLinks.length > 1 ? (
                            <nav
                                aria-label="Paginasi keputusan kirim ulang"
                                className="flex items-center justify-center gap-2"
                            >
                                {pageLinks.map((link) => (
                                    <Link
                                        key={`${link.label}-${link.url}`}
                                        href={link.url ?? '#'}
                                        preserveState
                                        className={cn(
                                            'min-w-9 rounded border px-3 py-1.5 text-center font-body text-label-sm tabular-nums',
                                            link.active
                                                ? 'border-harvest-amber bg-harvest-amber text-on-harvest-amber'
                                                : 'border-card-border bg-light-surface-container-lowest text-warm-brown',
                                        )}
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </nav>
                        ) : null}
                    </div>

                    <aside className="hidden rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm lg:col-span-5 lg:block">
                        {selected ? (
                            <FailedDetailPanel delivery={selected} />
                        ) : (
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                                Pilih pengiriman gagal untuk melihat detailnya.
                            </p>
                        )}
                    </aside>
                </div>
            </SupplierLayout>

            {detailOpen && selected ? (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-light-scrim/60 p-3 lg:hidden"
                    role="presentation"
                    onClick={() => setDetailOpen(false)}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-label="Detail Pengiriman Gagal"
                        onClick={(event) => event.stopPropagation()}
                        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm"
                    >
                        <FailedDetailPanel
                            delivery={selected}
                            onClose={() => setDetailOpen(false)}
                        />
                    </section>
                </div>
            ) : null}

            {confirm ? (
                <DecisionConfirmDialog
                    key={`${confirm.delivery.id}-${confirm.decision}`}
                    delivery={confirm.delivery}
                    decision={confirm.decision}
                    onClose={() => setConfirm(null)}
                />
            ) : null}
        </>
    );
}
