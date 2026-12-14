import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { SupplierLayout } from '../components/supplier-layout';
import { BulkActionBar } from './components/bulk-action-bar';
import { DeliveryCard } from './components/delivery-card';
import { DeliveryEmptyState } from './components/delivery-empty-state';
import { DeliveryFiltersBar } from './components/delivery-filters';
import { DeliveryStatusTabs } from './components/delivery-status-tabs';
import { DeliveryTable } from './components/delivery-table';
import type { DeliveriesIndexProps } from './types';

export default function DeliveriesIndex({
    title,
    businessName,
    deliveries,
    statusCounts,
    pools,
    couriers,
    filters,
}: DeliveriesIndexProps) {
    const { url, props } = usePage();
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const unreadNotificationsCount = Number(
        props.auth?.unreadNotificationsCount ?? 0,
    );

    useEffect(() => {
        setSelectedIds([]);
    }, [url]);

    const toggle = (id: string): void => {
        setSelectedIds((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id],
        );
    };

    const toggleAll = (): void => {
        const ids = deliveries.data.map((item) => item.id);
        setSelectedIds((current) =>
            ids.every((id) => current.includes(id)) ? [] : ids,
        );
    };

    const pageLinks = deliveries.links.filter((link) =>
        /^\d+$/.test(link.label),
    );

    return (
        <>
            <Head title={title} />

            <SupplierLayout
                title={title}
                businessName={businessName}
                unreadNotificationsCount={unreadNotificationsCount}
                compactMobileHeader
                headerAction={
                    <span className="rounded-full bg-light-primary-container px-2.5 py-0.5 font-body text-label-sm text-warm-brown tabular-nums">
                        {statusCounts.PENDING} Perlu Diproses
                    </span>
                }
            >
                <DeliveryStatusTabs
                    filters={filters}
                    statusCounts={statusCounts}
                />
                <DeliveryFiltersBar
                    filters={filters}
                    pools={pools}
                    couriers={couriers}
                />
                <BulkActionBar
                    selectedIds={selectedIds}
                    couriers={couriers}
                    onClear={() => setSelectedIds([])}
                />

                {deliveries.data.length === 0 ? (
                    <DeliveryEmptyState />
                ) : (
                    <>
                        <div className="flex flex-col gap-3 lg:hidden">
                            {deliveries.data.map((delivery) => (
                                <DeliveryCard
                                    key={delivery.id}
                                    delivery={delivery}
                                    selected={selectedIds.includes(delivery.id)}
                                    onToggle={toggle}
                                />
                            ))}
                        </div>

                        <DeliveryTable
                            deliveries={deliveries.data}
                            selectedIds={selectedIds}
                            onToggle={toggle}
                            onToggleAll={toggleAll}
                        />

                        {pageLinks.length > 1 ? (
                            <nav
                                aria-label="Paginasi pengiriman"
                                className="flex items-center justify-center gap-2"
                            >
                                {pageLinks.map((link) => (
                                    <Link
                                        key={`${link.label}-${link.url}`}
                                        href={link.url ?? '#'}
                                        preserveState
                                        className={cn(
                                            'min-w-9 rounded border px-3 py-1.5 text-center font-body text-label-sm tabular-nums',
                                            link.active
                                                ? 'border-harvest-amber bg-harvest-amber text-on-harvest-amber'
                                                : 'border-card-border bg-light-surface-container-lowest text-warm-brown',
                                        )}
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </nav>
                        ) : null}
                    </>
                )}
            </SupplierLayout>
        </>
    );
}
