import { Truck } from 'lucide-react';
import type { CheckoutCourier } from '../types';

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

interface CheckoutCourierCardProps {
    courier: CheckoutCourier;
    shippingCost: number | null;
}

export function CheckoutCourierCard({
    courier,
    shippingCost,
}: CheckoutCourierCardProps) {
    return (
        <section className="rounded-lg border border-card-border bg-light-surface-container-lowest p-4 sm:p-6">
            <h2 className="font-headline text-title-md text-warm-brown">
                Kurir
            </h2>

            <div className="mt-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pale-cream text-warm-brown">
                        <Truck className="size-5" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col gap-0.5">
                        <p className="font-body text-label-lg text-warm-brown">
                            {courier.name} &mdash; {courier.description}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                            Estimasi tiba {courier.estimate}
                        </p>
                    </div>
                </div>
                <span className="shrink-0 font-headline text-title-md text-warm-brown tabular-nums">
                    {shippingCost === null
                        ? '-'
                        : currencyFormatter.format(shippingCost)}
                </span>
            </div>

            <p className="mt-3 font-body text-label-sm text-light-on-surface-variant">
                Ongkir dihitung otomatis berdasarkan alamat tujuan.
            </p>
        </section>
    );
}
