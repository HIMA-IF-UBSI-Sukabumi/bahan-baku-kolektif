import { Search, SlidersHorizontal } from 'lucide-react';
import type { FormEvent } from 'react';
import type { PoolSortOption } from '../types';

interface PoolSearchSortBarProps {
    search: string;
    sort: PoolSortOption;
    activeFilterCount: number;
    isMobileFilterOpen: boolean;
    onSearchChange: (value: string) => void;
    onSearchSubmit: (event: FormEvent) => void;
    onSortChange: (value: PoolSortOption) => void;
    onToggleMobileFilter: () => void;
}

const SORT_OPTIONS: Array<{ value: PoolSortOption; label: string }> = [
    { value: 'ending', label: 'Hampir berakhir' },
    { value: 'savings', label: 'Hemat terbanyak' },
    { value: 'newest', label: 'Terbaru' },
    { value: 'progress', label: 'Progres tertinggi' },
];

export function PoolSearchSortBar({
    search,
    sort,
    activeFilterCount,
    isMobileFilterOpen,
    onSearchChange,
    onSearchSubmit,
    onSortChange,
    onToggleMobileFilter,
}: PoolSearchSortBarProps) {
    return (
        <section className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-4 lg:rounded-lg lg:border lg:border-card-border lg:bg-pale-cream lg:p-4 lg:shadow-sm">
            <form onSubmit={onSearchSubmit} className="relative flex-1">
                <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-light-on-surface-variant lg:left-4 lg:size-5"
                    aria-hidden="true"
                />
                <input
                    id="pool-search-input"
                    type="search"
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Cari bahan baku, misalnya tepung terigu, minyak goreng"
                    aria-label="Cari bahan baku"
                    className="w-full rounded border border-card-border bg-light-surface-container-lowest py-3 pr-4 pl-10 font-body text-body-sm text-warm-brown placeholder:text-light-on-surface-variant/75 focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none lg:pl-12 lg:text-body-md"
                />
            </form>

            <div className="grid grid-cols-2 gap-2.5 lg:flex lg:shrink-0 lg:items-center">
                <button
                    type="button"
                    aria-expanded={isMobileFilterOpen}
                    onClick={onToggleMobileFilter}
                    className="flex cursor-pointer items-center justify-center gap-2 rounded border border-card-border bg-light-surface-container-lowest px-3 py-2.5 font-body text-label-lg text-warm-brown focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber lg:hidden"
                >
                    <SlidersHorizontal className="size-4" aria-hidden="true" />
                    <span>Filter</span>
                    {activeFilterCount > 0 ? (
                        <span className="rounded-full bg-harvest-amber px-1.5 py-0.5 font-body text-label-sm text-on-harvest-amber tabular-nums">
                            {activeFilterCount}
                        </span>
                    ) : null}
                </button>

                <div className="flex items-center gap-2.5">
                    <label
                        htmlFor="pool-sort-select"
                        className="hidden font-body text-label-lg text-warm-brown lg:inline"
                    >
                        Urutkan:
                    </label>
                    <select
                        id="pool-sort-select"
                        aria-label="Urutkan pool"
                        value={sort}
                        onChange={(event) =>
                            onSortChange(event.target.value as PoolSortOption)
                        }
                        className="w-full rounded border border-card-border bg-light-surface-container-lowest py-2.5 pr-8 pl-3 font-body text-body-sm text-warm-brown focus:border-harvest-amber focus:ring-2 focus:ring-harvest-amber focus:outline-none lg:w-auto lg:py-3 lg:pr-9 lg:pl-3.5 lg:text-body-md"
                    >
                        {SORT_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </section>
    );
}
