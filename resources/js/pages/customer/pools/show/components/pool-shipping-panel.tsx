import { Truck } from 'lucide-react';

interface PoolShippingPanelProps {
    shippingSharePercent: number;
}

export function PoolShippingPanel({
    shippingSharePercent,
}: PoolShippingPanelProps) {
    const supplierShare = Math.min(100, Math.max(0, shippingSharePercent));
    const customerShare = 100 - supplierShare;

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 rounded-md border border-card-border bg-pale-cream p-4">
                <div className="flex items-center gap-2">
                    <Truck
                        className="size-5 text-savings-green"
                        aria-hidden="true"
                    />
                    <h3 className="font-body text-title-md text-warm-brown">
                        Supplier menanggung {supplierShare}% ongkir, sisanya
                        dibayar customer
                    </h3>
                </div>

                <div className="flex h-4 w-full overflow-hidden rounded-full border border-card-border">
                    {supplierShare > 0 ? (
                        <div
                            className="flex items-center justify-center bg-savings-green font-body text-label-sm text-light-on-primary"
                            style={{ width: `${supplierShare}%` }}
                        >
                            {supplierShare >= 15
                                ? `${supplierShare}% Supplier`
                                : null}
                        </div>
                    ) : null}
                    {customerShare > 0 ? (
                        <div
                            className="flex items-center justify-center bg-light-secondary-container font-body text-label-sm text-warm-brown"
                            style={{ width: `${customerShare}%` }}
                        >
                            {customerShare >= 15
                                ? `${customerShare}% Customer`
                                : null}
                        </div>
                    ) : null}
                </div>

                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Ongkir dihitung berdasarkan alamat tujuan saat checkout.
                </p>
            </div>
        </div>
    );
}
