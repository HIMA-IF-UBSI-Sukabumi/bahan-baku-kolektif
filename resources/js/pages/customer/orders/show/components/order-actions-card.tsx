import { Link } from '@inertiajs/react';
import { AlertTriangle, Clock } from 'lucide-react';
import { formatCountdownLabel, useCountdown } from '@/hooks/use-countdown';
import { cn } from '@/lib/utils';
import { payment as paymentRoute } from '@/routes/customer/orders';
import type {
    OrderDeliveryDetail,
    OrderDetail,
    OrderProductDetail,
} from '../types';

interface OrderActionsCardProps {
    order: OrderDetail;
    delivery: OrderDeliveryDetail | null;
    product: OrderProductDetail;
    review: { isReviewed: boolean; reviewUrl: string | null };
    refund: {
        refundCode: string;
        amount: number;
        refundUrl: string | null;
    } | null;
    retry: { deadline: string | null; retryUrl: string | null };
}

const primaryActionClass =
    'inline-flex w-full cursor-pointer items-center justify-center rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors duration-state-change ease-state-change hover:bg-amber-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber disabled:cursor-not-allowed disabled:opacity-60';

const secondaryActionClass =
    'inline-flex w-full cursor-pointer items-center justify-center rounded border border-card-border bg-pale-cream px-4 py-2.5 font-body text-label-lg text-warm-brown transition-colors duration-state-change ease-state-change hover:bg-warm-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber disabled:cursor-not-allowed disabled:opacity-60';

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export function OrderActionsCard({
    order,
    delivery,
    product,
    review,
    refund,
    retry,
}: OrderActionsCardProps) {
    const retryRemaining = useCountdown(
        order.state === 'delivery_issue' ? retry.deadline : null,
    );

    return (
        <section className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm">
            <h2 className="font-headline text-title-md text-warm-brown">
                Aksi
            </h2>

            {order.state === 'pending_payment' && order.canPay ? (
                <div className="flex flex-col gap-3">
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        Pesanan ini belum dibayar. Selesaikan pembayaran sebelum
                        waktu reservasi habis.
                    </p>
                    <Link
                        href={paymentRoute.url({ participant: order.id })}
                        className={primaryActionClass}
                    >
                        Bayar Sekarang
                    </Link>
                </div>
            ) : null}

            {order.state === 'pending_payment' && !order.canPay ? (
                <div className="rounded-md border border-card-border bg-pale-cream p-3">
                    <p className="font-body text-body-sm text-medium-brown">
                        Pembayaran tidak tersedia karena pool sudah berakhir
                        atau waktu reservasi habis.
                    </p>
                </div>
            ) : null}

            {order.state === 'paid' ? (
                <div className="rounded-md border border-card-border bg-pale-cream p-3">
                    <p className="font-body text-body-sm text-warm-brown">
                        Belum dikirim. Pool masih menunggu MOQ atau penutupan
                        oleh supplier.
                    </p>
                </div>
            ) : null}

            {order.state === 'shipping' ? (
                <div className="rounded-md border border-info-blue/25 bg-pale-cream p-3">
                    <p className="font-body text-body-sm text-warm-brown">
                        Pesanan sedang dalam pengiriman. Pantau status terbaru
                        pada kartu pelacakan.
                    </p>
                </div>
            ) : null}

            {order.state === 'delivery_issue' ? (
                <div className="flex flex-col gap-3">
                    <div
                        role="alert"
                        className="flex items-start gap-2 rounded-md border border-danger-red/30 bg-light-tertiary-container p-3 text-danger-red"
                    >
                        <AlertTriangle
                            className="mt-0.5 size-4 shrink-0"
                            aria-hidden="true"
                        />
                        <div className="flex flex-col gap-1">
                            <p className="font-body text-label-sm">
                                Armada mengalami kendala pengiriman.
                            </p>
                            <p className="inline-flex items-center gap-1.5 font-body text-label-sm tabular-nums">
                                <Clock
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                                {retryRemaining > 0
                                    ? `Sisa waktu keputusan: ${formatCountdownLabel(retryRemaining)}`
                                    : 'Waktu keputusan habis'}
                            </p>
                        </div>
                    </div>
                    {retry.retryUrl ? (
                        <Link
                            href={retry.retryUrl}
                            className={primaryActionClass}
                        >
                            Lihat Keputusan
                        </Link>
                    ) : (
                        <button
                            type="button"
                            disabled
                            title="Halaman keputusan pengiriman belum tersedia"
                            className={cn(
                                primaryActionClass,
                                'disabled:hover:bg-harvest-amber',
                            )}
                        >
                            Lihat Keputusan
                        </button>
                    )}
                </div>
            ) : null}

            {order.state === 'completed' ? (
                <div className="flex flex-col gap-3">
                    <div className="rounded-md border border-savings-green/25 bg-savings-bg p-3">
                        <p className="font-body text-label-sm text-savings-green">
                            Pesanan telah diterima.
                        </p>
                    </div>
                    {!review.isReviewed ? (
                        review.reviewUrl ? (
                            <Link
                                href={review.reviewUrl}
                                className={primaryActionClass}
                            >
                                Tulis Ulasan
                            </Link>
                        ) : (
                            <button
                                type="button"
                                disabled
                                title="Halaman ulasan segera tersedia"
                                className={primaryActionClass}
                            >
                                Tulis Ulasan
                            </button>
                        )
                    ) : (
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            Kamu sudah memberikan ulasan untuk pesanan ini.
                        </p>
                    )}
                </div>
            ) : null}

            {order.state === 'refund' ? (
                <div className="flex flex-col gap-3">
                    {refund ? (
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            Dana dikembalikan:{' '}
                            {currencyFormatter.format(refund.amount)}
                        </p>
                    ) : null}
                    {refund?.refundUrl ? (
                        <Link
                            href={refund.refundUrl}
                            className={secondaryActionClass}
                        >
                            Lihat Status Refund
                        </Link>
                    ) : (
                        <button
                            type="button"
                            disabled
                            title="Halaman status refund segera tersedia"
                            className={secondaryActionClass}
                        >
                            Lihat Status Refund
                        </button>
                    )}
                </div>
            ) : null}

            {order.state === 'cancelled' ? (
                <div className="rounded-md border border-card-border bg-pale-cream p-3">
                    <p className="font-body text-label-sm text-warm-brown">
                        Pesanan dibatalkan
                    </p>
                    <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
                        Alasan:{' '}
                        {order.cancellationReason ?? 'Pesanan dibatalkan'}
                    </p>
                </div>
            ) : null}

            {product.supplierEmail ? (
                <a
                    href={`mailto:${product.supplierEmail}`}
                    className={secondaryActionClass}
                >
                    Hubungi Supplier
                </a>
            ) : (
                <button
                    type="button"
                    disabled
                    title="Kontak supplier belum tersedia"
                    className={secondaryActionClass}
                >
                    Hubungi Supplier
                </button>
            )}
            {/* TODO: replace mailto with supplier chat/contact page when available. */}
        </section>
    );
}
