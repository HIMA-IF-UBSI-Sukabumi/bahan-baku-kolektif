import { Link, router } from '@inertiajs/react';
import { Badge } from '@/components/badge';
import supplier from '@/routes/supplier';
import type { DeliveryItem, DeliveryStatusValue } from '../types';
import { deliveryStatusInfo, formatRupiah } from '../utils';

interface DeliveryCardProps {
    delivery: DeliveryItem;
    selected: boolean;
    onToggle: (id: string) => void;
}

export function DeliveryCard({
    delivery,
    selected,
    onToggle,
}: DeliveryCardProps) {
    const status = deliveryStatusInfo(delivery.status);
    const nextStatus: DeliveryStatusValue | null = delivery.canReady
        ? 'READY_TO_SHIP'
        : delivery.canShip
          ? 'SHIPPED'
          : delivery.canDeliver
            ? 'DELIVERED'
            : null;
    const actionLabel = delivery.canReady
        ? 'Siap Kirim'
        : delivery.canShip
          ? 'Tandai Dikirim'
          : 'Tandai Diterima';

    const updateStatus = (): void => {
        if (!nextStatus) {
            return;
        }

        router.patch(
            supplier.deliveries.updateStatus.url(delivery.id),
            { status: nextStatus },
            { preserveState: true },
        );
    };

    return (
        <article className="flex flex-col gap-2.5 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => onToggle(delivery.id)}
                        aria-label={`Pilih ${delivery.orderCode}`}
                        className="rounded-sm text-harvest-amber"
                    />
                    <span className="font-mono text-mono-md text-warm-brown tabular-nums">
                        {delivery.orderCode}
                    </span>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {delivery.attemptNumber > 1 ? (
                        <span className="rounded bg-light-primary-container px-2 py-0.5 font-body text-label-sm text-amber-hover">
                            Pengiriman ke-{delivery.attemptNumber}
                        </span>
                    ) : null}
                    <Badge tone={status.tone}>{status.label}</Badge>
                </div>
            </div>

            <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-lg text-warm-brown">
                    {delivery.customerName} • {delivery.city}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {delivery.poolTitle} • {delivery.courierName} •{' '}
                    {formatRupiah(delivery.shippingCost)}
                </span>
                {delivery.trackingNumber ? (
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                        {delivery.trackingNumber}
                    </span>
                ) : null}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                    href={supplier.deliveries.show.url(delivery.id)}
                    className="rounded border border-card-border bg-pale-cream py-2 text-center font-body text-label-sm text-warm-brown"
                >
                    Detail
                </Link>
                {nextStatus ? (
                    <button
                        type="button"
                        onClick={updateStatus}
                        className="rounded bg-harvest-amber py-2 font-body text-label-sm text-on-harvest-amber"
                    >
                        {actionLabel}
                    </button>
                ) : (
                    <Link
                        href={supplier.deliveries.show.url(delivery.id)}
                        className="rounded border border-card-border py-2 text-center font-body text-label-sm text-light-on-surface-variant"
                    >
                        Lihat Detail
                    </Link>
                )}
            </div>
        </article>
    );
}
