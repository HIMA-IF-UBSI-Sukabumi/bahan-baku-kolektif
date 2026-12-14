import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { MouseEvent } from 'react';
import { cn } from '@/lib/utils';
import type { DecisionValue, RetryDeliveryItem } from '../types';
import { decisionLabel, formatCountdown, formatFailedDate } from '../utils';
import { DecisionStateBanner } from './decision-state-banner';

interface DecisionCardProps {
    delivery: RetryDeliveryItem;
    now: number;
    onOpenDetail: (delivery: RetryDeliveryItem) => void;
    onApprove: (delivery: RetryDeliveryItem) => void;
    onReject: (delivery: RetryDeliveryItem) => void;
}

function DecisionStatus({
    decision,
    role,
}: {
    decision: DecisionValue;
    role: 'supplier' | 'customer';
}) {
    const Icon =
        decision === 'APPROVED'
            ? CheckCircle2
            : decision === 'REJECTED'
              ? XCircle
              : Clock;
    const color =
        decision === 'APPROVED'
            ? 'text-savings-green'
            : decision === 'REJECTED'
              ? 'text-danger-red'
              : role === 'supplier'
                ? 'text-amber-hover'
                : 'text-warm-brown';

    return (
        <div className="flex flex-col gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant">
                {role === 'supplier' ? 'Supplier (Kamu)' : 'Customer'}
            </span>
            <span
                className={cn(
                    'inline-flex items-center gap-1.5 font-body text-label-lg',
                    color,
                )}
            >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {decisionLabel(decision, role)}
            </span>
        </div>
    );
}

export function DecisionCard({
    delivery,
    now,
    onOpenDetail,
    onApprove,
    onReject,
}: DecisionCardProps) {
    const countdown = formatCountdown(delivery.retryDecisionDeadline, now);
    const bordered =
        delivery.variant === 'PENDING' &&
        !countdown.expired &&
        delivery.canApprove;
    const showActions = delivery.canApprove || delivery.canReject;

    const openDetail = (): void => onOpenDetail(delivery);
    const stop = (event: MouseEvent): void => event.stopPropagation();

    return (
        <article
            role="button"
            tabIndex={0}
            aria-label={`Lihat detail pengiriman gagal ${delivery.orderCode}`}
            onClick={openDetail}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openDetail();
                }
            }}
            className={cn(
                'flex cursor-pointer flex-col gap-3 rounded-lg bg-light-surface-container-lowest p-4 shadow-sm lg:gap-4 lg:p-5',
                bordered
                    ? 'border-2 border-harvest-amber'
                    : 'border border-card-border',
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                    <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                        {delivery.orderCode}
                    </span>
                    <span className="hidden font-body text-body-sm text-light-on-surface-variant tabular-nums lg:inline">
                        • Gagal {formatFailedDate(delivery.failedAt)}
                    </span>
                </div>
                <span
                    className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-body text-label-sm whitespace-nowrap tabular-nums lg:px-3 lg:py-1',
                        countdown.expired
                            ? 'bg-pale-cream text-light-on-surface-variant'
                            : countdown.urgent
                              ? 'bg-light-error-container text-danger-red'
                              : 'bg-light-primary-container text-amber-hover',
                    )}
                >
                    {countdown.urgent && !countdown.expired ? (
                        <AlertTriangle
                            className="size-3.5"
                            aria-hidden="true"
                        />
                    ) : (
                        <Clock className="size-3.5" aria-hidden="true" />
                    )}
                    {countdown.text}
                </span>
            </div>

            <div className="flex flex-col gap-0.5">
                <h2 className="font-headline text-title-md text-warm-brown">
                    {delivery.customerName} • {delivery.productName} (
                    {delivery.quantity} {delivery.unit})
                </h2>
                <p className="font-body text-body-sm text-danger-red">
                    Alasan: {delivery.reason}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded border border-card-border bg-pale-cream p-3 lg:gap-3 lg:rounded-lg lg:p-3.5">
                <DecisionStatus
                    decision={delivery.supplierDecision}
                    role="supplier"
                />
                <DecisionStatus
                    decision={delivery.customerDecision}
                    role="customer"
                />
            </div>

            {delivery.variant !== 'PENDING' ? (
                <div onClick={stop}>
                    <DecisionStateBanner delivery={delivery} />
                </div>
            ) : null}

            {showActions ? (
                <div
                    onClick={stop}
                    className="flex items-center gap-2 lg:justify-end lg:gap-2.5 lg:pt-1"
                >
                    {delivery.canReject ? (
                        <button
                            type="button"
                            onClick={() => onReject(delivery)}
                            className="shrink-0 rounded border border-danger-red bg-light-surface-container-lowest px-4 py-2.5 font-body text-label-lg text-danger-red"
                        >
                            Tolak
                        </button>
                    ) : null}
                    {delivery.canApprove ? (
                        <button
                            type="button"
                            onClick={() => onApprove(delivery)}
                            className="flex-1 rounded bg-harvest-amber px-4 py-3 font-body text-label-lg whitespace-nowrap text-on-harvest-amber hover:bg-amber-hover lg:flex-none lg:px-5"
                        >
                            Setuju Kirim Ulang
                        </button>
                    ) : null}
                </div>
            ) : null}
        </article>
    );
}
