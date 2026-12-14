import type { DeliveryDetail } from '../detail.types';
import { formatRupiah } from '../utils';

export function ShippingCostCard({ delivery }: { delivery: DeliveryDetail }) {
    return (
        <div className="flex flex-col gap-1 rounded-lg border border-card-border bg-pale-cream p-3.5 lg:p-4">
            <span className="font-body text-label-sm text-light-on-surface-variant">
                Ongkir Aktual (Otomatis)
            </span>
            <span className="font-headline text-title-md text-warm-brown tabular-nums">
                {formatRupiah(delivery.shippingCost)}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                Supplier ({delivery.shippingSharePercent}%):{' '}
                {formatRupiah(delivery.supplierShippingAmount)} • Customer:{' '}
                {formatRupiah(delivery.customerShippingAmount)}
            </span>
        </div>
    );
}
