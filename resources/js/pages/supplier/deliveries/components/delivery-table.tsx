import { Link, router } from '@inertiajs/react';
import { Badge } from '@/components/badge';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { DeliveryItem, DeliveryStatusValue } from '../types';
import { deliveryStatusInfo, formatRupiah } from '../utils';

interface DeliveryTableProps {
    deliveries: DeliveryItem[];
    selectedIds: string[];
    onToggle: (id: string) => void;
    onToggleAll: () => void;
}

export function DeliveryTable({
    deliveries,
    selectedIds,
    onToggle,
    onToggleAll,
}: DeliveryTableProps) {
    const allSelected =
        deliveries.length > 0 &&
        deliveries.every((item) => selectedIds.includes(item.id));

    const updateStatus = (
        delivery: DeliveryItem,
        status: DeliveryStatusValue,
    ): void => {
        router.patch(
            supplier.deliveries.updateStatus.url(delivery.id),
            { status },
            { preserveState: true },
        );
    };

    const nextStatus = (delivery: DeliveryItem): DeliveryStatusValue | null =>
        delivery.canReady
            ? 'READY_TO_SHIP'
            : delivery.canShip
              ? 'SHIPPED'
              : delivery.canDeliver
                ? 'DELIVERED'
                : null;

    const actionLabel = (delivery: DeliveryItem): string =>
        delivery.canReady
            ? 'Siap Kirim'
            : delivery.canShip
              ? 'Tandai Dikirim'
              : 'Tandai Diterima';

    return (
        <section className="hidden rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm lg:block">
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="border-b border-card-border font-body text-label-sm text-light-on-surface-variant">
                            <th className="py-2.5 pr-2">
                                <input
                                    type="checkbox"
                                    checked={allSelected}
                                    onChange={onToggleAll}
                                    aria-label="Pilih semua"
                                    className="rounded-sm text-harvest-amber"
                                />
                            </th>
                            <th className="py-2.5 pr-2 whitespace-nowrap">
                                Order &amp; Pool
                            </th>
                            <th className="py-2.5 pr-2 whitespace-nowrap">
                                Customer &amp; Kota
                            </th>
                            <th className="py-2.5 pr-2 whitespace-nowrap">
                                Kurir &amp; Resi
                            </th>
                            <th className="py-2.5 pr-2 whitespace-nowrap">
                                Ongkir
                            </th>
                            <th className="py-2.5 pr-2 whitespace-nowrap">
                                Status
                            </th>
                            <th className="py-2.5 text-right whitespace-nowrap">
                                Aksi
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-card-border font-body text-body-sm">
                        {deliveries.map((delivery) => {
                            const status = deliveryStatusInfo(delivery.status);
                            const statusValue = nextStatus(delivery);
                            const selected = selectedIds.includes(delivery.id);

                            return (
                                <tr
                                    key={delivery.id}
                                    className={cn(
                                        selected && 'bg-pale-cream/60',
                                    )}
                                >
                                    <td className="py-3.5 pr-2">
                                        <input
                                            type="checkbox"
                                            checked={selected}
                                            onChange={() =>
                                                onToggle(delivery.id)
                                            }
                                            aria-label={`Pilih ${delivery.orderCode}`}
                                            className="rounded-sm text-harvest-amber"
                                        />
                                    </td>
                                    <td className="py-3.5 pr-2">
                                        <div className="flex flex-col">
                                            <span className="font-mono text-mono-md whitespace-nowrap text-warm-brown tabular-nums">
                                                {delivery.orderCode}
                                            </span>
                                            <span className="whitespace-nowrap text-light-on-surface-variant">
                                                {delivery.poolTitle}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-3.5 pr-2">
                                        <div className="flex flex-col">
                                            <span className="font-body text-label-lg whitespace-nowrap text-warm-brown">
                                                {delivery.customerName}
                                            </span>
                                            <span className="whitespace-nowrap text-light-on-surface-variant">
                                                {delivery.city}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-3.5 pr-2">
                                        <div className="flex flex-col">
                                            <span className="whitespace-nowrap text-warm-brown">
                                                {delivery.courierName}
                                            </span>
                                            <span className="font-mono text-mono-md whitespace-nowrap text-light-on-surface-variant tabular-nums">
                                                {delivery.trackingNumber ??
                                                    'Belum ada resi'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-3.5 pr-2 whitespace-nowrap text-warm-brown tabular-nums">
                                        {formatRupiah(delivery.shippingCost)}
                                    </td>
                                    <td className="py-3.5 pr-2 whitespace-nowrap">
                                        <div className="flex flex-col items-start gap-1">
                                            <Badge tone={status.tone}>
                                                {status.label}
                                            </Badge>
                                            {delivery.attemptNumber > 1 ? (
                                                <span className="rounded bg-light-primary-container px-2 py-0.5 font-body text-label-sm text-amber-hover">
                                                    Pengiriman ke-
                                                    {delivery.attemptNumber}
                                                </span>
                                            ) : null}
                                        </div>
                                    </td>
                                    <td className="py-3.5 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-1.5">
                                            {statusValue ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateStatus(
                                                            delivery,
                                                            statusValue,
                                                        )
                                                    }
                                                    className="rounded bg-harvest-amber px-2.5 py-1.5 font-body text-label-sm text-on-harvest-amber"
                                                >
                                                    {actionLabel(delivery)}
                                                </button>
                                            ) : null}
                                            <Link
                                                href={supplier.deliveries.show.url(
                                                    delivery.id,
                                                )}
                                                className="rounded border border-card-border bg-pale-cream px-2.5 py-1.5 font-body text-label-sm text-warm-brown"
                                            >
                                                Detail
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
