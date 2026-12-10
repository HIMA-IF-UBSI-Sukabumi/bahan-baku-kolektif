import type { DataTableColumn } from '@/components/data-table';
import type { Supplier } from '../types';
import { formatDate, supplierInitials } from '../utils';
import { StatusBadge } from './status-badge';

export function supplierTableColumns(
    onSelect: (supplier: Supplier) => void,
): DataTableColumn<Supplier>[] {
    return [
        {
            key: 'supplier',
            header: 'Usaha & Kontak',
            cell: (supplier) => (
                <div className="flex min-w-56 items-start gap-3">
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
                    <span className="flex min-w-0 flex-col">
                        <span className="font-headline text-title-md text-warm-brown">
                            {supplier.businessName}
                        </span>
                        <span className="font-body text-body-sm text-warm-brown">
                            {supplier.contactName}
                            {supplier.phone ? ` · ${supplier.phone}` : ''}
                        </span>
                        <span className="font-body text-body-sm text-medium-brown">
                            {supplier.businessEmail ??
                                'Email usaha belum diisi'}
                        </span>
                    </span>
                </div>
            ),
            headerClassName: 'px-2 py-3',
            className: 'px-2 align-top',
        },
        {
            key: 'registeredAt',
            header: 'Daftar',
            cell: (supplier) => (
                <span className="whitespace-nowrap text-medium-brown tabular-nums">
                    {formatDate(supplier.registeredAt)}
                </span>
            ),
            headerClassName: 'px-2 py-3',
            className: 'px-2 align-top',
        },
        {
            key: 'status',
            header: 'Status',
            cell: (supplier) => <StatusBadge status={supplier.status} />,
            headerClassName: 'px-2 py-3',
            className: 'px-2 align-top',
        },
        {
            key: 'action',
            header: 'Aksi',
            cell: (supplier) => (
                <button
                    type="button"
                    onClick={() => onSelect(supplier)}
                    className="cursor-pointer rounded border border-card-border bg-pale-cream px-3 py-1.5 font-body text-label-sm text-warm-brown transition-colors hover:bg-warm-cream"
                >
                    Tinjau
                </button>
            ),
            headerClassName: 'px-2 py-3 text-right',
            className: 'px-2 text-right align-top',
        },
    ];
}
