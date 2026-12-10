import { Search } from 'lucide-react';
import type { FormEvent } from 'react';
import type { OrderDateFilter } from '../types';
import { OrderDateDropdown } from './order-date-dropdown';

interface OrderFilterBarProps {
    search: string;
    date: OrderDateFilter;
    onSearchChange: (value: string) => void;
    onSearchSubmit: (event: FormEvent) => void;
    onDateChange: (date: OrderDateFilter) => void;
}

export function OrderFilterBar({
    search,
    date,
    onSearchChange,
    onSearchSubmit,
    onDateChange,
}: OrderFilterBarProps) {
    return (
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <form onSubmit={onSearchSubmit} className="relative flex-1">
                <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-light-on-surface-variant"
                    aria-hidden="true"
                />
                <input
                    type="search"
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Cari nama produk atau kode pesanan (mis. TRX-20261203-0001)"
                    aria-label="Cari pesanan"
                    className="w-full rounded border border-card-border bg-light-surface-container-lowest py-2.5 pr-4 pl-10 font-body text-body-sm text-warm-brown placeholder:text-light-on-surface-variant/75 focus:border-harvest-amber focus:ring-harvest-amber sm:text-body-md"
                />
            </form>

            <OrderDateDropdown value={date} onChange={onDateChange} />
        </section>
    );
}
