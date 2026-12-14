import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import type { FormEvent } from 'react';
import supplier from '@/routes/supplier';
import type { CourierOption, DeliveryFilters, PoolOption } from '../types';

interface DeliveryFiltersBarProps {
    filters: DeliveryFilters;
    pools: PoolOption[];
    couriers: CourierOption[];
}

export function DeliveryFiltersBar({
    filters,
    pools,
    couriers,
}: DeliveryFiltersBarProps) {
    const apply = (next: Partial<DeliveryFilters>): void => {
        router.get(
            supplier.deliveries.index.url(),
            { ...filters, ...next },
            { preserveState: true, replace: true },
        );
    };

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);

        apply({
            search: String(data.get('search') ?? ''),
            status: filters.status,
            pool_id: filters.pool_id,
            courier_id: filters.courier_id,
        });
    };

    return (
        <section className="flex flex-col gap-2 rounded-lg border border-card-border bg-light-surface-container-lowest p-4 shadow-sm lg:flex-row lg:items-center lg:gap-3">
            <form
                onSubmit={submit}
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
                    placeholder="Cari customer atau resi..."
                    aria-label="Cari customer atau nomor resi"
                    className="w-full rounded border border-card-border bg-light-surface-container-lowest py-2.5 pr-3 pl-9 font-body text-body-md text-warm-brown placeholder:text-light-on-surface-variant"
                />
            </form>

            <div className="grid grid-cols-2 gap-2 lg:flex lg:gap-3">
                <select
                    value={filters.pool_id}
                    onChange={(event) => apply({ pool_id: event.target.value })}
                    aria-label="Filter pool"
                    className="w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-warm-brown lg:px-3.5 lg:py-2.5 lg:text-body-md"
                >
                    <option value="">Semua Pool</option>
                    {pools.map((pool) => (
                        <option key={pool.id} value={pool.id}>
                            {pool.title}
                        </option>
                    ))}
                </select>

                <select
                    value={filters.courier_id}
                    onChange={(event) =>
                        apply({ courier_id: event.target.value })
                    }
                    aria-label="Filter kurir"
                    className="w-full rounded border border-card-border bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-warm-brown lg:px-3.5 lg:py-2.5 lg:text-body-md"
                >
                    <option value="">Semua Kurir</option>
                    {couriers.map((courier) => (
                        <option key={courier.id} value={courier.id}>
                            {courier.name}
                        </option>
                    ))}
                </select>
            </div>
        </section>
    );
}
