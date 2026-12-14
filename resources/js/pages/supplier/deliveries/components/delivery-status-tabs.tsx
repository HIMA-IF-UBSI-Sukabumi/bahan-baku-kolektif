import { router } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { DeliveryFilters, DeliveryStatusValue } from '../types';

const tabs = [
    { value: 'PENDING', label: 'Perlu Diproses' },
    { value: 'READY_TO_SHIP', label: 'Siap Kirim' },
    { value: 'SHIPPED', label: 'Dikirim' },
    { value: 'IN_TRANSIT', label: 'Dalam Perjalanan' },
    { value: 'DELIVERED', label: 'Diterima' },
    { value: 'FAILED', label: 'Gagal' },
] as const;

interface DeliveryStatusTabsProps {
    filters: DeliveryFilters;
    statusCounts: Record<DeliveryStatusValue, number>;
}

export function DeliveryStatusTabs({
    filters,
    statusCounts,
}: DeliveryStatusTabsProps) {
    const select = (status: string): void => {
        router.get(
            supplier.deliveries.index.url(),
            { ...filters, status },
            { preserveState: true, replace: true },
        );
    };

    return (
        <nav
            aria-label="Status Pengiriman"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:flex-wrap lg:rounded-lg lg:border lg:border-card-border lg:bg-light-surface-container-lowest lg:p-2 lg:pb-0 lg:shadow-sm"
        >
            {tabs.map((tab) => {
                const active = filters.status === tab.value;
                const isFailed = tab.value === 'FAILED';

                return (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => select(active ? '' : tab.value)}
                        className={cn(
                            'shrink-0 rounded-full px-3 py-1.5 font-body text-label-sm whitespace-nowrap tabular-nums lg:rounded lg:px-3.5 lg:py-2',
                            active
                                ? 'bg-harvest-amber text-on-harvest-amber'
                                : isFailed
                                  ? 'border border-card-border bg-light-surface-container-lowest text-danger-red'
                                  : 'border border-card-border bg-light-surface-container-lowest text-warm-brown lg:bg-pale-cream',
                        )}
                    >
                        {tab.label} ({statusCounts[tab.value] ?? 0})
                    </button>
                );
            })}
        </nav>
    );
}
