import { CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/badge';
import type { AccountAddress } from '../types';

interface AddressCardProps {
    address: AccountAddress;
}

export function AddressCard({ address }: AddressCardProps) {
    return (
        <article className="flex flex-col gap-3 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
                <Badge>{address.label}</Badge>
                {address.isDefault ? (
                    <Badge tone="positive">
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                        <span>Utama</span>
                    </Badge>
                ) : null}
            </div>

            <div className="flex flex-col gap-1">
                <p className="font-headline text-title-md text-warm-brown">
                    {address.contactName} •{' '}
                    <span className="tabular-nums">{address.phone}</span>
                </p>
                <p className="font-body text-body-sm text-warm-brown text-pretty sm:text-body-md">
                    {address.fullAddress}, Kec. {address.district},{' '}
                    {address.city}, {address.province}
                    {address.postalCode ? ` ${address.postalCode}` : ''}
                </p>
                {address.note ? (
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                        Catatan: {address.note}
                    </p>
                ) : null}
            </div>
        </article>
    );
}
