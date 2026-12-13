import { Link, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import supplier from '@/routes/supplier';
import type { ProductCategory, ProductFilters } from '../types';

interface ProductFiltersBarProps {
    categories: ProductCategory[];
    filters: ProductFilters;
}

export function ProductFiltersBar({
    categories,
    filters,
}: ProductFiltersBarProps) {
    const apply = (next: Partial<ProductFilters>): void => {
        router.get(
            supplier.products.index.url(),
            { ...filters, ...next },
            { preserveState: true, replace: true },
        );
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);

        apply({
            search: String(data.get('search') ?? ''),
            category_id: filters.category_id,
            status: filters.status,
        });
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
                        placeholder="Cari nama produk..."
                        aria-label="Cari nama produk"
                        className="w-full rounded border border-card-border bg-light-surface-container-lowest py-2.5 pr-3 pl-9 font-body text-body-md text-warm-brown placeholder:text-light-on-surface-variant focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none"
                    />
                </form>

                <div className="grid grid-cols-2 gap-2 lg:contents">
                    <select
                        value={filters.category_id}
                        onChange={(event) =>
                            apply({ category_id: event.target.value })
                        }
                        aria-label="Filter kategori"
                        className="rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-warm-brown"
                    >
                        <option value="">Semua Kategori</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.status}
                        onChange={(event) =>
                            apply({ status: event.target.value })
                        }
                        aria-label="Filter status aktif"
                        className="rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-warm-brown"
                    >
                        <option value="">Semua Status</option>
                        <option value="active">Aktif</option>
                        <option value="inactive">Nonaktif</option>
                    </select>
                </div>

                <Link
                    href={supplier.products.create.url()}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber lg:hidden"
                >
                    <Plus className="size-4" aria-hidden="true" />
                    <span>Tambah Produk</span>
                </Link>
            </div>

            <Link
                href={supplier.products.create.url()}
                className="duration-state-change hidden shrink-0 items-center justify-center gap-1.5 rounded bg-harvest-amber px-5 py-3 font-body text-label-lg text-on-harvest-amber transition-colors ease-state-change hover:bg-amber-hover lg:inline-flex"
            >
                <Plus className="size-4" aria-hidden="true" />
                <span>Tambah Produk</span>
            </Link>
        </section>
    );
}
