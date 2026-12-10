import { Head, router } from '@inertiajs/react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { CustomerLayout } from '@/components/customer-layout';
import { index as ordersIndex } from '@/routes/customer/orders';
import { OrderCard } from './components/order-card';
import { OrderEmptyState } from './components/order-empty-state';
import { OrderFilterBar } from './components/order-filter-bar';
import { OrderPagination } from './components/order-pagination';
import { OrderStatusTabs } from './components/order-status-tabs';
import type { OrderDateFilter, OrdersPageProps, OrderStatusTab } from './types';

interface VisitOverrides {
    status?: OrderStatusTab;
    search?: string;
    date?: OrderDateFilter;
    page?: number;
}

export default function OrderHistory({
    orders,
    pagination,
    counts,
    filters,
    hasAnyOrders,
}: OrdersPageProps) {
    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState<OrderStatusTab>(filters.status);
    const [date, setDate] = useState<OrderDateFilter>(filters.date);
    const isFirstSearchRender = useRef(true);
    const skipNextSearchEffect = useRef(false);

    const visitWithParams = (
        overrides: VisitOverrides,
        preserveScroll = true,
    ): void => {
        const nextStatus = overrides.status ?? status;
        const nextSearch = overrides.search ?? search;
        const nextDate = overrides.date ?? date;
        const nextPage = overrides.page ?? 1;

        router.get(
            ordersIndex.url(),
            {
                ...(nextStatus !== 'all' ? { status: nextStatus } : {}),
                ...(nextSearch.trim() !== ''
                    ? { search: nextSearch.trim() }
                    : {}),
                ...(nextDate !== 'all' ? { date: nextDate } : {}),
                ...(nextPage > 1 ? { page: nextPage } : {}),
            },
            {
                preserveState: true,
                preserveScroll,
                replace: true,
            },
        );
    };

    useEffect(() => {
        if (isFirstSearchRender.current) {
            isFirstSearchRender.current = false;

            return;
        }

        if (skipNextSearchEffect.current) {
            skipNextSearchEffect.current = false;

            return;
        }

        if (search === filters.search) {
            return;
        }

        const timeout = window.setTimeout(() => {
            visitWithParams({ search });
        }, 400);

        return () => window.clearTimeout(timeout);
        // Only the search term should trigger the debounced visit.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const handleSearchSubmit = (event: FormEvent): void => {
        event.preventDefault();
        visitWithParams({ search });
    };

    const handleTabChange = (nextStatus: OrderStatusTab): void => {
        setStatus(nextStatus);
        visitWithParams({ status: nextStatus });
    };

    const handleDateChange = (nextDate: OrderDateFilter): void => {
        setDate(nextDate);
        visitWithParams({ date: nextDate });
    };

    const handlePageChange = (page: number): void => {
        visitWithParams({ page }, false);
    };

    const handleReset = (): void => {
        skipNextSearchEffect.current = true;
        setSearch('');
        setStatus('all');
        setDate('all');

        router.get(ordersIndex.url(), {}, { preserveScroll: true });
    };

    return (
        <>
            <Head title="Pesanan Saya" />

            <CustomerLayout
                title="Pesanan Saya"
                description="Pantau status pembayaran, progres MOQ pool, pengiriman, dan pengembalian dana."
            >
                <OrderStatusTabs
                    counts={counts}
                    active={status}
                    onChange={handleTabChange}
                />

                <OrderFilterBar
                    search={search}
                    date={date}
                    onSearchChange={setSearch}
                    onSearchSubmit={handleSearchSubmit}
                    onDateChange={handleDateChange}
                />

                {orders.length > 0 ? (
                    <section className="flex flex-col gap-3.5 sm:gap-4">
                        {orders.map((order) => (
                            <OrderCard key={order.id} order={order} />
                        ))}
                    </section>
                ) : (
                    <OrderEmptyState
                        hasAnyOrders={hasAnyOrders}
                        onReset={handleReset}
                    />
                )}

                <OrderPagination
                    pagination={pagination}
                    onPageChange={handlePageChange}
                />
            </CustomerLayout>
        </>
    );
}
