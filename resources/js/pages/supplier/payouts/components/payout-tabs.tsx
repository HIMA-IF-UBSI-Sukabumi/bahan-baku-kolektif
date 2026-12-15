import { cn } from '@/lib/utils';
import type { PayoutTab } from '../types';

interface PayoutTabsProps {
    active: PayoutTab;
    onChange: (tab: PayoutTab) => void;
}

const tabs: Array<{ value: PayoutTab; short: string; long: string }> = [
    { value: 'summary', short: 'Ringkasan', long: 'Ringkasan' },
    { value: 'accounts', short: 'Rekening', long: 'Rekening Payout' },
    { value: 'history', short: 'Riwayat', long: 'Riwayat Payout' },
];

export function PayoutTabs({ active, onChange }: PayoutTabsProps) {
    return (
        <nav
            aria-label="Tab Payout"
            className="grid grid-cols-3 gap-1.5 rounded-lg border border-card-border bg-light-surface-container-lowest p-1.5 lg:inline-flex lg:flex-wrap lg:gap-2 lg:self-start lg:p-2 lg:shadow-sm"
        >
            {tabs.map((tab) => {
                const isActive = active === tab.value;

                return (
                    <button
                        key={tab.value}
                        type="button"
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => onChange(tab.value)}
                        className={cn(
                            'rounded py-2 font-body text-label-sm whitespace-nowrap tabular-nums lg:px-4 lg:text-label-lg',
                            isActive
                                ? 'bg-harvest-amber text-on-harvest-amber'
                                : 'bg-pale-cream text-warm-brown lg:border lg:border-card-border',
                        )}
                    >
                        <span className="lg:hidden">{tab.short}</span>
                        <span className="hidden lg:inline">{tab.long}</span>
                    </button>
                );
            })}
        </nav>
    );
}
