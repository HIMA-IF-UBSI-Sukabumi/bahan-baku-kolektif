import { Head, router } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { CustomerLayout } from '@/components/customer-layout';
import { index as poolsIndex } from '@/routes/customer/pools';
import { PoolCard } from './components/pool-card';
import { PoolEmptyState } from './components/pool-empty-state';
import {
    type FilterDraft,
    PoolFilterPanel,
} from './components/pool-filter-panel';
import { PoolSearchSortBar } from './components/pool-search-sort-bar';
import type { ExplorePoolsPageProps, PoolSortOption } from './types';

function createInitialDraft(
    filters: ExplorePoolsPageProps['filters'],
): FilterDraft {
    return {
        categories: filters.categories,
        minPrice: filters.min_price !== null ? String(filters.min_price) : '',
        maxPrice: filters.max_price !== null ? String(filters.max_price) : '',
        shippingShares: filters.shipping_shares,
        moqReached: filters.moq_reached,
    };
}

export default function ExplorePools({
    pools,
    pagination,
    categories,
    filters,
}: ExplorePoolsPageProps) {
    const [search, setSearch] = useState(filters.search);
    const [sort, setSort] = useState<PoolSortOption>(filters.sort);
    const [draft, setDraft] = useState<FilterDraft>(() =>
        createInitialDraft(filters),
    );
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

    const activeFilterCount =
        (filters.categories.length > 0 ? 1 : 0) +
        (filters.min_price !== null || filters.max_price !== null ? 1 : 0) +
        (filters.shipping_shares.length > 0 ? 1 : 0) +
        (filters.moq_reached ? 1 : 0);

    const visitWithParams = (overrides: {
        search?: string;
        sort?: PoolSortOption;
        draft?: FilterDraft;
        perPage?: number;
    }): void => {
        const nextSearch = overrides.search ?? search;
        const nextSort = overrides.sort ?? sort;
        const nextDraft = overrides.draft ?? draft;
        const nextPerPage = overrides.perPage ?? pagination.perPage;

        router.get(
            poolsIndex.url(),
            {
                ...(nextSearch.trim() !== ''
                    ? { search: nextSearch.trim() }
                    : {}),
                ...(nextSort !== 'ending' ? { sort: nextSort } : {}),
                ...(nextDraft.categories.length > 0
                    ? { categories: nextDraft.categories }
                    : {}),
                ...(nextDraft.minPrice !== ''
                    ? { min_price: nextDraft.minPrice }
                    : {}),
                ...(nextDraft.maxPrice !== ''
                    ? { max_price: nextDraft.maxPrice }
                    : {}),
                ...(nextDraft.shippingShares.length > 0
                    ? { shipping_shares: nextDraft.shippingShares }
                    : {}),
                ...(nextDraft.moqReached ? { moq_reached: 1 } : {}),
                ...(nextPerPage > 9 ? { per_page: nextPerPage } : {}),
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleSearchSubmit = (event: FormEvent): void => {
        event.preventDefault();
        visitWithParams({ search, perPage: 9 });
    };

    const handleSortChange = (nextSort: PoolSortOption): void => {
        setSort(nextSort);
        visitWithParams({ sort: nextSort, perPage: 9 });
    };

    const handleApplyFilter = (): void => {
        setIsMobileFilterOpen(false);
        visitWithParams({ draft, perPage: 9 });
    };

    const handleResetFilter = (): void => {
        const emptyDraft: FilterDraft = {
            categories: [],
            minPrice: '',
            maxPrice: '',
            shippingShares: [],
            moqReached: false,
        };

        setSearch('');
        setSort('ending');
        setDraft(emptyDraft);
        setIsMobileFilterOpen(false);
        router.get(poolsIndex.url(), {}, { preserveScroll: true });
    };

    const handleLoadMore = (): void => {
        visitWithParams({ perPage: pagination.perPage + 9 });
    };

    return (
        <>
            <Head title="Jelajah Pool" />

            <CustomerLayout
                title="Jelajah Pool"
                description="Temukan pool pembelian kolektif yang sedang berjalan."
            >
                <PoolSearchSortBar
                    search={search}
                    sort={sort}
                    activeFilterCount={activeFilterCount}
                    isMobileFilterOpen={isMobileFilterOpen}
                    onSearchChange={setSearch}
                    onSearchSubmit={handleSearchSubmit}
                    onSortChange={handleSortChange}
                    onToggleMobileFilter={() =>
                        setIsMobileFilterOpen((previous) => !previous)
                    }
                />

                {isMobileFilterOpen ? (
                    <section
                        aria-label="Filter Pool Mobile"
                        className="flex flex-col gap-4 rounded-t-xl rounded-b-lg border-2 border-harvest-amber bg-light-surface-container-lowest p-5 shadow-md lg:hidden"
                    >
                        <PoolFilterPanel
                            categories={categories}
                            totalPools={pagination.total}
                            draft={draft}
                            onChangeDraft={setDraft}
                            onApply={handleApplyFilter}
                            onReset={handleResetFilter}
                            onCloseMobile={() => setIsMobileFilterOpen(false)}
                            variant="mobile"
                        />
                    </section>
                ) : null}

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                    <aside
                        aria-label="Filter Pool"
                        className="hidden rounded-lg border border-card-border bg-light-surface-container-lowest p-5 shadow-sm lg:sticky lg:top-24 lg:col-span-3 lg:block"
                    >
                        <PoolFilterPanel
                            categories={categories}
                            totalPools={pagination.total}
                            draft={draft}
                            onChangeDraft={setDraft}
                            onApply={handleApplyFilter}
                            onReset={handleResetFilter}
                            variant="desktop"
                        />
                    </aside>

                    <div className="flex flex-col gap-6 lg:col-span-9">
                        <div className="flex items-center justify-between">
                            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                Menampilkan{' '}
                                <strong className="text-warm-brown">
                                    {pagination.showing}
                                </strong>{' '}
                                dari{' '}
                                <strong className="text-warm-brown">
                                    {pagination.total}
                                </strong>{' '}
                                pool aktif
                            </p>
                        </div>

                        {pools.length > 0 ? (
                            <>
                                <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
                                    {pools.map((pool) => (
                                        <PoolCard key={pool.id} pool={pool} />
                                    ))}
                                </div>

                                {pagination.hasMore ? (
                                    <div className="flex justify-center pt-2">
                                        <button
                                            type="button"
                                            onClick={handleLoadMore}
                                            className="duration-state-change inline-flex cursor-pointer items-center gap-2 rounded border-2 border-warm-brown bg-light-surface-container-lowest px-8 py-3 font-body text-label-lg text-warm-brown transition-colors ease-state-change hover:bg-pale-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber"
                                        >
                                            <span>Muat lebih banyak</span>
                                            <ChevronDown
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>
                                ) : null}
                            </>
                        ) : (
                            <PoolEmptyState onReset={handleResetFilter} />
                        )}
                    </div>
                </div>
            </CustomerLayout>
        </>
    );
}
