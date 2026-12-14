import { CheckCircle2, MapPin, Plus } from 'lucide-react';
import { Badge } from '@/components/badge';
import { cn } from '@/lib/utils';
import type { CheckoutAddress } from '../types';

interface CheckoutAddressSectionProps {
    addresses: CheckoutAddress[];
    selectedAddressId: string | null;
    onSelect: (addressId: string) => void;
    onAddAddress: () => void;
}

function addressLine(address: CheckoutAddress): string {
    return [
        address.fullAddress,
        address.district,
        address.city,
        address.province,
        address.postalCode,
    ]
        .filter(Boolean)
        .join(', ');
}

export function CheckoutAddressSection({
    addresses,
    selectedAddressId,
    onSelect,
    onAddAddress,
}: CheckoutAddressSectionProps) {
    return (
        <section className="rounded-lg border border-card-border bg-light-surface-container-lowest p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline text-title-md text-warm-brown">
                    Alamat Pengiriman
                </h2>
                {addresses.length > 0 ? (
                    <button
                        type="button"
                        onClick={onAddAddress}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-card-border bg-pale-cream px-3 py-2 font-body text-label-lg text-warm-brown transition-colors hover:bg-warm-cream"
                    >
                        <Plus className="size-4" aria-hidden="true" />
                        <span>Tambah alamat baru</span>
                    </button>
                ) : null}
            </div>

            {addresses.length === 0 ? (
                <div className="mt-4 flex flex-col items-center gap-3 rounded-md border border-dashed border-card-border bg-pale-cream/60 px-4 py-8 text-center">
                    <MapPin
                        className="size-8 text-light-on-surface-variant"
                        aria-hidden="true"
                    />
                    <p className="font-body text-body-md text-warm-brown">
                        Belum ada alamat pengiriman.
                    </p>
                    <button
                        type="button"
                        onClick={onAddAddress}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-harvest-amber px-4 py-2.5 font-body text-label-lg text-on-harvest-amber transition-colors hover:bg-amber-hover"
                    >
                        <Plus className="size-4" aria-hidden="true" />
                        <span>Tambah Alamat</span>
                    </button>
                </div>
            ) : (
                <div
                    role="radiogroup"
                    aria-label="Pilih alamat pengiriman"
                    className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                    {addresses.map((address) => {
                        const isSelected = address.id === selectedAddressId;

                        return (
                            <button
                                key={address.id}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                onClick={() => onSelect(address.id)}
                                className={cn(
                                    'flex cursor-pointer flex-col gap-1.5 rounded-md p-4 text-left transition-colors',
                                    isSelected
                                        ? 'border-2 border-harvest-amber bg-pale-cream'
                                        : 'border border-card-border bg-light-surface-container-lowest hover:bg-pale-cream/60',
                                )}
                            >
                                <span className="flex items-center justify-between gap-2">
                                    <span className="flex items-center gap-2">
                                        <span className="font-body text-label-lg text-warm-brown">
                                            {address.label}
                                        </span>
                                        {address.isDefault ? (
                                            <Badge tone="warning">Utama</Badge>
                                        ) : null}
                                    </span>
                                    {isSelected ? (
                                        <CheckCircle2
                                            className="size-5 shrink-0 text-harvest-amber"
                                            aria-hidden="true"
                                        />
                                    ) : null}
                                </span>
                                <span className="font-body text-body-sm text-warm-brown">
                                    {address.contactName} &bull; {address.phone}
                                </span>
                                <span className="font-body text-body-sm text-light-on-surface-variant">
                                    {addressLine(address)}
                                </span>
                                {address.note ? (
                                    <span className="font-body text-label-sm text-light-on-surface-variant">
                                        Catatan: {address.note}
                                    </span>
                                ) : null}
                            </button>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
