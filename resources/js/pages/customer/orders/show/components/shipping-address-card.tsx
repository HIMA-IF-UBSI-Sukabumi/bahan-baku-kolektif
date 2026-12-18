import type { OrderAddress } from '../types';

interface ShippingAddressCardProps {
    address: OrderAddress | null;
}

export function ShippingAddressCard({ address }: ShippingAddressCardProps) {
    return (
        <section className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm sm:p-6">
            <h2 className="font-headline text-title-md text-warm-brown">
                Alamat Pengiriman
            </h2>

            {address ? (
                <div className="flex flex-col gap-1 rounded-md border border-card-border bg-pale-cream p-4">
                    <p className="font-body text-label-lg text-warm-brown">
                        {address.contactName} • {address.phone}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        {address.fullAddress}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        {[address.city, address.province, address.postalCode]
                            .filter(Boolean)
                            .join(', ')}
                    </p>
                </div>
            ) : (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                    Alamat pengiriman tidak tersedia.
                </p>
            )}
        </section>
    );
}
