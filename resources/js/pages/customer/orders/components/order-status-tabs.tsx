import { cn } from '@/lib/utils';
import type { OrderCounts, OrderStatusTab } from '../types';

interface OrderStatusTabsProps {
    counts: OrderCounts;
    active: OrderStatusTab;
    onChange: (status: OrderStatusTab) => void;
}

const tabs: Array<{ id: OrderStatusTab; label: string }> = [
    { id: 'all', label: 'Semua' },
    { id: 'pending_payment', label: 'Menunggu Bayar' },
    { id: 'paid', label: 'Dibayar' },
    { id: 'shipping', label: 'Sedang Dikirim' },
    { id: 'completed', label: 'Selesai' },
    { id: 'refund', label: 'Refund' },
];

export function OrderStatusTabs({
    counts,
    active,
    onChange,
}: OrderStatusTabsProps) {
    return (
        <section
            aria-label="Filter Status Pesanan"
            className="overflow-x-auto rounded-lg border border-card-border bg-pale-cream px-2 pt-2 shadow-sm sm:px-4 sm:pt-3"
        >
            <div role="tablist" className="flex min-w-max items-center gap-2">
                {tabs.map((tab) => {
                    const isActive = tab.id === active;

                    return (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => onChange(tab.id)}
                            className={cn(
                                'duration-state-change cursor-pointer rounded-full border px-3.5 py-2 font-body text-label-sm whitespace-nowrap transition-colors ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-harvest-amber sm:rounded-none sm:border-x-0 sm:border-t-0 sm:border-b-2 sm:px-4 sm:py-2.5 sm:text-label-lg',
                                isActive
                                    ? 'border-harvest-amber bg-harvest-amber text-on-harvest-amber sm:bg-transparent sm:text-warm-brown'
                                    : 'border-card-border bg-light-surface-container-lowest text-warm-brown hover:bg-warm-cream sm:border-b-transparent sm:bg-transparent sm:text-light-on-surface-variant',
                            )}
                        >
                            <span>{tab.label}</span>
                            <span className="ml-1 tabular-nums sm:hidden">
                                ({counts[tab.id]})
                            </span>
                            <span
                                className={cn(
                                    'ml-1 hidden rounded-full px-2 py-0.5 font-body text-label-sm tabular-nums sm:inline-flex',
                                    isActive
                                        ? 'bg-harvest-amber text-on-harvest-amber'
                                        : 'border border-card-border bg-light-surface-container-lowest text-warm-brown',
                                )}
                            >
                                {counts[tab.id]}
                            </span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
