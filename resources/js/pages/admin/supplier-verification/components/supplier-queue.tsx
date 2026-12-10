import { DataTable } from '@/components/data-table';
import type { PaginatedData, Supplier } from '../types';
import { SupplierCard } from './supplier-card';
import { supplierTableColumns } from './supplier-table-columns';

interface SupplierQueueProps {
    suppliers: PaginatedData<Supplier>;
    selectedSupplierId: string | null;
    onSelect: (supplier: Supplier) => void;
}

export function SupplierQueue({
    suppliers,
    selectedSupplierId,
    onSelect,
}: SupplierQueueProps) {
    return (
        <section
            aria-label="Antrean supplier"
            className="min-w-0 overflow-hidden rounded-lg border border-card-border bg-light-surface-container-lowest shadow-sm lg:col-span-8"
        >
            <div className="hidden p-4 lg:block">
                <DataTable
                    columns={supplierTableColumns(onSelect)}
                    rows={suppliers.data}
                    rowKey={(supplier) => supplier.id}
                    emptyMessage="Tidak ada supplier pada status ini."
                    className="overflow-x-auto"
                />
            </div>

            <div className="flex flex-col gap-3 p-3 lg:hidden">
                {suppliers.data.map((supplier) => (
                    <SupplierCard
                        key={supplier.id}
                        supplier={supplier}
                        selected={supplier.id === selectedSupplierId}
                        onSelect={onSelect}
                    />
                ))}
            </div>
        </section>
    );
}
