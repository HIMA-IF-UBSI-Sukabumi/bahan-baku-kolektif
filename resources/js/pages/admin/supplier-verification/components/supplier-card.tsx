import { cn } from '@/lib/utils';
import type { Supplier } from '../types';
import { formatDate, supplierInitials } from '../utils';
import { StatusBadge } from './status-badge';

interface SupplierCardProps {
    supplier: Supplier;
    selected: boolean;
    onSelect: (supplier: Supplier) => void;
}

export function SupplierCard({
    supplier,
    selected,
    onSelect,
}: SupplierCardProps) {
    return (
        <article
            className={cn(
                'flex flex-col gap-3 rounded-lg border bg-light-surface-container-lowest p-4 shadow-sm transition-colors',
                selected
                    ? 'border-2 border-harvest-amber'
                    : 'border-card-border',
            )}
        >
            <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                    {supplier.profileImage ? (
                        <img
                            src={supplier.profileImage}
                            alt={`Logo ${supplier.businessName}`}
                            className="size-10 shrink-0 rounded-lg border border-card-border object-cover"
                        />
                    ) : (
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-card-border bg-pale-cream font-headline text-title-md text-warm-brown">
                            {supplierInitials(supplier.businessName)}
                        </span>
                    )}
                    <div className="flex min-w-0 flex-col">
                        <h2 className="truncate font-headline text-title-md text-warm-brown">
                            {supplier.businessName}
                        </h2>
                        <span className="truncate font-body text-body-sm text-medium-brown">
                            {supplier.contactName} ·{' '}
                            {formatDate(supplier.registeredAt)}
                        </span>
                    </div>
                </div>
                <StatusBadge status={supplier.status} className="shrink-0" />
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-card-border pt-2">
                <span className="truncate font-body text-body-sm text-medium-brown">
                    {supplier.businessEmail ?? 'Email usaha belum diisi'}
                </span>
                <button
                    type="button"
                    onClick={() => onSelect(supplier)}
                    className="shrink-0 cursor-pointer rounded bg-harvest-amber px-3.5 py-1.5 font-body text-label-sm text-on-harvest-amber transition-colors hover:bg-amber-hover"
                >
                    {supplier.status === 'REJECTED' ? 'Tinjau Ulang' : 'Tinjau'}
                </button>
            </div>
        </article>
    );
}
