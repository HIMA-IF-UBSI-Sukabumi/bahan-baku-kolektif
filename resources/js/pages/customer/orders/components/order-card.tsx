import { Link } from '@inertiajs/react';
import { AlertTriangle, Clock, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrderCardItem } from '../types';
import { formatRemainingTime, useCountdown } from '@/hooks/use-countdown';
import {
    payment as paymentRoute,
    show as orderShowRoute,
    deliveryRetry,
    refund as refundRoute,
    review as reviewRoute,
} from '@/routes/customer/orders';
import { OrderStatusBadge } from './order-status-badge';

interface OrderCardProps {
    order: OrderCardItem;
}

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
});

const primaryActionClass =
    'inline-flex cursor-pointer items-center justify-center rounded bg-harvest-amber px-4 py-2 font-body text-label-sm text-on-harvest-amber transition-colors duration-state-change ease-state-change hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber sm:px-5 sm:py-2.5 sm:text-label-lg';

const secondaryActionClass =
    'inline-flex cursor-pointer items-center justify-center rounded border border-card-border bg-pale-cream px-4 py-2 font-body text-label-sm text-warm-brown transition-colors duration-state-change ease-state-change hover:bg-warm-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber sm:px-5 sm:py-2.5 sm:text-label-lg';

function formatJoinedAt(value: string | null): string {
    if (!value) {
        return '-';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '-';
    }

    return dateFormatter.format(date);
}

export function OrderCard({ order }: OrderCardProps) {
    const paymentRemaining = useCountdown(
        order.state === 'pending_payment' ? order.reservationExpiresAt : null,
    );
    const retryRemaining = useCountdown(
        order.state === 'delivery_issue' ? order.retryDeadline : null,
    );
    const isCancelled = order.state === 'cancelled';
    const refundAmount = order.refund?.amount ?? order.totalAmount;

    return (
        <article
            className={cn(
                'flex flex-col gap-3 rounded-lg border border-card-border p-4 sm:gap-4 sm:p-5',
                isCancelled
                    ? 'bg-pale-cream'
                    : 'bg-light-surface-container-lowest shadow-sm',
            )}
        >
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-card-border pb-3 sm:gap-3">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <span
                        className={cn(
                            'font-mono text-label-sm tabular-nums sm:text-mono-md',
                            isCancelled
                                ? 'text-light-on-surface-variant'
                                : 'text-light-on-surface-variant sm:text-warm-brown',
                        )}
                    >
                        {order.transactionCode ?? 'Kode TRX belum tersedia'}
                    </span>
                    <span className="hidden font-body text-body-sm text-light-on-surface-variant sm:inline">
                        • {formatJoinedAt(order.joinedAt)}
                    </span>
                </div>

                <OrderStatusBadge
                    state={order.state}
                    label={order.statusLabel}
                />
            </header>

            {order.state === 'delivery_issue' ? (
                <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-danger-red/30 bg-light-tertiary-container p-2.5 text-danger-red sm:gap-3 sm:p-3"
                >
                    <div className="hidden items-center gap-2 sm:flex">
                        <AlertTriangle
                            className="size-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span className="font-body text-label-sm">
                            Armada mengalami kendala pengiriman. Konfirmasi
                            pilihanmu.
                        </span>
                    </div>
                    <span className="font-body text-label-sm tabular-nums">
                        Keputusan kirim ulang:{' '}
                        {retryRemaining > 0
                            ? `sisa ${formatRemainingTime(retryRemaining)}`
                            : 'waktu habis'}
                    </span>
                </div>
            ) : null}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 sm:gap-4">
                    {order.product.imageUrl ? (
                        <img
                            src={order.product.imageUrl}
                            alt={order.product.title}
                            className="size-14 shrink-0 rounded border border-card-border object-cover sm:size-16"
                        />
                    ) : (
                        <div className="flex size-14 shrink-0 items-center justify-center rounded border border-card-border bg-pale-cream text-light-on-surface-variant/60 sm:size-16">
                            <Package className="size-6" aria-hidden="true" />
                        </div>
                    )}

                    <div className="flex min-w-0 flex-col gap-1">
                        <h2
                            className={cn(
                                'font-body text-label-lg sm:text-title-md',
                                isCancelled
                                    ? 'text-light-on-surface-variant'
                                    : 'text-warm-brown',
                            )}
                        >
                            {order.product.title}
                        </h2>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            {order.product.supplierName} •{' '}
                            {order.product.quantityLabel}
                        </p>

                        {order.state === 'refund' ? (
                            <p className="font-body text-label-lg text-savings-green tabular-nums">
                                Dana dikembalikan:{' '}
                                {currencyFormatter.format(refundAmount)}
                            </p>
                        ) : order.state === 'cancelled' ? (
                            <p className="font-body text-body-sm text-light-on-surface-variant sm:text-label-sm">
                                Alasan:{' '}
                                {order.cancellationReason ??
                                    'Pesanan dibatalkan'}
                            </p>
                        ) : (
                            <p className="font-body text-label-lg text-warm-brown tabular-nums">
                                Total:{' '}
                                {currencyFormatter.format(order.totalAmount)}
                            </p>
                        )}
                    </div>
                </div>

                {order.state === 'pending_payment' ? (
                    <div className="flex shrink-0 flex-col gap-2.5 sm:items-end">
                        <span
                            role="timer"
                            className="inline-flex w-fit items-center gap-1.5 rounded-md border border-danger-red bg-light-tertiary-container px-3 py-1.5 font-body text-label-sm text-danger-red tabular-nums"
                        >
                            <Clock
                                className="size-3.5 shrink-0"
                                aria-hidden="true"
                            />
                            <span>
                                {paymentRemaining > 0
                                    ? `Sisa waktu bayar ${formatRemainingTime(paymentRemaining)}`
                                    : 'Waktu pembayaran habis'}
                            </span>
                        </span>
                        {order.canPay ? (
                            <Link
                                href={paymentRoute.url({
                                    participant: order.id,
                                })}
                                className={cn(
                                    primaryActionClass,
                                    'w-full sm:w-auto',
                                )}
                            >
                                Bayar Sekarang
                            </Link>
                        ) : (
                            <span className="font-body text-body-sm text-light-on-surface-variant">
                                Pembayaran tidak tersedia untuk pool yang sudah
                                berakhir.
                            </span>
                        )}
                    </div>
                ) : null}

                {order.state === 'paid' ? (
                    <div className="flex w-full shrink-0 flex-col gap-2 sm:w-72">
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            Menunggu MOQ tercapai dan pool ditutup supplier
                        </p>
                        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-light-surface-container">
                            <div
                                className="h-full rounded-full bg-savings-green"
                                style={{
                                    width: `${order.moq.progressPercent}%`,
                                }}
                            />
                            <div
                                className="absolute top-0 bottom-0 w-0.5 bg-warm-brown"
                                style={{ left: `${order.moq.markerPercent}%` }}
                            />
                        </div>
                        <span className="font-mono text-label-sm text-warm-brown tabular-nums">
                            {order.moq.current} / {order.moq.target}{' '}
                            {order.unit} terbayar, MOQ {order.moq.min}
                        </span>
                    </div>
                ) : null}

                {order.state === 'shipping' ? (
                    <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                        <div className="text-left sm:text-right">
                            <p className="font-body text-label-sm text-warm-brown">
                                {order.delivery?.courierName ?? 'Kurir'}
                            </p>
                            <p className="font-mono text-label-sm text-light-on-surface-variant tabular-nums sm:text-mono-md">
                                Resi:{' '}
                                {order.delivery?.trackingNumber ??
                                    'Belum tersedia'}
                            </p>
                        </div>
                        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center sm:gap-2.5">
                            <Link
                                href={`${orderShowRoute.url({ participant: order.id })}#pelacakan`}
                                className={cn(
                                    primaryActionClass,
                                    'w-full sm:w-auto',
                                )}
                            >
                                Lacak Pengiriman
                            </Link>
                            <Link
                                href={orderShowRoute.url({
                                    participant: order.id,
                                })}
                                className={cn(
                                    secondaryActionClass,
                                    'w-full sm:w-auto',
                                )}
                            >
                                Lihat Detail
                            </Link>
                        </div>
                    </div>
                ) : null}

                {order.state === 'delivery_issue' ? (
                    <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center sm:gap-2.5">
                        <Link
                            href={deliveryRetry.url({ participant: order.id })}
                            className={cn(
                                primaryActionClass,
                                'w-full sm:w-auto',
                            )}
                        >
                            Lihat Keputusan
                        </Link>
                        <Link
                            href={orderShowRoute.url({ participant: order.id })}
                            className={cn(
                                secondaryActionClass,
                                'w-full sm:w-auto',
                            )}
                        >
                            Lihat Detail
                        </Link>
                    </div>
                ) : null}

                {order.state === 'completed' ? (
                    <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
                        <Link
                            href={reviewRoute.url({ participant: order.id })}
                            className={primaryActionClass}
                        >
                            Tulis Ulasan
                        </Link>
                        <Link
                            href={orderShowRoute.url({ participant: order.id })}
                            className={secondaryActionClass}
                        >
                            Lihat Detail
                        </Link>
                    </div>
                ) : null}

                {order.state === 'refund' ? (
                    <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center sm:gap-2.5">
                        <Link
                            href={refundRoute.url({ participant: order.id })}
                            className={cn(
                                primaryActionClass,
                                'w-full sm:w-auto',
                            )}
                        >
                            Lihat Refund
                        </Link>
                        <Link
                            href={orderShowRoute.url({ participant: order.id })}
                            className={cn(
                                secondaryActionClass,
                                'w-full sm:w-auto',
                            )}
                        >
                            Lihat Detail
                        </Link>
                    </div>
                ) : null}
            </div>
        </article>
    );
}
