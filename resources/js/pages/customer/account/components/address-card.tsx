import { CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/badge';
import type { AccountAddress } from '../types';

interface AddressCardProps {
    address: AccountAddress;
    onEdit: (address: AccountAddress) => void;
    onDelete: (address: AccountAddress) => void;
    onMakeDefault: (address: AccountAddress) => void;
    makingDefault?: boolean;
}

export function AddressCard({
    address,
    onEdit,
    onDelete,
    onMakeDefault,
    makingDefault = false,
}: AddressCardProps) {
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
                <p className="font-body text-body-sm text-pretty text-warm-brown sm:text-body-md">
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

            <div className="flex flex-wrap items-center gap-4 border-t border-card-border pt-3">
                {!address.isDefault ? (
                    <button
                        type="button"
                        onClick={() => onMakeDefault(address)}
                        disabled={makingDefault}
                        className="cursor-pointer font-body text-label-lg text-savings-green hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {makingDefault ? 'Memproses...' : 'Jadikan Utama'}
                    </button>
                ) : null}
                <button
                    type="button"
                    onClick={() => onEdit(address)}
                    className="cursor-pointer font-body text-label-lg text-amber-hover hover:underline"
                >
                    Ubah
                </button>
                <button
                    type="button"
                    onClick={() => onDelete(address)}
                    className="cursor-pointer font-body text-label-lg text-danger-red hover:underline"
                >
                    Hapus
                </button>
            </div>
        </article>
    );
}
