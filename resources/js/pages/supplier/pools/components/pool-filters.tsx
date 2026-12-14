import { Link, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import supplier from '@/routes/supplier';
import type { PoolFilters, PoolStatus } from '../types';

const statuses: Array<{ value: PoolStatus | ''; label: string }> = [
    { value: '', label: 'Semua Status' },
    { value: 'DRAFT', label: 'Draft' },
    { value: 'OPEN', label: 'Aktif' },
    { value: 'MOQ_REACHED', label: 'MOQ Tercapai' },
    { value: 'LOCKED', label: 'Ditutup' },
    { value: 'PROCESSING', label: 'Diproses' },
    { value: 'COMPLETED', label: 'Selesai' },
    { value: 'EXPIRED', label: 'Berakhir' },
    { value: 'CANCELED', label: 'Dibatalkan' },
];

interface PoolFiltersBarProps {
    filters: PoolFilters;
}

export function PoolFiltersBar({ filters }: PoolFiltersBarProps) {
    const apply = (next: Partial<PoolFilters>): void => {
        router.get(
            supplier.pools.index.url(),
            { ...filters, ...next },
            { preserveState: true, replace: true },
        );
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);

        apply({ search: String(data.get('search') ?? '') });
    };

    return (
        <section className="flex flex-col gap-2.5 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-3">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                <form
                    onSubmit={handleSubmit}
                    className="relative flex w-full min-w-0 items-center lg:min-w-56 lg:flex-1"
                >
                    <Search
                        className="pointer-events-none absolute left-3 size-4 text-light-on-surface-variant"
                        aria-hidden="true"
                    />
                    <input
                        type="search"
                        name="search"
                        defaultValue={filters.search}
                        placeholder="Cari nama pool..."
                        aria-label="Cari nama pool"
                        className="w-full rounded border border-card-border bg-light-surface-container-lowest py-2.5 pr-3 pl-9 font-body text-body-md text-warm-brown focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none"
                    />
                </form>

                <select
                    value={filters.status}
                    onChange={(event) => apply({ status: event.target.value })}
                    aria-label="Filter status pool"
                    className="w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-warm-brown lg:w-auto"
                >
                    {statuses.map((status) => (
                        <option key={status.value} value={status.value}>
                            {status.label}
                        </option>
                    ))}
                </select>

                <Link
                    href={supplier.pools.create.url()}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber lg:hidden"
                >
                    <Plus className="size-4" aria-hidden="true" />
                    <span>Tambah Pool</span>
                </Link>
            </div>

            <Link
                href={supplier.pools.create.url()}
                className="duration-state-change hidden shrink-0 items-center justify-center gap-1.5 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover lg:inline-flex"
            >
                <Plus className="size-4" aria-hidden="true" />
                <span>Buat Pool Baru</span>
            </Link>
        </section>
    );
}
