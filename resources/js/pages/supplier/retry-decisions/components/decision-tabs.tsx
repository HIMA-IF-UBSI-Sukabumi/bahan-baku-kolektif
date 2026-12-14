import { router } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import supplier from '@/routes/supplier';
import type { RetryDecisionFilters } from '../types';

interface DecisionTabsProps {
    filters: RetryDecisionFilters;
    pendingCount: number;
    historyCount: number;
}

export function DecisionTabs({
    filters,
    pendingCount,
    historyCount,
}: DecisionTabsProps) {
    const select = (tab: RetryDecisionFilters['tab']): void => {
        router.get(
            supplier.retryDecisions.index.url(),
            { tab },
            { preserveState: true, replace: true },
        );
    };

    const tabs = [
        {
            value: 'pending' as const,
            label: `Perlu Diputuskan (${pendingCount})`,
        },
        { value: 'history' as const, label: `Riwayat (${historyCount})` },
    ];

    return (
        <nav
            aria-label="Tab Keputusan Kirim Ulang"
            className="grid grid-cols-2 gap-1 rounded-lg border border-card-border bg-light-surface-container-lowest p-1 lg:inline-flex lg:gap-2 lg:self-start lg:p-2 lg:shadow-sm"
        >
            {tabs.map((tab) => {
                const active = filters.tab === tab.value;

                return (
                    <button
                        key={tab.value}
                        type="button"
                        aria-current={active ? 'page' : undefined}
                        onClick={() => select(tab.value)}
                        className={cn(
                            'rounded px-1.5 py-1.5 font-body text-[11px] leading-4 whitespace-nowrap tabular-nums lg:px-4 lg:py-2 lg:text-label-lg lg:leading-6',
                            active
                                ? 'bg-harvest-amber text-on-harvest-amber'
                                : 'border border-card-border bg-pale-cream text-warm-brown',
                        )}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </nav>
    );
}
